import { useMemo, useState } from 'react'
import { Upload, Download, FileSpreadsheet, ListChecks, X } from 'lucide-react'
import { useDemo } from '../state'
import { AppFrame, Header, Scroll } from '../components/Shell'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { money, pts, BalanceCard, LedgerList, TransferSuccessView } from './common'

export function DistributorApp() {
  const d = useDemo()
  const { screen } = d
  if (screen === 'passPoints') return <ManualAllocate />
  if (screen === 'bulkUpload') return <BulkUpload />
  if (screen === 'transferSuccess') return <Success />
  if (screen === 'ledger') return <Ledger />
  return <Home />
}

function Frame({ title, onBack, children }: any) {
  return (
    <AppFrame>
      <Header
        title={title}
        onBack={onBack}
        onMenu={!onBack ? () => {} : undefined}
      />
      <Scroll>{children}</Scroll>
    </AppFrame>
  )
}

function Home() {
  const { distributor, retailers, go, setRole } = useDemo()
  const [sheet, setSheet] = useState(false)
  const recent = distributor.ledger.filter((e) => e.type === 'Transfer Out').slice(0, 5)

  return (
    <AppFrame>
      <Header title="Home" onMenu={() => setRole(null)} />
      <Scroll className="p-4 space-y-4">
        <div>
          <div className="text-sm text-muted-foreground">{distributor.name}</div>
          <div className="text-xs text-muted-foreground">Distributor · Lloyds Partner</div>
        </div>

        <BalanceCard
          leftLabel="Pool"
          leftValue={pts(distributor.points)}
          rightLabel="Retailers"
          rightValue={String(retailers.length)}
        />

        <Button className="w-full h-12" onClick={() => setSheet(true)}>
          Transfer {pts(distributor.points)}
        </Button>

        <button
          onClick={() => go('ledger')}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground justify-center py-1"
        >
          <ListChecks className="h-4 w-4" /> View points ledger
        </button>

        <div>
          <div className="text-sm font-medium mb-1">Recent transfers</div>
          {recent.length ? (
            <ul className="divide-y divide-border">
              {recent.map((e) => (
                <li key={e.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-sm">{e.remark.replace('Transfer to ', '')}</div>
                    <div className="text-xs text-muted-foreground">{e.ts}</div>
                  </div>
                  <div className="text-sm font-semibold text-foreground">{e.points} pts</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No transfers yet.</p>
          )}
        </div>
      </Scroll>

      {sheet && <ChoiceSheet onClose={() => setSheet(false)} />}
    </AppFrame>
  )
}

function ChoiceSheet({ onClose }: { onClose: () => void }) {
  const { go, distributor } = useDemo()
  return (
    <div className="absolute inset-0 z-30 flex items-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative w-full bg-background rounded-t-2xl p-4 pb-6 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="font-medium">Pass {pts(distributor.points)} to retailers</div>
            <div className="text-sm text-muted-foreground">Choose how you want to allocate.</div>
          </div>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-full hover:bg-accent">
            <X className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={() => go('bulkUpload')}
          className="w-full flex items-start gap-3 p-3 rounded-xl border border-border text-left hover:bg-accent/40"
        >
          <FileSpreadsheet className="h-5 w-5 mt-0.5" />
          <span>
            <span className="flex items-center gap-2 font-medium">
              Upload sellout sheet (XLS)
              <span
                className="text-[10px] px-1.5 py-0.5 rounded text-white"
                style={{ background: '#F78220' }}
              >
                RECOMMENDED
              </span>
            </span>
            <span className="block text-sm text-muted-foreground">
              Points are split in proportion to each retailer's sellout, automatically.
            </span>
          </span>
        </button>
        <button
          onClick={() => go('passPoints')}
          className="w-full flex items-start gap-3 p-3 rounded-xl border border-border text-left hover:bg-accent/40"
        >
          <ListChecks className="h-5 w-5 mt-0.5" />
          <span>
            <span className="block font-medium">Allocate manually</span>
            <span className="block text-sm text-muted-foreground">
              Pick retailers and type the points for each.
            </span>
          </span>
        </button>
      </div>
    </div>
  )
}

function ManualAllocate() {
  const { distributor, retailers, transfer, go, home } = useDemo()
  const [vals, setVals] = useState<Record<string, string>>({})
  const allocated = Object.values(vals).reduce((s, v) => s + (parseInt(v) || 0), 0)
  const unalloc = distributor.points - allocated
  const valid = allocated > 0 && unalloc >= 0

  return (
    <Frame title="Pass Points" onBack={home}>
      <div className="p-4 space-y-4">
        <div>
          <h2 className="text-lg font-medium">Allocate manually</h2>
          <p className="text-sm text-muted-foreground">Type points for each retailer you sell to.</p>
        </div>
        <BalanceCard
          leftLabel="Pool"
          leftValue={pts(distributor.points)}
          rightLabel="Unallocated"
          rightValue={pts(unalloc)}
          over={unalloc < 0}
        />
        <div className="space-y-2">
          {retailers.map((r) => (
            <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl border border-border">
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{r.name}</div>
                <div className="text-xs text-muted-foreground">
                  {r.area} · {money(r.sellout || 0)} sellout
                </div>
              </div>
              <Input
                inputMode="numeric"
                className="w-24 text-right"
                placeholder="0"
                value={vals[r.id] ?? ''}
                onChange={(e) =>
                  setVals((v) => ({ ...v, [r.id]: e.target.value.replace(/[^0-9]/g, '') }))
                }
              />
            </div>
          ))}
        </div>
      </div>
      <div className="p-4 border-t border-border">
        <Button
          className="w-full h-12"
          disabled={!valid}
          onClick={() => {
            const res = transfer(
              distributor.id,
              retailers.map((r) => ({ toId: r.id, points: parseInt(vals[r.id] || '0') || 0 })),
            )
            go('transferSuccess', res)
          }}
        >
          Transfer {pts(allocated)}
        </Button>
      </div>
    </Frame>
  )
}

function BulkUpload() {
  const { distributor, retailers, transfer, go, home } = useDemo()
  const [ready, setReady] = useState(false)

  const split = useMemo(() => {
    const totalSellout = retailers.reduce((s, r) => s + (r.sellout || 0), 0) || 1
    let left = distributor.points
    return retailers.map((r, i) => {
      const share =
        i === retailers.length - 1
          ? left
          : Math.round((distributor.points * (r.sellout || 0)) / totalSellout)
      left -= share
      return { toId: r.id, name: r.name, points: share }
    })
  }, [distributor.points, retailers])

  return (
    <Frame title="Bulk Upload" onBack={home}>
      <div className="p-4 space-y-4">
        <div>
          <h2 className="text-lg font-medium">Upload sellout sheet</h2>
          <p className="text-sm text-muted-foreground">
            Retailer-wise sellout for the period. XLS or CSV.
          </p>
        </div>
        <Button variant="outline" className="w-full">
          <Download className="h-4 w-4" /> Download blank template (.csv)
        </Button>
        <button
          onClick={() => setReady(true)}
          className="w-full rounded-xl border-2 border-dashed border-border p-8 grid place-items-center gap-2 text-center hover:bg-accent/30"
          style={{ background: ready ? '#FFF3E6' : undefined }}
        >
          <Upload className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm font-medium">
            {ready ? 'sellout_oct.csv uploaded ✓' : 'Click to upload sellout sheet'}
          </span>
          <span className="text-xs text-muted-foreground">
            {ready ? '4 retailers matched' : '.xls or .csv, retailer-wise'}
          </span>
        </button>

        {ready && (
          <div className="rounded-xl border border-border divide-y divide-border">
            <div className="px-3 py-2 text-xs text-muted-foreground">Proposed split (by sellout)</div>
            {split.map((s) => (
              <div key={s.toId} className="flex items-center justify-between px-3 py-2.5">
                <span className="text-sm">{s.name}</span>
                <span className="text-sm font-semibold">{pts(s.points)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-4 border-t border-border">
        <Button
          className="w-full h-12"
          disabled={!ready}
          onClick={() => {
            const res = transfer(distributor.id, split.map((s) => ({ toId: s.toId, points: s.points })))
            go('transferSuccess', res)
          }}
        >
          Allocate automatically
        </Button>
      </div>
    </Frame>
  )
}

function Success() {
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

function Ledger() {
  const { distributor, home } = useDemo()
  return (
    <Frame title="Points ledger" onBack={home}>
      <div className="p-4">
        <LedgerList entries={distributor.ledger} />
      </div>
    </Frame>
  )
}
