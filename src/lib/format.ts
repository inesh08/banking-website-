/** Format a rupee amount with Indian grouping. */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Mask an account number to the last 4 digits. */
export function maskAccount(num: string): string {
  if (num.length <= 4) return num;
  return `•••• ${num.slice(-4)}`;
}
