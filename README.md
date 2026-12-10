# DarshanEase — Temple Darshan Slot Booking & Smart Queue Management Platform

**Status:** completed  
**Domain:** Travel & Hospitality  
**Progress:** 100%

> **Live Demo (Frontend SPA on Vercel):** https://darshanease-app.vercel.app  
> **Live API Health (Express Serverless on Vercel):** https://darshanease-api.vercel.app/api/health  
> **GitHub Repository:** https://github.com/FaraFuru/darshan-ease

---

## Overview

**DarshanEase** is a production-ready MERN stack platform engineered to modernize temple darshan ticket booking, real-time queue management, crowd prediction, and charitable Seva donations across sacred pilgrimage centers.

### Key Highlights & Domain Innovations
- **Smart Crowd Predictor & Peaceful Darshan Slot Recommender (`/api/temples/:id/smart-insights`)**: Computes real-time Crowd Density Index (0–100%), festival-adjusted queue wait times, 6-band hourly congestion forecast curves (Recharts `AreaChart`), and Peace-Ranked slots prioritizing senior-citizen accessibility.
- **Digital QR E-Pass, Virtual Queue Tokens & 80G Seva Donation Receipts**: Every booking issues a deterministic verifiable pass code (`DE-YYYY-XXXXXX`), offline-safe SVG QR pass, sequential Virtual Queue Token (`Q-101`/`VQ-101`), 4-stage live queue progress bar, printable ticket + tax-exempt 80G donation receipt, and 1-click Organizer Gate QR Check-In verification.
- **Multi-Role Governance (RBAC)**:
  - **Devotee (`user`)**: Temple discovery, live crowd filters, atomic slot booking, loyalty point redemption, Seva donations, booking reschedule/cancellation with atomic seat restoration, live notifications, and ratings/reviews.
  - **Temple Organizer (`organizer`)**: Organizer Studio with 1-Click Gate QR Verifier, Virtual Queue status controls (`Boarding` → `Checked-In` → `Completed`), Darshan Slot CRUD, Live Crowd Alert Broadcaster, Recharts analytics, and CSV export.
  - **Administrator (`admin`)**: Platform Governance Console with MongoDB Aggregation Analytics (4 Recharts charts + CSV export), User/Organizer approval & suspension, Festival Event scheduling, and Immutable Audit Logs.
- **Modern Web Accessibility (WCAG 2.1 AA)**: Native `<dialog>` modals (`showModal()`, `closedby="any"` + fallback, `overscroll-behavior: contain`), semantic `<search>` landmarks, container-query responsive tables (`tabindex="0"`, `role="region"`), accessible forms (`autocomplete`, `:user-invalid`, `aria-pressed`), and `onError` local SVG image fallbacks.

---

## 1-Click Demo Accounts (Live & Local)

Click any **1-Click Demo Login** button on `/auth`, or sign in with password **`Password123!`**:

| Role | Name | Email | Capabilities |
| :--- | :--- | :--- | :--- |
| **Devotee** | Shiva Kumar | `shiva@darshanease.in` | Browse temples, Smart Crowd Predictor, Book slots, QR Pass & Reschedule |
| **Organizer** | Tirumala Devasthanam Trust | `tirumala@darshanease.in` | Gate QR Verifier, Queue Check-In, Slot CRUD, Crowd Alerts, Analytics |
| **Admin** | Dr. Arvind Iyer | `admin@darshanease.in` | Platform Analytics + CSV, User/Organizer Governance, Festivals, Audit Log |

---

## Tech Stack & Project Structure

```text
Project3/
├── Client/                     # React 18 + Vite 6 + Tailwind CSS v4 + Recharts + Axios
│   ├── public/temple-fallback.svg
│   ├── src/components/         # Navbar, Footer, ModalDialog (<dialog>), QRPassCard, CrowdBadge
│   ├── src/pages/              # Home, Temples, TempleDetail, Auth, MyBookings, Profile, Organizer, Admin
│   ├── vite.config.js          # manualChunks code-splitting (0 warnings)
│   └── vercel.json             # SPA fallback routing
├── Server/                     # Node.js ES Modules + Express MVC + Mongoose + JWT + bcryptjs
│   ├── api/index.js            # Vercel serverless entrypoint
│   ├── config/db.js            # Cached Atlas connector + Windows SRV DNS fix
│   ├── models/                 # 8 Mongoose schemas (User, Temple, DarshanSlot, Booking, Review, TempleEvent, Notification, AuditLog)
│   ├── controllers/            # Modular REST controllers + Aggregation pipelines
│   ├── middleware/             # JWT protect/RBAC, centralized errors, serverless /tmp Multer
│   ├── utils/                  # Smart Crowd Predictor engine, JWT helper, Audit helper
│   ├── tests/api.integration.test.js  # 16 automated end-to-end API assertions
│   └── seed.js                 # Idempotent demo data seeder
├── docs/                       # Formal Project Documentation & Phase-Wise Templates
├── .github/workflows/ci.yml    # GitHub Actions syntax & production build CI
├── deliverables/               # Skill Wallet managed deliverables folder
└── tasks/                      # Skill Wallet managed WBS folder
```

---

## Local Setup & Verification

```bash
# 1. Backend setup & seed
cd Server
cp .env.example .env            # Configure MONGO_URI and JWT_SECRET
npm install
npm run seed                    # Seeds 6 temples, 18 slots, demo accounts, events & bookings
npm test                        # Runs 16 automated API integration tests
npm run dev                     # Starts API on http://localhost:5000

# 2. Frontend setup
cd ../Client
npm install
npm run dev                     # Starts Vite dev server on http://localhost:5173
npm run build                   # Verifies production bundle (0 errors, 0 warnings)
```
