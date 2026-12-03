import { Truck, Store, HardHat, ChevronRight } from 'lucide-react'
import { useDemo, type Role } from '../state'

const ROLES: { key: Role; title: string; desc: string; icon: typeof Truck }[] = [
  {
    key: 'distributor',
    title: 'Distributor',
    desc: 'Receive points from Lloyds, pass them to retailers.',
    icon: Truck,
  },
  {
    key: 'retailer',
    title: 'Retailer / Dealer',
    desc: 'Pass points to influencers, and scan coupons at the counter.',
    icon: Store,
  },
  {
    key: 'influencer',
    title: 'Influencer',
    desc: 'Earn points on every coupon — 1,000 points auto-redeems as ₹3,000.',
    icon: HardHat,
  },
]

export function RoleSelect() {
  const { setRole } = useDemo()
  return (
    <div className="flex-1 flex flex-col p-6 pt-14">
      <div className="mb-8">
        <div
          className="inline-grid place-items-center h-12 w-12 rounded-2xl text-white font-semibold mb-4"
          style={{ background: '#F78220' }}
        >
          B
        </div>
        <h1 className="text-2xl font-semibold">Bandhan</h1>
        <p className="text-muted-foreground mt-1">
          Lloyds loyalty programme. Tap a role to preview its app.
        </p>
      </div>

      <div className="space-y-3">
        {ROLES.map((r) => {
          const Icon = r.icon
          return (
            <button
              key={r.key}
              onClick={() => setRole(r.key)}
              className="w-full flex items-center gap-4 p-4 rounded-2xl border border-border bg-card text-left hover:bg-accent/40 active:scale-[0.99] transition"
            >
              <span className="h-11 w-11 shrink-0 grid place-items-center rounded-xl bg-accent">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-medium">{r.title}</span>
                <span className="block text-sm text-muted-foreground">{r.desc}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
            </button>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center mt-auto pt-8">
        Demo · mock data · Poppins / Sales Team App components
      </p>
    </div>
  )
}
