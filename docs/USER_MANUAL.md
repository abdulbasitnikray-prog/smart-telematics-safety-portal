# User Manual
## Smart Telematics & Equipment Safety Compliance Portal

**Author:** Ahmed Ibrahim (CMS ID: 577476)

---

## 1. Demo Login Credentials
| Role | Email | Password |
|---|---|---|
| Admin | `admin@telematics.com` | `Admin@123` |
| Supervisor | `supervisor@telematics.com` | `Supervisor@123` |
| Operator 1 | `operator1@telematics.com` | `Operator@123` |
| Operator 2 | `operator2@telematics.com` | `Operator@123` |
| Operator 3 | `operator3@telematics.com` | `Operator@123` |

## 2. Operator Workflow (`/operator/login`)
1. Sign in with operator credentials.
2. Tap **Scan Equipment QR** to open the camera scanner, or enter an equipment code manually (e.g., `CNC-001`).
3. Review equipment details and status, then tap **Start Safety Inspection**.
4. Answer all checklist items (`YES`, `NO`, `N/A`) and add remarks if needed.
5. Submit:
   - If **PASSED**: Your **Digital Access Pass** is displayed with pass code and expiry countdown.
   - If **FAILED** (critical item failed): A red warning alerts you that the machine has been marked `OUT_OF_SERVICE`.
6. Use **Report Problem** to log maintenance issues or view **Inspection History**.

## 3. Admin & Supervisor Workflow (`/admin/login`)
1. Sign in with admin or supervisor credentials.
2. View **Dashboard Overview** for live KPI cards and Recharts analytics.
3. Manage machines in **Equipment**, generate printable QR labels in **QR Generator**, and configure safety questions in **Checklists**.
4. Review **Inspection Records**, revoke **Access Passes**, manage **Operators**, and resolve **Maintenance Reports**.
