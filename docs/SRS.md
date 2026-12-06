# Software Requirements Specification (SRS)
## Smart Telematics & Equipment Safety Compliance Portal

**University:** National University of Sciences and Technology (NUST), SEECS, H-12 Islamabad  
**Course:** Software Engineering — Dr. Mehwish Rashid  
**Industry Context:** Software Productivity Strategists (SPS), NSTP  
**Author:** Ahmed Ibrahim (CMS ID: 577476)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional and non-functional requirements for the **Smart Telematics & Equipment Safety Compliance Portal**, a centralized web-based industrial safety inspection and compliance management platform.

### 1.2 Scope
The system replaces paper-based machinery safety checklists with a digital workflow:
- Operators scan equipment QR codes (or enter equipment codes) on mobile or desktop browsers.
- Operators complete dynamic pre-operation safety checklists.
- The backend evaluates safety rules: critical failures automatically mark equipment `OUT_OF_SERVICE` and block access pass issuance; passing inspections generate time-limited digital access passes.
- Supervisors and administrators manage equipment, checklists, operators, maintenance reports, access passes, and compliance analytics via a centralized dashboard.

### 1.3 Stakeholders
| Stakeholder | Role |
|---|---|
| Equipment Operators | Scan QR codes, complete safety checklists, view access passes, report faults |
| Supervisors | Monitor compliance, manage equipment/checklists, resolve maintenance reports, revoke passes |
| Administrators | Full system access, user/operator management, equipment deletion, audit oversight |
| Course Instructor & Industry Mentor | Evaluation and compliance review (NUST SEECS / SPS) |

---

## 2. Functional Requirements

### 2.1 Authentication & Authorization
- **FR-01:** Users shall authenticate using email and password via `POST /api/auth/login` and receive a signed JWT token.
- **FR-02:** New users can be registered via `POST /api/auth/register` with password complexity enforcement and bcrypt hashing.
- **FR-03:** Role-based access control (RBAC) shall restrict administrative endpoints to `ADMIN` and `SUPERVISOR` roles.

### 2.2 Equipment Management
- **FR-04:** Administrators and supervisors shall register, update, list, and change the status (`OPERATIONAL`, `OUT_OF_SERVICE`, `UNDER_MAINTENANCE`) of equipment.
- **FR-05:** Operators shall retrieve equipment details and its assigned checklist by scanning a QR code or entering the unique equipment code (`GET /api/equipment/code/:code`).
- **FR-06:** Supervisors shall generate printable QR code labels for registered equipment.

### 2.3 Dynamic Checklists
- **FR-07:** Administrators and supervisors shall create, update, and delete safety checklists containing ordered items with `isCritical` and `isRequired` flags.

### 2.4 Safety Inspections & Access Passes
- **FR-08:** Operators shall submit inspection responses (`YES`, `NO`, `NA`) with optional remarks (`POST /api/inspections`).
- **FR-09:** The backend shall reject inspections for equipment already marked `OUT_OF_SERVICE` or `UNDER_MAINTENANCE`.
- **FR-10:** If any critical item is answered `NO`, the backend shall atomically mark the inspection `FAILED`, update the equipment status to `OUT_OF_SERVICE`, and issue no access pass.
- **FR-11:** If all required items pass, the backend shall mark the inspection `PASSED` and generate a unique `AccessPass` with configurable expiration (`ACCESS_PASS_DURATION_HOURS`).
- **FR-12:** Supervisors and administrators shall verify (`GET /api/access-passes/verify/:passCode`) and revoke (`PUT /api/access-passes/:id/revoke`) access passes.

### 2.5 Maintenance Reporting & Dashboard Analytics
- **FR-13:** Operators and supervisors shall submit equipment maintenance reports (`POST /api/maintenance`). `CRITICAL` priority reports automatically mark `OPERATIONAL` equipment as `OUT_OF_SERVICE`.
- **FR-14:** Supervisors shall update maintenance report status (`OPEN`, `IN_PROGRESS`, `RESOLVED`), automatically transitioning equipment between `UNDER_MAINTENANCE` and `OPERATIONAL`.
- **FR-15:** Supervisors and administrators shall view real-time dashboard statistics, equipment status distribution, inspection trends, and common problems.

---

## 3. Non-Functional Requirements
- **NFR-01 Security:** Passwords hashed with bcrypt (10 salt rounds); JWT authentication on protected routes; Zod schema validation on all inputs; Helmet HTTP security headers.
- **NFR-02 Data Integrity:** Inspection submission, equipment status update, and access pass generation execute inside Prisma database transactions (`$transaction`).
- **NFR-03 Usability:** Mobile-first operator interface with large touch targets; dark-navy industrial SaaS admin dashboard.
- **NFR-04 Portability:** Runs locally on Windows 11 and in Docker containers via `docker-compose.yml`.

## 4. Constraints
- **Software-Only Prototype:** No physical ignition control, electronic relays, or IoT hardware integration is implemented.
