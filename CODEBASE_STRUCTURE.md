# Magnet Club & Restro — Codebase Structure

> Full-stack Next.js 16 application for **Magnet Club & Restro**, a premium restaurant & nightclub in Patna, Bihar.

---

## 1. Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | JavaScript (JSX) |
| Database | MongoDB via Mongoose 9.6 |
| Styling | Tailwind CSS 4 + custom CSS files |
| Animations | Framer Motion / Motion 12, GSAP 3 |
| 3D Graphics | React Three Fiber + Drei + OGL + Postprocessing |
| Payments | Razorpay 2.9 |
| Notifications | WhatsApp Multi-Session Gateway (custom) |
| QR Codes | `qrcode` (server), `html5-qrcode` (scanner) |
| Icons | Lucide React, React Icons |
| Other | `canvas-confetti`, `crypto-js`, `face-api.js` |

---

## 2. Top-Level File Map

```
.
├── app/                    # Next.js App Router (pages, components, API)
├── lib/                    # Shared utilities, DB connection, Mongoose models
├── public/                 # Static assets (images, icons, videos, fonts)
├── package.json
├── jsconfig.json           # Path alias: @/ -> root
├── proxy.js                # Dev proxy server
├── seedmenu.js             # Menu seeding script
├── seed_tables.js          # Table seeding script
├── recover.js              # Data recovery utility
├── rzp-key.csv             # Razorpay key reference
├── whatsapp-integration.md # WhatsApp gateway docs
└── MAGNET RESTRO MENU BOOK.pdf
```

---

## 3. Database Layer (`lib/`)

### 3.1 Connection — `lib/mongodb.js`
- Singleton Mongoose connection with global caching (`global.mongoose`)
- Uses `MONGODB_URI` env var, defaults to `mongodb://localhost:27017/magnet`

### 3.2 Mongoose Models — `lib/models/`

| Model | File | Purpose |
|-------|------|---------|
| **MenuItem** | `MenuItem.js` | Menu items with name, price, category, isVeg, isAvailable, zone refs, ingredient recipe mapping, and deep analytics (views, cart-adds, orders, revenue, co-occurrences) |
| **Order** | `Order.js` | Dine-in orders linked to tableId. Auto-generates `orderNumber` as `T{tableId}-{sequence}`. Status: pending → preparing → ready → completed/cancelled |
| **Reservation** | `Reservation.js` | Table or private_space bookings with date, timeSlot, guestsCount, zone, specialRequests. Status: pending → confirmed → completed/cancelled |
| **Table** | `Table.js` | Physical tables with tableNumber (unique), seatingCapacity, zoneName |
| **Zone** | `Zone.js` | Dining zones (VIP Lounge, Dining Room, Rooftop, etc.) |
| **Event** | `Event.js` | Events with name, date, pricePerPerson, maxCapacity. Supports recurring events (isRecurring, recurringDays) |
| **EventBooking** | `EventBooking.js` | Per-date booking counter per event (composite unique index on eventId+date) |
| **Ticket** | `Ticket.js` | Event tickets with 6-digit auto-generated ticketId, Razorpay payment refs, check-in tracking |
| **RawItem** | `RawItem.js` | Inventory raw materials (kg, litre, piece, etc.) with stock levels and unit cost |
| **StockMovement** | `StockMovement.js` | Inventory movement tracking |
| **TrafficLog** | `TrafficLog.js` | Page visit analytics (page, source, tableId, timestamp) |
| **Category** | `Category.js` | Menu categories (Starters, Mains, Desserts, etc.) |

### 3.3 Utilities — `lib/`

| File | Purpose |
|------|---------|
| `cart.js` | React Context provider for client-side cart state. Multi-table support via `tableId` keys. Persists to localStorage. |
| `whatsapp.js` | WhatsApp gateway integration. `cleanPhoneNumber()` normalizes to Indian format. `sendWhatsAppMessage()` dispatches via HTTP to gateway with 8s timeout. |

---

## 4. App Router Structure (`app/`)

### 4.1 Root Layout — `app/layout.jsx`
- Google Fonts: Inter, Playfair Display, Space Grotesk, Londrina Shadow
- JSON-LD structured data for Restaurant/NightClub schema
- Global components: `ClickSpark`, `ConditionalMenu`, `ConditionalFooter`, `PageVisitLogger`
- Nav menu items: Home, Orders, Tickets, Bookings, FAQ, Blog, Contact
- Social links: Instagram, Zomato, Swiggy

### 4.2 Pages

#### Public Pages

| Route | Files | Description |
|-------|-------|-------------|
| `/` | `page.jsx` | Landing page: LoadingScreen → HeroSection (3D orb, CTA buttons) → WhatIsMagnet → FeaturedDishes → Features → AmbianceGallery → Reviews → SEO content block |
| `/FAQ` | `FAQ/page.jsx` | Frequently asked questions |
| `/Blog` | `Blog/page.jsx` | Blog listing |
| `/Blog/top-10-restaurants-in-patna-for-family-dining` | `Blog/top-10-.../page.jsx` | Individual blog post |
| `/Contact` | `Contact/page.jsx` + `ContactClient.jsx` | Contact form |
| `/not-found` | `not-found.jsx` | 404 page |

#### Order Flow (`/Order`)

| Route | Files | Description |
|-------|-------|-------------|
| `/Order` | `page.jsx` + `OrderClient.jsx` | Service selector: Delivery (under construction) or Dine-in |
| `/Order/in` | `Order/in/page.jsx` | Table selector for dine-in |
| `/Order/in/available-tables` | `Order/in/available-tables/page.jsx` | Available tables grid |
| `/Order/in/m/[tableId]` | `Order/in/m/[tableId]/page.jsx` | **Main mobile menu page** — fetches menu from `/api/menu`, category filter, search, cart integration, reservation intercept modal (verifies phone, applies ₹200/guest dining credit), infinite scroll (20 initial, 25 per batch) |
| `/Order/in/m/[tableId]/c/[cartId]` | `Order/in/m/[tableId]/c/[cartId]/page.js` | Cart checkout page |
| `/Order/in/my-orders` | `Order/in/my-orders/page.js` | Order history for phone |
| `/Order/in/order-status/[orderId]` | `Order/in/order-status/[orderId]/page.js` | Live order tracking |
| `/Order/in/order-status/[orderId]/bill` | `Order/in/order-status/[orderId]/bill/page.jsx` | Digital bill/invoice |
| `/Order/my-orders` | `Order/my-orders/page.jsx` | Public order history (by phone) |
| `/Order/status/[orderId]` | `Order/status/[orderId]/page.jsx` | Order status page |
| `/Order/status/[orderId]/bill` | `Order/status/[orderId]/bill/page.jsx` | Bill page |

#### Tickets Flow (`/Tickets`)

| Route | Files | Description |
|-------|-------|-------------|
| `/Tickets` | `page.jsx` + `TicketsClient.jsx` | Event listing with monthly calendar grid, date filtering, booking modal with Razorpay payment (stag pricing, girls free) |
| `/Tickets/[id]` | `Tickets/[id]/page.jsx` | Ticket confirmation/view |
| `/Tickets/[id]/bill` | `Tickets/[id]/bill/page.jsx` | Ticket bill |

#### Reservations Flow (`/Reservations`)

| Route | Files | Description |
|-------|-------|-------------|
| `/Reservations` | `page.jsx` + `ReservationsClient.jsx` | Service selector → Table booking or Private space. Form with zones, time slots, event types |
| `/Reservations/table` | `Reservations/table/page.jsx` | Table reservation form |
| `/Reservations/table/[id]` | `Reservations/table/[id]/page.jsx` | Table reservation confirmation |
| `/Reservations/table/[id]/bill` | `Reservations/table/[id]/bill/page.jsx` | Table reservation bill |
| `/Reservations/pvt_space` | `Reservations/pvt_space/page.jsx` | Private space reservation form |
| `/Reservations/pvt_space/[id]` | `Reservations/pvt_space/[id]/page.jsx` | Private space confirmation |
| `/Reservations/pvt_space/[id]/bill` | `Reservations/pvt_space/[id]/bill/page.jsx` | Private space bill |

#### Admin Panel (`/admin`)

| Route | Files | Description |
|-------|-------|-------------|
| `/admin` | `page.jsx` | Redirects to `/admin/scanner` |
| `/admin/scanner` | `admin/scanner/page.jsx` | QR code scanner for check-in |
| `/admin/orders` | `admin/orders/page.jsx` | **KDS (Kitchen Display System)** — Master-detail layout. Left: order queue with filters (active/completed/all), 4s polling, audio chime on new orders. Right: table grid view, menu ordering placement, KOT/bill printing (80mm thermal printer format). Admin can place orders for tables. |
| `/admin/menu` | `admin/menu/page.jsx` | **Menu & Table management** — CRUD for menu items and tables, category management, recipe/ingredient mapping, QR code generation per table, availability toggles, search/filter/sort, order frequency charts, co-occurrence pairings |
| `/admin/tickets` | `admin/tickets/page.jsx` | Ticket management |
| `/admin/staff/Tickets-confirmer` | `admin/staff/Tickets-confirmer/page.jsx` | Staff ticket verification |
| `/admin/events` | `admin/events/page.jsx` | Event management |
| `/admin/events/ticketverifier` | `admin/events/ticketverifier/page.jsx` | Event ticket verifier |
| `/admin/reservations` | `admin/reservations/page.jsx` | Reservation management |
| `/admin/raw-items` | `admin/raw-items/page.jsx` | Inventory raw items management |
| `/admin/analytics` | `admin/analytics/page.jsx` | Analytics dashboard |
| `/admin/whatsapp` | `admin/whatsapp/page.jsx` | WhatsApp gateway status/control |
| `/admin/layout` | `admin/layout.jsx` | Admin layout wrapper |
| `/admin/loading` | `admin/loading.jsx` | Admin loading state |

---

## 5. API Routes (`app/api/`)

### 5.1 Menu & Inventory

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/menu` | GET, POST | List menu items (with zone filtering), create new item |
| `/api/menu/[id]` | GET, PATCH, DELETE | Single menu item CRUD. PATCH updates availability, ingredients, details |
| `/api/categories` | GET, POST | Menu categories CRUD |
| `/api/raw-items` | GET, POST | Inventory raw materials CRUD |
| `/api/raw-items/[id]` | GET, PATCH, DELETE | Single raw item CRUD |
| `/api/raw-items/movements` | GET, POST | Stock movement logging |

### 5.2 Orders

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/orders` | GET, POST | List orders (filter by phone/tableId), create order. POST triggers: analytics purchase tracking (co-occurrences), WhatsApp e-bill broadcast |
| `/api/orders/[id]` | GET, PATCH, DELETE | Order CRUD. PATCH updates status with self-healing migrations |

### 5.3 Reservations

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/reservations` | GET, POST, PUT | List/create/update reservations. POST: double-booking check for private spaces (time overlap detection), WhatsApp confirmation. PUT: status updates with check-in WhatsApp e-bill. GET includes self-healing timezone date migration |
| `/api/reservations/[id]` | GET, PATCH, DELETE | Single reservation CRUD |

### 5.4 Tables & Zones

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/tables` | GET, POST | List/create tables |
| `/api/tables/[tableId]` | GET, PATCH, DELETE | Single table CRUD |
| `/api/zones` | GET, POST | List/create zones |

### 5.5 Events & Tickets

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/events` | GET, POST | List/create events (supports `project=true` for public view) |
| `/api/events/[id]` | GET, PATCH, DELETE | Single event CRUD |
| `/api/tickets/[id]` | GET | Fetch ticket by ticketId |
| `/api/tickets/verify` | POST | Verify ticket at check-in |
| `/api/admin/tickets` | GET | Admin ticket listing |

### 5.6 Payments

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/payments/create-order` | POST | Create Razorpay order (amount in INR, converts to paise) |
| `/api/payments/verify` | POST | Verify Razorpay payment signature, create ticket/booking |

### 5.7 WhatsApp

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/whatsapp/send` | POST | Send WhatsApp message via gateway |
| `/api/whatsapp/status` | GET | Gateway connection status |
| `/api/whatsapp/register` | POST | Register new gateway session |
| `/api/whatsapp/disconnect` | POST | Disconnect gateway session |
| `/api/whatsapp/messages` | GET | Message history |

### 5.8 Other

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/analytics` | GET, POST | Traffic/event analytics (page views, cart-adds, views) |
| `/api/reviews` | GET, POST | Reviews CRUD |
| `/api/reviews/[id]` | PATCH, DELETE | Single review CRUD |
| `/api/staff-calls` | GET, POST | Staff call system |
| `/api/upload` | POST | File upload handler |
| `/api/uploads/[filename]` | GET | Serve uploaded files |
| `/api/admin/notifications` | GET, POST | Admin notification system |

---

## 6. Components (`app/components/`)

### 6.1 Landing Page Components

| Component | File | Description |
|-----------|------|-------------|
| HeroSection | `HeroSection.jsx` | Full-viewport hero with 3D canvas (R3F), magnetic title, CTA buttons, location/timing bar, scroll indicator |
| WhatIsMagnetSection | `WhatIsMagnetSection.jsx` | About section |
| FeaturedDishesSection | `FeaturedDishesSection.jsx` | Featured menu items carousel |
| FeaturesSection | `FeaturesSection.jsx` | Feature highlights |
| AmbianceGallery | `AmbianceGallery.jsx` | Photo gallery (from `public/r-imgg/`) |
| ReviewsSection | `ReviewsSection.jsx` | Customer reviews |
| LoadingScreen | `LoadingScreen.jsx` + `LoadingScreen.css` | Animated loading screen on first visit |

### 6.2 Navigation & Layout

| Component | File | Description |
|-----------|------|-------------|
| ConditionalMenu | `ConditionalMenu.jsx` | Slide-out menu, hidden on admin/mobile-menu pages |
| ConditionalFooter | `ConditionalFooter.jsx` | Footer, hidden on admin pages |
| StaggeredMenu | `StaggeredMenu.jsx` + `StaggeredMenu.css` | Animated navigation menu |
| PageVisitLogger | `PageVisitLogger.jsx` | Logs page visits to `/api/analytics` |

### 6.3 Interactive / 3D

| Component | File | Description |
|-----------|------|-------------|
| MagneticOrb | `MagneticOrb.jsx` | 3D magnetic orb (R3F) |
| MagneticButton | `MagneticButton.jsx` | Magnetic hover effect button |
| Magnet | `Magnet.jsx` | Magnetic cursor attraction wrapper |
| MagnetCorner | `MagnetCorner.jsx` | 3D magnet logo in corner |
| MagicRings | `MagicRings.jsx` + `MagicRings.css` | Decorative ring animations |
| LightRays | `LightRays.jsx` + `LightRays.css` | Light ray effects |
| OrbitImages | `OrbitImages.jsx` + `OrbitImages.css` | Orbiting image carousel |
| BorderGlow | `BorderGlow.jsx` | Glowing border effect |
| ShapeGrid | `ShapeGrid.jsx` | Decorative shape grid |

### 6.4 UI / Animation

| Component | File | Description |
|-----------|------|-------------|
| ClickSpark | `ClickSpark.jsx` | Click particle effect (red sparks) |
| BlurText | `BlurText.jsx` | Blur-in text animation |
| AnimatedPopup | `AnimatedPopup.js` | Animated popup/modal |
| AnimatedList | `AnimatedList.css` | Animated list transitions |
| GridScan | `GridScan.jsx` | Scanning grid effect |
| LogoLoop | `LogoLoop.jsx` + `LogoLoop.css` | Infinite logo loop |

### 6.5 Utility

| Component | File | Description |
|-----------|------|-------------|
| Magnet | `Magnet.jsx` | Cursor magnetic attraction |

---

## 7. Styling Architecture

### 7.1 Global CSS
- `app/globals.css` — CSS custom properties, Tailwind imports, global resets

### 7.2 Page-Level CSS Files

| CSS File | Used By |
|----------|---------|
| `Order/Order.css` | Order service selector |
| `Order/in/dine-in.css` | Dine-in menu pages |
| `Order/in/m/[tableId]/Menu.css` | Mobile menu page |
| `Order/my-orders/my-orders.css` | Order history |
| `Order/status/[orderId]/status.css` | Order status |
| `Tickets/Tickets.css` | Events page |
| `Tickets/[id]/TicketConfirm.css` | Ticket confirmation |
| `Reservations/Reservations.css` | Reservations page |
| `Reservations/table/table.css` | Table booking |
| `Reservations/pvt_space/pvt_space.css` | Private space booking |
| `Contact/Contact.css` | Contact page |
| `admin/Admin.css` | Admin global styles |
| `admin/orders/Orders.css` | KDS / Orders management |
| `admin/menu/menu.css` | Menu & Table management |
| `admin/events/AdminEvents.css` | Events admin |
| `admin/events/ticketverifier/TicketVerifier.css` | Ticket verifier |
| `admin/scanner/Scanner.css` | QR scanner |
| `admin/tickets/TicketsAdmin.css` | Tickets admin |
| `admin/reservations/ReservationsAdmin.css` | Reservations admin |
| `admin/raw-items/raw-items.css` | Inventory admin |

### 7.3 Component-Level CSS

| CSS File | Component |
|----------|-----------|
| `LoadingScreen.css` | Loading screen |
| `StaggeredMenu.css` | Navigation menu |
| `LogoLoop.css` | Logo loop |
| `LightRays.css` | Light rays |
| `MagicRings.css` | Magic rings |
| `OrbitImages.css` | Orbit images |
| `AnimatedList.css` | Animated list |

---

## 8. Data Flow Patterns

### 8.1 Dine-In Order Flow
```
Customer scans table QR → /Order/in/m/[tableId]
  → Menu loaded from /api/menu (zone-filtered)
  → Cart managed via CartContext (localStorage)
  → Reservation intercept: checks /api/reservations for today's bookings
    → Phone verification → ₹200/guest dining credit applied
  → Checkout → POST /api/orders
    → Analytics hooks update MenuItem.counts & co-occurrences
    → WhatsApp confirmation sent to customer
  → Admin sees order in KDS (4s polling) → Kitchen prep → Status updates
```

### 8.2 Event Ticket Flow
```
User visits /Tickets → GET /api/events
  → Selects date from calendar grid
  → Opens booking modal → enters name/phone, selects stag/girl counts
  → POST /api/payments/create-order (Razorpay)
  → Razorpay checkout opens
  → On success: POST /api/payments/verify
    → Creates Ticket document
    → Redirects to /Tickets/[ticketId]
```

### 8.3 Reservation Flow
```
User visits /Reservations → selects Table or Private Space
  → Form: name, phone, email, date, time slot, zone, guests
  → POST /api/reservations
    → Private space: double-booking overlap check
    → Creates Reservation document
    → WhatsApp confirmation with e-ticket URL
  → Success receipt with reservation details
```

### 8.4 Admin Order Placement
```
Admin opens /admin/orders
  → Selects table from grid (occupied tables show active orders)
  → For idle table: opens menu ordering panel
    → Search/browse categories → add items to admin cart
    → POST /api/orders (or PATCH existing order to merge items)
  → Can print KOT (kitchen ticket) and Bill (GST invoice)
```

---

## 9. Key Business Logic

### 9.1 Analytics System
- **MenuItem.analytics** tracks: viewsCount, cartAddsCount, ordersCount, revenueGenerated
- **Co-occurrence matrix**: tracks which items are bought together in the same order
- **Order frequency**: 7-day trend graph per menu item
- **Traffic logging**: page visits logged via `PageVisitLogger` component

### 9.2 Reservation Intercept
When a customer scans a table QR code that has a reservation:
1. System checks `/api/reservations` for today's bookings matching the table
2. Shows "Table Reserved" modal with reservation holder's name
3. Customer verifies identity via phone number
4. Dining credit = `guestsCount × ₹200` applied to cart total
5. Credits auto-deduct at checkout

### 9.3 Self-Healing Migrations
- **Order number migration**: Converts old `MG` prefixed order numbers to `T{tableId}-{seq}` format
- **Timezone date migration**: Fixes reservation dates that were stored with UTC offset errors

### 9.4 WhatsApp Integration
- Multi-session gateway with API key authentication
- Auto-sends: order confirmations, reservation confirmations, check-in e-bills, reservation e-tickets
- Non-blocking (fire-and-forget with error catching to prevent crashes)

### 9.5 GST Invoice System
- CGST 2.5% + SGST 2.5% = 5% total tax
- Thermal printer format (80mm) for KOT and Bill
- UPI QR code embedded in bills
- GSTIN: 10CKJPD4763L1Z6

---

## 10. Environment Variables

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB connection string |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Client-side Razorpay key |
| `WHATSAPP_GATEWAY_URL` | WhatsApp gateway base URL |
| `WHATSAPP_API_KEY` | Gateway API authentication |
| `WHATSAPP_CLIENT_ID` | WhatsApp session client ID |

---

## 11. Static Assets (`public/`)

| Directory | Contents |
|-----------|----------|
| `/imgs/` | Logo, OG images, reserved indicator |
| `/videos/` | Hero videos (`video-left.mp4`, etc.) |
| `/assets/videos/` | Under-construction animation |
| `/assets/icons/categories/v1/` | Category icons (PNG, active/inactive) |
| `/assets/icons/categories/v2/` | Category icons (WebP, active/inactive) |
| `/assets/icons/categories/v3/` | Category icons (SVG, active/inactive) |
| `/assets/bg/` | Background images |
| `/r-imgg/` | Ambiance gallery photos (WhatsApp uploads) |
| `/upi-qr.png` | UPI payment QR code |

---

## 12. Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev --turbopack -p 8000` | Development server on port 8000 |
| `build` | `next build` | Production build |
| `start` | `next start -p 8000` | Production server on port 8000 |
| `lint` | `next lint` | ESLint |

Seeding scripts (run manually):
- `seedmenu.js` — Populate menu items
- `seed_tables.js` — Populate tables
- `recover.js` — Data recovery utility
