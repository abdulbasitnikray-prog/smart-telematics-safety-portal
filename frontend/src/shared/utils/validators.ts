export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidEquipmentCode(code: string): boolean {
  return /^[A-Za-z0-9\-_]{2,32}$/.test(code.trim());
}
