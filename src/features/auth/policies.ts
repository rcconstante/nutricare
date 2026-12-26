export const contact = 'nutricare@support.com';
export const policyDate = '26 December 2026';
export const documents = {
  'Privacy Policy': [
    [
      'Who this notice covers',
      'NutriCare helps registered donors and SMC Sisters and staff coordinate support for Rev. Fr. Vincenzo Ida Children’s Home Inc. (the Home). This notice covers the mobile app. Contact NutriCare at ' +
        contact +
        ' about your information. A bank, wallet provider or other service you use separately has its own privacy policy.',
    ],
    [
      'Account and identity information',
      'The app uses the full name, email address and mobile number you enter to prepare your profile, distinguish your session and show your masked email address during registration. Passwords and one-time codes are checked locally. This version does not deliver codes or verify that you own the email address. Do not use an existing account password or a real security code.',
    ],
    [
      'Donation records and payment proof',
      'When you record support, NutriCare uses the request, item quantity or peso amount, payment method, timestamp and reference to display your donation history. You may attach a receipt image for payment documentation. A receipt can reveal financial information. Cover unrelated transactions, balances, phone and account numbers before selecting it. Never include PINs, passwords or security codes.',
    ],
    [
      'Photos and optional information',
      'The system image picker lets you choose a profile photo or donation screenshot. Only the image you select is used for that purpose. You may decline access and continue without attaching an image. You can replace or remove your avatar and replace or remove a receipt from History.',
    ],
    [
      'Messages, activity and notifications',
      'Message text, times, read status and activity such as changes to requests are used to organize conversations, display outstanding tasks and show in-app notifications. Notifications remain inside the app. This version does not transmit messages to another user or deliver external push notifications.',
    ],
    [
      'Children’s records',
      'The staff area displays coded care records including age, measurements, allergies, daily observations, medicine schedules and check-up details. Health information is sensitive. Only verified and authorized care personnel may handle real records. This version uses fictional profiles and does not enforce server-side permissions. Never enter actual child information, photographs or medical records. Donor screens do not include staff health records.',
    ],
    [
      'Purposes and choices',
      'Information is used for the account, donation coordination, record-keeping, communication and security functions described above. Registration requires the listed account fields. You can stop before continuing. Selecting a photo or proof image is optional and does not authorize unrelated use. We do not use your entries for advertising, sale or automated eligibility decisions.',
    ],
    [
      'Recipients and storage',
      'Profile changes, pledges, screenshots, chats and care entries stay in the current device session. They are not sent to the Home, other donors, a wallet, a bank or a shared database. Opening a link or sending email uses a separate service. If you contact support, support personnel can see your email address and what you send, and may share information when legally required.',
    ],
    [
      'Retention and safeguards',
      'Staff-configured GCash and Maya receiving names and numbers are visible to donors on this device and remain until staff replace or remove them or app data is cleared. Use fictional details only. Signing out clears the active workspace, including attached receipt references. A file in your photo library, device cache, backups or keyboard history may remain after logout. Protect your device and remove sensitive copies separately. Email you send to support is outside the app and is not erased by logging out. Ask support about retaining or deleting your correspondence.',
    ],
    [
      'Your rights',
      'Under the Philippine Data Privacy Act of 2012, you may have rights to information, access, correction, objection, erasure or blocking, data portability, damages and complaint, subject to applicable conditions. Use Profile to review and correct details. To exercise a right, withdraw permission or report a concern, email ' +
        contact +
        ' with a brief description. Do not send a password, full payment receipt or child record. Support may need to verify your identity. You may also contact the National Privacy Commission.',
    ],
    [
      'Changes to this policy',
      'We will update this notice when the purposes, recipients, storage or operation of the service change. Review the date above and the current notice before submitting information.',
    ],
  ],
  'Terms and Conditions': [
    [
      'Agreement and scope',
      'These terms govern your use of NutriCare for Rev. Fr. Vincenzo Ida Children’s Home Inc. (the Home). Read them and the Privacy Policy before continuing. If you do not agree, do not complete registration. Contact ' +
        contact +
        ' with questions.',
    ],
    [
      'Accounts and access',
      'Use the app only for a role you are entitled to use. Do not impersonate anyone, share credentials or try to access another person’s records. Keep your device secure and sign out after use. The local code step is for testing the registration process and does not verify identity or grant permission to handle sensitive information.',
    ],
    [
      'Safeguarding children',
      'Protect children’s identities, dignity and safety. Do not disclose names, locations, photos or medical details in requests, messages, receipts or profile fields. Do not use NutriCare to contact a child directly or arrange private meetings. Use only fictional information in the local care workspace.',
    ],
    [
      'Requests and pledges',
      'A request describes a need and may change. Before delivering supplies, confirm availability, suitability and delivery arrangements directly with the Home. Recording a pledge does not reserve supplies, create an official receipt or guarantee acceptance. Never use a donation to seek special access to a child.',
    ],
    [
      'Money and proof of payment',
      'NutriCare does not collect money, process transfers or hold bank or wallet credentials. The QR code identifies a pledge only. A screenshot is supporting documentation, not confirmation of payment. Staff must independently match any real transfer to the receiving account. Altered or misleading proof is prohibited. Confirm payment instructions through a trusted channel before sending funds.',
    ],
    [
      'Messages and permitted conduct',
      'Use messages only for legitimate coordination. Do not harass, solicit unrelated payments, distribute harmful content or request access codes. Local messages are not delivered to other devices. Contact the Home directly for time-sensitive matters. Do not rely on this app for emergency assistance.',
    ],
    [
      'Staff responsibilities',
      'Authorized staff must keep care records separate from public requests, review entries for accuracy and limit access to those who need it. The dashboard reflects recorded observations. It does not diagnose illness, prescribe treatment or replace professional judgment.',
    ],
    [
      'Availability and records',
      'This version keeps changes in the current session. It is not a permanent medical, accounting or transaction record. Logging out or closing the app may discard changes. Keep independent documentation of actual donations and contact the Home about any discrepancy.',
    ],
    [
      'Content and third parties',
      'Use the app and its materials for their intended purpose. Only choose images you are entitled to use. Payment names and logos belong to their respective owners. Their display does not imply endorsement. External websites and financial services have separate terms.',
    ],
    [
      'Concerns, updates and governing law',
      'Report suspected misuse or incorrect information to ' +
        contact +
        '. Do not include sensitive records in email. Philippine law governs these terms. Nothing here limits rights or remedies that cannot lawfully be excluded. Material changes will be reflected in the terms and revision date.',
    ],
  ],
} as const;
export type Policy = keyof typeof documents;
export const privacyLinks = [
  ['Data subject rights', 'https://privacy.gov.ph/data-subject-rights/'],
  ['File a privacy complaint', 'https://privacy.gov.ph/file-a-complaint-2/'],
] as const;
