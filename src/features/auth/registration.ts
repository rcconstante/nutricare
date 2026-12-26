export type Registration = { fullName: string; email: string; phone: string };
export function mobileNumber(value: string) {
  const digits = value.trim().replace(/[\s()-]/g, '');
  const match = /^(?:\+?63|0)?(9\d{9})$/.exec(digits);
  return match ? '+63' + match[1] : null;
}
// Isolated local flow. Never use this check as a production authorization decision.
export const acceptsLocalCode = (code: string) => /^\d{6}$/.test(code);
