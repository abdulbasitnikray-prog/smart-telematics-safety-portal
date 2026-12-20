# Temporary Demo and Full-Stack Deployment

## Temporary presentation demo (Vercel only)

For a presentation demo, deploy only the frontend to Vercel. The production
build enables a browser-only mock API, so this mode needs no Render service,
database, or API environment variables.

1. In Vercel, choose **Add New → Project** and import this repository's `main`
   branch.
2. Keep the **Root Directory** at the repository root. [`vercel.json`](../vercel.json)
   configures the Vite build and single-page routes.
3. Deploy. The demo credentials are shown on the login screens:

   | Role | Email | Password |
   | --- | --- | --- |
   | Admin | `admin@telematics.com` | `Admin@123` |
   | Supervisor | `supervisor@telematics.com` | `Supervisor@123` |
   | Operator 1 | `operator1@telematics.com` | `Operator@123` |
   | Operator 2 | `operator2@telematics.com` | `Operator@123` |
   | Operator 3 | `operator3@telematics.com` | `Operator@123` |

This is a public, presentation-only demo. The login screens let you create
Operator, Supervisor, and Admin accounts; created accounts are saved in that
browser's local storage and use salted password hashes. They are not shared
between browsers or devices, and clearing site data removes them. Sample
equipment and activity changes reset on refresh. This is not secure
authentication: do not enter real personal or operational data, and never
reuse demo passwords for a real deployment.

## Full-stack option (Render API/database and Vercel frontend)

Use these steps only if you later want the real backend and PostgreSQL database.
The Render Blueprint in [`render.yaml`](../render.yaml) creates the Express API
and PostgreSQL database. The React frontend is deployed separately to Vercel.

## Render API and database

1. In the [Render Dashboard](https://dashboard.render.com/), choose **New >
   Blueprint** and connect this GitHub repository.
2. Select `main` and confirm `render.yaml`. If you already deployed the old
   Blueprint, syncing this change removes its Render-hosted frontend; the API
   and database remain on Render.
3. Enter the initial administrator's name, email, employee ID, and a unique
   password when prompted. The password must be at least 12 characters and
   contain uppercase, lowercase, and numeric characters.
4. Wait for the API, database migrations, and initial admin bootstrap to
   complete. Record the API service's `https://...onrender.com` URL.
5. After the first successful deployment, remove the four
   `BOOTSTRAP_ADMIN_*` variables from the API service's environment settings.
   The initial admin is created once; no demo accounts or seeded demo data are
   added to the hosted database.

## Vercel frontend

1. In Vercel, choose **Add New → Project** and import this repository. Keep the
   **Root Directory** set to the repository root; `vercel.json` configures the
   frontend build and SPA routes.
2. Add the environment variable `VITE_API_URL` with the Render API URL from
   the previous section, such as `https://smart-telematics-api.onrender.com`
   (do not append `/api`). Deploy the project and copy its production domain.
3. In Render, open **smart-telematics-api → Environment** and add
   `FRONTEND_URL` with the exact Vercel production origin, for example
   `https://your-project.vercel.app`, with no trailing slash. Save and redeploy
   the API.
4. If you change `VITE_API_URL` later, redeploy the Vercel project. Use the
   production Vercel domain for login; preview domains are not allowed by the
   API's exact-origin CORS setting.

The API restricts browser requests to `FRONTEND_URL`, and database migrations
run before the API starts on every deploy. Subsequent commits to `main` trigger
deploys on both platforms.

## Recovering the initial admin

The bootstrap hook runs only during the initial deployment; changing its
environment variables later does not change an existing account's password.
To safely create or reset the specified admin, run the recovery command locally
with `DATABASE_URL` set to the Render database's external connection URL and
the four `BOOTSTRAP_ADMIN_*` values set to the intended account. Also set
`ADMIN_RECOVERY_CONFIRM=YES`, then run:

```powershell
npm run db:recover-admin --workspace=backend
```

The command only updates the password if that email already belongs to an
admin, or creates that admin if the email is unused. It refuses to modify
non-admin accounts and requires an explicit confirmation flag and a strong
password. Keep the database URL and password private, and remove them from your
local environment after the command completes. Never use a shared demo
password on the public deployment.

## Free-plan limitations

This Blueprint uses free plans to avoid provisioning paid resources
automatically. Render free web services can spin down when idle, so the first
request may be delayed. Free PostgreSQL databases expire 30 days after creation
and are deleted after the grace period if not upgraded. Upgrade the database
before that deadline to preserve its data; free resources are for demos and
testing, not production use. Review Render's current [free-plan
limitations](https://render.com/docs/free) and billing before deploying.
