import type { ReactNode } from 'react'
import { Check, Search, QrCode, AlertTriangle, Landmark } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'motion/react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { cn } from '../components/ui/utils'
import { money, pts, type Customer, type LedgerEntry } from '../data/loyalty'
import type { ScanResult } from '../state'

const ORANGE = '#F78220'

export function Avatar({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={cn(
        'shrink-0 grid place-items-center rounded-full bg-accent text-accent-foreground text-sm font-medium h-10 w-10',
        className,
      )}
    >
      {text}
    </span>
  )
}

// Dark "pool / wallet" card used across transfer flows
export function BalanceCard({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
  over,
}: {
  leftLabel: string
  leftValue: string
  rightLabel: string
  rightValue: string
  over?: boolean
}) {
  return (
    <div className="rounded-2xl bg-primary text-primary-foreground p-4 flex items-center justify-between">
      <div>
        <div className="text-xs opacity-70">{leftLabel}</div>
        <div className="text-2xl font-semibold mt-0.5">{leftValue}</div>
      </div>
      <div className="text-right">
        <div className="text-xs opacity-70">{rightLabel}</div>
        <div className={cn('text-2xl font-semibold mt-0.5', over && 'text-red-400')}>{rightValue}</div>
      </div>
    </div>
  )
}

export function InfluencerRow({
  c,
  selected,
  onClick,
  right,
}: {
  c: Customer
  selected?: boolean
  onClick?: () => void
  right?: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl border text-left transition',
        selected ? 'border-[color:var(--o)] bg-accent/40' : 'border-border hover:bg-accent/30',
      )}
      style={{ ['--o' as any]: ORANGE }}
    >
      <Avatar text={c.avatar} />
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{c.name}</div>
        <div className="text-xs text-muted-foreground truncate">
          {c.subtype} · {c.area}
        </div>
      </div>
      {right ??
        (onClick && (
          <span
            className={cn(
              'h-5 w-5 rounded-full border grid place-items-center',
              selected ? 'bg-[color:var(--o)] border-[color:var(--o)]' : 'border-muted-foreground/40',
            )}
            style={{ ['--o' as any]: ORANGE }}
          >
            {selected && <Check className="h-3 w-3 text-white" />}
          </span>
        ))}
    </button>
  )
}

export function SearchBox({
  value,
  onChange,
  placeholder = 'Search influencer',
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9"
      />
    </div>
  )
}

const typeColor: Record<string, string> = {
  Earned: 'text-emerald-600',
  'Transfer In': 'text-emerald-600',
  Coupon: 'text-emerald-600',
  'Transfer Out': 'text-foreground',
  Redeemed: 'text-foreground',
  TDS: 'text-muted-foreground',
}

export function LedgerList({ entries }: { entries: LedgerEntry[] }) {
  if (!entries.length)
    return <div className="text-sm text-muted-foreground text-center py-10">No activity yet.</div>
  return (
    <ul className="divide-y divide-border">
      {entries.map((e) => (
        <li key={e.id} className="py-3 flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{e.remark}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {e.ts} · {e.type}
            </div>
          </div>
          <div className="text-right">
            {e.points !== 0 && (
              <div className={cn('text-sm font-semibold', typeColor[e.type])}>
                {e.points > 0 ? '+' : ''}
                {e.points.toLocaleString('en-IN')}
              </div>
            )}
            <div className="text-[11px] text-muted-foreground mt-0.5">bal {e.balanceAfter.toLocaleString('en-IN')}</div>
          </div>
        </li>
      ))}
    </ul>
  )
}

// Animated scan screen. Calls onResult after the fake read completes.
export function ScanView({
  heading,
  hint,
  readingLabel,
  onSubmit,
}: {
  heading: string
  hint: string
  readingLabel: string
  onSubmit: (serial: string) => void
}) {
  const [manual, setManual] = useState(false)
  const [code, setCode] = useState('')
  // suggest valid serials for the demo
  return (
    <div className="p-4 space-y-4">
      <div>
        <h2 className="text-lg font-medium">{heading}</h2>
        <p className="text-sm text-muted-foreground mt-1">{hint}</p>
      </div>

      <div className="relative rounded-2xl overflow-hidden bg-[#1c2126] h-[320px] grid place-items-center">
        <motion.div
          className="absolute left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_2px_rgba(251,191,36,0.6)]"
          animate={{ top: ['18%', '82%', '18%'] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute inset-6 rounded-xl border border-white/20" />
        <div className="flex flex-col items-center gap-3 text-white/70">
          <QrCode className="h-16 w-16" />
          <span className="text-sm">{readingLabel}</span>
        </div>
      </div>

      {!manual ? (
        <Button variant="outline" className="w-full" onClick={() => setManual(true)}>
          Can't scan? Enter coupon code manually
        </Button>
      ) : (
        <div className="space-y-2">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. SKR-4471-902"
            autoFocus
          />
          <Button className="w-full" disabled={!code.trim()} onClick={() => onSubmit(code)}>
            Submit code
          </Button>
        </div>
      )}

      {/* Demo helper: quick-pick serials so the flow is testable without a camera */}
      <div className="rounded-xl bg-muted/50 p-3">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-2">
          Demo — tap a serial to simulate a scan
        </div>
        <div className="flex flex-wrap gap-2">
          {['SKR-4471-902', 'SKR-6610-540', 'SKR-1180-441', 'SKR-0000-000'].map((s) => (
            <button
              key={s}
              onClick={() => onSubmit(s)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-accent"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SuccessIcon() {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 16 }}
      className="h-16 w-16 rounded-full bg-emerald-100 grid place-items-center mx-auto"
    >
      <Check className="h-8 w-8 text-emerald-600" strokeWidth={3} />
    </motion.div>
  )
}

export function ScanResultView({ r, onDone }: { r: ScanResult; onDone: () => void }) {
  if (!r.ok) {
    return (
      <div className="p-6 flex flex-col items-center text-center gap-4 pt-16">
        <div className="h-16 w-16 rounded-full bg-red-100 grid place-items-center">
          <AlertTriangle className="h-8 w-8 text-red-600" />
        </div>
        <h2 className="text-lg font-medium">Scan rejected</h2>
        <p className="text-sm text-muted-foreground">{r.error}</p>
        {r.firstClaim && (
          <div className="w-full rounded-xl bg-muted/60 p-3 text-sm">
            First claimed by <span className="font-medium">{r.firstClaim.name}</span> on{' '}
            <span className="font-medium">{r.firstClaim.on}</span>.
          </div>
        )}
        <Button className="w-full mt-2" onClick={onDone}>
          Try another coupon
        </Button>
      </div>
    )
  }

  return (
    <div className="p-6 flex flex-col items-center text-center gap-4 pt-10">
      <SuccessIcon />
      <h2 className="text-lg font-medium">
        {r.mode === 'dealer' ? 'Coupon scanned' : 'Scan successful'}
      </h2>
      <p className="text-sm">{r.scanLine}</p>

      {r.mode === 'dealer' && (
        <div className="w-full rounded-xl p-4 text-left space-y-2" style={{ background: '#FFF3E6' }}>
          <div className="font-medium">{r.payLine}</div>
          <div className="text-sm text-muted-foreground">{r.creditLine}</div>
        </div>
      )}
      {r.mode === 'dealer' && (
        <div className="text-xs text-muted-foreground">{r.creditTotalLine}</div>
      )}

      {r.heldForBank && (
        <div className="w-full rounded-xl bg-amber-50 border border-amber-200 p-3 text-left text-sm flex gap-2">
          <Landmark className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <span>
            Payout held — add your bank details to release it. Sakarni will also call you to collect
            them.
          </span>
        </div>
      )}

      {r.redeemed && (
        <div className="w-full rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-left text-sm text-emerald-800">
          {r.redeemLine}
        </div>
      )}

      <Button className="w-full mt-2" onClick={onDone}>
        Done
      </Button>
    </div>
  )
}

export function TransferSuccessView({
  headline,
  sub,
  lines,
  onDone,
}: {
  headline: string
  sub: string
  lines: { name: string; points: number }[]
  onDone: () => void
}) {
  return (
    <div className="p-6 flex flex-col items-center text-center gap-4 pt-12">
      <SuccessIcon />
      <h2 className="text-xl font-medium">{headline}</h2>
      <p className="text-sm text-muted-foreground">{sub}</p>
      <div className="w-full rounded-xl border border-border divide-y divide-border mt-2">
        {lines.map((l) => (
          <div key={l.name} className="flex items-center justify-between p-3">
            <span className="text-sm">{l.name}</span>
            <span className="text-sm font-semibold text-emerald-600">
              +{pts(l.points)}
            </span>
          </div>
        ))}
      </div>
      <Button className="w-full mt-2" onClick={onDone}>
        Back to dashboard
      </Button>
    </div>
  )
}

export { money, pts, ORANGE }
