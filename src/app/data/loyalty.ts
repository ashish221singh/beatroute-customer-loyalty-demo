// ============================================================================
// Mock data for the Sakarni / Lloyds loyalty demo.
// Three roles (Distributor → Dealer/Retailer → Influencer) + coupon serials.
// All figures match the reference design concept: 1,000 pts = ₹3,000, ₹250 batch.
// ============================================================================

export type Subtype = 'Distributor' | 'Dealer' | 'Contractor' | 'Mason' | 'Painter'

// The ONE new setting (Trade Promotion → Miscellaneous configuration):
// which subtypes can REDEEM points to cash. Everyone else can only transfer.
export const CAN_REDEEM: Record<Subtype, boolean> = {
  Distributor: false,
  Dealer: false,
  Contractor: true,
  Mason: true,
  Painter: true,
}

export const POINTS_PER_RUPEE = 1000 / 3000 // 1,000 pts = ₹3,000
export const REDEEM_THRESHOLD = 1000 // auto-redeem once balance crosses this
export const REDEEM_RUPEES = 3000
export const TDS_RATE = 0.05 // shown on every influencer payout, from the first
export const DEALER_HANDLING = 0.1 // credit note = coupon value + 10%

export type LedgerType =
  | 'Earned' // scheme credit (distributor dispatch)
  | 'Transfer In'
  | 'Transfer Out'
  | 'Coupon' // coupon scan credit
  | 'Redeemed' // points → cash
  | 'TDS'

export interface LedgerEntry {
  id: string
  ts: string // human date, e.g. "16 Nov"
  type: LedgerType
  points: number // +credit / −debit
  remark: string
  balanceAfter: number
}

export interface Bank {
  acctLast4: string
}

export interface Customer {
  id: string
  name: string
  subtype: Subtype
  area: string
  phone: string
  avatar: string // initials
  associatedTo?: string // id of the customer directly upstream
  points: number
  sellout?: number // for retailers, used by proportionate split
  bank: Bank | null // null = new influencer, payout held
  ledger: LedgerEntry[]
}

export interface CouponSerial {
  serial: string
  value: number // cash value in ₹
  points: number
  claimedBy: string | null // customer id
  claimedByName?: string
  claimedOn?: string
}

let _seq = 100
export const nextId = () => `L${++_seq}`

function entry(
  ts: string,
  type: LedgerType,
  points: number,
  remark: string,
  balanceAfter: number,
): LedgerEntry {
  return { id: nextId(), ts, type, points, remark, balanceAfter }
}

// ---- Distributor -----------------------------------------------------------
export const DISTRIBUTOR: Customer = {
  id: 'dist-1',
  name: 'Lloyds Distributors — Pune',
  subtype: 'Distributor',
  area: 'Pune',
  phone: '98220 10101',
  avatar: 'LD',
  points: 2300,
  bank: null,
  ledger: [
    entry('16 Nov', 'Earned', 1200, 'Points on dispatch · Invoice #DS-9921', 2300),
    entry('12 Nov', 'Earned', 1100, 'Points on dispatch · Invoice #DS-9847', 1100),
  ],
}

// ---- Retailers (mapped to the distributor) ---------------------------------
export const RETAILERS: Customer[] = [
  mkRetailer('ret-1', 'RK Hardware', 'Kothrud', 'RK', 840000, 450, true),
  mkRetailer('ret-2', 'Shree Traders', 'Baner', 'ST', 610000, 0, false),
  mkRetailer('ret-3', 'Ganesh Building Mart', 'Hadapsar', 'GB', 395000, 0, false),
  mkRetailer('ret-4', 'Om Sai Hardware', 'Wakad', 'OS', 280000, 0, false),
]

function mkRetailer(
  id: string,
  name: string,
  area: string,
  avatar: string,
  sellout: number,
  points: number,
  seeded: boolean,
): Customer {
  return {
    id,
    name,
    subtype: 'Dealer',
    area,
    phone: '99000 0' + id.slice(-1) + '000',
    avatar,
    associatedTo: 'dist-1',
    points,
    sellout,
    bank: null,
    ledger: seeded
      ? [entry('14 Nov', 'Transfer In', 450, 'Transfer from Lloyds Distributors — Pune', 450)]
      : [],
  }
}

// The logged-in retailer persona for the Retailer app
export const RETAILER_ME = RETAILERS[0]

// ---- Influencers (masons/contractors, mapped to the retailer) --------------
export const INFLUENCERS: Customer[] = [
  mkInfluencer('inf-1', 'Ramesh Kumar', 'Contractor', 'Kothrud', 'RK', 760, { acctLast4: '4521' }, [
    entry('23 Aug', 'Coupon', 150, 'Coupon scan · SKR-1180-441', 760),
    entry('20 Aug', 'Transfer In', 610, 'Transfer from RK Hardware', 610),
  ]),
  mkInfluencer('inf-2', 'Sunita Devi', 'Painter', 'Baner', 'SD', 430, { acctLast4: '8890' }, [
    entry('21 Aug', 'Coupon', 150, 'Coupon scan · SKR-1180-205', 430),
    entry('18 Aug', 'Transfer In', 280, 'Transfer from RK Hardware', 280),
  ]),
  // New influencer — no bank details yet → payouts are HELD (B2)
  mkInfluencer('inf-3', 'Imran Shaikh', 'Mason', 'Hadapsar', 'IS', 300, null, [
    entry('22 Aug', 'Coupon', 300, 'Coupon scan · SKR-1180-770 (payout held)', 300),
  ]),
  mkInfluencer('inf-4', 'Vijay More', 'Contractor', 'Wakad', 'VM', 0, { acctLast4: '1174' }, []),
]

function mkInfluencer(
  id: string,
  name: string,
  subtype: Subtype,
  area: string,
  avatar: string,
  points: number,
  bank: Bank | null,
  ledger: LedgerEntry[],
): Customer {
  return {
    id,
    name,
    subtype,
    area,
    phone: '90000 0' + id.slice(-1) + '000',
    avatar,
    associatedTo: 'ret-1',
    points,
    bank,
    ledger,
  }
}

// The logged-in influencer persona for the Influencer app
export const INFLUENCER_ME = INFLUENCERS[0]

// ---- Coupon serial master (uploaded by Sakarni) ----------------------------
// One scheme on Purchase Tertiary covers dealer + influencer, so a serial is
// claimed once by EITHER side. Some are pre-claimed (repeat-scan demo).
export const COUPON_MASTER: CouponSerial[] = [
  { serial: 'SKR-4471-902', value: 500, points: 150, claimedBy: null },
  { serial: 'SKR-4471-903', value: 500, points: 150, claimedBy: null },
  { serial: 'SKR-5520-118', value: 250, points: 75, claimedBy: null },
  { serial: 'SKR-6610-540', value: 1000, points: 300, claimedBy: null },
  // Already claimed → repeat scan must be rejected, showing first claim
  {
    serial: 'SKR-1180-441',
    value: 500,
    points: 150,
    claimedBy: 'inf-1',
    claimedByName: 'Ramesh Kumar',
    claimedOn: '23 Aug',
  },
]

export const money = (n: number) =>
  '₹' + Math.round(n).toLocaleString('en-IN')
export const pts = (n: number) => n.toLocaleString('en-IN') + ' pts'
