# Onboarding and reminders

Unfinished accounts return to `/onboarding`. Draft step, name, and mode are saved
locally per user; completing onboarding removes the draft. On another device,
users restart the introduction until their final preferences are saved.

Reminders require permission AND a push subscription successfully saved by the
API. A failure keeps the final onboarding step open, with retry and “Maybe later”
available. Settings also checks subscription creation before enabling reminders.
The public key comes from authenticated `/api/notifications/config`; no dummy key
is used. Production Workbox includes `push-handlers.js` for incoming pushes.

Production reminder configuration:

- Vercel production stores `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, a contact
  `VAPID_EMAIL` (the application URL), and `CRON_SECRET` as encrypted variables.
  Keep the VAPID pair stable after users subscribe; rotating it requires new
  browser subscriptions. Never commit signing keys or scheduler credentials.
- `.github/workflows/reminders.yml` calls the protected endpoint hourly at minute
  17, with a manual dispatch option. Its `DARELY_CRON_SECRET` repository secret
  matches Vercel's `CRON_SECRET`. GitHub Actions can delay scheduled runs; this is
  best-effort hourly delivery, not an exact-minute guarantee.
- Vercel Hobby's legacy cron frequency is daily, so GitHub Actions supplies the
  hourly trigger. The workflow needs no repository checkout or write permissions.
- Local development uses node-cron. Production runs only via the protected GET
  `/api/notifications/cron`; incorrect credentials receive HTTP 401. Missing
  VAPID configuration receives HTTP 503, and database failures fail the request.
- Eligible subscribers receive reminders during their local 9 AM and 6 PM hours,
  unless today's dare is already complete. Real-browser push permission,
  subscription, delivery, and notification clicks still require a device check.
- Avoid manually dispatching repeatedly within the same hour: delivery is not
  deduplicated across separate scheduler invocations. The workflow serializes
  concurrent runs and deliberately does not retry requests automatically.

The HTTP health check confirms server reachability only, not database readiness.
Use the isolated signup and PostgreSQL regression runners for lifecycle coverage,
plus a synthetic live signup to check the deployed database connection.
