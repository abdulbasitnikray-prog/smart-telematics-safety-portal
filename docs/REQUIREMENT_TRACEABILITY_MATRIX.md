# Requirement Traceability Matrix (RTM)
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)

| Req ID | Description | Backend Implementation | Frontend Implementation | Test Cases |
|---|---|---|---|---|
| FR-01 | JWT Login | `auth.service.ts` (`loginUser`) | `operator/pages/LoginPage.tsx`, `admin/pages/LoginPage.tsx` | TC-01, TC-02 |
| FR-02 | User Registration | `auth.service.ts` (`registerUser`) | `API /auth/register` | Unit & Integration |
| FR-03 | RBAC Enforcement | `middleware/rbac.ts` (`authorize`) | Route guards in `routes/index.tsx` | TC-03, TC-04 |
| FR-04 | Equipment CRUD & Status | `equipment.service.ts` | `admin/pages/EquipmentListPage.tsx`, `AddEquipmentPage.tsx`, `EditEquipmentPage.tsx` | `equipment.api.test.ts` |
| FR-05 | QR / Code Lookup | `equipment.service.ts` (`getEquipmentByCode`) | `operator/pages/QRScannerPage.tsx` | TC-05, TC-06 |
| FR-06 | Printable QR Codes | `equipment.code` | `admin/pages/QRCodeGeneratorPage.tsx` | Manual UI |
| FR-07 | Dynamic Checklists | `checklist.service.ts` | `admin/pages/ChecklistManagementPage.tsx`, `CreateChecklistPage.tsx` | `checklist.api.test.ts` |
| FR-08..11 | Inspection & Pass Logic | `inspection.service.ts` (`submitInspection`) | `operator/pages/ChecklistPage.tsx`, `InspectionResultPage.tsx`, `AccessPassPage.tsx` | TC-07..TC-10 |
| FR-12 | Access Pass Verify/Revoke | `accessPass.service.ts` | `admin/pages/AccessPassManagementPage.tsx` | TC-11, TC-12 |
| FR-13..14 | Maintenance Workflow | `maintenance.service.ts` | `operator/pages/ReportProblemPage.tsx`, `admin/pages/MaintenanceReportsPage.tsx` | TC-13 |
| FR-15 | Dashboard Analytics | `dashboard.service.ts` | `admin/pages/DashboardPage.tsx`, `AnalyticsPage.tsx` | Manual UI |
