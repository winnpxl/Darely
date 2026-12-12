# Deploy Darely on Vercel

## Confirmed project layout

One Vercel project, repository root as Root Directory. `vercel.json` defines `backend` (Express) and `frontend` (Vite). `/api/*` reaches the backend with the prefix intact; all other requests reach the frontend. The frontend service includes an SPA fallback for React Router deep links. No service bindings are required: static browser code calls the public same-origin API.

## Database setup

The backend selects hosted PostgreSQL when `DATABASE_URL` is configured. Local development without that variable keeps using SQLite. Vercel fails early if `DATABASE_URL` is missing; it never silently creates an ephemeral account database.

1. Connect a hosted PostgreSQL database (Neon is supported through Vercel's Marketplace). Prefer separate databases/branches for Preview and Production.
2. Set `DATABASE_URL` to the provider's pooled connection URL, retaining its TLS options. Never expose it through a `VITE_*` variable.
3. Set a securely generated `JWT_SECRET` in both deployment environments; use separate secrets. Optionally set `JWT_EXPIRES_IN=30d`.
4. With the target database's `DATABASE_URL` securely loaded in the shell, run from the repository root:

   ```sh
   npm run db:migrate --workspace=backend
   ```

   This applies versioned, non-destructive schema migrations and seeds sample dares once, inside a transaction with an advisory lock. It records migration checksums and refuses modified migrations. Run it before publishing application changes, not per request or concurrently from every cold start.
5. Import/deploy the repository as one Vercel project; retain service-level framework detection and root configuration. Use Node.js 22 or newer.

To transfer local SQLite accounts and history, run `node backend/scripts/sync-sqlite.mjs` for a rollback-only dry run, then add `--apply` to commit. The insert-only transfer refuses conflicting records, preserves passwords and progress, and maps assigned dares to their hosted equivalents. Sessions stay local; sign in again after switching databases. No local database or secrets are committed.

## Runtime behavior

PostgreSQL transactions use a single checked-out connection. Completion locks rows to prevent duplicate counting. SQL DATE values remain YYYY-MM-DD strings. Notifications use the same database adapter. A small pool limits connections per function instance; use the provider's pooler for scaling.

Express exports the app for Vercel and only starts its own port listener locally. GET /api/health is public. Browser traffic uses /api relative URLs and needs no internal host or binding variable. CORS_ORIGIN is only required for a separate permitted browser origin.

## Push notifications

Optional variables: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_EMAIL. Missing keys do not block signup or dares. The hourly node-cron scheduler runs only locally; scheduled production reminders still need an authenticated scheduled endpoint and Vercel Cron configuration. Do not assume background timers run in Functions.

## Verification

```sh
npm run build
npm run check:signup --workspace=backend
npm run check:postgres --workspace=backend
npx vercel@latest dev --local
```

The signup check uses isolated in-memory SQLite. The PostgreSQL check uses embedded PostgreSQL with a substituted pool transport: it exercises PostgreSQL SQL, transactions, services and HTTP signup/onboarding/completion/history/signout. It does not verify hosted networking/TLS, multiple database connections, or Vercel's runtime.

After provisioning and migration, test /api/health and direct navigation to /signin, /signup, /profile and /settings on a Preview deployment. Create an account, complete onboarding and a dare, then sign in on another device and after a redeploy to verify persistent progress.

Use DATABASE_URL in the environment for `vercel dev --local`; it injects Vercel runtime environment flags. Load JWT_SECRET too. Do not manually set any generated binding URL.

## Validation performed

Both workspace production builds passed. Isolated SQLite and embedded PostgreSQL lifecycle checks passed. Vercel CLI local mode detected both services and served /signin with HTTP 200; backend startup correctly refused to run without DATABASE_URL. Hosted connection and certificate-verified TLS passed. Production migration checksums match local files. Two local accounts and one dare assignment were transferred and an idempotent repeat dry run passed. Vercel is linked to the GitHub repository with separate Production and Preview database URLs and JWT secrets; the permanent Neon `preview` branch isolates Preview writes. Live deployment verification remains pending.
