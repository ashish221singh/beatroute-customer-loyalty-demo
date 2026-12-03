import { useState } from 'react'
import {
  Menu,
  Bell,
  FilePlus2,
  FileClock,
  Repeat,
  ReceiptText,
  Banknote,
  BadgePercent,
  ArrowRight,
  ScanLine,
  Award,
  Home,
  Receipt,
  User,
  LayoutGrid,
  Megaphone,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
  ArrowLeftRight,
  Truck,
  Store,
  HardHat,
  Check,
  ArrowLeft,
  Search,
  Upload,
  QrCode,
  AlertTriangle,
  UserPlus,
  PackagePlus,
  PackageCheck,
  Ticket,
  Plane,
  Gift,
  Landmark,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'

// ---- Sales Team App design tokens -------------------------------------------
const ORANGE = '#F78220'
const GREEN = '#5E9D5E'
const BLUE = '#0095DA'
const INK = '#333333'
const INK2 = '#4f4f4f'
const MUTED = '#828282'
const BORDER = '#e4e7eb'
const PAGE = '#f9f9f9'

const CUSTOMER = 'Ashish Singh'
const BRAND = 'Lloyds'

// ---- Nav data (items taken from the BeatRoute reference) --------------------
interface NavLink {
  key: string
  label: string
  icon: LucideIcon
}
const PRIMARY: NavLink[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { key: 'new-order', label: 'New Order', icon: FilePlus2 },
  { key: 'order-history', label: 'Order History', icon: FileClock },
  { key: 'soa', label: 'Statements of Account', icon: ReceiptText },
  { key: 'outstanding', label: 'Outstanding Payments', icon: Banknote },
  { key: 'schemes', label: 'Available Schemes', icon: BadgePercent },
]
const REWARDS: NavLink = { key: 'rewards', label: 'Rewards', icon: Award }
const ACTIVITIES = [
  'Media Campaign -- Permission Test',
  'Test Audio, video & Images ----Customer level…',
  'Audio, Video & Images -- Customer level -- RD',
  'Test Audio, video & Images ----Customer level…',
  'Rahul Campaign Approval',
]

// ---- Roles (prototype entry point to 3 flows) -------------------------------
export type Role = 'distributor' | 'retailer' | 'influencer'
const ROLES: { key: Role; label: string; desc: string; icon: LucideIcon }[] = [
  { key: 'distributor', label: 'Distributor', desc: 'Earns on dispatch, passes points to retailers', icon: Truck },
  { key: 'retailer', label: 'Retailer / Dealer', desc: 'Passes points to influencers, scans coupons', icon: Store },
  { key: 'influencer', label: 'Influencer', desc: 'Earns & redeems points to bank', icon: HardHat },
]
const roleLabel = (r: Role) => ROLES.find((x) => x.key === r)!.label

// Reward-card copy per role (locked). One widget, role-driven content.
const REWARD_COPY: Record<
  Role,
  { eyebrow: string; points: number; subline: React.ReactNode; ctaLabel?: string; secondaryCtaLabel?: string }
> = {
  distributor: {
    eyebrow: 'POINTS TO PASS ON',
    points: 2300,
    subline: 'Your reward points balance — keep earning to unlock more rewards.',
    ctaLabel: 'Transfer Points',
    secondaryCtaLabel: 'View Rewards',
  },
  retailer: {
    eyebrow: 'POINTS TO PASS ON',
    points: 450,
    subline: 'Your reward points balance — keep earning to unlock more rewards.',
    ctaLabel: 'Transfer Points',
    secondaryCtaLabel: 'View Rewards',
  },
  influencer: {
    eyebrow: 'YOU HAVE EARNED',
    points: 9000,
    subline: (
      <>
        Every <span className="font-semibold">1,000 points</span> auto-redeems as{' '}
        <span className="font-semibold">₹3,000</span> to your bank account — no need to redeem manually.
      </>
    ),
    secondaryCtaLabel: 'View Rewards',
  },
}

// ---- Shared nav list (used by desktop rail + mobile full-screen menu) -------
function NavRow({
  link,
  active,
  collapsed,
  onClick,
}: {
  link: NavLink
  active?: boolean
  collapsed?: boolean
  onClick: () => void
}) {
  const Icon = link.icon
  return (
    <button
      onClick={onClick}
      title={collapsed ? link.label : undefined}
      className={`w-full flex items-center rounded-[10px] transition ${
        collapsed ? 'justify-center px-0 py-2.5' : 'gap-3.5 px-3 py-2.5'
      } ${active ? 'bg-[#eef0f2]' : 'hover:bg-[#f3f4f6]'}`}
    >
      <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={1.9} style={{ color: active ? INK : INK2 }} />
      {!collapsed && (
        <span className="text-[15px] truncate" style={{ color: active ? INK : INK2, fontWeight: active ? 600 : 400 }}>
          {link.label}
        </span>
      )}
    </button>
  )
}

function NavContent({
  collapsed,
  onNavigate,
  activeKey = 'dashboard',
  onHome,
  onRewards,
}: {
  collapsed?: boolean
  onNavigate?: () => void
  activeKey?: string
  onHome?: () => void
  onRewards?: () => void
}) {
  const [activitiesOpen, setActivitiesOpen] = useState(false)
  const nav = (label: string) => () => {
    toast(`${label} — demo`)
    onNavigate?.()
  }
  return (
    <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-1">
      {PRIMARY.map((l) => (
        <NavRow
          key={l.key}
          link={l}
          active={activeKey === l.key}
          collapsed={collapsed}
          onClick={
            l.key === 'dashboard'
              ? () => {
                  onHome?.()
                  onNavigate?.()
                }
              : nav(l.label)
          }
        />
      ))}

      <div className="my-2 border-t" style={{ borderColor: BORDER }} />

      <NavRow
        link={REWARDS}
        active={activeKey === 'rewards'}
        collapsed={collapsed}
        onClick={() => {
          onRewards?.()
          onNavigate?.()
        }}
      />

      {/* Other Activities — expandable */}
      <button
        onClick={() => (collapsed ? toast('Other Activities — demo') : setActivitiesOpen((o) => !o))}
        title={collapsed ? 'Other Activities' : undefined}
        className={`w-full flex items-center rounded-[10px] hover:bg-[#f3f4f6] transition ${
          collapsed ? 'justify-center px-0 py-2.5' : 'gap-3.5 px-3 py-2.5'
        }`}
      >
        <Megaphone className="h-[22px] w-[22px] shrink-0" strokeWidth={1.9} style={{ color: INK2 }} />
        {!collapsed && (
          <>
            <span className="flex-1 text-left text-[15px]" style={{ color: INK2 }}>
              Other Activities
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${activitiesOpen ? 'rotate-180' : ''}`}
              style={{ color: ORANGE }}
            />
          </>
        )}
      </button>

      {!collapsed && activitiesOpen && (
        <div className="pl-3 space-y-0.5">
          {ACTIVITIES.map((a, i) => (
            <button
              key={i}
              onClick={nav(a)}
              className="w-full flex items-start gap-1.5 px-3 py-2 rounded-[8px] hover:bg-[#f3f4f6] text-left"
            >
              <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" style={{ color: MUTED }} />
              <span className="text-[14px] leading-snug" style={{ color: INK2 }}>
                {a}
              </span>
            </button>
          ))}
        </div>
      )}
    </nav>
  )
}

// Switch-account button, pinned to the bottom of the side menu.
function SideFooter({ collapsed, role, onClick }: { collapsed?: boolean; role: Role; onClick: () => void }) {
  return (
    <div className="shrink-0 p-3 border-t" style={{ borderColor: BORDER }}>
      <button
        onClick={onClick}
        title={collapsed ? 'Switch account' : undefined}
        className={`w-full flex items-center rounded-[10px] hover:bg-[#f3f4f6] transition ${
          collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'
        }`}
      >
        <ArrowLeftRight className="h-[20px] w-[20px] shrink-0" strokeWidth={1.9} style={{ color: INK2 }} />
        {!collapsed && (
          <span className="min-w-0 text-left">
            <span className="block text-[15px] font-medium truncate" style={{ color: INK }}>
              Switch account
            </span>
            <span className="block text-[12px] truncate" style={{ color: MUTED }}>
              Current: {roleLabel(role)}
            </span>
          </span>
        )}
      </button>
    </div>
  )
}

function SwitchAccountDialog({
  open,
  current,
  onSelect,
  onClose,
}: {
  open: boolean
  current: Role
  onSelect: (r: Role, newInfluencer?: boolean) => void
  onClose: () => void
}) {
  const [newInf, setNewInf] = useState(false)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-5" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative w-full max-w-sm bg-white rounded-[16px] p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[18px] font-semibold" style={{ color: INK }}>
              Switch account
            </h3>
            <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
              Preview a different role's app.
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-full bg-[#f1f2f4] hover:bg-[#e6e8eb]" aria-label="Close">
            <X className="h-4 w-4" style={{ color: INK }} />
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {ROLES.map((r) => {
            const Icon = r.icon
            const active = r.key === current
            return (
              <button
                key={r.key}
                onClick={() => onSelect(r.key, newInf)}
                className="w-full flex items-center gap-3 p-3 rounded-[12px] border text-left transition hover:bg-[#f9fafb]"
                style={{ borderColor: active ? ORANGE : BORDER, background: active ? '#FFF6EE' : undefined }}
              >
                <span className="h-10 w-10 shrink-0 grid place-items-center rounded-[10px]" style={{ background: '#f3f4f6' }}>
                  <Icon className="h-5 w-5" style={{ color: INK2 }} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-medium" style={{ color: INK }}>
                    {r.label}
                  </span>
                  <span className="block text-[12px]" style={{ color: MUTED }}>
                    {r.desc}
                  </span>
                </span>
                {active && <Check className="h-5 w-5 shrink-0" style={{ color: ORANGE }} />}
              </button>
            )
          })}
        </div>
        <label className="mt-3 flex items-center gap-2.5 px-1 cursor-pointer">
          <input
            type="checkbox"
            checked={newInf}
            onChange={(e) => setNewInf(e.target.checked)}
            className="h-4 w-4 accent-[#F78220]"
          />
          <span className="text-[13px]" style={{ color: INK2 }}>
            Preview as a <span className="font-medium">new influencer</span> (bank connection pending)
          </span>
        </label>
      </div>
    </div>
  )
}

function BrandMark({ showName = true }: { showName?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span className="h-8 w-8 shrink-0 rounded-full bg-[#E0312A] text-white grid place-items-center text-[13px] font-bold">
        L
      </span>
      {showName && (
        <span className="text-[18px] font-semibold truncate" style={{ color: INK }}>
          {BRAND}
        </span>
      )}
    </div>
  )
}

// ---- Desktop persistent sidebar (always visible, collapsible) ---------------
function DesktopSidebar({
  collapsed,
  onToggle,
  role,
  onSwitchAccount,
  activeKey,
  onHome,
  onRewards,
}: {
  collapsed: boolean
  onToggle: () => void
  role: Role
  onSwitchAccount: () => void
  activeKey: string
  onHome: () => void
  onRewards: () => void
}) {
  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 h-full bg-white border-r transition-[width] duration-200 ${
        collapsed ? 'w-[72px]' : 'w-[264px]'
      }`}
      style={{ borderColor: BORDER }}
    >
      <div className="h-[54px] shrink-0 flex items-center px-3 border-b" style={{ borderColor: BORDER }}>
        {!collapsed && <BrandMark />}
        <button
          onClick={onToggle}
          className={`h-8 w-8 grid place-items-center rounded-full bg-[#f1f2f4] hover:bg-[#e6e8eb] ${collapsed ? 'mx-auto' : 'ml-auto'}`}
          aria-label="Collapse menu"
        >
          {collapsed ? (
            <ChevronsRight className="h-5 w-5" style={{ color: INK2 }} />
          ) : (
            <ChevronsLeft className="h-5 w-5" style={{ color: INK2 }} />
          )}
        </button>
      </div>
      <NavContent collapsed={collapsed} activeKey={activeKey} onHome={onHome} onRewards={onRewards} />
      <SideFooter collapsed={collapsed} role={role} onClick={onSwitchAccount} />
    </aside>
  )
}

// ---- Mobile full-screen menu ------------------------------------------------
function MobileMenu({
  open,
  onClose,
  role,
  onSwitchAccount,
  activeKey,
  onHome,
  onRewards,
}: {
  open: boolean
  onClose: () => void
  role: Role
  onSwitchAccount: () => void
  activeKey: string
  onHome: () => void
  onRewards: () => void
}) {
  if (!open) return null
  return (
    <div className="md:hidden fixed inset-0 z-[60] bg-white flex flex-col">
      <div className="h-[54px] shrink-0 flex items-center px-4 border-b" style={{ borderColor: BORDER }}>
        <BrandMark />
        <button onClick={onClose} className="ml-auto h-9 w-9 grid place-items-center rounded-full bg-[#f1f2f4] hover:bg-[#e6e8eb]" aria-label="Close menu">
          <X className="h-5 w-5" style={{ color: INK }} />
        </button>
      </div>
      <NavContent onNavigate={onClose} activeKey={activeKey} onHome={onHome} onRewards={onRewards} />
      <SideFooter role={role} onClick={onSwitchAccount} />
    </div>
  )
}

// ---------------------------------------------------------------- header -----
function TopBar({ onMenu, title = 'Home' }: { onMenu: () => void; title?: string }) {
  return (
    <header
      className="shrink-0 h-[54px] bg-white sticky top-0 z-30"
      style={{ boxShadow: '0px 2px 20px 0px rgba(242,242,242,0.4)' }}
    >
      <div className="h-full w-full px-4 flex items-center">
        <button onClick={onMenu} className="md:hidden w-8 h-8 flex items-center justify-center shrink-0 active:scale-95 transition" aria-label="Menu">
          <Menu className="w-6 h-6" style={{ color: INK2 }} />
        </button>
        <h1 className="text-[18px] font-medium md:ml-0 ml-4" style={{ color: INK2 }}>
          {title}
        </h1>
        <div className="flex-1" />
        <button className="relative w-8 h-8 flex items-center justify-center shrink-0 active:scale-95 transition" aria-label="Notifications">
          <Bell className="w-6 h-6" style={{ color: INK }} />
          <span className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white" style={{ background: ORANGE }} />
        </button>
      </div>
    </header>
  )
}

// ------------------------------------------------------------ reward card ----
function GiftArt() {
  return (
    <svg width="118" height="94" viewBox="0 0 120 96" fill="none" className="shrink-0 opacity-95">
      <circle cx="86" cy="16" r="10" fill="#F6C84C" />
      <circle cx="104" cy="26" r="7" fill="#F6C84C" />
      <circle cx="74" cy="30" r="6" fill="#F6C84C" />
      <rect x="40" y="52" width="72" height="40" rx="4" fill="#CDE8CD" />
      <rect x="40" y="44" width="72" height="14" rx="3" fill="#E4F3E4" />
      <rect x="69" y="44" width="14" height="48" fill="#B6DCB6" />
      <path d="M76 44c-10-14-26-6-18 4 4 5 14 2 18-4Z" fill="#E4F3E4" />
      <path d="M76 44c10-14 26-6 18 4-4 5-14 2-18-4Z" fill="#E4F3E4" />
    </svg>
  )
}

function RewardBanner({
  eyebrow = 'YOU HAVE EARNED',
  points = 9000,
  unit = 'Reward Points',
  subline = 'This is your rewards space — add any message here for now. Keep your customers posted on cashbacks, prizes, coupons and everything they can unlock with their points.',
  ctaLabel,
  secondaryCtaLabel,
  onCta,
  onSecondary,
}: {
  eyebrow?: string
  points?: number
  unit?: string
  subline?: React.ReactNode
  ctaLabel?: string
  secondaryCtaLabel?: string
  onCta?: () => void
  onSecondary?: () => void
} = {}) {
  return (
    <div
      className="relative rounded-[14px] p-5 overflow-hidden text-white"
      style={{ background: `linear-gradient(135deg, #6CA96C 0%, ${GREEN} 55%, #53914F 100%)` }}
    >
      <div className="absolute -right-6 -top-8 h-36 w-36 rounded-full bg-white/10" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-80">{eyebrow}</div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-[38px] font-bold leading-none tabular-nums">{points.toLocaleString('en-IN')}</span>
            <span className="text-[13px] font-medium opacity-90 pb-0.5">pts</span>
          </div>
          <div className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-75 mt-1">{unit}</div>
        </div>
        <GiftArt />
      </div>
      {/* full-width message + CTA(s) */}
      <div className="relative mt-3">
        <p className="text-[13px] leading-relaxed opacity-90">{subline}</p>
        {ctaLabel && secondaryCtaLabel ? (
          // two buttons: secondary (small, left) + primary (fills the rest)
          <div className="mt-3.5 flex gap-2">
            <button
              onClick={onSecondary ?? (() => toast(`${secondaryCtaLabel} — demo`))}
              className="shrink-0 px-4 py-2.5 rounded-[8px] border border-white/70 text-white text-[13px] font-medium active:scale-[0.98] transition"
            >
              {secondaryCtaLabel}
            </button>
            <button
              onClick={onCta ?? (() => toast(`${ctaLabel} — demo`))}
              className="flex-1 flex items-center justify-center gap-1.5 bg-white text-[14px] font-semibold py-2.5 rounded-[8px] active:scale-[0.98] transition"
              style={{ color: '#3F7A3C' }}
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : secondaryCtaLabel ? (
          // single full-width button in secondary (outlined) shape
          <button
            onClick={onSecondary ?? (() => toast(`${secondaryCtaLabel} — demo`))}
            className="mt-3.5 w-full flex items-center justify-center gap-1.5 border border-white/80 text-white text-[14px] font-semibold py-2.5 rounded-[8px] active:scale-[0.98] transition"
          >
            {secondaryCtaLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          // single full-width primary
          <button
            onClick={onCta ?? (() => toast(`${ctaLabel} — demo`))}
            className="mt-3.5 w-full flex items-center justify-center gap-1.5 bg-white text-[14px] font-semibold py-2.5 rounded-[8px] active:scale-[0.98] transition"
            style={{ color: '#3F7A3C' }}
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}

// Shown to a new influencer whose bank isn't connected yet (PRD path B2).
function BankWarning() {
  return (
    <div className="rounded-[12px] border p-4 flex gap-3" style={{ background: '#FFF7ED', borderColor: '#F3C98B' }}>
      <Landmark className="h-5 w-5 shrink-0 mt-0.5" style={{ color: '#C77700' }} />
      <div>
        <div className="text-[14px] font-semibold" style={{ color: '#8A5200' }}>
          Bank connection pending
        </div>
        <div className="text-[13px] mt-0.5 leading-snug" style={{ color: '#9A6A2A' }}>
          Your points are safe and still earning, but payouts are on hold until your bank account is connected. Please
          reach out to your sales representative or distributor to get it set up.
        </div>
      </div>
    </div>
  )
}

// -------------------------------------------------------------- cards --------
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-[12px] bg-white border p-4 ${className}`} style={{ borderColor: BORDER }}>
      {children}
    </div>
  )
}

function CreditCard() {
  return (
    <div
      className="rounded-[14px] p-5 text-white"
      style={{ background: `linear-gradient(135deg, #2FA8E6 0%, ${BLUE} 55%, #0A78B4 100%)` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] opacity-85">Available Credit</div>
          <div className="text-[22px] font-bold mt-1">₹10,000</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] opacity-85">Total Outstanding</div>
          <div className="text-[22px] font-bold mt-1">₹0.00</div>
        </div>
      </div>
      <div className="border-t border-white/25 my-4" />
      <button
        onClick={() => toast('Pay Now — demo')}
        className="w-full h-11 rounded-[8px] bg-white text-[15px] font-semibold active:scale-[0.98] transition"
        style={{ color: '#0A6EA3' }}
      >
        Pay Now
      </button>
    </div>
  )
}

function ArrowBtn({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick ?? (() => toast(`${label} — demo`))}
      className="h-9 w-12 shrink-0 rounded-[8px] grid place-items-center text-white active:scale-[0.98] transition"
      style={{ background: ORANGE }}
      aria-label={label}
    >
      <ArrowRight className="h-5 w-5" />
    </button>
  )
}

function ActionRow({
  icon: Icon,
  label,
  subtitle,
  children,
  onClick,
}: {
  icon: LucideIcon
  label: string
  subtitle?: string
  children?: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Card>
      <div className="flex items-center gap-3.5">
        <Icon className="h-6 w-6 shrink-0" strokeWidth={1.8} style={{ color: INK2 }} />
        <div className="flex-1 min-w-0">
          <div className="text-[16px] font-medium" style={{ color: INK }}>
            {label}
          </div>
          {subtitle && (
            <div className="text-[12px] mt-0.5 leading-snug" style={{ color: MUTED }}>
              {subtitle}
            </div>
          )}
        </div>
        <ArrowBtn label={label} onClick={onClick} />
      </div>
      {children}
    </Card>
  )
}

function DetailLine({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[14px]" style={{ color: MUTED }}>
        {k}
      </span>
      <span className="text-[14px] font-semibold" style={{ color: INK }}>
        {v}
      </span>
    </div>
  )
}

// --------------------------------------------------------------- bottom nav --
function NavTab({ icon: Icon, label, active, onClick }: { icon: LucideIcon; label: string; active?: boolean; onClick?: () => void }) {
  const color = active ? ORANGE : MUTED
  return (
    <button
      className="flex-1 h-full flex flex-col items-center justify-center gap-1 active:scale-95 transition"
      onClick={onClick ?? (() => toast(`${label} — demo`))}
    >
      <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.9} style={{ color }} />
      <span className="text-[11px]" style={{ color, fontWeight: active ? 600 : 400 }}>
        {label}
      </span>
    </button>
  )
}

function BottomBar({
  onScan,
  active,
  onHome,
  onRewards,
}: {
  onScan: () => void
  active: string
  onHome: () => void
  onRewards: () => void
}) {
  return (
    <div className="md:hidden shrink-0 px-3 pb-4 pt-1">
      <div
        className="mx-auto max-w-md bg-white rounded-[22px] border h-[68px] flex items-stretch relative"
        style={{ borderColor: BORDER, boxShadow: '0px 6px 24px rgba(0,0,0,0.10)' }}
      >
        <NavTab icon={Home} label="Home" active={active === 'Home'} onClick={onHome} />
        <div className="flex-1" />
        <NavTab icon={Award} label="Rewards" active={active === 'Rewards'} onClick={onRewards} />
        <button
          className="absolute left-1/2 -translate-x-1/2 -top-5 h-14 w-14 rounded-full grid place-items-center text-white shadow-lg border-4 border-white active:scale-95 transition"
          style={{ background: ORANGE }}
          onClick={onScan}
          aria-label="Scan"
        >
          <ScanLine className="h-6 w-6" />
        </button>
        <span className="absolute left-1/2 -translate-x-1/2 bottom-2 text-[11px]" style={{ color: MUTED }}>
          Scan
        </span>
      </div>
    </div>
  )
}

// ---- Transfer flow (distributor → associated retailers) ---------------------
interface Retailer {
  id: string
  name: string
  avatar: string
  subtype: string
  sellout: number // ₹ since last transfer
}
const TRANSFER_RETAILERS: Retailer[] = [
  { id: 'r1', name: 'RK Hardware', avatar: 'RK', subtype: 'Retailer', sellout: 840000 },
  { id: 'r2', name: 'Shree Traders', avatar: 'ST', subtype: 'Retailer', sellout: 610000 },
  { id: 'r3', name: 'Ganesh Building Mart', avatar: 'GB', subtype: 'Retailer', sellout: 390000 },
  { id: 'r4', name: 'Om Sai Hardware', avatar: 'OS', subtype: 'Retailer', sellout: 280000 },
  { id: 'r5', name: 'Krishna Traders', avatar: 'KT', subtype: 'Retailer', sellout: 190000 },
]
const pts = (n: number) => n.toLocaleString('en-IN')
const selloutFmt = (n: number) => '₹' + (n / 100000).toFixed(1) + 'L'

// Choose how to transfer — manual (now) or upload (later).
function TransferChoiceSheet({ open, onClose, onManual }: { open: boolean; onClose: () => void; onManual: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative w-full md:max-w-sm rounded-t-[16px] md:rounded-[16px] p-5"
        style={{ background: PAGE }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[18px] font-semibold" style={{ color: INK }}>
              Transfer points
            </h3>
            <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
              Choose how you want to allocate.
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-full bg-[#f1f2f4] hover:bg-[#e6e8eb]" aria-label="Close">
            <X className="h-4 w-4" style={{ color: INK }} />
          </button>
        </div>
        <div className="mt-4 space-y-2">
          <button
            onClick={onManual}
            className="w-full flex items-center gap-3 p-3 rounded-[12px] border bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] text-left hover:bg-[#f9fafb] transition"
            style={{ borderColor: BORDER }}
          >
            <span className="h-10 w-10 shrink-0 grid place-items-center rounded-[10px]" style={{ background: '#f3f4f6' }}>
              <ArrowLeftRight className="h-5 w-5" style={{ color: INK2 }} />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-medium" style={{ color: INK }}>
                Allocate manually
              </span>
              <span className="block text-[12px]" style={{ color: MUTED }}>
                Pick retailers and enter points for each.
              </span>
            </span>
          </button>
          <button
            onClick={() => toast('Upload sheet — coming soon')}
            className="w-full flex items-center gap-3 p-3 rounded-[12px] border bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] text-left opacity-70"
            style={{ borderColor: BORDER }}
          >
            <span className="h-10 w-10 shrink-0 grid place-items-center rounded-[10px]" style={{ background: '#f3f4f6' }}>
              <Upload className="h-5 w-5" style={{ color: INK2 }} />
            </span>
            <span className="flex-1">
              <span className="flex items-center gap-2 text-[15px] font-medium" style={{ color: INK }}>
                Upload sellout sheet
                <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: '#f3f4f6', color: MUTED }}>
                  SOON
                </span>
              </span>
              <span className="block text-[12px]" style={{ color: MUTED }}>
                Auto-split in proportion to sellout.
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

function TransferManual({ pool, onBack }: { pool: number; onBack: () => void }) {
  const [q, setQ] = useState('')
  const [vals, setVals] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  const allocated = Object.values(vals).reduce((s, v) => s + (parseInt(v) || 0), 0)
  const unalloc = pool - allocated
  const valid = allocated > 0 && unalloc >= 0
  const sorted = [...TRANSFER_RETAILERS].sort((a, b) => b.sellout - a.sellout)
  const topId = sorted[0]?.id
  const shown = sorted.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()))
  const recipients = sorted.filter((r) => (parseInt(vals[r.id] || '0') || 0) > 0)

  return (
    <>
      <header className="shrink-0 h-[54px] bg-white border-b flex items-center px-2" style={{ borderColor: BORDER }}>
        <button onClick={onBack} className="h-10 w-10 grid place-items-center rounded-full hover:bg-[#f3f4f6]" aria-label="Back">
          <ArrowLeft className="h-5 w-5" style={{ color: INK2 }} />
        </button>
        <h1 className="text-[18px] font-medium ml-1" style={{ color: INK2 }}>
          Transfer Points
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar">
        <div className="w-full px-4 md:px-6 py-4 space-y-4">
          {/* summary — same green as the home reward card */}
          <div
            className="rounded-[14px] p-4 flex items-center justify-between text-white"
            style={{ background: `linear-gradient(135deg, #6CA96C 0%, ${GREEN} 55%, #53914F 100%)` }}
          >
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] opacity-85">Total Available</div>
              <div className="text-[24px] font-bold leading-none mt-1.5">
                {pts(pool)} <span className="text-[13px] font-medium opacity-90">pts</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] opacity-85">Total Allocating</div>
              <div
                className="text-[24px] font-bold leading-none mt-1.5"
                style={{ color: unalloc < 0 ? '#FFD9D0' : '#fff' }}
              >
                {pts(allocated)} <span className="text-[13px] font-medium opacity-90">pts</span>
              </div>
            </div>
          </div>

          {/* search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: MUTED }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="w-full h-[52px] pl-11 pr-4 rounded-[12px] border bg-white text-[15px] outline-none focus:border-[#0095DA] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
              style={{ borderColor: BORDER, color: INK }}
            />
          </div>

          {/* sort note */}
          <p className="text-[12px] leading-snug" style={{ color: MUTED }}>
            Sorted by sellout — highest to lowest.
          </p>

          {/* retailer cards */}
          <div className="space-y-2.5">
            {shown.map((r) => (
                <div
                  key={r.id}
                  className="rounded-[12px] border bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                  style={{ borderColor: BORDER }}
                >
                  <div className="flex items-center gap-3">
                    <span className="h-11 w-11 shrink-0 grid place-items-center rounded-[10px] text-[13px] font-semibold" style={{ background: '#f3f4f6', color: INK2 }}>
                      {r.avatar}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[15px] font-medium truncate" style={{ color: INK }}>
                        {r.name}
                      </div>
                      <div className="text-[12px]" style={{ color: MUTED }}>
                        {r.subtype}
                      </div>
                    </div>
                    <input
                      inputMode="numeric"
                      value={vals[r.id] ?? ''}
                      onChange={(e) => setVals((v) => ({ ...v, [r.id]: e.target.value.replace(/[^0-9]/g, '') }))}
                      placeholder="0"
                      className="w-24 h-10 text-right px-2.5 rounded-[8px] border text-[14px] outline-none focus:border-[#0095DA]"
                      style={{ borderColor: BORDER, color: INK }}
                    />
                  </div>
                  {/* sellout banner */}
                  <div className="mt-2.5 rounded-[8px] px-3 py-2 flex items-center justify-between" style={{ background: '#f6f7f8' }}>
                    <span className="text-[12px]" style={{ color: MUTED }}>
                      Sellout since last transfer
                    </span>
                    <span className="text-[13px] font-semibold" style={{ color: INK }}>
                      {selloutFmt(r.sellout)}
                    </span>
                  </div>
                </div>
            ))}
            {!shown.length && (
              <div className="text-center text-[14px] py-8" style={{ color: MUTED }}>
                No retailers match "{q}".
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="shrink-0 border-t bg-white" style={{ borderColor: BORDER }}>
        <div className="px-4 md:px-6 py-4">
          <button
            disabled={!valid}
            onClick={() => setDone(true)}
            className="w-full h-12 rounded-[8px] text-white text-[15px] font-semibold active:scale-[0.98] transition disabled:opacity-40"
            style={{ background: ORANGE }}
          >
            Transfer {pts(allocated)} points
          </button>
        </div>
      </div>

      {/* success popup */}
      {done && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-5">
          <div className="absolute inset-0 bg-black/40" onClick={onBack} />
          <div className="relative w-full max-w-sm bg-white rounded-[16px] p-6 flex flex-col items-center text-center">
            <div className="h-16 w-16 rounded-full grid place-items-center" style={{ background: '#E8F5E9' }}>
              <Check className="h-8 w-8" style={{ color: '#4CAF50' }} strokeWidth={3} />
            </div>
            <h2 className="text-[20px] font-semibold mt-4" style={{ color: INK }}>
              {pts(allocated)} points transferred
            </h2>
            <p className="text-[14px] mt-1" style={{ color: MUTED }}>
              Sent to {recipients.length} retailer{recipients.length > 1 ? 's' : ''}. They can pass these on to their influencers.
            </p>
            <button
              onClick={onBack}
              className="w-full mt-6 h-11 rounded-[8px] text-white text-[15px] font-medium active:scale-[0.98] transition"
              style={{ background: ORANGE }}
            >
              Back to dashboard
            </button>
          </div>
        </div>
      )}
    </>
  )
}

// ---- Coupon scan flow (dealer scans influencer's coupon — PRD path B3) ------
interface Influencer {
  id: string
  name: string
  subtype: string
  avatar: string
}
const INFLUENCERS: Influencer[] = [
  { id: 'i1', name: 'Ramesh Kumar', subtype: 'Contractor', avatar: 'RK' },
  { id: 'i2', name: 'Sunita Devi', subtype: 'Painter', avatar: 'SD' },
  { id: 'i3', name: 'Imran Shaikh', subtype: 'Mason', avatar: 'IS' },
  { id: 'i4', name: 'Vijay More', subtype: 'Contractor', avatar: 'VM' },
]
// The Purchase Tertiary SCHEME sets the coupon cash value PER SKU (not per serial).
const SKU_COUPON_VALUE: Record<string, number> = {
  'Wall Putty 40kg': 500,
  'Premium Cement 50kg': 1000,
  'Tile Adhesive 20kg': 250,
}
// Serial master = valid serials, each mapped to its SKU. Value comes from the SKU above,
// so two serials carry different amounts only when they belong to different products.
const SERIALS: Record<string, { sku: string; claimedBy: string | null; claimedOn?: string }> = {
  'SKR-4471-902': { sku: 'Wall Putty 40kg', claimedBy: null },
  'SKR-6610-540': { sku: 'Premium Cement 50kg', claimedBy: null },
  'SKR-5520-118': { sku: 'Tile Adhesive 20kg', claimedBy: null },
  'SKR-1180-441': { sku: 'Wall Putty 40kg', claimedBy: 'Ramesh Kumar', claimedOn: '23 Aug' },
}
const DEMO_SERIALS = ['SKR-4471-902', 'SKR-6610-540', 'SKR-1180-441', 'SKR-0000-000']

// Coupon scans pay CASH (value comes from the serial's SKU) — not loyalty points.
type ScanResult =
  | { ok: true; self?: boolean; sku?: string; cash?: number; value?: number; credit?: number }
  | { ok: false; error: string; firstClaim?: { name: string; on: string } }

function ScanFlow({
  onBack,
  mode = 'dealer',
}: {
  onBack: () => void
  mode?: 'dealer' | 'self'
}) {
  const [step, setStep] = useState<'identify' | 'scan'>(mode === 'self' ? 'scan' : 'identify')
  const [q, setQ] = useState('')
  const [inf, setInf] = useState<string>(mode === 'self' ? 'you' : '') // recipient display name
  const [addMode, setAddMode] = useState(false)
  const [newName, setNewName] = useState('')
  const [newMobile, setNewMobile] = useState('')
  const [manual, setManual] = useState(false)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)

  const shown = INFLUENCERS.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))

  const pick = (name: string) => {
    setInf(name)
    setStep('scan')
  }

  const doScan = (raw: string) => {
    const serial = raw.trim().toUpperCase()
    const s = SERIALS[serial]
    if (!s) {
      setResult({ ok: false, error: `Serial ${serial} isn't in the coupon master.` })
      return
    }
    if (s.claimedBy) {
      setResult({ ok: false, error: 'This coupon was already claimed.', firstClaim: { name: s.claimedBy, on: s.claimedOn || '' } })
      return
    }
    const value = SKU_COUPON_VALUE[s.sku] // the scheme's value for this serial's SKU
    s.claimedBy = mode === 'self' ? 'you' : inf || 'this dealer'
    s.claimedOn = 'Today'
    if (mode === 'self') {
      // influencer self-scan → coupon cash paid to their bank
      setResult({ ok: true, self: true, sku: s.sku, cash: value })
    } else {
      // dealer → cash at counter + credit note (value + 10%)
      setResult({ ok: true, sku: s.sku, value, credit: Math.round(value * 1.1) })
    }
  }

  // ---------- identify step ----------
  if (step === 'identify') {
    return (
      <>
        <header className="shrink-0 h-[54px] bg-white border-b flex items-center px-2" style={{ borderColor: BORDER }}>
          <button onClick={onBack} className="h-10 w-10 grid place-items-center rounded-full hover:bg-[#f3f4f6]" aria-label="Back">
            <ArrowLeft className="h-5 w-5" style={{ color: INK2 }} />
          </button>
          <h1 className="text-[18px] font-medium ml-1" style={{ color: INK2 }}>
            Scan Coupon
          </h1>
        </header>
        <main className="flex-1 overflow-y-auto no-scrollbar">
          <div className="w-full px-4 md:px-6 py-4 space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold" style={{ color: INK }}>
                Who's at your counter?
              </h2>
              <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
                Pick whose coupon you're scanning, then scan it.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: MUTED }} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search"
                className="w-full h-[52px] pl-11 pr-4 rounded-[12px] border bg-white text-[15px] outline-none focus:border-[#0095DA] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                style={{ borderColor: BORDER, color: INK }}
              />
            </div>

            <div className="space-y-2.5">
              {shown.map((i) => (
                <button
                  key={i.id}
                  onClick={() => pick(i.name)}
                  className="w-full flex items-center gap-3 rounded-[12px] border bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)] text-left hover:bg-[#f9fafb] transition"
                  style={{ borderColor: BORDER }}
                >
                  <span className="h-11 w-11 shrink-0 grid place-items-center rounded-[10px] text-[13px] font-semibold" style={{ background: '#f3f4f6', color: INK2 }}>
                    {i.avatar}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-medium truncate" style={{ color: INK }}>
                      {i.name}
                    </span>
                    <span className="block text-[12px]" style={{ color: MUTED }}>
                      {i.subtype}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0" style={{ color: MUTED }} />
                </button>
              ))}
            </div>
          </div>
        </main>
      </>
    )
  }

  // ---------- scan step ----------
  return (
    <>
      <header className="shrink-0 h-[54px] bg-white border-b flex items-center px-2" style={{ borderColor: BORDER }}>
        <button onClick={() => (mode === 'self' ? onBack() : setStep('identify'))} className="h-10 w-10 grid place-items-center rounded-full hover:bg-[#f3f4f6]" aria-label="Back">
          <ArrowLeft className="h-5 w-5" style={{ color: INK2 }} />
        </button>
        <h1 className="text-[18px] font-medium ml-1" style={{ color: INK2 }}>
          Scan Coupon
        </h1>
      </header>
      <main className="flex-1 overflow-y-auto no-scrollbar">
        <div className="w-full px-4 md:px-6 py-4 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold" style={{ color: INK }}>
              {mode === 'self' ? 'Scan your coupon' : `Scanning for ${inf}`}
            </h2>
            <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
              {mode === 'self'
                ? 'Open the pack and point the camera at the coupon inside.'
                : 'Point the camera at the coupon inside the bag.'}
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 lg:items-start">
            {/* camera frame */}
            <div className="flex-1 min-w-0">
              <div className="rounded-[14px] overflow-hidden grid place-items-center" style={{ background: '#1c2126', height: 340 }}>
                <div className="flex flex-col items-center gap-3 text-white/70">
                  <QrCode className="h-16 w-16" />
                  <span className="text-[13px]">Reading coupon…</span>
                </div>
              </div>
            </div>

            {/* manual entry + testing cases */}
            <div className="w-full lg:w-[380px] shrink-0 space-y-4">
              {!manual ? (
                <button
                  onClick={() => setManual(true)}
                  className="w-full h-11 rounded-[8px] border bg-white text-[14px] font-medium"
                  style={{ borderColor: BORDER, color: INK }}
                >
                  Can't scan? Enter coupon code manually
                </button>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. SKR-4471-902"
                    className="flex-1 h-11 px-3 rounded-[10px] border bg-white text-[14px] outline-none focus:border-[#0095DA]"
                    style={{ borderColor: BORDER, color: INK }}
                  />
                  <button
                    disabled={!code.trim()}
                    onClick={() => doScan(code)}
                    className="px-4 h-11 rounded-[8px] text-white text-[14px] font-medium disabled:opacity-40"
                    style={{ background: ORANGE }}
                  >
                    Submit
                  </button>
                </div>
              )}

              <div className="rounded-[10px] p-3" style={{ background: PAGE }}>
                <div className="text-[11px] uppercase tracking-wide mb-2" style={{ color: MUTED }}>
                  Test — tap a serial to simulate a scan
                </div>
                <div className="flex flex-wrap gap-2">
                  {DEMO_SERIALS.map((s) => (
                    <button
                      key={s}
                      onClick={() => doScan(s)}
                      className="text-[12px] px-2.5 py-1.5 rounded-[8px] border bg-white"
                      style={{ borderColor: BORDER, color: INK }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* no camera on desktop — connected handheld scanner */}
              <div className="hidden md:block rounded-[10px] p-3" style={{ background: PAGE }}>
                <div className="text-[11px] uppercase tracking-wide mb-1" style={{ color: MUTED }}>
                  Desktop — connected scanner
                </div>
                <p className="text-[12px] mb-2" style={{ color: MUTED }}>
                  No camera on desktop. Scans come from a connected handheld scanner.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      setResult({ ok: false, error: 'No scanner detected. Connect a handheld scanner and try again.' })
                    }
                    className="text-[12px] px-2.5 py-1.5 rounded-[8px] border bg-white"
                    style={{ borderColor: BORDER, color: INK }}
                  >
                    Scanner not attached
                  </button>
                  <button
                    onClick={() => doScan('SKR-6610-540')}
                    className="text-[12px] px-2.5 py-1.5 rounded-[8px] border bg-white"
                    style={{ borderColor: BORDER, color: INK }}
                  >
                    Scanner attached — scan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* result popup */}
      {result && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-5">
          <div className="absolute inset-0 bg-black/40" onClick={() => (result.ok ? onBack() : setResult(null))} />
          <div className="relative w-full max-w-sm bg-white rounded-[16px] p-6 flex flex-col items-center text-center">
            {result.ok && result.self ? (
              <>
                <div className="h-16 w-16 rounded-full grid place-items-center" style={{ background: '#E8F5E9' }}>
                  <Check className="h-8 w-8" style={{ color: '#4CAF50' }} strokeWidth={3} />
                </div>
                <h2 className="text-[20px] font-semibold mt-4" style={{ color: INK }}>
                  Coupon scanned
                </h2>
                <div className="w-full mt-4 rounded-[12px] p-4 text-left" style={{ background: '#E8F5E9' }}>
                  <div className="text-[15px] font-semibold" style={{ color: INK }}>
                    ₹{result.cash} is being paid to your bank account
                  </div>
                  <div className="text-[13px] mt-1" style={{ color: MUTED }}>
                    Coupon from {result.sku} · paid automatically within 24 hours.
                  </div>
                </div>
                <button onClick={onBack} className="w-full mt-5 h-11 rounded-[8px] text-white text-[15px] font-medium active:scale-[0.98] transition" style={{ background: ORANGE }}>
                  Done
                </button>
              </>
            ) : result.ok ? (
              <>
                <div className="h-16 w-16 rounded-full grid place-items-center" style={{ background: '#E8F5E9' }}>
                  <Check className="h-8 w-8" style={{ color: '#4CAF50' }} strokeWidth={3} />
                </div>
                <h2 className="text-[20px] font-semibold mt-4" style={{ color: INK }}>
                  Coupon scanned
                </h2>
                <div className="w-full mt-4 rounded-[12px] p-4 text-left" style={{ background: '#FFF6EE' }}>
                  <div className="text-[15px] font-semibold" style={{ color: INK }}>
                    Pay ₹{result.value} cash to {inf}
                  </div>
                  <div className="text-[13px] mt-1" style={{ color: MUTED }}>
                    Coupon from {result.sku}. You'll be settled a ₹{result.credit} credit note (₹{result.value} + 10% handling).
                  </div>
                </div>
                <button onClick={onBack} className="w-full mt-5 h-11 rounded-[8px] text-white text-[15px] font-medium active:scale-[0.98] transition" style={{ background: ORANGE }}>
                  Done
                </button>
              </>
            ) : (
              <>
                <div className="h-16 w-16 rounded-full grid place-items-center" style={{ background: '#FDECEC' }}>
                  <AlertTriangle className="h-8 w-8" style={{ color: '#E5484D' }} />
                </div>
                <h2 className="text-[20px] font-semibold mt-4" style={{ color: INK }}>
                  Scan rejected
                </h2>
                <p className="text-[14px] mt-1" style={{ color: MUTED }}>
                  {result.error}
                </p>
                {result.firstClaim && (
                  <div className="w-full mt-3 rounded-[10px] px-3 py-2 text-[13px]" style={{ background: PAGE, color: INK2 }}>
                    First claimed by <span className="font-semibold">{result.firstClaim.name}</span>
                    {result.firstClaim.on ? ` on ${result.firstClaim.on}` : ''}.
                  </div>
                )}
                <button
                  onClick={() => {
                    setResult(null)
                    setCode('')
                  }}
                  className="w-full mt-5 h-11 rounded-[8px] text-white text-[15px] font-medium active:scale-[0.98] transition"
                  style={{ background: ORANGE }}
                >
                  Try another coupon
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// ---- Scan chooser (bottom sheet on mobile, popup on desktop) ----------------
function ScanOption({
  icon: Icon,
  label,
  desc,
  tag,
  onClick,
}: {
  icon: LucideIcon
  label: string
  desc: string
  tag?: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-[12px] border bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] text-left hover:bg-[#f9fafb] transition"
      style={{ borderColor: BORDER }}
    >
      <span className="h-11 w-11 shrink-0 grid place-items-center rounded-[10px]" style={{ background: '#f3f4f6' }}>
        <Icon className="h-5 w-5" style={{ color: INK2 }} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-2 text-[15px] font-medium" style={{ color: INK }}>
          {label}
          {tag && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: '#FFF0E0', color: ORANGE }}>
              {tag}
            </span>
          )}
        </span>
        <span className="block text-[12px]" style={{ color: MUTED }}>
          {desc}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0" style={{ color: MUTED }} />
    </button>
  )
}

function ScanChooser({ open, onClose, onCoupon }: { open: boolean; onClose: () => void; onCoupon: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative w-full md:max-w-sm rounded-t-[16px] md:rounded-[16px] p-5"
        style={{ background: PAGE }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[18px] font-semibold" style={{ color: INK }}>
              Scan
            </h3>
            <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
              What would you like to scan?
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-full bg-[#f1f2f4] hover:bg-[#e6e8eb]" aria-label="Close">
            <X className="h-4 w-4" style={{ color: INK }} />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: MUTED }}>
              Stock &amp; Sales
            </div>
            <ScanOption
              icon={PackagePlus}
              label="Purchase Scan"
              desc="Record stock you've purchased."
              onClick={() => {
                onClose()
                toast('Purchase Scan — existing feature')
              }}
            />
            <ScanOption
              icon={PackageCheck}
              label="Sellout Scan"
              desc="Record stock you've sold."
              onClick={() => {
                onClose()
                toast('Sellout Scan — existing feature')
              }}
            />
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: MUTED }}>
              Loyalty
            </div>
            <ScanOption
              icon={Ticket}
              label="Coupon Scan"
              desc="Scan a coupon, pay cash, earn 10%."
              onClick={onCoupon}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ---- Rewards page (View Rewards → summary + points ledger) ------------------
interface RewardEntry {
  reason: string // why the points moved — the priority line
  ref: string // reference / source (invoice, transfer source, voucher)
  date: string
  points: number // + in / − out
  tag: string // Earned | Received | Transferred | Redeemed
}
// Loyalty-points ledger — every point shows where it came from:
// earned (dispatch / scan), received (transfer from upstream),
// transferred (passed down), or redeemed (offers / bank).
const REWARD_LEDGER: RewardEntry[] = [
  { reason: 'Points on dispatch', ref: 'Invoice #DS-9921', date: '16 November 2026', points: 1200, tag: 'Earned' },
  { reason: 'Transfer from Lloyds Distributors', ref: 'Points passed down to you', date: '15 November 2026', points: 920, tag: 'Received' },
  { reason: 'Purchase scan', ref: 'Invoice #PS-5521', date: '14 November 2026', points: 169, tag: 'Earned' },
  { reason: 'Transfer to Ramesh Kumar', ref: 'Passed on to your influencer', date: '12 November 2026', points: -600, tag: 'Transferred' },
  { reason: 'Transfer from RK Hardware', ref: 'Points passed down to you', date: '10 November 2026', points: 610, tag: 'Received' },
  { reason: 'Sellout scan', ref: 'Invoice #SS-3310', date: '9 November 2026', points: 84, tag: 'Earned' },
  { reason: 'Redeemed for Goa trip voucher', ref: 'Voucher #TRP-114', date: '5 November 2026', points: -2000, tag: 'Redeemed' },
  { reason: 'Redeemed for product voucher', ref: 'Voucher #PRD-087', date: '2 November 2026', points: -300, tag: 'Redeemed' },
  { reason: 'Auto-redeemed to bank', ref: '₹3,000 to ••4521', date: '28 October 2026', points: -1000, tag: 'Redeemed' },
]

function RewardsContent({
  points,
  role,
  onTransfer,
  onScanCoupon,
  bankPending,
}: {
  points: number
  role: Role
  onTransfer: () => void
  onScanCoupon: () => void
  bankPending?: boolean
}) {
  const [tab, setTab] = useState<'redeem' | 'history'>('redeem')
  const earned = REWARD_LEDGER.filter((e) => e.points > 0).reduce((s, e) => s + e.points, 0)
  const redeemed = REWARD_LEDGER.filter((e) => e.points < 0).reduce((s, e) => s + Math.abs(e.points), 0)
  return (
    <div className="w-full px-4 md:px-6 py-4 space-y-4">
      {bankPending && <BankWarning />}
      {/* summary card — actions live inside, home-style */}
      <div
        className="rounded-[14px] p-5 text-white"
        style={{ background: `linear-gradient(135deg, #6CA96C 0%, ${GREEN} 55%, #53914F 100%)` }}
      >
        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] opacity-85">Available Points</div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-[34px] font-bold leading-none tabular-nums">{pts(points)}</span>
          <span className="text-[13px] font-medium opacity-90">pts</span>
        </div>
        <div className="mt-4 pt-4 border-t border-white/25 flex">
          <div className="flex-1">
            <div className="text-[18px] font-semibold">+{pts(earned)}</div>
            <div className="text-[11px] opacity-85">Total earned</div>
          </div>
          <div className="flex-1 text-right">
            <div className="text-[18px] font-semibold">−{pts(redeemed)}</div>
            <div className="text-[11px] opacity-85">{role === 'influencer' ? 'Total redeemed' : 'Total transferred'}</div>
          </div>
        </div>
        {(role === 'distributor' || role === 'retailer') && (
          <div className="mt-5 flex gap-2">
            <button
              onClick={onTransfer}
              className="flex-1 flex items-center justify-center gap-1.5 bg-white text-[14px] font-semibold py-2.5 rounded-[8px] active:scale-[0.98] transition"
              style={{ color: '#3F7A3C' }}
            >
              <ArrowLeftRight className="h-4 w-4" /> Transfer Points
            </button>
            {role === 'retailer' && (
              <button
                onClick={onScanCoupon}
                className="flex-1 flex items-center justify-center gap-1.5 border border-white/80 text-white text-[14px] font-semibold py-2.5 rounded-[8px] active:scale-[0.98] transition"
              >
                <ScanLine className="h-4 w-4" /> Scan Coupon
              </button>
            )}
          </div>
        )}
      </div>

      {/* tabs */}
      <div className="flex gap-1 p-1 rounded-[12px]" style={{ background: '#eef0f2' }}>
        {(['redeem', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 h-10 rounded-[9px] text-[14px] font-medium transition"
            style={tab === t ? { background: '#fff', color: INK, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' } : { color: MUTED }}
          >
            {t === 'redeem' ? 'Redeem' : 'History'}
          </button>
        ))}
      </div>

      {tab === 'redeem' ? (
        <div className="rounded-[12px] border bg-white p-10 text-center" style={{ borderColor: BORDER }}>
          <div className="text-[15px] font-medium" style={{ color: INK }}>
            No redeem cards available right now
          </div>
          <div className="text-[13px] mt-1" style={{ color: MUTED }}>
            Redeem offers will show up here once they're live.
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {REWARD_LEDGER.map((e, i) => {
            const earn = e.points > 0
            return (
              <div
                key={i}
                className="flex items-center justify-between gap-3 rounded-[12px] border bg-white p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                style={{ borderColor: BORDER }}
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-medium truncate" style={{ color: INK }}>
                    {e.reason}
                  </div>
                  <div className="text-[13px] mt-0.5 truncate" style={{ color: INK2 }}>
                    {e.ref}
                  </div>
                  <div className="text-[12px] mt-2.5 flex items-center gap-2" style={{ color: MUTED }}>
                    <span>{e.date}</span>
                    <span className="h-3 w-px shrink-0" style={{ background: '#cbd0d6' }} />
                    <span>{e.tag}</span>
                  </div>
                </div>
                <div className="text-[15px] font-semibold shrink-0" style={{ color: earn ? '#4CAF50' : INK }}>
                  {earn ? '+' : '−'}
                  {pts(Math.abs(e.points))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- shell ------
export function Dashboard() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [switchOpen, setSwitchOpen] = useState(false)
  const [role, setRole] = useState<Role>('retailer')
  const [view, setView] = useState<'home' | 'transfer' | 'scan' | 'rewards'>('home')
  const [choiceOpen, setChoiceOpen] = useState(false)
  const [scanChooserOpen, setScanChooserOpen] = useState(false)
  const [scanMode, setScanMode] = useState<'dealer' | 'self'>('dealer')
  const [bankVerified, setBankVerified] = useState(true) // false = new influencer, B2 held payout

  const isTransferRole = role !== 'influencer'
  const rewardProps = { ...REWARD_COPY[role] }

  // dealer scans on behalf (B3); influencer self-scans (B1)
  const openScan = () => {
    setScanMode(role === 'influencer' ? 'self' : 'dealer')
    setView('scan')
  }

  const pickRole = (r: Role, newInfluencer = false) => {
    setRole(r)
    setBankVerified(!(r === 'influencer' && newInfluencer))
    setSwitchOpen(false)
    setMenuOpen(false)
    setView('home')
    toast(`Switched to ${roleLabel(r)}`)
  }

  const bankPending = role === 'influencer' && !bankVerified

  return (
    <div className="h-[100dvh] w-full flex overflow-hidden" style={{ background: PAGE }}>
      <DesktopSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        role={role}
        onSwitchAccount={() => setSwitchOpen(true)}
        activeKey={view === 'rewards' ? 'rewards' : 'dashboard'}
        onHome={() => setView('home')}
        onRewards={() => setView('rewards')}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {view === 'transfer' ? (
          <TransferManual pool={REWARD_COPY[role].points} onBack={() => setView('home')} />
        ) : view === 'scan' ? (
          <ScanFlow mode={scanMode} onBack={() => setView('home')} />
        ) : (
        <>
        <TopBar onMenu={() => setMenuOpen(true)} title={view === 'rewards' ? 'Rewards' : 'Home'} />
        <main className="flex-1 overflow-y-auto no-scrollbar">
          {view === 'rewards' ? (
            <RewardsContent
              role={role}
              points={rewardProps.points}
              bankPending={bankPending}
              onTransfer={() => setChoiceOpen(true)}
              onScanCoupon={() => {
                setScanMode('dealer')
                setView('scan')
              }}
            />
          ) : (
          <div className="w-full px-4 md:px-6 py-4 space-y-4">
            <div>
              <h2 className="text-[18px] font-semibold" style={{ color: INK }}>
                Welcome, {CUSTOMER}
              </h2>
            </div>

            {bankPending && <BankWarning />}

            <div className="flex flex-col lg:flex-row gap-4 lg:items-start">
              {/* LEFT main: the action CTAs */}
              <div className="flex-1 min-w-0 flex flex-col gap-4 order-2 lg:order-1">
                {role === 'retailer' && (
                  <ActionRow
                    icon={ScanLine}
                    label="Scan Coupons & Earn 10%"
                    subtitle="Redeem a coupon in cash and earn 10%."
                    onClick={openScan}
                  />
                )}
                {role === 'influencer' && (
                  <ActionRow
                    icon={ScanLine}
                    label="Scan & Earn"
                    subtitle="Scan the coupon inside your bag to add points to your wallet."
                    onClick={openScan}
                  />
                )}
                <ActionRow icon={FilePlus2} label="Place New Order" />
                <ActionRow icon={FileClock} label="Order History" />
                <ActionRow icon={Repeat} label="Repeat Last Order">
                  <div className="mt-3 border-t pt-2" style={{ borderColor: BORDER }}>
                    <DetailLine k="Order Date" v="Wed, 16 Nov 22" />
                    <DetailLine k="SKU's Ordered" v="02" />
                    <DetailLine k="Order Value" v="₹2,400.00" />
                  </div>
                </ActionRow>
                <ActionRow icon={ReceiptText} label="Statement Of Account" />
                <ActionRow icon={Banknote} label="Outstanding Payments" />
              </div>

              {/* RIGHT widgets: available credit + reward points */}
              <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-4 order-1 lg:order-2">
                <CreditCard />
                <RewardBanner
                  {...rewardProps}
                  onCta={() => (isTransferRole ? setChoiceOpen(true) : toast('Redeem Now — demo'))}
                  onSecondary={() => setView('rewards')}
                />
              </div>
            </div>
          </div>
          )}
        </main>
        <BottomBar
          onScan={() => (role === 'influencer' ? openScan() : setScanChooserOpen(true))}
          active={view === 'rewards' ? 'Rewards' : 'Home'}
          onHome={() => setView('home')}
          onRewards={() => setView('rewards')}
        />
        </>
        )}
      </div>

      <ScanChooser
        open={scanChooserOpen}
        onClose={() => setScanChooserOpen(false)}
        onCoupon={() => {
          setScanChooserOpen(false)
          setScanMode('dealer')
          setView('scan')
        }}
      />

      <TransferChoiceSheet
        open={choiceOpen}
        onClose={() => setChoiceOpen(false)}
        onManual={() => {
          setChoiceOpen(false)
          setView('transfer')
        }}
      />

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        role={role}
        onSwitchAccount={() => setSwitchOpen(true)}
        activeKey={view === 'rewards' ? 'rewards' : 'dashboard'}
        onHome={() => setView('home')}
        onRewards={() => setView('rewards')}
      />

      <SwitchAccountDialog open={switchOpen} current={role} onSelect={pickRole} onClose={() => setSwitchOpen(false)} />
    </div>
  )
}
