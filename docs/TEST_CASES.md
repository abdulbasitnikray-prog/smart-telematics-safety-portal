# Test Cases
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)

| ID | Scenario | Type | Expected Result |
|---|---|---|---|
| TC-01 | Valid login (`operator1@telematics.com`) | Positive | 200 OK with JWT token & user profile |
| TC-02 | Invalid password login | Negative | 401 Unauthorized |
| TC-03 | Operator calls `POST /api/equipment` | Negative (RBAC) | 403 Forbidden |
| TC-04 | Unauthenticated request to `/api/equipment` | Negative | 401 Unauthorized |
| TC-05 | Lookup equipment by valid QR code (`CNC-001`) | Positive | 200 OK with equipment & checklist items |
| TC-06 | Lookup invalid equipment code (`INVALID-999`) | Negative | 404 Not Found |
| TC-07 | Submit inspection missing required item | Negative | 422 Unprocessable Entity |
| TC-08 | Submit inspection with all YES answers | Positive | 201 Created, status `PASSED`, `AccessPass` issued |
| TC-09 | Submit inspection with critical item `NO` | Negative (Safety) | 201 Created, status `FAILED`, equipment set `OUT_OF_SERVICE`, no pass |
| TC-10 | Inspect `OUT_OF_SERVICE` equipment | Negative | 400 Bad Request, no pass issued |
| TC-11 | Verify active access pass | Positive | 200 OK, `valid: true` |
| TC-12 | Revoke access pass & verify | Negative | Pass status `REVOKED`, verify returns `valid: false` |
| TC-13 | Submit maintenance report & resolve | Positive | Report created `OPEN`, supervisor resolves -> equipment `OPERATIONAL` |
