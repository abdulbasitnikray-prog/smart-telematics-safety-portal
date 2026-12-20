# Deploy to Render

The Render Blueprint in [`render.yaml`](../render.yaml) creates a static React
site, an Express API, and a PostgreSQL database. Deploy it from the repository's
`main` branch:

1. In the [Render Dashboard](https://dashboard.render.com/), choose **New >
   Blueprint** and connect this GitHub repository.
2. Select `main` and confirm `render.yaml`.
3. When prompted, set `FRONTEND_URL` to
   `https://smart-telematics-frontend.onrender.com` and enter the initial
   administrator's name, email, employee ID, and a unique password. If Render
   assigns a different frontend URL, use that URL instead. The password must be
   at least 12 characters and contain uppercase, lowercase, and numeric
   characters.
4. Wait for the API, database migrations, initial admin bootstrap, and frontend
   deployment to complete. Open the URL for `smart-telematics-frontend`.
5. After the first successful deployment, remove the four
   `BOOTSTRAP_ADMIN_*` variables from the API service's environment settings.
   The initial admin is created once; no demo accounts or seeded demo data are
   added to the hosted database.
6. Sign in with that admin account and open **Operator & User Management** to
   create supervisor and operator test accounts with unique passwords.

The frontend gets its API URL from Render, the API restricts browser requests
to the configured frontend origin, and database migrations run before the API
starts on every deploy. Subsequent commits to `main` trigger Render deploys.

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
