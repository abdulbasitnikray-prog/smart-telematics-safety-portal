# API Documentation
## Smart Telematics & Equipment Safety Compliance Portal

**Base URL:** `http://localhost:3000/api`  
**Authentication:** Bearer JWT in `Authorization: Bearer <token>` header.

---

## 1. Health Check
- `GET /health` — Returns `{ success: true, status: "OK", timestamp }`

## 2. Authentication (`/auth`)
- `POST /auth/login` — Body: `{ email, password }` -> Returns `{ user, token }`
- `POST /auth/register` — Body: `{ name, email, password, role?, employeeId }` -> Returns `{ user, token }`
- `GET /auth/me` — (Auth) Returns current authenticated user profile
- `POST /auth/logout` — (Auth) Confirms logout
- `GET /auth/users` — (Admin/Supervisor) List users (optional `?role=OPERATOR`)
- `PUT /auth/users/:id/status` — (Admin/Supervisor) Body: `{ isActive: boolean }`

## 3. Equipment (`/equipment`)
- `GET /equipment` — (Auth) List equipment (`?status=&category=&search=`)
- `GET /equipment/code/:code` — (Auth) Lookup equipment + checklist by unique code (e.g., `CNC-001`)
- `GET /equipment/:id` — (Auth) Get equipment details, checklist, recent inspections & reports
- `POST /equipment` — (Admin/Supervisor) Create equipment
- `PUT /equipment/:id` — (Admin/Supervisor) Update equipment
- `PUT /equipment/:id/status` — (Admin/Supervisor) Body: `{ status, reason? }`
- `DELETE /equipment/:id` — (Admin) Delete equipment

## 4. Checklists (`/checklists`)
- `GET /checklists` — (Auth) List all checklists with items
- `GET /checklists/:id` — (Auth) Get checklist details
- `POST /checklists` — (Admin/Supervisor) Create checklist with items
- `PUT /checklists/:id` — (Admin/Supervisor) Update checklist and items
- `POST /checklists/:id/items` — (Admin/Supervisor) Add single item
- `DELETE /checklists/:id` — (Admin/Supervisor) Delete checklist

## 5. Inspections (`/inspections`)
- `POST /inspections` — (Auth) Submit inspection `{ equipmentId, checklistId, responses: [{ checklistItemId, answer, remarks? }], notes? }`
- `GET /inspections` — (Auth) List inspections (`?status=&equipmentId=&operatorId=`)
- `GET /inspections/:id` — (Auth) Get full inspection with responses
- `GET /inspections/operator/:operatorId` — (Auth) Get operator's inspection history
- `GET /inspections/equipment/:equipmentId` — (Auth) Get equipment's inspection history

## 6. Access Passes (`/access-passes`)
- `GET /access-passes` — (Auth) List passes (`?status=&operatorId=&equipmentId=`)
- `GET /access-passes/:id` — (Auth) Get single pass
- `GET /access-passes/verify/:passCode` — (Auth) Verify pass validity and expiration
- `PUT /access-passes/:id/revoke` — (Admin/Supervisor) Revoke active pass

## 7. Maintenance Reports (`/maintenance`)
- `POST /maintenance` — (Auth) Create report `{ equipmentId, title, description, priority }`
- `GET /maintenance` — (Auth) List reports (`?status=&priority=&equipmentId=`)
- `PUT /maintenance/:id` — (Admin/Supervisor) Update status/resolution `{ status?, priority?, resolution? }`

## 8. Dashboard Analytics (`/dashboard`) — Admin/Supervisor Only
- `GET /dashboard/stats` — Summary counts
- `GET /dashboard/equipment-status` — Status breakdown
- `GET /dashboard/inspection-trends?days=7` — Daily pass/fail counts
- `GET /dashboard/common-problems` — Maintenance report counts by equipment category

## 9. Error Responses
All errors return `{ success: false, message: string, error?: string }` with HTTP status `400`, `401`, `403`, `404`, `409`, `422`, or `500`.
