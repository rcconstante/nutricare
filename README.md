# NutriCare

Android and iOS app built with Expo, React Native and TypeScript. Read [RULES.md](RULES.md) before making changes.

## Modes

[Supabase setup and release checklist](SUPABASE.md) describes the migration, authentication and verification steps. No project is linked by default. A development build with both environment values blank uses the local preview below. A release without valid configuration shows a setup message. No preview data is copied into Supabase.

## Review the local preview

Use Node.js 24 and npm. Run `npm ci`, then `npm start`. Open in a compatible Expo Go app or development build. The iOS simulator requires macOS and Xcode.

- Sign in with smc@example.com or donor@example.com and the local preview password Preview123. Both roles use one form. Log out from staff Settings or donor Profile to switch accounts.
- SMC staff see Overview, Health, Request, Message and History. Donors see Home, Request, Messages and History. Donor Home introduces the children's home. Tap the name in the donor header for Profile, About us, and logout. Profile and email edits last only for the current preview session. Password edits affect subsequent logins during this run. Tap the avatar to choose and crop a local profile photo. Select a request to pledge items or simulate a monetary donation, then review History. Open an inbox conversation to send a local text message. Switch roles by logging out without reloading the app.
- Registration opens a donor workspace after a local six-digit email simulation and privacy acknowledgement. The mobile number is for contact only. There is no delivery or server-side verification. Notifications appear only inside the app for both roles. Only registered local accounts and demo credentials can sign in. Local credentials stay in memory. Remember me retains just the email during the current run. Use fictional data only. Before release, confirm operator contact details, lawful basis and retention with the Home and update the policies for every connected service. Donor recovery accepts any six digits in this preview.

## Layout

- `src/navigation` contains the entry stack and shared tab bar. Each role owns its navigator and screen files in src/features/smc or src/features/donor. Demo credentials live in src/features/auth. Connected workspaces use the role returned by the database.
- `src/screens` contains onboarding and email forms. `src/components` contains shared form controls, backdrop and preview helpers.
- `src/theme` defines the blue palette and Inter weights. Editable monogram vectors live in `assets/brand`. The PNGs in `assets` are the app exports.
- `src/data/database.ts` reserves a cache for future use. Staff can open the gear beside the bell to set or remove sample GCash and Maya recipients. Expo SQLite key-value storage keeps these public instructions across logouts on one device. Donors see them on the donation reference screen. Connected mode uses a server-authorized wallet RPC.

## Verification

Run `node --test tests/*.test.mjs`, `npm run typecheck`, `npm run lint` and `npx expo export --platform android --platform ios`. On devices check small-screen scrolling, keyboard avoidance, empty and invalid form errors, password visibility, back gestures and each tab.

## Donor preview

The data boundary is src/features/donor/DonorSession.tsx. Request fixtures are in model.ts and shared local records are initialized in src/data/Preview.tsx. The random QR contains only a pledge identifier. No transaction is processed. The home banner is an illustrative generated image. Payment marks come from [GCash](https://cdn.prod.website-files.com/6385b55675a0bd614777a5c1/64265cd252f7516ad684940c_Webclip.png) and [Maya](https://www.maya.ph/hubfs/Maya/maya_logo_mgreen.svg).

## Staff workspace

Donor Home shows only the newest published announcement, with View all for older posts and See more for longer messages. Tapping the card or its notification opens the complete announcement.

Overview opens Donors and Announcements. Create or edit profiles and medication schedules in Health. Before a wallet test, configure a sample recipient in the gear menu. Switch to a donor, check published updates, pledge supplies, attach a fictional receipt and send a message. Switch to staff to verify, flag or receive the submission and reply, then switch back to check History and notifications.

The shared workflow helpers live in src/data/workflow.ts. The development preview and Supabase providers are selected by src/data/Data.tsx.

## Web-managed Terms and Conditions

Version 1.0.4 loads both the onboarding privacy summary and the full Privacy Policy from https://nutricare-playground.vercel.app/privacy.json. Terms use https://nutricare-playground.vercel.app/terms.json. Both documents open in native popups with retry and a browser fallback. These requests omit account credentials. A new donor needs a connection to load the summary before accepting.

Edit public/terms.json in the playground repository and deploy the website. Keep the URL and schema stable. The popup reloads on each open, while older apps retain their original bundled text. The current enrollment records an acceptance timestamp only. It does not track a document version or prompt existing users to accept a revision. Preserve dated versions in Git and review material changes with the operator before publication.
