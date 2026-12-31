# NutriCare connection and demo checklist

Project configuration stays in ignored local files. Verify the target database and migration history before setup. Use fictional records and redacted test images only until the Home has approved its operating procedures.

## Local review

Use Node 24 and npm. Run `npm ci` and `npm start`. With both environment variables empty, development builds use the local SMC and donor previews. Passwords, codes and records in that preview are fictional. Expo SQLite stores only the preview wallet settings. A partial configuration or an unconfigured release build blocks access. Do not hand out a blank release build for the demo.

## Connect later

1. Select a dedicated Supabase staging project. Confirm its reference, region and access owners. Keep the internal `nc` schema out of the exposed Data API schemas. The mobile client calls four functions in `public`. Use a fresh project for this initial migration.
2. Run [the migration](supabase/migrations/202612310001_nutricare.sql) once as the database owner in the SQL editor, or use the Supabase CLI from this directory after checking the linked project and migration history. The migration requires Supabase Auth, Storage, and the standard database roles. Check that `nc-private` is private. Review any additional storage policies that could grant access.
3. In [Auth email templates](https://supabase.com/docs/guides/auth/auth-email-templates), enable email confirmation, configure six-digit email OTPs and include `{{ .Token }}` in both Confirm signup and Reset password emails. Keep Change email on confirmation links, require confirmation on both addresses, and configure a valid HTTPS redirect landing page. Verify SMTP delivery, expiry, resend limits and password requirements. The app requires at least eight characters including a letter and a number. SMS, external push notifications and automated transfers are outside this flow.
4. Copy [the blank template](.env.example) to `.env.local`. Set `EXPO_PUBLIC_SUPABASE_URL` to the HTTPS project URL and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the matching publishable key. Do not use a database password, service role key or secret key. Restart Expo with `npx expo start --clear`. Set these same public values in the release build environment before rebuilding.
5. Register two fictional donors and a separate staff test identity using email inboxes you control. Each must verify the email and accept the notice. Accounts start as donors. Before entering any staff data, verify the staff identity independently, sign out and grant that account staff access from the SQL editor. Replace the placeholder with the verified Auth UUID and confirm exactly one row changes.

```sql
update nc.accounts
set staff = true
where id = '<verified Auth UUID>'::uuid and accepted_at is not null
returning id, staff;
```

6. Sign in again. The role comes from the database. To revoke staff access set `staff = false` for the same UUID and revoke active sessions through Auth. Never promote a shared donor account. No staff password or privileged key belongs in the app.

## Architecture and audit

- [Data provider](src/data/Data.tsx) separates local fixtures from [the cloud store](src/data/cloud/useCloud.ts). [Auth and RPC client](src/data/cloud/client.ts) keeps session tokens in memory. Restarting requires sign-in. Remember me keeps the email for the current run only.
- `nc_enroll` checks the verified user and records acceptance. `nc_load` returns an account-specific snapshot. `nc_wallet` reads one recipient. `nc_write` validates the operation and actor. Internal tables use row-level security with no client table access. Database functions use fixed search paths and explicit authorization. Changes to records and wallet instructions create audit events without copying medical notes into the log.
- Staff and donor clients refresh on foreground, after writes and every six seconds while active. Chat is text only. The QR encodes the pledge reference. Staff must independently match actual transfers and manually mark a donation verified. Quantity checks lock the request during submission.
- [Private image handling](src/data/cloud/images.ts) uses owner-scoped uploads, a 5 MB limit, JPEG, PNG or WebP, and five-minute signed URLs. Staff can view donor proof and profile images. Removing an image from a record does not delete its storage object. Define and test retention and cleanup for orphaned files before real use.
- For larger deployments replace full snapshot polling with paginated reads or incremental sync. Validate performance with expected volumes, particularly care histories, message threads and private image counts.
- The lockfile includes scoped overrides for the Expo fingerprint and React Native SVG dependency chains. Retest Expo fingerprinting, icons and QR rendering when upgrading those packages.

## Verification

Run `npm test`, `npm run typecheck`, `npm run lint`, `npm audit`, `npx expo install --check` and `npx expo export --platform android --platform ios`. Tests use embedded PostgreSQL with simulated Auth identities and Storage tables. The mobile store harness runs the Supabase JS client against a simulated HTTP transport. Expo exports validate JavaScript bundles only.

### Remaining live acceptance checks

- [ ] On actual Android and iOS devices verify registration, invalid and expired codes, resend, interrupted setup, consent, login, password recovery, email confirmation, password changes, logout and session expiry.
- [ ] Start with an empty staff workspace. Add a coded child, daily entry, medication schedule and check-up. Confirm follow-ups and history after restart. Test concurrent edits from two staff sessions.
- [ ] Create, edit and close requests. Configure, replace and remove both wallet recipients. Verify visibility from another device. Test simultaneous item pledges, stale requests and external bank transfer instructions.
- [ ] Test photo cropping, proof upload, replacement, signed link expiry, denied cross-donor reads, verified proof locking, delivery confirmation and manual review. Verify status and notification updates from the other device.
- [ ] Exercise donor search and edits, private notes, draft and published announcements, removal, two-way chat, in-app notifications and read state. Check connectivity loss and retries. Confirm denied staff and cross-donor actions against the hosted API.
- [ ] Confirm the operator, privacy notice, retention periods, administrator access, backups and restore, staff revocation, incident handling and access review before entering real child or donor data. Review [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Storage access controls](https://supabase.com/docs/guides/storage/security/access-control) against the actual deployment.
