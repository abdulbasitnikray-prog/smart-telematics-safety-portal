# Software Design Description (SDD)
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)

---

## 1. System Architecture
Three-tier client-server monorepo:
- **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Axios, Recharts, html5-qrcode, qrcode.
- **Backend (`backend/`)**: Node.js, Express.js, TypeScript, Prisma ORM, Zod, JWT, bcryptjs.
- **Database**: PostgreSQL 16.

## 2. Module Breakdown
- **Backend (`backend/src/`)**: `config/`, `middleware/` (`auth`, `rbac`, `validate`, `errorHandler`), `validators/`, `utils/` (`jwt`, `hash`, `accessPass`, `response`), `services/`, `controllers/`, `routes/`.
- **Frontend Shared (`frontend/src/shared/`)**: `types/`, `services/api.ts`, `contexts/AuthContext.tsx`, `hooks/`, `components/`, `layouts/`, `utils/`.
- **Operator Mobile UI (`frontend/src/operator/`)**: Mobile-first interface for QR scanning, dynamic safety checklists, pass display, fault reporting, and inspection history.
- **Admin Dashboard (`frontend/src/admin/`)**: Desktop supervisor portal for equipment CRUD, printable QR generation, checklist management, inspection records, access pass revocation, maintenance resolution, operator management, and Recharts analytics.

## 3. Core Safety Workflow
1. Operator scans QR code or enters equipment code -> `GET /api/equipment/code/:code`.
2. Operator submits checklist responses -> `POST /api/inspections`.
3. Backend executes `prisma.$transaction`:
   - Rejects `OUT_OF_SERVICE` or `UNDER_MAINTENANCE` equipment.
   - Validates all `isRequired` items are answered.
   - If any `isCritical` item is `NO`: marks inspection `FAILED`, sets equipment `OUT_OF_SERVICE`, logs audit event, issues no pass.
   - Otherwise if all required items pass: marks inspection `PASSED`, creates `AccessPass`, logs audit event.

## 4. Security
- Passwords hashed with bcryptjs (10 rounds).
- JWT bearer authentication on all protected endpoints.
- RBAC middleware (`authorize('ADMIN', 'SUPERVISOR')`) on administrative routes.
- Zod input validation on all POST/PUT payloads.
