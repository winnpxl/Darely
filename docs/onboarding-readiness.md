# Onboarding and reminders

Unfinished accounts return to `/onboarding`. Draft step, name, and mode are saved
locally per user; completing onboarding removes the draft. On another device,
users restart the introduction until their final preferences are saved.

Reminders require permission AND a push subscription successfully saved by the
API. A failure keeps the final onboarding step open, with retry and “Maybe later”
available. Settings also checks subscription creation before enabling reminders.
The public key comes from authenticated `/api/notifications/config`; no dummy key
is used. Production Workbox includes `push-handlers.js` for incoming pushes.

Production configuration still required:

- Set matching `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and a contact `VAPID_EMAIL`
  in the backend environment. Generate a pair with web-push; keep private material
  out of source control. Keep the pair stable after users subscribe.
- Set a random `CRON_SECRET` in the backend environment.
- Configure an hourly hosted scheduler to GET `/api/notifications/cron` with
  `Authorization: Bearer <CRON_SECRET>`. Local development uses node-cron; Vercel
  does not run that persistent scheduler. The endpoint rejects missing/incorrect
  credentials and reports unavailable VAPID configuration with HTTP 503.
- Deploy these changes, then test permission, subscription, delivery, and opening
  the notification in a supported browser. Local tests cannot establish delivery
  through a real browser push provider.

The HTTP health check confirms server reachability only, not database readiness.
Use the isolated signup and PostgreSQL regression runners for lifecycle coverage,
plus a synthetic live signup to check the deployed database connection.
