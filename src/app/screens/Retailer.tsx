import { useState } from 'react'
import { Home as HomeIcon, Receipt, ScanLine, Gift, FileText, ListChecks, X } from 'lucide-react'
import { useDemo } from '../state'
import { AppFrame, Header, Scroll, Footer, BottomNav, type NavTab } from '../components/Shell'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import {
  pts,
  BalanceCard,
  InfluencerRow,
  SearchBox,
  LedgerList,
  ScanView,
  ScanResultView,
  TransferSuccessView,
} from './common'

export function RetailerApp() {
  const { screen } = useDemo()
  if (screen === 'selectInfluencers') return <SelectInfluencers />
  if (screen === 'splitInfluencers') return <SplitInfluencers />
  if (screen === 'transferSuccess') return <TransferDone />
  if (screen === 'scanSelect') return <ScanSelect />
  if (screen === 'scanning') return <Scanning />
  if (screen === 'scanResult') return <ScanDone />
  if (screen === 'ledger') return <Ledger />
  return <Home />
}

function navTabs(go: (s: string) => void, home: () => void): NavTab[] {
  return [
    { key: 'Home', label: 'Home', icon: <HomeIcon className="h-5 w-5" />, onClick: home },
    { key: 'Orders', label: 'Orders', icon: <Receipt className="h-5 w-5" />, onClick: () => go('ledger') },
    { key: 'Scan', label: 'Scan', icon: <ScanLine className="h-6 w-6" />, center: true, onClick: () => go('scanSelect') },
    { key: 'Rewards', label: 'Rewards', icon: <Gift className="h-5 w-5" />, onClick: () => go('ledger') },
    { key: 'SOA', label: 'SOA', icon: <FileText className="h-5 w-5" />, onClick: () => go('ledger') },
  ]
}

function Home() {
  const { retailerMe, influencers, go, home, setRole } = useDemo()
  const [popup, setPopup] = useState(retailerMe.points > 0)
  const mine = influencers.filter((i) => i.associatedTo === retailerMe.id)

  return (
    <AppFrame>
      <Header title="Home" onMenu={() => setRole(null)} />
      <Scroll className="p-4 space-y-4">
        <div>
          <div className="text-sm text-muted-foreground">{retailerMe.name}</div>
          <div className="text-xs text-muted-foreground">Retailer (RT) · {retailerMe.area}</div>
        </div>

        <div className="rounded-2xl p-4 text-white" style={{ background: '#F78220' }}>
          <div className="text-xs opacity-90">Your Wallet</div>
          <div className="text-3xl font-semibold mt-1">{pts(retailerMe.points)}</div>
          <div className="text-xs opacity-90 mt-1">Points received from Lloyds Distributors</div>
        </div>

        <Button
          className="w-full h-12"
          disabled={retailerMe.points <= 0}
          onClick={() => go('selectInfluencers')}
        >
          Transfer points to influencers
        </Button>

        <div className="rounded-2xl border border-border p-4" style={{ background: '#FFF8F0' }}>
          <div className="text-sm font-medium">EARN 2X REWARD POINTS THIS WEEK</div>
          <div className="text-xs text-muted-foreground mt-0.5">
            On every Halo Majestic order above ₹25,000.
          </div>
        </div>

        <button
          onClick={() => go('ledger')}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground justify-center py-1"
        >
          <ListChecks className="h-4 w-4" /> View points ledger
        </button>

        <div>
          <div className="text-sm font-medium mb-1">Your influencers</div>
          <div className="space-y-2">
            {mine.map((i) => (
              <InfluencerRow
                key={i.id}
                c={i}
                right={<span className="text-sm text-muted-foreground">{pts(i.points)}</span>}
              />
            ))}
          </div>
        </div>
      </Scroll>

      <BottomNav tabs={navTabs(go, home)} active="Home" />

      {popup && (
        <div className="absolute inset-0 z-30 grid place-items-center p-6" onClick={() => setPopup(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="relative bg-background rounded-2xl p-5 w-full max-w-sm text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPopup(false)}
              className="absolute right-3 top-3 h-8 w-8 grid place-items-center rounded-full hover:bg-accent"
            >
              <X className="h-4 w-4" />
            </button>
            <div
              className="h-12 w-12 rounded-full grid place-items-center mx-auto text-white text-xl"
              style={{ background: '#F78220' }}
            >
              ₹
            </div>
            <div className="font-medium">
              Lloyds Distributors has sent you {pts(retailerMe.points)} reward points for your
              customers
            </div>
            <p className="text-sm text-muted-foreground">
              Pass them on to the influencers who bought from you.
            </p>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setPopup(false)}>
                Later
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setPopup(false)
                  go('selectInfluencers')
                }}
              >
                Transfer points
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppFrame>
  )
}

function SelectInfluencers() {
  const { retailerMe, influencers, go, home } = useDemo()
  const mine = influencers.filter((i) => i.associatedTo === retailerMe.id)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const shown = mine.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <AppFrame>
      <Header title="Transfer Points" onBack={home} />
      <Scroll className="p-4 space-y-4">
        <div>
          <h2 className="text-lg font-medium">Select influencers</h2>
          <p className="text-sm text-muted-foreground">
            Choose who to pass {pts(retailerMe.points)} to.
          </p>
        </div>
        <SearchBox value={q} onChange={setQ} />
        <div className="space-y-2">
          {shown.map((i) => (
            <InfluencerRow
              key={i.id}
              c={i}
              selected={sel.includes(i.id)}
              onClick={() =>
                setSel((s) => (s.includes(i.id) ? s.filter((x) => x !== i.id) : [...s, i.id]))
              }
            />
          ))}
        </div>
      </Scroll>
      <Footer>
        <Button className="w-full h-12" disabled={!sel.length} onClick={() => go('splitInfluencers', { sel })}>
          Enter points
        </Button>
      </Footer>
    </AppFrame>
  )
}

function SplitInfluencers() {
  const { retailerMe, influencers, params, transfer, go, home } = useDemo()
  const sel: string[] = params?.sel ?? []
  const chosen = influencers.filter((i) => sel.includes(i.id))
  const [vals, setVals] = useState<Record<string, string>>({})
  const allocated = Object.values(vals).reduce((s, v) => s + (parseInt(v) || 0), 0)
  const unalloc = retailerMe.points - allocated
  const valid = allocated > 0 && unalloc >= 0

  return (
    <AppFrame>
      <Header title="Transfer Points" onBack={() => go('selectInfluencers')} />
      <Scroll className="p-4 space-y-4">
        <div>
          <h2 className="text-lg font-medium">Split the points</h2>
          <p className="text-sm text-muted-foreground">
            Enter how many points each influencer should receive.
          </p>
        </div>
        <BalanceCard
          leftLabel="Wallet"
          leftValue={pts(retailerMe.points)}
          rightLabel="Unallocated"
          rightValue={pts(unalloc)}
          over={unalloc < 0}
        />
        <div className="space-y-2">
          {chosen.map((i) => (
            <div key={i.id} className="flex items-center gap-3 p-3 rounded-xl border border-border">
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{i.name}</div>
                <div className="text-xs text-muted-foreground">
                  {i.subtype} · {i.area}
                </div>
              </div>
              <Input
                inputMode="numeric"
                className="w-24 text-right"
                placeholder="0"
                value={vals[i.id] ?? ''}
                onChange={(e) =>
                  setVals((v) => ({ ...v, [i.id]: e.target.value.replace(/[^0-9]/g, '') }))
                }
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {unalloc < 0
            ? 'You have allocated more than your balance.'
            : 'Unallocated points stay in your wallet.'}
        </p>
      </Scroll>
      <Footer>
        <Button
          className="w-full h-12"
          disabled={!valid}
          onClick={() => {
            const res = transfer(
              retailerMe.id,
              chosen.map((i) => ({ toId: i.id, points: parseInt(vals[i.id] || '0') || 0 })),
            )
            go('transferSuccess', res)
          }}
        >
          Transfer {pts(allocated)}
        </Button>
      </Footer>
    </AppFrame>
  )
}

function TransferDone() {
  const { params, home } = useDemo()
  return (
    <AppFrame>
      <Header title="Transfer complete" />
      <Scroll>
        <TransferSuccessView {...params} onDone={home} />
      </Scroll>
    </AppFrame>
  )
}

function ScanSelect() {
  const { retailerMe, influencers, go, home } = useDemo()
  const mine = influencers.filter((i) => i.associatedTo === retailerMe.id)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | null>(null)
  const shown = mine.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <AppFrame>
      <Header title="Scan Coupon" onBack={home} />
      <Scroll className="p-4 space-y-4">
        <div>
          <h2 className="text-lg font-medium">Scan influencer's coupon</h2>
          <p className="text-sm text-muted-foreground">
            Pick the influencer at your counter, then scan the coupon they brought in.
          </p>
        </div>
        <SearchBox value={q} onChange={setQ} />
        <div className="space-y-2">
          {shown.map((i) => (
            <InfluencerRow key={i.id} c={i} selected={sel === i.id} onClick={() => setSel(i.id)} />
          ))}
        </div>
      </Scroll>
      <Footer>
        <Button
          className="w-full h-12"
          disabled={!sel}
          onClick={() => go('scanning', { influencerId: sel })}
        >
          Continue to scan
        </Button>
      </Footer>
    </AppFrame>
  )
}

function Scanning() {
  const { retailerMe, influencers, params, scanCoupon, go } = useDemo()
  const inf = influencers.find((i) => i.id === params?.influencerId)
  return (
    <AppFrame>
      <Header title="Scan Coupon" onBack={() => go('scanSelect')} />
      <Scroll>
        <ScanView
          heading="Scanning coupon"
          hint={`Scan the coupon ${inf?.name ?? 'the influencer'} brought in.`}
          readingLabel={`Reading ${inf?.name ?? 'the'}'s coupon…`}
          onSubmit={(serial) => {
            const r = scanCoupon(serial, retailerMe.id, 'dealer')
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
  const { retailerMe, home } = useDemo()
  return (
    <AppFrame>
      <Header title="Points ledger" onBack={home} />
      <Scroll className="p-4">
        <LedgerList entries={retailerMe.ledger} />
      </Scroll>
    </AppFrame>
  )
}
