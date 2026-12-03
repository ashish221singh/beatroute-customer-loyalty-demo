# Wave 34 — Loyalty Program (Customer App Demo) · Session Context

Shrunk context for continuing in a later session. Covers (1) the built app and (2) the
scheme-setup design we finalized. PRD = Wave 34 doc ("Loyalty Program in Customer App",
Sakarni/Lloyds). Dev: `npm run dev` → **http://localhost:5176**.

---

## 1. THE BUILD (customer app — done)

**Stack:** React 18 + Vite + Tailwind v4 + shadcn/Radix + lucide, **Poppins** font. Cloned
from `Sales Team App - Prototype` (its `ui/` primitives + `styles/` tokens, Roboto→Poppins).
Everything lives in **`src/app/screens/Dashboard.tsx`** (App.tsx just renders it). Sales Team
App design tokens, hardcoded hexes: INK `#333`, INK2 `#4f4f4f`, MUTED `#828282`, BORDER
`#e4e7eb`, PAGE `#f9f9f9`, ORANGE `#F78220`, BLUE `#0095DA`, GREEN `#5E9D5E`. Icons = lucide only.
⚠️ Gotcha: a missing color const (`BLUE`) once caused a blank screen — `vite build` does NOT catch
undefined vars; all tokens must be defined or React crashes at render.

**App shell (responsive):** desktop = persistent collapsible left sidebar (264/72px) + full-width
content; mobile = full-screen hamburger menu + floating bottom nav **Home · Scan · Rewards**.
Rewards is a top-level nav destination (shows hamburger, not back). Nav items (from BeatRoute
ref): Dashboard/New Order/Order History/Statements of Account/Outstanding Payments/Available
Schemes · Rewards · Other Activities. All ✕ close buttons are rounded gray buttons.

**Switch account** (side-menu bottom) → Distributor / Retailer / Influencer. Has a
**"new influencer (bank connection pending)"** checkbox → drives the B2 state.

**Dashboard:** header (hamburger · "Home" · bell w/ orange dot). Right **widget column**:
blue-gradient **Available Credit** card (Pay Now) + green **Reward** card. Left: action CTAs
(Place New Order / Order History / Repeat Last Order / Statement / Outstanding), plus role cards.
Reward card is role-aware via `REWARD_COPY`:
- Distributor/Retailer: eyebrow **"POINTS TO PASS ON"**, buttons **Transfer Points** (primary) +
  **View Rewards** (secondary). Subline generic.
- Influencer: eyebrow **"YOU HAVE EARNED"**, single full-width **View Rewards** (secondary shape),
  subline **"Every 1,000 points auto-redeems as ₹3,000 to your bank…"** (bold figures). No Redeem button.

**Transfer flow** (Transfer Points, distributor/retailer): choice sheet (Allocate manually /
Upload sellout [SOON]) → full-width manual page: green summary (**Total Available / Total
Allocating**) → search → retailer cards (rounded-square image + name + subtype + **sellout
banner**, list **sorted by sellout high→low**, points input) → **Transfer N points** → **success
popup** (no recipient list).

**Scan flow** (role-aware, `scanMode`):
- Retailer FAB → **Scan chooser** (bottom sheet mobile / popup desktop): *Stock & Sales* →
  Purchase Scan, Sellout Scan (existing, toast) · *Loyalty* → **Coupon Scan** → **dealer** mode (B3).
- Retailer dashboard card "Scan Coupons & Earn 10%" → dealer scan directly.
- Influencer FAB + "Scan & Earn" card → **self** mode (B1), skips identify.
- Dealer (B3): "Who's at your counter?" (pick influencer) → scan (camera frame + "enter code
  manually" + demo serial chips + **desktop connected-scanner** cases: not-attached / attached) →
  result: **"Pay ₹X cash to <inf> · credit note ₹Y (value + 10%)"**.
- Influencer self (B1): scan → **"₹X is being paid to your bank account · Paid automatically within 24 hours"** · shows "Coupon from <SKU>".
- **Coupon = CASH, not points.** Value resolves **serial → SKU → value**: `SKU_COUPON_VALUE`
  (per SKU) + `SERIALS` (serial→SKU, no value). One-claim-per-serial; not-in-master → reject.

**Rewards page** (View Rewards / Rewards tab): green summary card (Available Points · Total
earned · **Total transferred** for non-redeemers / **Total redeemed** for influencer) with
**Transfer Points / Scan Coupon** buttons *inside* the card (home-style). Tabs **Redeem**
(empty state "No redeem cards available right now") / **History** (ledger: reason → ref →
**full date | tag**; tags = Earned/Received/Transferred/Redeemed; includes **Transfer from/to
<name>** entries so point source is visible). Full-width on desktop.

**B2 (new influencer):** amber **"Bank connection pending"** banner (full-width, top) on home +
rewards page — "points safe & earning, payouts on hold until bank connected, reach out to sales
rep or distributor."

---

## 2. SCHEME-SETUP DESIGN (finalized this session — admin side, NOT built yet)

**Two mechanisms / rails:**
- **A — Loyalty points:** distributor earns on dispatch → **transfers** down (dist→retailer→
  contractor) → contractor **redeems** at threshold. Points accumulate; two-sided ledger
  ("Transfer to/from <name>").
- **B — Coupon = CASH (per SKU):** scan a serial → the coupon's fixed cash value. Influencer →
  bank; dealer (on behalf) → cash to influencer + credit note.

**Both schemes are INSTANT** (per-transaction), per PRD ("credited on each dispatch" / "to
whoever scans per serial"). Not cumulative.

### Miscellaneous configuration (Trade Promotion → Misc) = ONE thing only
**"Loyalty Points Redemption"** — which subtypes can **redeem loyalty points to a bank account**;
**all others can only transfer** points to their associated customers. (No rate, no escrow, no
coupon settings here — those are per-scheme.) Drafted copy: header "Loyalty Points Redemption",
field "Subtypes allowed to redeem", helper "Unselected subtypes can only transfer…".

### Loyalty scheme (Secondary — Dispatch/Secondary Sales, Distributor subtype)
- Earn rate (points per dispatch).
- Toggle **"Enable auto-redemption of points?"** → if ON, set the **conversion rate (points→₹)
  for THIS scheme** (PRD: "threshold and rate are set **per scheme**") + **requires escrow**
  (redirect to set up). Escrow = external (RazorpayX), secondary-sales redemption + coupon bank payouts.

### Coupon scheme (Purchase Tertiary — Dealer + influencer subtypes)
- **NEW scheme-type switch: Loyalty Points | Coupon** (so a Purch-Tert scheme can be plain points
  OR coupon). *(Addition — not in PRD.)*
- If **Coupon** → select SKUs + **set coupon value PER SKU** (value lives in the scheme, not the master).
- **Coupon serial master upload = `serial_no + SKU` ONLY (no value column).** Its job: validity +
  one-claim-per-serial.
- **NO auto-redemption toggle** — coupon always pays **cash to the intended influencer's bank**.
- **"Who else can scan on behalf"** setting: configure the subtype(s) that can scan on behalf +
  the **benefit** = **credit note + a % (or discount)**, and this settlement **can be automated**
  (no longer manual Report-Builder). The old "10% handling" = this configurable %.
- Settlement: **influencer scans → cash to bank (always)** · **configured on-behalf dealer scans
  → pays influencer cash offline → auto credit note = value + %.**

**Two separate concepts (don't conflate):** *who can redeem loyalty points* = Misc config;
*who can scan a coupon on behalf* = coupon scheme setting.

---

## 3. GAPS: PRD (as shared) vs what we finalized
Most are **additions beyond the PRD** that we resolved; a few are open decisions.
- **Coupon scheme type (Loyalty Points | Coupon)** — addition (PRD has one type).
- **Coupon value location = per SKU in the scheme** — PRD silent on where value lives; master has
  no value column. (Resolved: scheme/SKU.)
- **"Who else can scan on behalf" + % benefit** — new scheme setting; 10% now a **configurable,
  automated** %. (Resolves manual-settlement + hardcoded-10% gaps.)
- **Auto-redemption + rate + escrow = per-scheme** (loyalty scheme), per PRD "rate set per scheme".
- **Misc config shrunk to who-can-redeem (loyalty points) only.**
- **Coupon = cash, not "coupon points"** — PRD calls them "coupon points" but says it "pays its
  cash value"; resolved as two rails (coupon cash vs loyalty points).
- **Escrow** — PRD funds RazorpayX escrow / releases payouts but never says where it's enabled →
  now per-scheme toggle; external platform; secondary-sales scoped.
- **TDS rate** — PRD deducts TDS but no config location. (Open.)
- **Distributor dispatch trigger** — primary dispatch (Sakarni→dist) vs secondary (dist→retailer)?
  (Open decision — changes incentive.)
- **One balance / multiple schemes rate** — rate is per-scheme but balance is pooled → which rate
  applies at redemption? (Clarification needed.)
- **Per-coupon variable value (same SKU)** — not supported / not needed (value per SKU).
- **Ledger source** ("Transfer from/to <name>") — covered by PRD + built. **Coupon scan
  traceability** (who scanned / which influencer) — PRD Serial-number-scan report (admin).

## 4. NEXT
- **Customer app = done** (reflects correct runtime outcomes).
- **Not built:** admin setup screens — Misc config (who-can-redeem), scheme setter (loyalty +
  coupon types, per-SKU coupon value, auto-redeem/rate/escrow, who-can-scan-on-behalf/%), and the
  coupon serial master upload (serial + SKU).
- User working style: understand/decide from the PRD before building; wants things verified in
  local; iterative, concise copy.
