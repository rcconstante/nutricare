# NutriCare

React Native mobile project for Android and iOS using Expo and TypeScript. This initial scaffold displays a welcome screen. Authentication, staff and donor workflows, and backend integration remain to be built.

Read [the scope and change rules](RULES.md) before starting work.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm start`. Open on a compatible physical device or launch an Android emulator with `npm run android`. The iOS simulator requires macOS and Xcode.

## Checks

Run `npm run typecheck` and `npm run lint`. To check both JavaScript bundles, run `npx expo export --platform android --platform ios`. Device testing is still required.
