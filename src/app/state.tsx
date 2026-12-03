import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  CAN_REDEEM,
  COUPON_MASTER,
  DISTRIBUTOR,
  INFLUENCERS,
  REDEEM_RUPEES,
  REDEEM_THRESHOLD,
  RETAILERS,
  TDS_RATE,
  DEALER_HANDLING,
  nextId,
  type Customer,
  type CouponSerial,
  type LedgerEntry,
  type LedgerType,
} from './data/loyalty'

export type Role = 'distributor' | 'retailer' | 'influencer'

export interface ScanResult {
  ok: boolean
  error?: string
  firstClaim?: { name: string; on: string }
  mode: 'influencer' | 'dealer'
  influencerName?: string
  amountPts?: number
  couponValue?: number
  scanLine?: string
  payLine?: string
  creditLine?: string
  creditTotalLine?: string
  redeemed?: boolean
  redeemLine?: string
  heldForBank?: boolean
}

export interface TransferResult {
  headline: string
  sub: string
  lines: { name: string; points: number }[]
}

interface DemoCtx {
  role: Role | null
  screen: string
  params: any
  distributor: Customer
  retailers: Customer[]
  influencers: Customer[]
  retailerMe: Customer
  influencerMe: Customer
  activeInfluencerId: string
  setActiveInfluencer: (id: string) => void
  coupons: CouponSerial[]
  // nav
  setRole: (r: Role | null) => void
  go: (screen: string, params?: any) => void
  home: () => void
  // actions
  transfer: (fromId: string, allocations: { toId: string; points: number }[]) => TransferResult
  scanCoupon: (serial: string, scannerId: string, mode: 'influencer' | 'dealer') => ScanResult
  canRedeem: (c: Customer) => boolean
}

const Ctx = createContext<DemoCtx | null>(null)
export const useDemo = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useDemo outside provider')
  return c
}

const TODAY = '16 Nov'
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x))

function pushEntry(c: Customer, type: LedgerType, points: number, remark: string) {
  c.points += points
  const e: LedgerEntry = {
    id: nextId(),
    ts: TODAY,
    type,
    points,
    remark,
    balanceAfter: c.points,
  }
  c.ledger = [e, ...c.ledger]
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role | null>(null)
  const [screen, setScreen] = useState('home')
  const [params, setParams] = useState<any>(null)

  const [distributor, setDistributor] = useState<Customer>(() => clone(DISTRIBUTOR))
  const [retailers, setRetailers] = useState<Customer[]>(() => clone(RETAILERS))
  const [influencers, setInfluencers] = useState<Customer[]>(() => clone(INFLUENCERS))
  const [coupons, setCoupons] = useState<CouponSerial[]>(() => clone(COUPON_MASTER))
  const [activeInfluencerId, setActiveInfluencerId] = useState('inf-1')

  const retailerMe = retailers[0]
  const influencerMe = influencers.find((i) => i.id === activeInfluencerId) ?? influencers[0]

  const value = useMemo<DemoCtx>(() => {
    const findAny = (id: string): Customer | undefined =>
      [distributor, ...retailers, ...influencers].find((c) => c.id === id)

    function autoRedeem(inf: Customer) {
      // redeem in whole thresholds; TDS deducted from the first rupee
      while (CAN_REDEEM[inf.subtype] && inf.points >= REDEEM_THRESHOLD) {
        const last4 = inf.bank?.acctLast4 ?? '----'
        pushEntry(
          inf,
          'Redeemed',
          -REDEEM_THRESHOLD,
          `Auto-redeemed ${'₹' + REDEEM_RUPEES.toLocaleString('en-IN')} to bank ••${last4}`,
        )
        const tds = Math.round(REDEEM_RUPEES * TDS_RATE)
        pushEntry(inf, 'TDS', 0, `TDS deducted ₹${tds.toLocaleString('en-IN')} on payout`)
      }
    }

    const transfer: DemoCtx['transfer'] = (fromId, allocations) => {
      const next = {
        distributor: clone(distributor),
        retailers: clone(retailers),
        influencers: clone(influencers),
      }
      const pool = [next.distributor, ...next.retailers, ...next.influencers]
      const giver = pool.find((c) => c.id === fromId)!
      const lines: { name: string; points: number }[] = []
      for (const a of allocations) {
        if (a.points <= 0) continue
        const receiver = pool.find((c) => c.id === a.toId)!
        pushEntry(giver, 'Transfer Out', -a.points, `Transfer to ${receiver.name}`)
        pushEntry(receiver, 'Transfer In', a.points, `Transfer from ${giver.name}`)
        if (CAN_REDEEM[receiver.subtype]) autoRedeem(receiver)
        lines.push({ name: receiver.name, points: a.points })
      }
      setDistributor(next.distributor)
      setRetailers(next.retailers)
      setInfluencers(next.influencers)
      const total = lines.reduce((s, l) => s + l.points, 0)
      const downstream = giver.subtype === 'Distributor' ? 'retailers' : 'influencers'
      return {
        headline: `${total.toLocaleString('en-IN')} points transferred`,
        sub:
          lines.length === 1
            ? `Sent to ${lines[0].name}. They'll see it in their wallet instantly.`
            : `Sent to your ${downstream}. They can pass these on${
                downstream === 'retailers' ? ' to influencers' : ''
              }.`,
        lines,
      }
    }

    const scanCoupon: DemoCtx['scanCoupon'] = (serialRaw, scannerId, mode) => {
      const serial = serialRaw.trim().toUpperCase()
      const nextCoupons = clone(coupons)
      const coupon = nextCoupons.find((c) => c.serial === serial)

      // Rule: serial must be in Sakarni's uploaded master
      if (!coupon) {
        return {
          ok: false,
          mode,
          error: `Serial ${serial} is not in the coupon master. Check the code and try again.`,
        }
      }
      // Rule: one claim per serial, by either side
      if (coupon.claimedBy) {
        return {
          ok: false,
          mode,
          error: `This coupon was already claimed.`,
          firstClaim: { name: coupon.claimedByName ?? 'another user', on: coupon.claimedOn ?? '' },
        }
      }

      if (mode === 'influencer') {
        const next = clone(influencers)
        const inf = next.find((c) => c.id === scannerId)!
        pushEntry(inf, 'Coupon', coupon.points, `Coupon scan · ${serial}`)
        const held = !inf.bank
        let redeemed = false
        let redeemLine: string | undefined
        if (!held && inf.points >= REDEEM_THRESHOLD) {
          redeemed = true
          redeemLine = `You've crossed ${REDEEM_THRESHOLD.toLocaleString(
            'en-IN',
          )} points — ₹${REDEEM_RUPEES.toLocaleString(
            'en-IN',
          )} has been auto-redeemed to your bank account within 24 hours.`
          autoRedeem(inf)
        }
        coupon.claimedBy = inf.id
        coupon.claimedByName = inf.name
        coupon.claimedOn = TODAY
        setInfluencers(next)
        setCoupons(nextCoupons)
        return {
          ok: true,
          mode,
          amountPts: coupon.points,
          scanLine: `${coupon.points} points added to your wallet.`,
          redeemed,
          redeemLine,
          heldForBank: held,
        }
      }

      // mode === 'dealer' — points stay with the dealer; influencer gets cash
      const next = clone(retailers)
      const dealer = next.find((c) => c.id === scannerId)!
      const inf = influencers.find((c) => c.id === params?.influencerId)
      const influencerName = inf?.name ?? 'the influencer'
      pushEntry(dealer, 'Coupon', coupon.points, `Coupon scan · ${serial} (for ${influencerName})`)
      const creditAmount = Math.round(coupon.value * (1 + DEALER_HANDLING))
      coupon.claimedBy = dealer.id
      coupon.claimedByName = dealer.name
      coupon.claimedOn = TODAY
      setRetailers(next)
      setCoupons(nextCoupons)
      const totalCredit = 2150 + creditAmount // seeded running total for the demo
      return {
        ok: true,
        mode,
        influencerName,
        couponValue: coupon.value,
        scanLine: `₹${coupon.value} coupon scanned for ${influencerName}.`,
        payLine: `Pay ₹${coupon.value} in cash to ${influencerName}.`,
        creditLine: `You'll receive ₹${creditAmount} as a credit note (₹${coupon.value} + 10%) in your account.`,
        creditTotalLine: `Total credit notes so far: ₹${totalCredit.toLocaleString('en-IN')}`,
      }
    }

    return {
      role,
      screen,
      params,
      distributor,
      retailers,
      influencers,
      retailerMe,
      influencerMe,
      activeInfluencerId,
      setActiveInfluencer: setActiveInfluencerId,
      coupons,
      setRole: (r) => {
        setRoleState(r)
        setScreen('home')
        setParams(null)
      },
      go: (s, p = null) => {
        setScreen(s)
        setParams(p)
      },
      home: () => {
        setScreen('home')
        setParams(null)
      },
      transfer,
      scanCoupon,
      canRedeem: (c) => CAN_REDEEM[c.subtype],
    }
  }, [role, screen, params, distributor, retailers, influencers, coupons, retailerMe, influencerMe, activeInfluencerId])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
