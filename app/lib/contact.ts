export const MAX_NAME = 100;
export const MAX_EMAIL = 254;
export const MAX_MESSAGE = 1000;

export function isValidEmail(email: string) {
  return /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email);
}
