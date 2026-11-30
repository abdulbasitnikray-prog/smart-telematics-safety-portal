# Test Plan
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)

---

## 1. Objectives
Verify that all authentication, RBAC, equipment lookup, checklist validation, critical-failure lockout, digital access pass lifecycle, and maintenance reporting features work reliably and securely.

## 2. Testing Levels
1. **Unit Testing (`tests/unit/`)**: Pure utility and validation logic (password hashing, JWT signing/verification, access pass code generation/expiry, Zod schemas).
2. **Integration Testing (`tests/integration/`)**: End-to-end Express + Supertest + Prisma service workflows against PostgreSQL (login, inspection submission, critical failure -> `OUT_OF_SERVICE`, access pass creation & verification).
3. **API Testing (`tests/api/`)**: HTTP contract, status codes, RBAC enforcement (401/403), and error handling across equipment and checklist endpoints.
4. **UI & Acceptance Testing**: Manual walkthrough of Operator mobile flow and Admin desktop dashboard against demo database seed.

## 3. Test Framework & Execution
- **Runner:** Vitest (`vitest.config.ts`)
- **HTTP Assertions:** Supertest
- **Run Command:** `npx vitest run --config tests/vitest.config.ts`
