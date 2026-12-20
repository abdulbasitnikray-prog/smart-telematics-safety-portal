# Smart Telematics & Equipment Safety Compliance Portal

> **NUST SEECS — Software Engineering Course Project**
> Instructor: Dr. Mehwish Rashid | Semester: Fall 2026

A full-stack web application for industrial equipment safety compliance management. Operators scan QR codes on machinery, complete digital pre-operation checklists, and receive time-limited digital access passes. Administrators manage equipment, checklists, maintenance reports, and analytics from a centralized dashboard.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Team Members](#-team-members)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Git Workflow](#-git-workflow)
- [Project Structure](#-project-structure)
- [Demo Credentials](#-demo-credentials)

---

## 🎯 Project Overview

The Smart Telematics & Equipment Safety Compliance Portal digitalizes the equipment pre-operation inspection process in industrial environments. Key features:

- **QR Code Equipment Identification** — Each machine has a unique QR code
- **Dynamic Checklists** — Configurable safety checklists per equipment category
- **Digital Access Passes** — Time-limited (8-hour) passes generated upon inspection pass
- **Real-time Dashboard** — Analytics, inspection trends, equipment status
- **Maintenance Reporting** — Fault reporting and tracking workflow
- **Role-based Access** — Admin, Supervisor, and Operator roles

---

## 👥 Team Members

| Student ID | Name | Role | Branch |
|-----------|------|------|--------|
| 556064 | Abdul Rafay | Backend Developer | `abdul-rafay-backend` |
| 577476 | Ahmed Ibrahim | QA & Documentation | `ahmed-ibrahim-qa-docs` |
| 534531 | Abdul Basit | Mobile/Operator Frontend | `abdul-basit-mobile-frontend` |
| 543262 | Muhammad Raffay Irfan | Admin Frontend | `muhammad-raffay-admin-frontend` |

---

## 🛠 Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.x | UI Framework |
| Vite | 5.x | Build Tool |
| TypeScript | 5.x | Type Safety |
| Tailwind CSS | 3.x | Styling |
| React Router | 6.x | Client-side Routing |
| Axios | 1.x | HTTP Client |
| Lucide React | 0.x | Icons |
| Recharts | 2.x | Charts & Analytics |
| html5-qrcode | 2.x | QR Code Scanning |
| qrcode | 1.x | QR Code Generation |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20.x | Runtime |
| Express.js | 4.x | Web Framework |
| TypeScript | 5.x | Type Safety |
| Prisma | 5.x | ORM |
| PostgreSQL | 15.x | Database |
| JWT | 9.x | Authentication |
| bcrypt | 5.x | Password Hashing |
| Zod | 3.x | Validation |

### DevOps & Testing
| Technology | Version | Purpose |
|-----------|---------|---------|
| Docker | 24.x | Containerization |
| Docker Compose | 2.x | Orchestration |
| Vitest | 1.x | Unit/Integration Tests |
| Supertest | 6.x | API Testing |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                              │
│  ┌─────────────────────────┐  ┌─────────────────────────────┐   │
│  │   Operator Interface     │  │      Admin Dashboard         │   │
│  │   (Mobile-first React)   │  │      (React + Recharts)      │   │
│  └───────────┬─────────────┘  └──────────────┬──────────────┘   │
└──────────────┼──────────────────────────────-─┼──────────────────┘
               │ HTTP/REST (Axios)               │
┌──────────────▼─────────────────────────────-──▼──────────────────┐
│                      API Layer (Express.js)                        │
│  Auth ─ Equipment ─ Checklist ─ Inspection ─ AccessPass ─ Maint.  │
│  JWT Middleware ─ RBAC ─ Zod Validation ─ Error Handler            │
└───────────────────────────────┬───────────────────────────────────┘
                                │ Prisma ORM
┌───────────────────────────────▼───────────────────────────────────┐
│                     Data Layer (PostgreSQL)                         │
│  Users ─ Equipment ─ Checklists ─ Inspections ─ AccessPasses       │
│  MaintenanceReports ─ AuditLogs                                     │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- Docker & Docker Compose
- Git

### Quick Start with Docker

```bash
# Clone the repository
git clone <repo-url>
cd smart-telematics-safety-portal

# Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env

# Run this three times to generate POSTGRES_PASSWORD, JWT_SECRET, and JWT_REFRESH_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Start all services
docker-compose up -d

# Seed the database
docker-compose exec backend npm run db:seed

# Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:3000
```

Set the three generated values in the root `.env` before starting Compose. Keep
the JWT secrets distinct. If you run the backend outside Compose, also set the
JWT secrets in `backend/.env`.

### Deploy to Render

The full-stack app can be deployed from GitHub using the included Render
Blueprint. Follow the [Render deployment guide](docs/deployment-render.md) to
create the frontend, API, database, and initial admin account.

### Manual Setup (Development)

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install

# Setup database
cd ../backend
npx prisma migrate dev
npx prisma db seed

# Start development servers (from root)
cd ..
npm run dev
```

---

## 🔐 Environment Variables

See [`.env.example`](.env.example) for all required environment variables.

### Key Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/telematics` |
| `JWT_SECRET` | Secret for JWT signing | `your-super-secret-key-min-32-chars` |
| `JWT_EXPIRES_IN` | JWT token expiry | `24h` |
| `PORT` | Backend server port | `3000` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

---

## ▶️ Running the Application

### Development

```bash
# From root directory - starts both frontend and backend
npm run dev

# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend
```

### Production

```bash
# Build everything
npm run build

# Start with Docker
docker-compose -f docker-compose.yml up -d
```

### Database Commands

```bash
# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Open Prisma Studio
npm run db:studio

# Reset database
npm run db:reset
```

---

## 📡 API Documentation

Full API documentation is available in [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md).

### Base URL
- Development: `http://localhost:3000/api`
- Production: `https://api.telematics.example.com/api`

### Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Quick Reference

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/auth/login` | Login | All |
| GET | `/auth/me` | Get current user | All |
| GET | `/equipment` | List equipment | All |
| POST | `/equipment` | Create equipment | Admin |
| GET | `/equipment/code/:code` | Get by QR code | All |
| POST | `/inspections` | Submit inspection | Operator |
| GET | `/access-passes` | List passes | All |
| GET | `/dashboard/stats` | Dashboard stats | Admin, Supervisor |

---

## 🌿 Git Workflow

See [`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md) for the complete branching strategy.

### Branch Structure

```
main (protected)
├── abdul-rafay-backend        # Backend API (556064)
├── ahmed-ibrahim-qa-docs      # QA & Documentation (577476)
├── abdul-basit-mobile-frontend # Operator UI (534531)
└── muhammad-raffay-admin-frontend # Admin Dashboard (543262)
```

### Commit Convention

```
feat(scope): description
fix(scope): description
docs(scope): description
test(scope): description
refactor(scope): description
```

---

## 📁 Project Structure

```
smart-telematics-safety-portal/
├── README.md
├── .gitignore
├── .env.example
├── package.json              # Root workspace
├── tsconfig.json
├── docker-compose.yml
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.ts           # Demo data seeder
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       ├── middleware/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── validators/
│       ├── utils/
│       └── types/
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── routes/
│       ├── shared/           # Shared components, hooks, services
│       ├── operator/         # Operator mobile interface
│       └── admin/            # Admin dashboard
├── docs/
│   ├── SRS.md
│   ├── SDD.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── TEST_PLAN.md
│   ├── TEST_CASES.md
│   ├── GIT_WORKFLOW.md
│   ├── USER_MANUAL.md
│   └── REQUIREMENT_TRACEABILITY_MATRIX.md
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── api/
│   ├── test-setup/
│   └── vitest.config.ts
└── screenshots/
    └── README.md
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@telematics.com | Admin@123 |
| Supervisor | supervisor@telematics.com | Supervisor@123 |
| Operator 1 | operator1@telematics.com | Operator@123 |
| Operator 2 | operator2@telematics.com | Operator@123 |
| Operator 3 | operator3@telematics.com | Operator@123 |

---

## 📊 Sample Equipment

| Equipment | Code | Status |
|-----------|------|--------|
| CNC Milling Machine | CNC-001 | OPERATIONAL ✅ |
| Hydraulic Press | HP-002 | OPERATIONAL ✅ |
| Industrial Forklift | FL-003 | OUT_OF_SERVICE ❌ |
| Welding Station | WS-004 | OPERATIONAL ✅ |
| Conveyor Belt System | CB-005 | UNDER_MAINTENANCE ⚠️ |
| Industrial Boiler | IB-006 | OPERATIONAL ✅ |
| Overhead Crane | OC-007 | OPERATIONAL ✅ |

---

## 📄 License

This project is developed for academic purposes at NUST SEECS.

© 2026 NUST SEECS — Software Engineering Course
