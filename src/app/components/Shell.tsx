import type { ReactNode } from 'react'
import {
  ArrowLeft,
  Menu,
  Home as HomeIcon,
  ListChecks,
  ScanLine,
  Receipt,
  Gift,
  FileText,
  Wallet,
  Landmark,
  Upload,
  LogOut,
} from 'lucide-react'
import { cn } from './ui/utils'
import { useDemo } from '../state'

const ORANGE = '#F78220'

// ---- Sidebar nav definition (desktop) --------------------------------------
interface SideItem {
  key: string
  label: string
  icon: ReactNode
  screens: string[] // which screen keys highlight this item
  onClick: () => void
}

function useSidebar(): { items: SideItem[]; roleLabel: string } | null {
  const { role, go, home } = useDemo()
  if (!role) return null
  const i = (icon: ReactNode) => icon
  if (role === 'distributor')
    return {
      roleLabel: 'Distributor',
      items: [
        { key: 'home', label: 'Home', icon: i(<HomeIcon className="h-5 w-5" />), screens: ['home'], onClick: home },
        { key: 'pass', label: 'Pass Points', icon: i(<ListChecks className="h-5 w-5" />), screens: ['passPoints'], onClick: () => go('passPoints') },
        { key: 'bulk', label: 'Bulk Upload', icon: i(<Upload className="h-5 w-5" />), screens: ['bulkUpload'], onClick: () => go('bulkUpload') },
        { key: 'ledger', label: 'Points Ledger', icon: i(<Receipt className="h-5 w-5" />), screens: ['ledger'], onClick: () => go('ledger') },
      ],
    }
  if (role === 'retailer')
    return {
      roleLabel: 'Retailer / Dealer',
      items: [
        { key: 'home', label: 'Home', icon: i(<HomeIcon className="h-5 w-5" />), screens: ['home'], onClick: home },
        { key: 'ledger', label: 'Points Ledger', icon: i(<Receipt className="h-5 w-5" />), screens: ['ledger'], onClick: () => go('ledger') },
        { key: 'scan', label: 'Scan Coupon', icon: i(<ScanLine className="h-5 w-5" />), screens: ['scanSelect', 'scanning', 'scanResult'], onClick: () => go('scanSelect') },
        { key: 'transfer', label: 'Transfer Points', icon: i(<Gift className="h-5 w-5" />), screens: ['selectInfluencers', 'splitInfluencers', 'transferSuccess'], onClick: () => go('selectInfluencers') },
      ],
    }
  return {
    roleLabel: 'Influencer',
    items: [
      { key: 'home', label: 'Home', icon: i(<HomeIcon className="h-5 w-5" />), screens: ['home'], onClick: home },
      { key: 'ledger', label: 'Points Ledger', icon: i(<ListChecks className="h-5 w-5" />), screens: ['ledger'], onClick: () => go('ledger') },
      { key: 'scan', label: 'Scan Coupon', icon: i(<ScanLine className="h-5 w-5" />), screens: ['scanning', 'scanResult'], onClick: () => go('scanning') },
      { key: 'redeem', label: 'Redemptions & TDS', icon: i(<Wallet className="h-5 w-5" />), screens: ['redeem'], onClick: () => go('redeem') },
      { key: 'bank', label: 'Account', icon: i(<Landmark className="h-5 w-5" />), screens: ['bank'], onClick: () => go('bank') },
    ],
  }
}

function Sidebar() {
  const { screen, setRole } = useDemo()
  const nav = useSidebar()
  if (!nav) return null
  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-border bg-background h-screen">
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border">
        <span className="h-9 w-9 grid place-items-center rounded-xl text-white font-semibold" style={{ background: ORANGE }}>
          B
        </span>
        <div className="leading-tight">
          <div className="font-semibold">Bandhan</div>
          <div className="text-[11px] text-muted-foreground">{nav.roleLabel}</div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {nav.items.map((it) => {
          const active = it.screens.includes(screen)
          return (
            <button
              key={it.key}
              onClick={it.onClick}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition',
                active ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground hover:bg-accent/50',
              )}
            >
              <span className={active ? 'text-[color:var(--o)]' : ''} style={{ ['--o' as any]: ORANGE }}>
                {it.icon}
              </span>
              {it.label}
            </button>
          )
        })}
      </nav>
      <div className="p-3 border-t border-border">
        <button
          onClick={() => setRole(null)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-accent/50"
        >
          <LogOut className="h-5 w-5" /> Switch role
        </button>
      </div>
    </aside>
  )
}

// ---- App frame: responsive shell -------------------------------------------
// Mobile: full-screen app column (bottom nav lives in the screens).
// Desktop: fixed left sidebar + full-width scrolling content area.
export function AppFrame({ children }: { children: ReactNode }) {
  const { role } = useDemo()
  if (!role) {
    // role selector — simple centered landing, full screen
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center">
        <div className="w-full max-w-md flex flex-col min-h-screen">{children}</div>
      </div>
    )
  }
  return (
    <div className="w-full bg-background flex flex-col md:flex-row md:h-screen md:overflow-hidden min-h-screen">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col md:h-screen min-h-screen md:min-h-0">{children}</div>
    </div>
  )
}

export function Header({
  title,
  onBack,
  onMenu,
  right,
}: {
  title: string
  onBack?: () => void
  onMenu?: () => void
  right?: ReactNode
}) {
  return (
    <header className="shrink-0 h-14 md:h-16 px-2 md:px-6 flex items-center gap-1 border-b border-border bg-background sticky top-0 z-20">
      {onBack ? (
        <button
          onClick={onBack}
          className="h-10 w-10 grid place-items-center rounded-full hover:bg-accent active:scale-95 transition"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      ) : onMenu ? (
        <button
          onClick={onMenu}
          className="h-10 w-10 grid place-items-center rounded-full hover:bg-accent active:scale-95 transition md:hidden"
          aria-label="Menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      ) : (
        <div className="w-10 md:w-0" />
      )}
      <h1 className="flex-1 text-center md:text-left text-base md:text-lg font-medium truncate">{title}</h1>
      <div className="w-10 md:w-auto flex items-center justify-end pr-1">{right}</div>
    </header>
  )
}

export function Scroll({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className="flex-1 overflow-y-auto no-scrollbar">
      <div className={cn('w-full md:mx-auto md:max-w-3xl md:px-2', className)}>{children}</div>
    </main>
  )
}

// A sticky bottom action bar (centered to the content column on desktop).
export function Footer({ children }: { children: ReactNode }) {
  return (
    <div className="shrink-0 border-t border-border bg-background">
      <div className="p-4 md:max-w-3xl md:mx-auto w-full">{children}</div>
    </div>
  )
}

export interface NavTab {
  key: string
  label: string
  icon: ReactNode
  center?: boolean
  onClick: () => void
}

// Bottom tab bar — mobile only (desktop uses the sidebar).
export function BottomNav({ tabs, active }: { tabs: NavTab[]; active: string }) {
  return (
    <nav className="md:hidden shrink-0 h-16 border-t border-border bg-background flex items-stretch px-1 relative">
      {tabs.map((t) => {
        const isActive = t.key === active
        if (t.center) {
          return (
            <div key={t.key} className="flex-1 flex items-start justify-center">
              <button onClick={t.onClick} className="-mt-5 flex flex-col items-center gap-0.5" aria-label={t.label}>
                <span
                  className="h-14 w-14 rounded-full grid place-items-center text-white shadow-lg border-4 border-background active:scale-95 transition"
                  style={{ background: ORANGE }}
                >
                  {t.icon}
                </span>
                <span className="text-[11px] text-muted-foreground">{t.label}</span>
              </button>
            </div>
          )
        }
        return (
          <button key={t.key} onClick={t.onClick} className="flex-1 flex flex-col items-center justify-center gap-1 relative">
            {isActive && <span className="absolute top-0 h-1 w-14 rounded-b-lg" style={{ background: ORANGE }} />}
            <span style={isActive ? { color: ORANGE } : undefined} className={isActive ? '' : 'text-muted-foreground'}>
              {t.icon}
            </span>
            <span className={cn('text-[11px]', isActive ? 'text-foreground font-medium' : 'text-muted-foreground')}>
              {t.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
