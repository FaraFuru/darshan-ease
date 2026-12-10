# DarshanEase — Temple Darshan Slot Booking & Smart Queue Management Platform

**Formal Project Documentation — MERN Stack Capstone (Project 3)**  
**Domain:** Travel & Hospitality  
**Stack:** MongoDB Atlas · Express.js (ES Modules) · React 18 (Vite 6 + Tailwind CSS v4 + Recharts) · Node.js  
**GitHub Repository:** https://github.com/FaraFuru/darshan-ease  
**Live Frontend URL (Vercel):** `https://darshanease-app.vercel.app`  
**Live Backend API URL (Vercel):** `https://darshanease-api.vercel.app`

---

## 1. Executive Summary & Problem Statement

Religious pilgrimage centers and temples across India experience heavy devotee inflow, prolonged waiting times, and unpredictable crowd surges—especially during festivals, weekends, and auspicious days. Traditional manual ticketing and static scheduling systems suffer from lack of real-time capacity visibility, overcrowding risks, unorganized queues, and limited administrative telemetry.

**DarshanEase** addresses these operational and devotee-experience challenges through a centralized, cloud-deployed MERN platform featuring:
- **Real-Time Darshan Slot Booking with Atomic Seat Locking** (eliminating overselling during concurrent peak traffic).
- **Multi-Role Governance (RBAC)** across **Devotees (`user`)**, **Temple Organizers (`organizer`)**, and **System Administrators (`admin`)**.
- **Domain Innovation #1 — Smart Crowd Predictor & Peaceful Darshan Slot Recommender Engine**, calculating real-time crowd density indices, festival-adjusted queue wait estimates, hourly congestion forecasts, and Peace-Ranked slot recommendations prioritizing senior-citizen accessibility.
- **Domain Innovation #2 — Digital QR E-Pass, Sequential Virtual Queue Tokens & Tax-Exempt 80G Seva Donation Receipts**, paired with 1-click Organizer Gate Check-In verification and live boarding status notifications.
- **Executive Analytics & Governance**, powered by multi-stage MongoDB Aggregation Pipelines, Recharts visualizations, CSV exports, and Immutable Audit Logs.

---

## 2. Learning Objectives Alignment Matrix

| # | Capstone Objective | Implementation Evidence in DarshanEase |
| :---: | :--- | :--- |
| 1 | Understand pilgrimage crowd & queue challenges | Modeled temple capacity, base wait times, festival surge multipliers, and hourly crowd bands in `crowdEngine.js` |
| 2 | Design & develop a full-stack MERN application | Clean `Client/` (React 18 + Vite 6 + Tailwind v4) & `Server/` (Express ES Modules MVC + Mongoose + Atlas) monorepo |
| 3 | Responsive, user-friendly React UI for devotees & admins | Sacred Heritage UI, mobile navigation drawer, native `<dialog>` modals, container-query responsive tables |
| 4 | Secure & scalable RESTful APIs (Node/Express) | 7 modular route groups (`/auth`, `/temples`, `/slots`, `/bookings`, `/reviews`, `/events`, `/admin`), centralized error middleware |
| 5 | MongoDB database modeling for bookings, profiles, slots & queue | 8 normalized Mongoose schemas (`users`, `temples`, `darshanslots`, `bookings`, `reviews`, `templeevents`, `notifications`, `auditlogs`) |
| 6 | Online slot booking & digital queue management | Atomic `$inc` seat lock/release, reschedule swap, sequential Virtual Queue Tokens (`Q-101`, `VQ-101`), QR E-Pass verification |
| 7 | Real-time updates & notifications | Organizer Live Crowd Alert Broadcaster + automatic Booking, Reschedule, Queue Boarding, and Festival notifications |
| 8 | Role-Based Access Control (Devotee, Staff/Organizer, Admin) | JWT Bearer auth + `protect`, `authorize(...roles)`, and `requireActiveOrganizer` middleware with 401/403 enforcement |
| 9 | Data security, validation & error handling | `bcryptjs` hashing, authoritative server-side pricing, HTTP 409 duplicate guards, Mongoose validation, `:user-invalid` UI |
| 10 | Performance optimization for peak traffic | Compound MongoDB indexes, cached serverless DB promises, Vite 6 `manualChunks` code-splitting, lazy image loading |
| 11 | Cloud deployment & environment configuration | Dual Vercel production deployments (`darshanease-api` & `darshanease-app`), multi-origin CORS, serverless `/tmp` uploads |
| 12 | Enhance devotee safety, accessibility & operational efficiency | WCAG 2.1 AA inclusive UX, Senior Citizen priority flagging, Smart Crowd Predictor, Analytics + CSV reporting |

---

## 3. System Architecture & Data Flow

DarshanEase follows a decoupled 3-tier serverless-compatible MERN architecture:

1. **Presentation Tier (`Client/` on Vercel CDN)**: React 18 SPA bundled with Vite 6 and styled with Tailwind CSS v4. Communicates exclusively via Axios with automatic JWT Bearer header injection (`src/services/api.js`).
2. **Application & API Tier (`Server/` on Vercel Serverless / Node.js)**: Express.js ES Modules MVC server (`server.js` + `api/index.js`) enforcing authentication, RBAC, atomic inventory locks, server-side financial calculations, Smart Crowd Prediction (`utils/crowdEngine.js`), and Immutable Audit Logging (`utils/auditHelper.js`).
3. **Persistence Tier (MongoDB Atlas `project3`)**: Cloud-hosted MongoDB replica set accessed via Mongoose with connection promise caching and Windows local SRV DNS failover (`config/db.js`).

### End-to-End Booking & Queue Sequence
1. Devotee authenticates via `/api/auth/login` (or 1-Click Demo Login) and receives a signed JWT.
2. Devotee inspects a temple via `GET /api/temples/:id`, receiving live slots, events, reviews, and computed `smartInsights` (crowd density index, hourly forecast, Peace-Ranked slots).
3. Devotee submits `POST /api/bookings` with `slotId`, `ticketType`, `devoteeCount`, optional `donationAmount` + `donationCause`, and loyalty toggle.
4. Backend checks duplicate active booking (HTTP 409 guard), atomically decrements `availableSeats` via `findOneAndUpdate({ availableSeats: { $gte: qty } }, { $inc: { availableSeats: -qty } })`, computes authoritative total server-side, issues `bookingCode` (`DE-YYYY-XXXXXX`) + `queueToken` (`Q-XXX`/`VQ-XXX`), logs an immutable `AuditLog`, and creates a confirmation `Notification`.
5. At the temple gate, the Organizer enters `bookingCode` into the **Gate QR Verifier** (`GET /api/bookings/verify/:code`) and advances queue status (`Scheduled` → `Boarding` → `Checked-In` → `Completed`), immediately notifying the devotee.

---

## 4. Database Schema Design (`project3`)

| Collection | Primary & Foreign Keys | Key Attributes & Business Constraints |
| :--- | :--- | :--- |
| **`users`** | `_id` (PK), `email` (Unique) | `name`, `password` (bcrypt salt 10, `select: false`), `phone`, `address`, `role` (`user`/`organizer`/`admin`), `status` (`active`/`pending`/`suspended`), `loyaltyPoints` |
| **`temples`** | `_id` (PK), `slug` (Unique), `organizer` (FK→`users`) | `name`, `deity`, `location`, `city`, `state`, `openTime`, `closeTime`, `imageUrl`, `facilities[]`, `dressCode`, `crowdLevel`, `baseWaitMinutes`, `ratingAvg`, `reviewCount`, `activeAlert` |
| **`darshanslots`** | `_id` (PK), `temple` (FK→`temples`), `organizer` (FK→`users`) | `title`, `poojaType`, `date`, `startTime`, `endTime`, `totalSeats`, `availableSeats` (atomic `$inc`), `normalPrice`, `vipPrice`, `isSpecialSlot`, `seniorFriendly`, `status` |
| **`bookings`** | `_id` (PK), `bookingCode` (Unique), `user`, `temple`, `slot`, `organizer` | `ticketType`, `devoteeCount`, `devoteeNames[]`, `unitPrice`, `ticketSubtotal`, `donationAmount`, `donationCause`, `discountAmount`, `totalAmount`, `queueToken`, `queueStatus`, `status`, `paymentMethod`, `paymentStatus`, `specialAssistance` |
| **`reviews`** | `_id` (PK), Unique `(user, temple)` | `rating` (1–5), `crowdExperience` (1–5), `comment`; recalculates `temple.ratingAvg` automatically |
| **`templeevents`** | `_id` (PK), `temple` (FK), `createdBy` (FK) | `title`, `eventDate`, `startTime`, `endTime`, `expectedCrowdMultiplier` (1.0–3.5x), `description`, `status` |
| **`notifications`** | `_id` (PK), `recipient` (FK/null), `temple` (FK) | `type` (`Booking`/`CrowdAlert`/`QueueUpdate`/`Festival`/`System`), `title`, `message`, `isRead` |
| **`auditlogs`** | `_id` (PK), `actor` (FK→`users`) | `actorName`, `actorRole`, `action`, `targetType`, `targetId`, `details`, `createdAt` (immutable append-only) |

---

## 5. RESTful API Specification

| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Live API & MongoDB connection status |
| `POST` | `/api/auth/register` | Public | Register Devotee or Organizer (409 on duplicate; blocks self-admin) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + profile |
| `GET` / `PUT` | `/api/auth/me`, `/api/auth/profile` | Authenticated | Fetch or update personal profile & password |
| `GET` | `/api/temples` | Public | Search/filter temples with real-time aggregated open seat counts |
| `GET` | `/api/temples/:id` | Public | Temple detail + slots + events + reviews + `smartInsights` |
| `GET` | `/api/temples/:id/smart-insights` | Public | Smart Crowd Predictor density index, hourly forecast & Peace-Ranked slots |
| `POST` / `PUT` | `/api/temples`, `/api/temples/:id` | Organizer / Admin | Create or update temple details & photo (serverless-safe Multer) |
| `POST` | `/api/temples/:id/alert` | Organizer / Admin | Update crowd telemetry & broadcast live CrowdAlert notification |
| `GET` | `/api/slots`, `/api/slots/recommend` | Public | List slots or fetch cross-temple Peaceful Darshan recommendations |
| `POST` / `PUT` / `DELETE` | `/api/slots`, `/api/slots/:id` | Organizer / Admin | Full CRUD management for Darshan slots |
| `POST` | `/api/bookings` | Authenticated | Atomic booking creation, server-side pricing, QR code & queue token |
| `GET` | `/api/bookings/my` | Authenticated | Devotee booking history & passbook |
| `PATCH` | `/api/bookings/:id/reschedule` | Owner / Admin | Atomic seat swap from old slot to new open slot at same temple |
| `PATCH` | `/api/bookings/:id/cancel` | Owner / Org / Admin | Cancel booking, restore seats atomically, mark refund |
| `GET` | `/api/bookings/organizer` | Organizer / Admin | Live bookings feed for organizer's temples |
| `GET` | `/api/bookings/verify/:code` | Organizer / Admin | Verify QR E-Pass authenticity at temple gate |
| `PATCH` | `/api/bookings/:id/queue` | Organizer / Admin | Advance Virtual Queue status (`Boarding` → `Checked-In` → `Completed`) |
| `GET` / `POST` / `DELETE` | `/api/reviews`, `/api/events` | Public / Role-guarded | Manage devotee reviews (409 duplicate guard) & festival events |
| `GET` | `/api/admin/analytics` | Organizer / Admin | Multi-stage MongoDB aggregation analytics (scoped by role) |
| `GET` / `PATCH` / `DELETE` | `/api/admin/users`, `/api/admin/audit-logs` | Admin | User/Organizer governance & immutable audit trail |
| `GET` / `PATCH` | `/api/admin/notifications` | Authenticated | Fetch live alerts and mark notifications as read |

---

## 6. Domain Innovations & Analytics

### Innovation 1: Smart Crowd Predictor & Peaceful Darshan Slot Recommender
Located in `Server/utils/crowdEngine.js`, the engine combines real-time slot occupancy (`bookedSeats / totalSeats`), time-of-day surge curves (Dawn Aarti `0.72x` through Midday Peak `1.45x` and Afternoon Lull `0.65x`), and active festival crowd multipliers from `TempleEvent` to compute:
- **Crowd Density Index (0–100%)** and **Estimated Wait Time (minutes)**.
- **6-Band Hourly Forecast Curve** rendered via Recharts `AreaChart` on every Temple Detail page.
- **Peace Score (0–100)** ranking every open slot by spare seat capacity, calm time band, and senior-citizen accessibility (`seniorFriendly`), displayed on both the Home Page and Temple Detail views.

### Innovation 2: Digital QR E-Pass, Virtual Queue Token & 80G Seva Donation Receipt
Every confirmed booking generates a cryptographic `DE-YYYY-XXXXXX` pass code, a deterministic offline-safe inline SVG QR matrix (`generateQRMatrix`), an auto-incremented Virtual Queue Token (`Q-101` / `VQ-101`), a 4-stage live queue progress bar, and a print-formatted combined Darshan E-Ticket & Tax-Exempt 80G Seva Donation Receipt (`@media print`). Temple Organizers verify passes in 1 click via the Gate QR Verifier in the Organizer Studio.

---

## 7. Security Threat Model & Scalability

| Security Threat | Mitigation Implemented in DarshanEase |
| :--- | :--- |
| **Privilege Escalation (Self-Admin Registration)** | `registerUser` strictly sanitizes `role` to `'user'` or `'organizer'`; new organizers default to `status: 'pending'` until Admin approval (`requireActiveOrganizer`). |
| **Client-Side Price Tampering** | `createBooking` ignores any client-submitted totals; ticket tier price, loyalty discount cap, and donation subtotal are calculated authoritatively on the server from database records. |
| **Concurrent Overselling (Race Condition)** | Atomic MongoDB conditional update (`findOneAndUpdate({ availableSeats: { $gte: qty } }, { $inc: { availableSeats: -qty } })`) prevents negative seat counts under simultaneous bookings. |
| **Duplicate Bookings & Review Spam** | Explicit duplicate-check + compound unique index `(user, temple)` on `Review` returning semantic HTTP `409 Conflict`. |
| **Credential Compromise** | `bcryptjs` salted hashing (`10` rounds), `password` field marked `select: false` on Mongoose schema, signed JWT expiration, and `.env` excluded via `.gitignore`. |
| **Serverless Read-Only Filesystem Crash** | `uploadMiddleware.js` dynamically switches Multer storage to `os.tmpdir()/darshanease-uploads` when `process.env.VERCEL` is set, preventing `EROFS` crashes on Vercel `/var/task`. |

---

## 8. Accessibility (WCAG 2.1 AA) & Inclusive Design

Guided by **Modern Web Guidance**, DarshanEase prioritizes accessibility for pilgrims of all ages and abilities:
- **Native `<dialog>` Modals (`ModalDialog.jsx`)**: Uses `showModal()` for top-layer focus trapping, native `Esc` dismissal, inert background, automatic focus restoration, `overscroll-behavior: contain` on both `dialog:modal` and `dialog::backdrop`, `closedby="any"` with pointer-bounds Safari fallback, and `autofocus` on the safe "Keep Booking" action in destructive cancellation dialogs.
- **Semantic Landmarks & Keyboard Navigation**: Includes a "Skip to main content" link, `<search>` landmarks wrapping filter bars, `<main>`, `<header>`, `<nav aria-label>`, and keyboard-scrollable tables (`tabindex="0"`, `role="region"`, `aria-labelledby`).
- **Container-Query Responsive Tables (`.table-wrapper`)**: Uses `container-type: inline-size` with sticky headers on desktop and stacked card layouts under `@container (width < 640px)` using `data-label` pseudo-elements.
- **Accessible Forms**: Every input has an explicit `<label htmlFor>`, proper `autocomplete` attributes (`email`, `current-password`, `new-password`, `tel`, `street-address`), `:user-invalid` validation feedback, 44–48px minimum touch targets, `aria-pressed` password visibility toggle, and high-contrast `:focus-visible` outlines.
- **Non-Color Indicators & Senior Inclusion**: `CrowdBadge` pairs distinct icons and text labels with colors; bookings include a dedicated **Senior Citizen / Wheelchair Priority Gate Assistance** flag.

---

## 9. Automated Testing & Verification Matrix

Executed via `npm test` in `Server/` (`Server/tests/api.integration.test.js`) against live MongoDB Atlas (`project3`):

| Test # | Assertion Scope | Expected | Result |
| :---: | :--- | :---: | :---: |
| 1 | `GET /api/health` database connectivity check | HTTP 200 (`connected`) | PASS |
| 2 | `GET /api/temples` seeded temples + aggregated open seats | HTTP 200 (`>= 6` temples) | PASS |
| 3 | `GET /api/temples/:id/smart-insights` density & 6-band forecast | HTTP 200 (valid index & curve) | PASS |
| 4 | `GET /api/slots/recommend` cross-temple peaceful recommender | HTTP 200 (sorted scores) | PASS |
| 5 | `POST /api/auth/login` for Devotee, Organizer & Admin accounts | HTTP 200 + JWT tokens | PASS |
| 6 | `POST /api/auth/register` duplicate email conflict guard | HTTP 409 | PASS |
| 7 | Unauthenticated access to protected `/api/bookings/my` | HTTP 401 | PASS |
| 8 | RBAC: Devotee blocked from `/api/admin/users` & `POST /api/slots` | HTTP 403 | PASS |
| 9 | Organizer creates two Darshan slots for assigned temple | HTTP 201 (`availableSeats: 20`) | PASS |
| 10 | Devotee atomic booking + server pricing + loyalty + donation | HTTP 201 (`totalAmount: 950`) | PASS |
| 11 | Duplicate active booking for same user + slot rejected | HTTP 409 | PASS |
| 12 | Organizer QR code verification + queue advancement (`Boarding`) | HTTP 200 | PASS |
| 13 | Devotee reschedules confirmed booking with atomic seat swap | HTTP 200 | PASS |
| 14 | Devotee cancels booking with atomic seat restoration + refund | HTTP 200 (`Cancelled`/`Refunded`) | PASS |
| 15 | Duplicate review submission for same temple blocked | HTTP 409 | PASS |
| 16 | Admin aggregation analytics + immutable audit logs retrieval | HTTP 200 (`grossRevenue > 0`) | PASS |

**Frontend Production Verification**: `npm run build` in `Client/` passed in 3.94s with **0 errors and 0 warnings** (`vendor-icons` 21.4 kB, `index` 123.4 kB, `vendor-react` 238.1 kB, `vendor-charts` 435.1 kB). All 6 seeded Unsplash temple photography URLs were verified returning HTTP 200 with `/temple-fallback.svg` `onError` resilience.

---

## 10. Engineering Challenges Overcome

1. **Windows Local ISP SRV DNS Resolution**: Local Windows networks frequently block or drop `mongodb+srv://` DNS SRV queries. Solved in `Server/config/db.js` by setting public DNS servers (`8.8.8.8`, `1.1.1.1`) when running locally (`!process.env.VERCEL`) alongside IPv4 `family: 4` and promise caching for Vercel serverless reuse.
2. **Serverless File-Upload Read-Only Filesystem**: Vercel deploys serverless functions onto a read-only `/var/task` directory where calling `fs.mkdirSync('uploads')` crashes cold starts. Resolved in `uploadMiddleware.js` by routing Multer writes to `os.tmpdir()/darshanease-uploads` in Vercel environments and pairing with verified HTTPS CDN image URLs.
3. **Bundle Size Optimization with Recharts**: Charting libraries often exceed Vite’s 500 kB chunk warning threshold. Configured Rollup `manualChunks` (`vendor-react`, `vendor-charts`, `vendor-icons`) in `Client/vite.config.js` to achieve zero build warnings and optimal browser caching.
4. **Atomic Seat Integrity Under Rescheduling & Cancellation**: Rescheduling requires swapping seat inventory across two slots without race conditions. Implemented a reserve-first-then-release atomic update pattern in `bookingController.js` so seats are never double-booked or leaked.
