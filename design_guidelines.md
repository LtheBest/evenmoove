# TEAMMOVE Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from modern B2B SaaS platforms like Linear, Notion, and Asana for their clean, efficient interfaces optimized for productivity and data management. This approach prioritizes clarity, usability, and professional aesthetics suitable for enterprise users.

**Core Design Principles:**
- Clarity over decoration: Information hierarchy drives every layout decision
- Efficiency-first: Minimize clicks, maximize visibility of critical data
- Professional polish: Subtle refinements that convey enterprise-grade quality
- Adaptive density: Comfortable information density without overwhelming users

---

## Typography System

**Font Families:**
- **Primary**: Inter (via Google Fonts) - clean, readable, modern sans-serif for all UI text
- **Headings**: Inter Bold/Semibold - maintain consistency, reduce font loading

**Type Scale:**
- Page titles: `text-3xl font-bold` (dashboard headers, event names)
- Section headers: `text-xl font-semibold` (card titles, form sections)
- Subsections: `text-lg font-medium` (table headers, stats labels)
- Body text: `text-base` (forms, descriptions, messages)
- Secondary text: `text-sm text-gray-600` (metadata, timestamps, helper text)
- Small labels: `text-xs text-gray-500` (badges, micro-labels)

---

## Layout System

**Spacing Primitives:** Use Tailwind units `2, 3, 4, 6, 8, 12, 16` for consistent rhythm
- Component padding: `p-4` or `p-6`
- Card spacing: `space-y-4`
- Section gaps: `gap-6` or `gap-8`
- Page margins: `px-6 py-8` (mobile), `px-8 py-12` (desktop)

**Grid Structure:**
- Dashboard: Sidebar (280px fixed) + Main content (fluid with `max-w-7xl`)
- Cards/Lists: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` for event cards
- Forms: Single column `max-w-2xl` for clarity
- Data tables: Full width with horizontal scroll on mobile

---

## Core Components

### Navigation
**Company Dashboard Sidebar:**
- Fixed left sidebar (280px) with company logo at top
- Navigation items with icons (Heroicons) + labels
- Active state with subtle background and bold text
- Bottom section for user profile and settings
- Collapsible on mobile (hamburger menu)

**Public Pages Header:**
- Centered TEAMMOVE logo with tagline
- Minimal navigation (Login, Sign Up buttons on right)
- Clean, unobtrusive design

### Cards & Containers
**Event Cards:**
- White background with subtle border `border border-gray-200`
- Rounded corners `rounded-lg`
- Padding `p-6`
- Hover state: `hover:shadow-md transition-shadow`
- Header with event name (semibold), date/time (small text)
- Stats row: participants count, available seats (icon + number pairs)
- Action buttons at bottom

**Dashboard Stat Cards:**
- Compact design `p-4`
- Large number display `text-3xl font-bold`
- Label below `text-sm text-gray-600`
- Icon in top-right corner
- 4-column grid on desktop `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`

### Forms
**Consistent Input Style:**
- Label: `text-sm font-medium mb-2`
- Input field: `border border-gray-300 rounded-md px-4 py-2.5 focus:ring-2 focus:ring-blue-500`
- Full width within container
- Helper text: `text-xs text-gray-500 mt-1`
- Error state: `border-red-500` with error message in red

**Multi-Step Forms (Event Creation):**
- Progress indicator at top (steps with connecting lines)
- Single form section visible at a time
- Navigation buttons: Back (ghost) + Next/Submit (primary) aligned right

### Tables & Lists
**Participant Tables:**
- Clean header row with sort icons
- Alternating row backgrounds `even:bg-gray-50`
- Status badges: pill shape `rounded-full px-3 py-1 text-xs font-medium`
- Action buttons (icon-only) in right column
- Responsive: Stack to cards on mobile

**Trajet/Ride Listings:**
- Card format showing route (departure → destination with arrow)
- Driver info with avatar placeholder
- Seats available (icon + count)
- CTA button "Réserver" (primary) or status indicator

### Buttons
**Primary Actions:** `bg-blue-600 text-white px-6 py-2.5 rounded-md font-medium hover:bg-blue-700`
**Secondary:** `bg-white border border-gray-300 text-gray-700 px-6 py-2.5 rounded-md hover:bg-gray-50`
**Destructive:** `bg-red-600 text-white` (delete actions)
**Ghost:** `text-blue-600 hover:bg-blue-50` (tertiary actions)

### Modals & Overlays
**Modal Windows:**
- Centered overlay with backdrop blur
- White container `max-w-lg rounded-lg shadow-xl p-6`
- Header with title + close icon
- Content area with appropriate spacing
- Footer with action buttons (right-aligned)

### Notifications & Alerts
**Toast Notifications (Toastify):**
- Top-right position
- Success: green accent, Errors: red, Info: blue
- Auto-dismiss after 4s
- Include icon matching notification type

**Real-time Updates Indicator:**
- Subtle badge on navigation items (red dot for unread)
- Slide-in panel for notification center
- List format with timestamp, message, action link

### Messaging Interface
**Chat Window:**
- Fixed height container with scroll
- Messages aligned left (others) / right (user)
- Speech bubble design with `rounded-2xl` corners
- Avatar for each participant
- Input at bottom with send button
- Timestamp `text-xs text-gray-500` below messages

---

## Specialized Components

### QR Code Display
Centered in card with white padding, download button below, event details adjacent

### Map Integration (Carpooling Zones)
Embedded map (Leaflet/Google Maps) showing pickup points, driver locations as markers

### Subscription Plan Cards
4-column grid (stack on mobile), highlight recommended plan with border accent, feature list with checkmarks, CTA button at bottom

### Vehicle Management
Table layout with vehicle type, capacity, assigned driver, status indicator, edit/remove actions

---

## Images

**Marketing/Landing Page:**
- Hero image: Full-width banner showing diverse professionals using carpooling app on phones (1600x600px)
- Feature sections: Illustrations or photos of event management, dashboard interface, people carpooling (800x500px each)
- Place hero at top with overlay text and CTA buttons (with backdrop blur `backdrop-blur-sm bg-white/80`)

**Dashboard:**
- Company logo upload (square, max 200x200px)
- User avatars: circular placeholders (48x48px in sidebar, 32x32px in messages)
- Empty states: Friendly illustrations when no events/participants yet

**Public Signup Page:**
- Event-specific header image if company uploads one (optional, 1200x400px)
- Otherwise: Clean gradient background or subtle pattern

---

## Animation Guidelines

**Use sparingly:**
- Page transitions: None (instant for speed)
- Component transitions: `transition-all duration-200` for hover states only
- Loading states: Simple spinner or skeleton screens (no elaborate animations)
- Real-time updates: Subtle fade-in for new notifications `animate-fade-in` (custom 300ms)

---

## Responsive Behavior

**Breakpoints:**
- Mobile: Base styles, single column, hamburger menu
- Tablet (md: 768px): 2-column grids, persistent sidebar
- Desktop (lg: 1024px): 3-4 column grids, full dashboard layout

**Mobile-Specific:**
- Bottom navigation bar for key actions (events, messages, profile)
- Sticky headers on scroll
- Full-width cards with adequate touch targets (min 44px height)