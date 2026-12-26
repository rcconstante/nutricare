export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const isStrongPassword = (value: string) =>
  value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value);
