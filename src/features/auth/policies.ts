export const contact = 'nutricare@support.com';
export const policyDate = '31 December 2026';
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
      'The app uses the full name, email address and mobile number you enter to prepare your profile, distinguish your session and show your masked email address during registration. In connected mode, Supabase Auth verifies credentials and email codes. The local development preview accepts test codes without sending email. Use fictional data only in previews and demonstrations.',
    ],
    [
      'Donation records and payment proof',
      'When you record support, NutriCare uses the request, item quantity or peso amount, payment method, timestamp and reference to display your donation history. You may attach a receipt image for payment documentation. A receipt can reveal financial information. Cover unrelated transactions, balances, phone and account numbers before selecting it. Never include PINs, passwords or security codes.',
    ],
    [
      'Photos and optional information',
      'The system image picker lets you choose a profile photo or donation screenshot. Only the image you select is used for that purpose. You may decline access and continue without attaching an image. You can replace or remove your avatar and replace or remove a receipt from History before verification.',
    ],
    [
      'Messages, activity and notifications',
      'Message text, times, read status and activity such as changes to requests are used to organize conversations, display outstanding tasks and show in-app notifications. Notifications remain inside the app. In connected mode, messages are visible to the donor and authorized staff. In local preview, they last only for the app session. There are no external push notifications.',
    ],
    [
      'Children’s records',
      'The staff area displays coded care records including age, measurements, allergies, daily observations, medicine schedules and check-up details. Health information is sensitive. Only verified and authorized care personnel may handle real records. Use fictional profiles until the Home has authorized live processing and verified access controls. Donor screens do not include staff health records.',
    ],
    [
      'Purposes and choices',
      'Information is used for the account, donation coordination, record-keeping, communication and security functions described above. Registration requires the listed account fields. You can stop before continuing. Selecting a photo or proof image is optional and does not authorize unrelated use. We do not use your entries for advertising, sale or automated eligibility decisions.',
    ],
    [
      'Recipients and storage',
      'Connected accounts use Supabase for authentication, database records and private file storage. Authorized staff can review donor contact details, receipts, messages and care records. Donors see their own history, public requests, announcements and payment instructions. Recording a donation does not send money. The development preview keeps records locally. Opening a link or sending email uses a separate service. If you contact support, support personnel can see your email address and what you send, and may share information when legally required.',
    ],
    [
      'Retention and safeguards',
      'Donors can view staff-configured GCash and Maya recipient details. Connected records and uploads persist after sign-out. Replacing or removing an image changes the displayed record and does not automatically erase old files or backups. Ask the Home about retention, access and deletion. Preview records reset when the app restarts except for locally saved wallet settings. A file in your photo library, device cache, backups or keyboard history may remain after logout. Protect your device and remove sensitive copies separately. Email you send to support is outside the app and is not erased by logging out. Ask support about retaining or deleting your correspondence.',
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
} as const;
export type Policy = keyof typeof documents | 'Terms and Conditions';
export const privacyLinks = [
  ['Data subject rights', 'https://privacy.gov.ph/data-subject-rights/'],
  ['File a privacy complaint', 'https://privacy.gov.ph/file-a-complaint-2/'],
] as const;
