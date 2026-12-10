# DarshanEase — Phase-Wise Project Implementation Templates (Weeks 1–5)

**Project Title:** DarshanEase — Temple Darshan Slot Booking & Smart Queue Management Platform  
**Domain:** Travel & Hospitality  
**Technology Stack:** MongoDB Atlas · Express.js (ES Modules) · React 18 (Vite 6 + Tailwind CSS v4) · Node.js  
**Repository:** https://github.com/FaraFuru/darshan-ease

---

## Milestone 1 (Week 1): Project Setup & Configuration

| Attribute | Details |
| :--- | :--- |
| **Phase Goal** | Initialize the full-stack MERN monorepo (`Client/` and `Server/`), configure development tooling, environment templates, CI workflow, and version control hygiene. |
| **Planned Effort** | 12 Hours |
| **Actual Effort** | 11.5 Hours (95.8% Utilization) |
| **Status** | Completed |

### Key Deliverables & Tasks Completed
1. **Toolchain & Runtime Verification**: Verified Node.js v24 LTS, npm v11, Git CLI, and MongoDB Atlas Cluster0 connectivity (`project3` database).
2. **Monorepo Architecture Scaffolding**:
   - Created `Server/` (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `utils/`, `tests/`, `api/`, `server.js`, `seed.js`).
   - Created `Client/` (`src/components/`, `src/pages/`, `src/context/`, `src/services/`, `src/utils/`, `public/`).
3. **Dependency Installation**:
   - **Backend**: `express`, `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `multer`.
   - **Frontend**: `react`, `react-dom`, `react-router-dom`, `axios`, `lucide-react`, `recharts`, `react-hot-toast`, `tailwindcss` v4 (`@tailwindcss/vite`), `vite` v6.
4. **Build & CI Configuration**: Configured Vite `manualChunks` (`vendor-react`, `vendor-charts`, `vendor-icons`), Vercel SPA/serverless configs (`vercel.json`), standard `.gitignore`, and GitHub Actions CI (`.github/workflows/ci.yml`).

### Verification & Sign-Off
- `npm install` completed with zero dependency conflicts in both workspaces.
- Clean repository structure synchronized with Skill Wallet preserving `deliverables/` and `tasks/`.

---

## Milestone 2 (Week 2): Backend Development & RESTful API Architecture

| Attribute | Details |
| :--- | :--- |
| **Phase Goal** | Build secure Express.js ES Modules MVC REST APIs with JWT authentication, Role-Based Access Control (Devotee, Organizer, Admin), centralized error handling, and domain innovation engines. |
| **Planned Effort** | 18 Hours |
| **Actual Effort** | 17 Hours (94.4% Utilization) |
| **Status** | Completed |

### Key Deliverables & Tasks Completed
1. **Express Server & Serverless Entry**: Built `Server/server.js` and `Server/api/index.js` with multi-origin `CLIENT_URL` CORS, JSON body parsing, static upload serving, and `/api/health` telemetry endpoint.
2. **Authentication & RBAC Middleware**:
   - Implemented `bcryptjs` password hashing and JWT Bearer authentication (`authMiddleware.js`).
   - Built `protect`, `authorize(...roles)`, and `requireActiveOrganizer` guards protecting Devotee, Organizer, and Admin endpoints.
3. **Modular MVC Routes & Controllers**:
   - `/api/auth` — Register, Login, Logout, Profile fetch/update.
   - `/api/temples` — Search/filter temples, Temple detail, Organizer temple CRUD, Live Crowd Alert broadcast, and `/smart-insights`.
   - `/api/slots` — Slot listing, Cross-temple Peaceful Slot Recommender (`/recommend`), Organizer CRUD.
   - `/api/bookings` — Atomic seat-locking checkout, duplicate booking 409 guard, authoritative server-side pricing + loyalty redemption + Seva donation totals, QR E-Pass code & Virtual Queue Token generation, atomic reschedule & cancellation, Organizer pass verification & queue status updates.
   - `/api/reviews`, `/api/events`, `/api/admin` — Devotee feedback (409 duplicate guard), Temple Festival scheduling, User/Organizer governance, Notifications, Immutable Audit Logs, and MongoDB Aggregation Analytics.
4. **Centralized Error & Serverless Upload Safety**: Handled CastError, ValidationError, Duplicate Key (11000 → HTTP 409), JWT failures, and Vercel `/tmp` safe Multer uploads.

### Verification & Sign-Off
- All route modules syntax-checked (`node --check`) and validated via automated integration suite.

---

## Milestone 3 (Week 3): Database Integration & Schema Modeling

| Attribute | Details |
| :--- | :--- |
| **Phase Goal** | Design normalized MongoDB Mongoose schemas aligned to the DarshanEase ER diagram, establish resilient Atlas connectivity, build aggregation pipelines, and create idempotent seed data. |
| **Planned Effort** | 14 Hours |
| **Actual Effort** | 13 Hours (92.9% Utilization) |
| **Status** | Completed |

### Key Deliverables & Tasks Completed
1. **Resilient Atlas Connector (`Server/config/db.js`)**:
   - Implemented cached Mongoose connection promise for Vercel serverless cold starts.
   - Added Windows local SRV DNS resolver workaround (`dns.setServers(['8.8.8.8', '1.1.1.1'])`) with IPv4 `family: 4`.
2. **8 Production Mongoose Schemas**:
   - `User`, `Temple`, `DarshanSlot`, `Booking`, `Review`, `TempleEvent`, `Notification`, and `AuditLog`.
   - Enforced relational references (`ObjectId`), compound indexes (`temple + date` on slots; unique `user + temple` on reviews), and atomic `$inc` inventory updates.
3. **Aggregation Pipelines (`adminController.js`)**: Built multi-stage MongoDB aggregations for Revenue vs Seva Donations per temple, daily devotee trends, ticket tier mix, crowd distribution, and donation causes.
4. **Idempotent Seeding (`Server/seed.js`)**: Seeded 6 demo accounts across 3 roles, 6 iconic Indian temples (all photography URLs verified HTTP 200), 18 Darshan slots, 4 festival events, 7 sample bookings, 6 reviews, 4 notifications, and audit records.

### Verification & Sign-Off
- `npm run seed` executed cleanly against MongoDB Atlas `project3` with 0 errors.

---

## Milestone 4 (Week 4): Frontend Development & Modern Web Accessibility

| Attribute | Details |
| :--- | :--- |
| **Phase Goal** | Build a responsive, accessible React 18 + Tailwind CSS v4 Single Page Application featuring multi-role dashboards, interactive Recharts visualizations, and two domain-specific innovations. |
| **Planned Effort** | 20 Hours |
| **Actual Effort** | 19 Hours (95.0% Utilization) |
| **Status** | Completed |

### Key Deliverables & Tasks Completed
1. **Design System & Modern Web Accessibility (WCAG 2.1 AA)**:
   - Crafted a Sacred Heritage aesthetic (Deep Temple Maroon, Saffron, Burnished Gold, Warm Sandstone Cream) with Playfair Display + Plus Jakarta Sans typography.
   - Implemented native `<dialog>` modals (`showModal()`, `closedby="any"` + pointer-bounds fallback, `overscroll-behavior: contain`), semantic `<search>` landmarks, container-query responsive tables (`.table-wrapper` with `tabindex="0"` and `role="region"`), accessible forms (`autocomplete`, `:user-invalid`, `aria-pressed` password toggles), and local SVG `onError` image fallbacks.
2. **Devotee Portal**:
   - Home Page with live Peaceful Darshan Recommender Strip and Featured Shrines.
   - Temples Directory with real-time crowd, state, and wait-time filters.
   - Temple Detail Page featuring the **Smart Crowd Predictor Hourly Forecast (Recharts AreaChart)**, slot booking dialog with Seva Donation & loyalty redemption, and devotee reviews.
   - My Bookings Passbook with **Digital QR E-Pass + Virtual Queue Stepper + Printable 80G Donation Receipt**, Reschedule, and Cancel confirmation dialogs.
   - Profile & Live Notifications Center.
3. **Organizer Studio & Admin Console**:
   - Organizer Studio with 1-Click Gate QR Pass Verifier, Live Queue Status controls (`Boarding` → `Checked-In` → `Completed`), Temple Alert Broadcaster, Slot CRUD, Recharts revenue chart, and CSV export.
   - Admin Console with 4 Recharts platform visualizations, CSV export, User/Organizer approval governance, Festival Event scheduler, and Immutable Audit Log viewer.
   - Auth Portal with 1-Click Demo Login buttons for all 3 roles.

### Verification & Sign-Off
- `npm run build` produced an optimized Vite 6 bundle with **0 errors and 0 warnings**.

---

## Milestone 5 (Week 5): Integration Testing, Cloud Deployment & Final Packaging

| Attribute | Details |
| :--- | :--- |
| **Phase Goal** | Execute automated end-to-end API testing, deploy Backend & Frontend live to Vercel, verify live CORS/API health, author formal documentation, and package clean submission deliverables. |
| **Planned Effort** | 12 Hours |
| **Actual Effort** | 11.5 Hours (95.8% Utilization) |
| **Status** | Completed |

### Key Deliverables & Tasks Completed
1. **Automated End-to-End Integration Testing (`Server/tests/api.integration.test.js`)**:
   - Executed 16 automated integration assertions covering health telemetry, Smart Crowd Predictor, registration/login, HTTP 401/403 RBAC enforcement, HTTP 409 duplicate booking/review guards, atomic seat locking, server-side pricing, QR verification, rescheduling, atomic cancellation seat restoration, and Admin aggregation analytics.
   - Result: **16/16 Tests Passed (100%)**.
2. **Production Cloud Deployment (Vercel)**:
   - Deployed Express API (`darshanease-api`) and React SPA (`darshanease-app`) to Vercel Production with Atlas environment secrets configured.
   - Verified live `/api/health`, `/api/temples`, frontend HTTP 200, and cross-origin login.
3. **Documentation & Clean Deliverables Packaging**:
   - Authored formal `PROJECT_DOCUMENTATION.md` and `PHASE_WISE_TEMPLATES.md` and rendered publication-grade PDFs via headless Edge.
   - Packaged clean `1_DarshanEase_Code_Files.zip` via `git archive` excluding `node_modules/`, `.env`, `.vercel`, and `.git/`.

---

## Overall Effort Utilization Summary

| Milestone | Planned Hours | Actual Hours | Utilization | Status |
| :--- | :---: | :---: | :---: | :---: |
| Milestone 1: Setup & Configuration | 12.0 | 11.5 | 95.8% | Completed |
| Milestone 2: Backend Development | 18.0 | 17.0 | 94.4% | Completed |
| Milestone 3: Database Integration | 14.0 | 13.0 | 92.9% | Completed |
| Milestone 4: Frontend Development | 20.0 | 19.0 | 95.0% | Completed |
| Milestone 5: Testing & Deployment | 12.0 | 11.5 | 95.8% | Completed |
| **Total Capstone Effort** | **76.0** | **72.0** | **94.7%** | **100% Complete** |
