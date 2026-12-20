# Operations, Setup & Demo Guide
## Smart Telematics & Equipment Safety Compliance Portal

**University:** National University of Sciences and Technology (NUST), SEECS, H-12 Islamabad  
**Course:** Software Engineering — Dr. Mehwish Rashid  
**Industry Context:** Software Productivity Strategists (SPS), NSTP

---

## 1. What Is the Main Work (Core Purpose & Capabilities)

This platform replaces paper-based industrial equipment safety checklists with a centralized, enforceable digital safety compliance system.

### Main Modules & Capabilities
1. **QR-Driven Equipment Identification**
   - Every machine has a unique code (e.g., `CNC-001`, `HP-002`) encoded into a printable QR label.
   - Operators scan the QR code with a phone/laptop camera (or type the code manually) to pull live equipment status and its assigned safety checklist.
2. **Enforced Pre-Operation Safety Checklists**
   - Dynamic checklists contain **Required** and **Critical** items (`YES` / `NO` / `N/A` + remarks).
   - **Critical Failure Lockout:** Answering `NO` to any `isCritical` question automatically marks the inspection `FAILED`, transitions the equipment to `OUT_OF_SERVICE` in a PostgreSQL transaction, blocks access pass creation, and logs an audit entry.
   - **Safe Clearance:** Passing all mandatory checks marks the inspection `PASSED` and issues a time-limited **Digital Access Pass** (default 8 hours) with a unique verifiable pass QR code.
3. **Digital Access Pass Verification & Revocation**
   - Passes are tied to a specific operator, equipment, and inspection.
   - Supervisors can inspect or immediately revoke active passes (`REVOKED`), and expired passes automatically transition to `EXPIRED`.
4. **Maintenance Fault Reporting & Recovery**
   - Operators can report equipment faults (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
   - `CRITICAL` priority reports automatically lock `OPERATIONAL` equipment to `OUT_OF_SERVICE`.
   - Supervisors move reports from `OPEN` -> `IN_PROGRESS` (`UNDER_MAINTENANCE`) -> `RESOLVED` (restoring equipment to `OPERATIONAL`).
5. **Supervisor & Admin Compliance Dashboard**
   - Live KPI cards backed by PostgreSQL (Total/Operational/Out-of-Service equipment, operators, today's & failed inspections, active passes, pending maintenance).
   - Four Recharts analytics charts (Equipment Status Distribution, 7-Day Inspection Trends, Passed vs Failed Bar Chart, Common Problems by Category).
   - Full CRUD for equipment, printable QR generator, custom checklist builder, inspection audit table, and operator account control.

---

## 2. How to Run the Project

### Prerequisites
- **Node.js** v20+ (`v24.11.1` verified) & **npm** v10+
- **PostgreSQL 16** running locally on port `5432` (or Docker Desktop with `docker-compose.yml`)

### Option A — Run Locally on Windows 11
1. **Install dependencies** (from project root `smart-telematics-safety-portal/`):
   ```powershell
   npm install
   ```
2. **Configure environment variables**:
   - Ensure `backend/.env` exists (copied from `backend/.env.example`) with your PostgreSQL connection string:
     ```env
     DATABASE_URL="postgresql://telematics_user:telematics_pass@localhost:5432/telematics_db"
     JWT_SECRET=<first unique generated secret>
     JWT_REFRESH_SECRET=<second unique generated secret>
     ACCESS_PASS_DURATION_HOURS=8
     ```
   - Generate separate secrets by running `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` twice. Replace both placeholders; never commit the resulting values.
3. **Run Prisma migrations and seed sample data**:
   ```powershell
   cd backend
   npx prisma generate
   npx prisma migrate dev
   npx ts-node prisma/seed.ts
   cd ..
   ```
4. **Start both Backend (`:3000`) and Frontend (`:5173`)**:
   ```powershell
   npm run dev
   ```
   Or start them in separate terminals:
   ```powershell
   npm run dev:backend
   npm run dev:frontend
   ```
5. **Open the application in your browser**:
   - **Portal Home:** http://localhost:5173/
   - **Operator Mobile Portal:** http://localhost:5173/operator/login
   - **Supervisor / Admin Dashboard:** http://localhost:5173/admin/login
   - **API Health Check:** http://localhost:3000/api/health

### Option B — Run Automated Tests
```powershell
npm test
```
Executes all 7 Vitest + Supertest test suites (20 unit, integration, and API tests).

### Option C — Run via Docker Compose
Copy `.env.example` to `.env`, set `POSTGRES_PASSWORD`, and set distinct random
values for `JWT_SECRET` and `JWT_REFRESH_SECRET`. Generate each secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The database port is bound to localhost only.

```powershell
docker compose up --build
```

---

## 3. Demo Login Credentials

| Role | Email | Password | Portal |
|---|---|---|---|
| **Admin** | `admin@telematics.com` | `Admin@123` | `/admin/login` |
| **Supervisor** | `supervisor@telematics.com` | `Supervisor@123` | `/admin/login` |
| **Operator 1** | `operator1@telematics.com` | `Operator@123` | `/operator/login` |
| **Operator 2** | `operator2@telematics.com` | `Operator@123` | `/operator/login` |
| **Operator 3** | `operator3@telematics.com` | `Operator@123` | `/operator/login` |

---

## 4. How to Work with This Site (Step-by-Step Workflows)

### Workflow A — Operator Daily Safety Inspection (Mobile-First)
1. Go to **http://localhost:5173/operator/login** and sign in (`operator1@telematics.com` / `Operator@123`).
2. On **Operator Home**, tap **Scan Equipment QR Code**.
3. **Scan a Demo QR Code**:
   - Click **Start Camera Scan** and hold one of the demo QR codes below (or open `docs/demo-qr-codes.html` on another screen/printout) in front of your webcam/phone camera; **OR**
   - Type the code (e.g., `CNC-001`) into **Manual Equipment Code Entry** and click **Find Equipment**.
   - On a phone, open the deployed site directly in Safari or Chrome over HTTPS and allow camera access for the site. If scanning still fails, use **Scan QR Image** or enter the equipment code manually.
4. Review the **Equipment Details** card (category, location, manufacturer, serial number, operational status).
5. Tap **Start Safety Checklist** and answer every item (`YES`, `NO`, `N/A`) with optional remarks.
6. Tap **Submit Safety Inspection**:
   - **Pass Scenario (all `YES`):** You are taken to the **Digital Access Pass** screen showing your unique pass code, pass QR code, and 8-hour countdown.
   - **Critical Failure Scenario (answer `NO` to any `CRITICAL` item):** A red safety lockout alert appears, no pass is issued, and the equipment automatically becomes `OUT_OF_SERVICE`.
7. Use the bottom navigation bar to view **History** (`/operator/history`) or **Report** (`/operator/report`) to submit a maintenance ticket.

### Workflow B — Supervisor & Admin Management
1. Go to **http://localhost:5173/admin/login** and sign in (`admin@telematics.com` / `Admin@123`).
2. **Overview (`/admin/dashboard`):** Inspect real-time KPI cards and the 4 compliance charts.
3. **Equipment (`/admin/equipment`):** Search/filter machines, click **Add Equipment** to register new machinery, edit details, or manually toggle operational status.
4. **QR Generator (`/admin/qr-generator`):** Pick any registered machine to preview, **Print Label**, or **Download PNG**.
5. **Checklists (`/admin/checklists`):** Review existing templates or click **Create Checklist** to define new critical/required questions.
6. **Inspections & Access Passes (`/admin/inspections`, `/admin/access-passes`):** Audit passed/failed submissions and click **Revoke** on any active pass if needed.
7. **Maintenance (`/admin/maintenance`):** Move reported faults to **Start Maintenance** (`IN_PROGRESS`) and then **Resolve & Restore Equipment** (which restores the machine back to `OPERATIONAL`).
8. **Operators (`/admin/operators`):** View operator inspection counts and activate/disable operator accounts.

---

## 5. Demo QR Codes for Scanning

You can scan any of the QR code images below using **Start Camera Scan** at http://localhost:5173/operator/scan, or open [demo-qr-codes.html](./demo-qr-codes.html) in a browser tab for a printable QR sheet.

| Code | Equipment Name | Seeded Status | Location | QR Code |
|---|---|---|---|---|
| `CNC-001` | CNC Milling Machine | `OPERATIONAL` (Test Passing Inspection) | Workshop A - Bay 1 | ![CNC-001](./qr-codes/CNC-001.png) |
| `HP-002` | Hydraulic Press | `OPERATIONAL` (Test Critical Failure Lockout) | Workshop A - Bay 3 | ![HP-002](./qr-codes/HP-002.png) |
| `WS-004` | Welding Station | `OPERATIONAL` | Workshop B - Section 2 | ![WS-004](./qr-codes/WS-004.png) |
| `IB-006` | Industrial Boiler | `OPERATIONAL` | Utility Room - Level 1 | ![IB-006](./qr-codes/IB-006.png) |
| `OC-007` | Overhead Crane | `OPERATIONAL` | Workshop A - Overhead | ![OC-007](./qr-codes/OC-007.png) |
| `FL-003` | Industrial Forklift | `OUT_OF_SERVICE` (Test Blocked Machine) | Warehouse B | ![FL-003](./qr-codes/FL-003.png) |
| `CB-005` | Conveyor Belt System | `UNDER_MAINTENANCE` (Test Maintenance Lock) | Production Floor - Line 1 | ![CB-005](./qr-codes/CB-005.png) |
