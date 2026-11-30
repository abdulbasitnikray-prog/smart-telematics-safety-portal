# Git Workflow & Branching Strategy
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)

---

## 1. Five-Branch Architecture
1. `main` — Shared project foundation, common UI/types, and final integrated release.
2. `abdul-rafay-backend` — Abdul Rafay (556064): `backend/` API, Prisma schema, seed, services, controllers, routes.
3. `ahmed-ibrahim-qa-docs` — Ahmed Ibrahim (577476): `docs/`, `tests/`, `docker-compose.yml`, Dockerfiles.
4. `abdul-basit-mobile-frontend` — Abdul Basit (534531): `frontend/src/operator/` mobile-first operator interface.
5. `muhammad-raffay-admin-frontend` — Muhammad Raffay Irfan (543262): `frontend/src/admin/` supervisor & admin dashboard.

## 2. Integration Rules
- All student branches fork from the initial `main` foundation commit.
- Each student develops and commits strictly within their assigned directories.
- Final integration merges all four branches into `main` using `git merge --no-ff`.
- Never force-push or delete student branches.
