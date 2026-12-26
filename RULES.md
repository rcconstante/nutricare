# NutriCare development rules

The Software Development Agreement and approved written amendments control. This is a working summary of the scope, not a record of delivery. Keep signed documents and client communications private.

## Check scope before coding

1. Match each requested behavior to a section below. Proceed with covered features, necessary implementation work, security fixes and defect corrections.
2. If unclear, explain what is covered and ask one specific question. Pause only the uncertain part.
3. If outside scope, **stop before implementing it**, even if Richmond asks directly. Identify the clause, explain the difference, offer the closest included option and flag extra cost or time. Do not silently add it to the backlog as committed work.
4. Resume only after the developer confirms written approval by both sides of the scope, fee (including zero if agreed) and schedule change. Record a non-sensitive change reference and update these rules for that change. A request, screenshot or Figma frame alone is insufficient.
5. Do not call an unfinished requirement a revision. Track consolidated revision rounds and acceptance dates privately. Never infer acceptance or support expiry from a commit date.

Example response for a request to send photos in chat

> Section 2 covers text messages only. Photo attachments would need separate approval. I can continue the text chat now. Have both sides approved the added scope, fee and timeline in writing?

## Included features (Sections 1–2)

### SMC Sisters and authorized staff

- Dashboard and children's health monitoring.
- Create and update child profiles and health records.
- Medicine records and medication schedules.
- Record check-ups and review previous entries.
- Create and manage supply and donation requests.
- Track physical and monetary donations. Authorized staff manually verify monetary submissions.
- Manage donor records, publish announcements and send notifications.
- Exchange text messages with registered donors.

### Registered donors

- Register, sign in and view available supply and donation requests.
- Submit physical and monetary donation details while signed in.
- View personal donation history and status, including staff verification updates.
- Receive announcements and notifications.
- Exchange text messages with authorized staff.

### Shared requirements

- Basic in-app text messaging, conversation history and message notifications for both roles, included at no extra charge.
- Build and test the mobile app on Android and iOS. Follow the supplied Figma layout. Visual refinements require client approval.
- Integrate the backend and database. Authenticate users and enforce role permissions on the server.

## Boundaries (Sections 2, 4–5 and 9)

- No guest or one-time donor workflow, automated payment gateway or in-app payment processing. Record donations for manual review.
- No voice or video calls, group chat or file attachments.
- Google Play and Apple App Store submission and publication require a separate quote and written approval of the fee and schedule. Mobile builds and testing are included.
- No additional platforms, new modules or major workflow changes without a change agreement. Third-party costs require advance written approval.
- Two rounds of minor revisions before acceptance. One consolidated list of text, color, spacing or layout changes counts as one round. Additional rounds require written approval. Fixing defects and completing agreed features do not consume rounds.

## Delivery and verification (Sections 3–8)

- Estimate two to four weeks from receipt of down payment, Figma files and required access. Target a tested build by January 21, 2027 for January 22 implementation, conditional on timely inputs, payment and approvals. Report delays and agree revised dates in writing.
- Payment is split 50% at signing before development and 50% at completion. Keep payment records outside Git.
- Use fictitious data for development, testing and demos. Never commit personal or medical records, private messages, bank details, credentials, signing keys or real database exports.
- Follow the Philippine Data Privacy Act and implementing rules. Clients establish lawful basis and permissions before live use. Protect data in transit and at rest. Report suspected breaches promptly to the other party and cooperate in response.
- Test both roles on both platforms. Verify health record and schedule updates, request creation, donor management, both donation types, manual verification and reflected status, announcements, messaging history and notifications.
- Test denied access to staff functions, children's records, other donors' histories and unrelated conversations. Do not rely on hidden UI controls for authorization.
- Provide a working review build and correct in-scope defects before acceptance. Deliver the working app, complete app and backend source, schema, configuration and technical documentation covering dependencies, installation, setup and operation.
- Demonstrate functionality, database structure and feature implementation. A source code walkthrough is outside the agreed demo.
- Configure initial hosting and database, transfer administrative access securely and remove temporary access unless authorized for support. Written acceptance after scope completion and handover marks completion.

## Turnover and ongoing support (Sections 9–12)

- Clients control accounts and manage hosting, database administration, backups, renewals and routine maintenance from turnover.
- Include 45 calendar days of support starting on the later of turnover and written acceptance. Assist with implementation, operation, configuration and existing app, backend and database issues.
- Correct in-scope defects reported in writing within that window at no extra charge, even if completed later. No continuous monitoring, new integrations or ongoing maintenance. Further maintenance requires a separate written agreement and quote.
- Respect the agreed transfer of economic rights upon full payment, pre-existing tool licenses and third-party terms. Refer termination, ownership disputes and amendments to the agreement. Do not change commercial terms through code or documentation.

## Approved clarification (2026-12-26, donation accounts)

Developer confirmed approval for authorized staff to update the displayed GCash and Maya recipient names and mobile numbers after turnover. Keep transfers external and verification manual. In-app notifications only. Registration uses email for the code and retains the phone number for contact only.
