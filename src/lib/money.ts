const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  trailingZeroDisplay: 'stripIfInteger',
});

export const rupees = (amount: number) => formatter.format(amount);

/** Adds amounts in paise, so 0.1 + 0.2 is exactly 0.3. */
export const addUp = (amounts: number[]) => amounts.reduce((sum, value) => sum + Math.round(value * 100), 0) / 100;
