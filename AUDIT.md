# NutriCare review for January 2027

Reviewed the December 22 agreement and the approved clarifications in [RULES.md](RULES.md) on January 1. This is a feature and evidence review. Client acceptance, legal compliance and production readiness require separate confirmation. Keep the private agreement outside Git.

## Section 2 scope and Section 6 acceptance

| Workflow | Where implemented | Evidence still required |
| --- | --- | --- |
| Staff dashboard, child profiles, health history, medication schedules and check-ups | SMC Overview and Health, staff session, care database functions | Enter and retrieve a fictional child record and history on both platforms. |
| Supply requests, donor management, contribution tracking, announcements and in-app alerts | Staff Requests, History, Overview management sheets and alerts | Confirm changes reach a second device and appear only to the correct role. |
| Donor registration and access, requests, donations and status | Verification, donor requests and history, private proof uploads | Verify real email delivery, image permissions and both donation paths with sample evidence. |
| Manual verification | Staff review and donor history, server-side review checks | Check a fictional payment end to end with two accounts. No payment processing or guest gifts. |
| Staff and donor messaging | Role inboxes, threads, text history, unread notices | Check both directions, history and notification taps after relaunch. |
| Access boundaries | Database grants, staff checks, scoping by donor ID and private image policies | Test isolated accounts on the hosted project, including denied downloads and staff revocation. |
| Android and iOS, design | Shared Expo screens and interactive wireframe | iOS device build and test, both roles on both platforms, client review against approved designs. |

## Remaining delivery obligations

- The hosted Auth health check returned HTTP 200. An anonymous workspace read was refused with HTTP 401 and PostgreSQL code 42501. This checks one access boundary. The connected checks in [SUPABASE.md](SUPABASE.md) remain open.
- Sections 6 through 8 require client review, corrections, the functionality and database demonstration, source and technical documentation, secure administrative transfer and written acceptance. Include the web Terms source and control of its hosting in handover.
- Confirm production permissions, operator details, lawful basis, backups, storage handling and incident response before live data. Use only fictional data for testing.
- Track written changes, payments, acceptance, turnover and support privately. The agreed 45-day support period begins on the later of turnover and written acceptance.

## Android 1.0.3 release check

On the Android 14 test emulator the signed update installed over 1.0.2 and launched. Opening Terms from login fetched the published document, scrolling exposed the final support address and closing returned to login. All ten sections matched the hosted source. The popup retry and failure case passed in the capture harness. The iOS JavaScript bundle exported successfully. These checks do not establish authenticated acceptance for either role.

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
- Protected staff downloads are limited to images still linked to records. Storage failures no longer prevent loading unrelated records. Signed links issued earlier may remain usable for their short lifetime. The active donor app cleans up unattached uploads after a 24-hour grace period. Backup retention is separate.
- An undated follow-up now appears in the dashboard. The database validates check-up dates, notes and medication schedules as well as the mobile forms.

## Evidence and limits

All 39 automated tests passed in the January review. Earlier Android and iOS Expo exports succeeded with blank configuration and with fictional connected-mode settings. These exports check bundling only. TypeScript, Expo lint, dependency compatibility, npm audit and Git whitespace checks passed. The [database tests](tests/database.test.mjs) use embedded PostgreSQL with simulated authentication and storage metadata. The [mobile harness](tests/mobile-harness.mjs) uses the real React data store and Supabase JavaScript client with a simulated transport. These are logic and integration tests. They do not drive native screens or send real emails.

Use the [database setup and release checklist](SUPABASE.md) for migration order. The January 2 update adds saved wallet recipients, private message broadcasts, retryable read receipts and donor-scoped Storage cleanup. The local tests use simulated Realtime and Storage services. Verify actual two-device delivery and file operations with controlled accounts before using real records.
