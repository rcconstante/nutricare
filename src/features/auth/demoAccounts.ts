// Preview fixtures only. Never authorize access to real records from these values.
export const demoAccounts = [
  {
    role: 'smc',
    label: 'SMC staff',
    email: 'smc@example.com',
    password: 'Preview123',
  },
  {
    role: 'donor',
    label: 'Registered donor',
    email: 'donor@example.com',
    password: 'Preview123',
  },
] as const;
export type DemoRole = (typeof demoAccounts)[number]['role'];

export function matchDemo(email: string, password: string) {
  return demoAccounts.find(
    (account) =>
      account.email === email.trim().toLowerCase() &&
      account.password === password,
  );
}
