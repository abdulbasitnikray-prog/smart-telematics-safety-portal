# Database Design Document
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)  
**DBMS:** PostgreSQL 16 with Prisma ORM (`backend/prisma/schema.prisma`)

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Inspection : conducts
    User ||--o{ AccessPass : receives
    User ||--o{ MaintenanceReport : reports
    User ||--o{ MaintenanceReport : resolves
    User ||--o{ AuditLog : generates

    Checklist ||--o{ ChecklistItem : contains
    Checklist ||--o{ Equipment : assigned_to
    Checklist ||--o{ Inspection : used_in

    Equipment ||--o{ Inspection : undergoes
    Equipment ||--o{ AccessPass : authorized_for
    Equipment ||--o{ MaintenanceReport : has

    Inspection ||--o{ InspectionResponse : records
    Inspection ||--o| AccessPass : issues
    ChecklistItem ||--o{ InspectionResponse : answered_by
```

## 2. Table Descriptions

| Table | Prisma Model | Key Columns & Constraints |
|---|---|---|
| `users` | `User` | `id` (UUID PK), `email` (Unique), `employeeId` (Unique), `role` (`ADMIN \| SUPERVISOR \| OPERATOR`), `isActive` |
| `equipment` | `Equipment` | `id` (UUID PK), `code` (Unique), `serialNumber` (Unique), `status` (`OPERATIONAL \| OUT_OF_SERVICE \| UNDER_MAINTENANCE`), `checklistId` (FK) |
| `checklists` | `Checklist` | `id` (UUID PK), `name`, `equipmentCategory`, `isActive` |
| `checklist_items` | `ChecklistItem` | `id` (UUID PK), `checklistId` (FK, Cascade Delete), `question`, `isCritical`, `orderIndex`, `isRequired` |
| `inspections` | `Inspection` | `id` (UUID PK), `equipmentId` (FK), `operatorId` (FK), `checklistId` (FK), `status` (`PASSED \| FAILED`) |
| `inspection_responses` | `InspectionResponse` | `id` (UUID PK), `inspectionId` (FK, Cascade Delete), `checklistItemId` (FK), `answer` (`YES \| NO \| NA`), `remarks` |
| `access_passes` | `AccessPass` | `id` (UUID PK), `inspectionId` (Unique FK), `equipmentId` (FK), `operatorId` (FK), `passCode` (Unique), `status` (`ACTIVE \| EXPIRED \| REVOKED`), `expiresAt` |
| `maintenance_reports` | `MaintenanceReport` | `id` (UUID PK), `equipmentId` (FK), `reportedById` (FK), `resolvedById` (FK), `priority`, `status` (`OPEN \| IN_PROGRESS \| RESOLVED`) |
| `audit_logs` | `AuditLog` | `id` (UUID PK), `userId` (FK), `action`, `entityType`, `entityId`, `details` (JSON) |
