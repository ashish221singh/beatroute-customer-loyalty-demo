import { Home as HomeIcon, ListChecks, ScanLine, Wallet, Landmark, ChevronsUpDown, Check } from 'lucide-react'
import { useState } from 'react'
import { useDemo } from '../state'
import { AppFrame, Header, Scroll, BottomNav, type NavTab } from '../components/Shell'
import { Button } from '../components/ui/button'
import {
  money,
  pts,
  LedgerList,
  ScanView,
  ScanResultView,
} from './common'
import { REDEEM_RUPEES, TDS_RATE } from '../data/loyalty'

export function InfluencerApp() {
  const { screen } = useDemo()
  if (screen === 'ledger') return <Ledger />
  if (screen === 'scanning') return <Scanning />
  if (screen === 'scanResult') return <ScanDone />
  if (screen === 'redeem') return <Redemptions />
  if (screen === 'bank') return <Bank />
  return <Home />
}

function tabs(go: (s: string) => void, home: () => void): NavTab[] {
  return [
    { key: 'Home', label: 'Home', icon: <HomeIcon className="h-5 w-5" />, onClick: home },
    { key: 'Ledger', label: 'Ledger', icon: <ListChecks className="h-5 w-5" />, onClick: () => go('ledger') },
    { key: 'Scan', label: 'Scan', icon: <ScanLine className="h-6 w-6" />, center: true, onClick: () => go('scanning') },
    { key: 'Redeem', label: 'Redeemed', icon: <Wallet className="h-5 w-5" />, onClick: () => go('redeem') },
    { key: 'Bank', label: 'Account', icon: <Landmark className="h-5 w-5" />, onClick: () => go('bank') },
  ]
}

function PersonaSwitch() {
  const { influencers, activeInfluencerId, setActiveInfluencer } = useDemo()
  const [open, setOpen] = useState(false)
  const me = influencers.find((i) => i.id === activeInfluencerId)!
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-xs text-muted-foreground border border-border rounded-full px-2.5 py-1"
      >
        {me.name.split(' ')[0]}
        <ChevronsUpDown className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-56 rounded-xl border border-border bg-popover shadow-lg z-40 p-1">
          {influencers.map((i) => (
            <button
              key={i.id}
              onClick={() => {
                setActiveInfluencer(i.id)
                setOpen(false)
              }}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left hover:bg-accent text-sm"
            >
              <span className="flex-1">
                {i.name}
                <span className="block text-[11px] text-muted-foreground">
                  {i.bank ? 'Registered · bank ••' + i.bank.acctLast4 : 'New · no bank yet'}
                </span>
              </span>
              {i.id === activeInfluencerId && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Home() {
  const { influencerMe, go, home, setRole } = useDemo()
  const me = influencerMe
  const redeemedCount = me.ledger.filter((e) => e.type === 'Redeemed').length
  const redeemedRupees = redeemedCount * REDEEM_RUPEES
  const toNext = Math.max(0, 1000 - (me.points % 1000))

  return (
    <AppFrame>
      <Header title="Home" onMenu={() => setRole(null)} right={<PersonaSwitch />} />
      <Scroll className="p-4 md:p-6 space-y-4 md:max-w-5xl">
        <div>
          <div className="text-sm text-muted-foreground">{me.name}</div>
          <div className="text-xs text-muted-foreground">
            {me.subtype} · {me.area}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
        {/* Points card */}
        <div className="rounded-2xl border border-border p-4">
          <div className="text-xs text-muted-foreground">Points received from Retailers</div>
          <div className="text-3xl font-semibold mt-1">{me.points.toLocaleString('en-IN')}</div>
          <div className="text-xs text-muted-foreground mt-1">
            Every 1,000 points is auto-redeemed as {money(REDEEM_RUPEES)} to your bank account.
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${((1000 - toNext) / 1000) * 100}%`, background: '#F78220' }}
            />
          </div>
          <div className="text-[11px] text-muted-foreground mt-1">{toNext} pts to your next ₹3,000</div>
        </div>

        {/* Money card */}
        <div className="rounded-2xl p-4 text-white" style={{ background: '#F78220' }}>
          <div className="text-xs opacity-90">Redeemed to your bank (this year)</div>
          <div className="text-3xl font-semibold mt-1">{money(redeemedRupees)}</div>
          <div className="text-xs opacity-90 mt-1">
            {me.bank
              ? `Auto-redeemed ₹250 at a time to ••${me.bank.acctLast4}.`
              : 'Add bank details to release your held payouts.'}
          </div>
        </div>

        </div>

        <Button className="w-full h-12 md:w-auto md:px-8" onClick={() => go('scanning')}>
          <ScanLine className="h-5 w-5" /> Scan coupon
        </Button>

        {!me.bank && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm flex gap-2">
            <Landmark className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <span>
              Your payouts are on hold until you add bank details. Sakarni will call you to collect
              them.{' '}
              <button onClick={() => go('bank')} className="underline font-medium">
                Add now
              </button>
            </span>
          </div>
        )}
      </Scroll>
      <BottomNav tabs={tabs(go, home)} active="Home" />
    </AppFrame>
  )
}

function Scanning() {
  const { influencerMe, scanCoupon, go } = useDemo()
  return (
    <AppFrame>
      <Header title="Scan Coupon" onBack={() => go('home')} />
      <Scroll>
        <ScanView
          heading="Scanning coupon"
          hint="Open the pack and point your camera at the coupon printed inside."
          readingLabel="Reading your coupon…"
          onSubmit={(serial) => {
            const r = scanCoupon(serial, influencerMe.id, 'influencer')
            go('scanResult', r)
          }}
        />
      </Scroll>
    </AppFrame>
  )
}

function ScanDone() {
  const { params, home } = useDemo()
  return (
    <AppFrame>
      <Header title="Scan Coupon" />
      <Scroll>
        <ScanResultView r={params} onDone={home} />
      </Scroll>
    </AppFrame>
  )
}

function Ledger() {
  const { influencerMe, home } = useDemo()
  return (
    <AppFrame>
      <Header title="Points ledger" onBack={home} />
      <Scroll className="p-4">
        <p className="text-xs text-muted-foreground mb-2">
          Every credit and debit, with the same remarks you see in BeatRoute.
        </p>
        <LedgerList entries={influencerMe.ledger} />
      </Scroll>
    </AppFrame>
  )
}

function Redemptions() {
  const { influencerMe, home } = useDemo()
  const me = influencerMe
  const redeemed = me.ledger.filter((e) => e.type === 'Redeemed')
  const payout = redeemed.length * REDEEM_RUPEES
  const tds = Math.round(payout * TDS_RATE)

  return (
    <AppFrame>
      <Header title="Redemptions & TDS" onBack={home} />
      <Scroll className="p-4 space-y-4">
        <div className="rounded-2xl border border-border p-4">
          <div className="text-sm font-medium mb-2">Financial year 2026–27</div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-lg font-semibold">{money(payout)}</div>
              <div className="text-[11px] text-muted-foreground">Total payout</div>
            </div>
            <div>
              <div className="text-lg font-semibold">{money(tds)}</div>
              <div className="text-[11px] text-muted-foreground">TDS deducted</div>
            </div>
            <div>
              <div className="text-lg font-semibold">{money(payout - tds)}</div>
              <div className="text-[11px] text-muted-foreground">Net to bank</div>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">
            TDS is deducted on every payout from the first. Sakarni deposits and files it.
          </p>
        </div>

        <div>
          <div className="text-sm font-medium mb-1">Redemption history</div>
          {redeemed.length ? (
            <ul className="divide-y divide-border">
              {redeemed.map((e) => (
                <li key={e.id} className="py-3 flex items-center justify-between">
                  <div className="text-sm">{e.remark}</div>
                  <div className="text-xs text-muted-foreground">{e.ts}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No redemptions yet. Cross 1,000 points to auto-redeem ₹3,000.
            </p>
          )}
        </div>
      </Scroll>
    </AppFrame>
  )
}

function Bank() {
  const { influencerMe, home } = useDemo()
  const me = influencerMe
  return (
    <AppFrame>
      <Header title="Bank details" onBack={home} />
      <Scroll className="p-4 space-y-4">
        {me.bank ? (
          <div className="rounded-2xl border border-border p-4 flex items-center gap-3">
            <span className="h-10 w-10 grid place-items-center rounded-xl bg-accent">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <div className="font-medium">Savings account ••{me.bank.acctLast4}</div>
              <div className="text-xs text-muted-foreground">
                Verified · payouts auto-credited here
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
            <div className="font-medium text-amber-800">No bank details yet</div>
            <p className="text-sm text-amber-800/80">
              {pts(me.points)} worth of coupon points are earning, but payouts are held in Sakarni's
              escrow until your account is added. You're on Sakarni's call list.
            </p>
            <Button className="w-full">Add bank account</Button>
          </div>
        )}
      </Scroll>
    </AppFrame>
  )
}
