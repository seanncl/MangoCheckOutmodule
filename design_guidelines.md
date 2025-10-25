# Mango POS Checkout - Design Guidelines

## Design System: Fluent Design (Productivity-Optimized)

**Core Principles:**
1. Clarity over decoration - functional elements only
2. Speed through familiarity - consistent patterns
3. Information hierarchy - critical data always visible
4. Touch-first optimization - tablet/POS terminal focus
5. Error prevention - clear visual feedback

---

## Typography

**Font:** Inter (Google Fonts CDN), System UI fallback

**Scale:**
- Display (Service Totals): 32px/2rem, Bold (700)
- H1 (Section Headers): 24px/1.5rem, Semibold (600)
- H2 (Card Titles): 18px/1.125rem, Semibold (600)
- Body Large (Service/Client Names): 16px/1rem, Medium (500)
- Body (Default UI): 14px/0.875rem, Regular (400)
- Caption (Metadata): 12px/0.75rem, Regular (400)
- Small (Helper Text): 11px/0.6875rem, Regular (400)

**Special Cases:**
- Prices: Tabular numbers, Medium (500)
- Status Labels: 13px, Semibold (600), uppercase
- Input Labels: 12px, Medium (500)

---

## Layout & Spacing

**Spacing Scale (Tailwind):** 2, 4, 6, 8, 12, 16, 24

**Usage:**
- Component padding: p-4 (inner), p-6 (outer cards)
- Section gaps: gap-6
- List items: space-y-3
- Button groups: gap-3
- Form fields: space-y-4
- Screen margins: p-6 (mobile), p-8 (tablet+)

**Grid System:**
- Desktop: 3-column (280px sidebar + flexible middle + 320px right panel)
- Mobile: Single column stack, collapsible panels
- Service Grid: 2-3 columns
- Payment Methods: 2-column grid

**Containers:**
- Full app: No max-width (fills viewport)
- Modals: max-w-2xl (672px)
- Side panels: Fixed 320px
- Content cards: Expand to available space

---

## Components

### Navigation & Layout

**Top App Bar:** 64px height (h-16), contains logo, location selector, staff profile, notifications

**Left Sidebar:** 280px width, sticky category navigation, collapsible on mobile, quick search at top

**Main Content:** Flexible width, independent scroll, houses ticket details and service list

**Right Summary Panel:** 320px fixed, sticky, contains total/tip/payment/checkout button

### Data Display

**Service Card:**
- Compact (h-20 min), contains name/price/duration/staff/status
- Three-dot menu for edit/remove
- 44px min touch target
- Status badge top-right

**Client Header Card:**
- 96px height (collapsed), expandable
- Photo/avatar, name, phone, loyalty status
- Quick actions: Edit, view history, add notes
- Allergy alerts as warning banner

**Staff Selector:**
- Dropdown with avatar + name
- Availability indicator (green/yellow/gray dot)
- Searchable for long lists
- Supports multi-staff selection

**Status Badges:**
- Pill shape (px-3, py-1, rounded-full)
- Icon + text, 4 states: Not Started (neutral), In Progress (accent), Paused (warning), Completed (success)
- Clickable dropdown to change

### Inputs

**Service Search:** h-12 input with icon, category filter chips, 3-column service grid with visual icons

**Price Input:** Currency prefix, tabular numbers, clear button, inline validation, h-11 height

**Payment Tiles:** 2-column grid, 140px × 100px each, icon centered with method name below

**Tip Calculator:** Preset % buttons (18%, 20%, 22%), custom input, "No Tip" option, per-provider distribution view

### Actions

**Primary Button (Checkout):** Full width, h-12 (48px), sticky at bottom, shows total ("Complete - $124.50")

**Secondary Buttons:** h-10 (40px) for Add/Edit/Remove

**Icon Buttons:** 40px × 40px square (w-10 h-10), tooltips on hover

**Save/Discard:** Text buttons, top-right placement, confirmation dialog for discard

### Feedback

**Toast Notifications:** Top-center, 4s auto-dismiss, max 480px width, success/error/warning states

**Loading States:** Skeleton screens for lists, spinner overlay for payment, inline loading for availability checks

**Confirmation Dialogs:** Centered modal, max 400px width, title + description + actions

### Forms

**Text Inputs:** 44px height (h-11), label above (12px), border focus state, helper text below (11px)

**Dropdowns:** 44px height, chevron right, searchable for long lists, max dropdown 320px with scroll

**Radio/Checkbox:** 44px min touch target, label positioned right

### Receipt

**Receipt Modal:** Clean print design, hierarchy: Business → Client → Services → Totals → Payment, QR code option, print/email buttons

---

## Responsive Breakpoints

**Desktop/Tablet (≥1024px):** 3-panel layout, all visible, hover states active

**Tablet Portrait (768px-1023px):** Collapsible sidebar, 2-panel view, slide-out summary

**Mobile (<768px):** Single column, sticky bottom summary bar, tap to expand, full-screen modals, simplified cards

---

## Interaction Patterns

**Add Service:** Click "Add Service" → Modal with categories/search → Tap service → Immediate add → Toast confirmation

**Assign Staff:** Click staff avatar → Dropdown with availability → Select → Immediate update

**Change Status:** Click status badge → Dropdown menu → Select → Badge updates, timer auto-starts/stops

**Payment:** Review total → Select tip → Choose method(s) → Enter split amounts if needed → Click "Complete" → Processing modal → Receipt options

**Apply Discount:** Click "Add Discount" → Modal with type options (%, fixed, promo) → Enter details → Select services → Immediate reflection, reason required

---

## Animation (Use Sparingly)

- Panel slides: 200ms ease-in-out
- Modal fade: 150ms
- List updates: 100ms subtle fade
- Status badge changes: 150ms transition
- Avoid elaborate transitions, decorative animations, delays on critical path

---

## Accessibility

**Keyboard:**
- All elements Tab accessible
- Visible focus indicators
- Logical tab order
- Esc closes modals/dropdowns
- Enter activates primary actions

**Screen Reader:**
- Semantic HTML
- ARIA labels for icon-only buttons
- Live regions for dynamic updates
- Status announcements for processing
- Clear heading hierarchy

**Touch & Forms:**
- 44px × 44px min touch targets
- 8px min spacing between targets
- No hover-dependent functionality
- Labels associated with inputs (for/id)
- Required fields indicated visually and programmatically
- Error messages linked to inputs

---

## Images & Icons

**Avatars:**
- Client: 48px × 48px circular
- Staff: 32px × 32px (cards), 40px × 40px (dropdown)
- Default icons for missing photos

**Category Icons:** 40px × 40px (Heroicons or similar), consistent line weight

**Payment Logos:** 48px × 24px card brand logos, centered in tiles, text fallback for custom methods

**Status Icons:** 16px × 16px within badges (Clock, Play, Pause, Check)

**Empty States:** Simple illustrations (max 200px height) with instructional text for: No services, No client, Payment required

---

**System Focus:** Speed, clarity, reliability for POS environment—staff process transactions quickly without training overhead.