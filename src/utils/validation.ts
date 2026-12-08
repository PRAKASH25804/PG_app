export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone10(phone: string): boolean {
  return /^\d{10}$/.test(phone.replace(/\s+/g, ''));
}

export function formatIndianCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

export function formatRentRange(min: number, max: number): string {
  return `${formatIndianCurrency(min)} - ${formatIndianCurrency(max)}`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function isAtLeastAge(isoDate: string, minAge: number = 15): boolean {
  const dob = new Date(isoDate);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= minAge && age <= 100;
}
