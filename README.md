# NutriCare

Android and iOS frontend preview built with Expo, React Native and TypeScript. Read [RULES.md](RULES.md) before making changes.

## Review the app

Use Node.js 24 and npm. Run `npm ci`, then `npm start`. Open in a compatible Expo Go app or development build. The iOS simulator requires macOS and Xcode.

- Choose Log in and tap SMC staff or Registered donor to autofill the demo email and password. Tap Log In. Use the exit icon for staff or Profile > Log out for donors to switch roles.
- SMC staff see Overview, Health, Request, Message and History. Donors see Home, Request, Messages and History. Donor Home introduces the children's home. Tap the name in the donor header for Profile, About us, and logout. Profile and email edits last only for the current preview session. The password form validates sample input only. Tap the avatar to choose and crop a local profile photo. Select a request to pledge items or simulate a monetary donation, then review History. Open an inbox conversation to send a local text message. Logout discards this session.
- Registration opens a donor workspace after a local six-digit email simulation and privacy acknowledgement. The mobile number is for contact only. There is no delivery or server-side verification. Notifications appear only inside the app for both roles. Non-demo validated inputs open the donor preview only. Use fictitious data. No real authentication, credential storage or sessions. Remember me is visual only. The policies describe local-only use. Before release, confirm operator contact details, lawful basis and retention with the Home and update the policies for every connected service. Recovery remains a preview notice.

## Layout

- `src/navigation` contains the entry stack and shared tab bar. Each role owns its navigator and screen files in src/features/smc or src/features/donor. Demo credentials live in src/features/auth. Replace the preview transition with authenticated role checks before wiring any data. Donors must never receive staff health records.
- `src/screens` contains onboarding and email forms. `src/components` contains shared form controls, backdrop and preview helpers.
- `src/theme` defines the blue palette and Inter weights. Editable monogram vectors live in `assets/brand`. The PNGs in `assets` are the app exports.
- `src/data/database.ts` reserves a cache for future use. Staff can open the gear beside the bell to set or remove sample GCash and Maya recipients. Expo SQLite key-value storage keeps these public instructions across logouts on one device. Donors see them on the donation reference screen. Require server-authorized changes before live use. It does not provide a shared backend. No production credentials, records or schemas are included.

## Verification

Run `node --test tests/*.test.mjs`, `npm run typecheck`, `npm run lint` and `npx expo export --platform android --platform ios`. On devices check small-screen scrolling, keyboard avoidance, empty and invalid form errors, password visibility, back gestures and each tab.

## Donor preview

The data boundary is src/features/donor/DonorSession.tsx. Use authenticated server data and enforce role checks before connecting a backend. Request and chat fixtures are in model.ts. The random QR contains only a pledge identifier. No transaction is processed. The home banner is an illustrative generated image. Payment marks come from [GCash](https://cdn.prod.website-files.com/6385b55675a0bd614777a5c1/64265cd252f7516ad684940c_Webclip.png) and [Maya](https://www.maya.ph/hubfs/Maya/maya_logo_mgreen.svg).

## Staff workspace

StaffSession owns fictional care records, public request edits, history and inbox data in memory. Donor screenshots are optional local attachments and cannot reach the separate staff session. Replace local state with authorized APIs before live use. Do not use real personal, health or transaction data.
