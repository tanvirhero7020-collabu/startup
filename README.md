# Storefront & Admin Dashboard

Full-stack e-commerce storefront and seller admin dashboard built with React, Vite, Express, Drizzle ORM, PostgreSQL, and Firebase Authentication.

## Local Development

1. Copy `.env.example` to `.env` and fill in your database credentials.
2. Install dependencies and start the server:
   ```bash
   npm install
   npm run dev
   ```

## Cloud Hosting Options

### 1. Render (Web Service + Free PostgreSQL via `render.yaml`)
1. Push this repository to GitHub.
2. In Render, click **New → Blueprint** and select your repository.
3. Render automatically creates the Node.js web service and PostgreSQL database from `render.yaml`.

### 2. Railway (`railway.toml`)
1. Push this repository to GitHub.
2. In Railway, click **New Project → Deploy from GitHub repo**, then add a **PostgreSQL** service (`DATABASE_URL` is auto-injected).
3. `railway.toml` configures the build, start command, and `/api/health` check automatically.

### 3. Google Cloud Run (`.github/workflows/deploy-cloud-run.yml` & `Dockerfile`)
1. In your GitHub repository **Settings → Secrets and variables → Actions**:
   - **Variable** `GCP_PROJECT_ID`: Your Google Cloud project ID
   - **Variable** `GCP_REGION` (optional): e.g. `asia-southeast1`
   - **Variable** `CLOUD_RUN_SERVICE` (optional): Cloud Run service name
   - **Secret** `GCP_SA_KEY`: Google Cloud service account JSON key with Cloud Run & Cloud Build permissions
2. Configure your Cloud Run runtime environment variables (`DATABASE_URL` or `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, and `APP_URL`).
3. Every push to `main` automatically runs typechecks, builds the app, and deploys to Cloud Run.

### 4. Vercel (`vercel.json` + `api/index.ts`)
1. Push this repository to GitHub and import it in Vercel (Vercel automatically detects `vercel.json` and deploys `api/index.ts` as the Express API serverless function).
2. In **Vercel → Project Settings → Environment Variables**, add a PostgreSQL connection string:
   - `DATABASE_URL` (e.g. from **Neon**, **Supabase**, or **Vercel Postgres**)
   - Optional for order emails: `ADMIN_NOTIFY_EMAIL` (`tanvirhero7020@gmail.com`), `SMTP_USER`, `SMTP_PASS` (Gmail 16-char App Password)
3. Redeploy on Vercel and verify `https://<your-app>.vercel.app/api/health` returns `{"status":"ok","database":"connected"}`.
4. Add your `*.vercel.app` domain to Firebase Console Authorized domains below if using Google Sign-In.

### Firebase Google Login Domain Setup
After deploying to a new custom or cloud URL (e.g. `*.onrender.com` or `*.up.railway.app`), add that domain under **Authentication → Settings → Authorized domains** in Firebase Console:
`https://console.firebase.google.com/project/sodium-stream-0vxch/authentication/settings`

### Mobile SMS Notifications
To deliver real SMS confirmations when orders are placed (and on delivery status updates), add credentials for **one** supported SMS gateway in your hosting environment / Secrets (see `.env.example`):
- **BulkSMSBD (BD):** `BULKSMSBD_API_KEY`, `BULKSMSBD_SENDER_ID`
- **SSL Wireless (BD):** `SSLWIRELESS_API_TOKEN`, `SSLWIRELESS_SID`
- **Twilio:** `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
- **Custom Webhook:** `SMS_WEBHOOK_URL` (optional `SMS_WEBHOOK_AUTH`)
- **Optional Admin Alert Phone:** `ADMIN_NOTIFY_PHONE` (receives an SMS alert whenever a new order arrives)

### Order Email Notifications
To receive an email every time an order is placed (and send optional order confirmation emails to customers), configure **one** email provider in your hosting environment / Secrets (see `.env.example`):
- **Admin Notification Email:** `ADMIN_NOTIFY_EMAIL` (where new order alerts are delivered; defaults to `SMTP_USER` if using SMTP)
- **Gmail / Custom SMTP:** `SMTP_USER`, `SMTP_PASS` (for Gmail, generate an App Password in Google Account Security), optional `SMTP_HOST` (default `smtp.gmail.com`), `SMTP_PORT` (default `465`), `EMAIL_FROM`
- **Resend:** `RESEND_API_KEY`, `EMAIL_FROM`
- **Brevo:** `BREVO_API_KEY`, `EMAIL_FROM`
- **Custom Webhook:** `EMAIL_WEBHOOK_URL` (optional `EMAIL_WEBHOOK_AUTH`)

## Health Check

- `GET /api/health` checks server and PostgreSQL connectivity.
