# NutriCare review for January 2027

Reviewed December 31, 2026 against [RULES.md](RULES.md). The local development preview uses fictional accounts and data. Hosted acceptance is pending. Neither a live Supabase project nor real personal information was used.

## What the second pass verified

| Area | Evidence from local tests | Still needs a connected device |
| --- | --- | --- |
| Registration and access | Unconfirmed enrollment denied, signup metadata cannot grant staff privileges, revoked staff cannot load care records on the next request. Blank release configuration blocks access. | Email delivery, OTP expiry, resend, reset, email changes, session expiration |
| Health and dashboard | Child edits, schedule validation, historical observations, immutable prior entries, invalid dates, follow-up status without an appointment | Layout, keyboard, app resume, state after a concurrent edit |
| Requests and donations | Closed requests, donor-specific availability, duplicate submissions, capacity limits, immutable completed statuses, changed recipients and stale reviews | Two-device races, processing failure during a pledge, GCash and Maya account display |
| Profiles and private files | Staff-only notes, donor isolation, mock avatar upload and removal, replaced receipts, manual verification, simulated storage outage | Camera roll permissions, image cropping and file formats, real signed links, expiration and retry |
| Communication | Two-way donor and staff threads, cross-donor denial, read status, published announcements and withdrawal, replacement-proof notification revisions | Notification badges and taps on both devices, offline and resume behavior |

## Corrections made

- Closed gaps between the preview, the mobile validation rules and the SQL functions. A completed gift stays final. A changed receipt advances the revision and requires a fresh review.
- Donation forms check current stock, request identity and wallet instructions. The database rejects a stale wallet edit or a pledge submitted against changed recipient details. A QR is only a pledge identifier. Funds remain external and staff verify receipts manually.
- Protected staff downloads are limited to images still linked to records. Storage failures no longer prevent loading unrelated records. Signed links issued earlier may remain usable for their short lifetime. Removing a reference does not purge storage or backups.
- An undated follow-up now appears in the dashboard. The database validates check-up dates, notes and medication schedules as well as the mobile forms.

## Evidence and limits

All 27 automated tests passed. Android and iOS Expo exports succeeded with blank configuration and with fictional connected-mode settings. These exports check bundling only. TypeScript, Expo lint, dependency compatibility, npm audit and Git whitespace checks passed. The [database tests](tests/database.test.mjs) use embedded PostgreSQL with simulated authentication and storage metadata. The [mobile harness](tests/mobile-harness.mjs) uses the real React data store and Supabase JavaScript client with a simulated transport. These are logic and integration tests. They do not drive native screens or send real emails.

The mobile code and [initial migration](supabase/migrations/202612310001_nutricare.sql) must be used together. Do not apply this initial migration over a previously initialized database. The app refreshes foreground snapshots every six seconds, so changes can take time to appear. Test expected load, private file lifecycle, and the full [connected acceptance checklist](SUPABASE.md) before using real records.
