import { z } from 'zod';

const MAX_AMOUNT = 100_000_000;

const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  trailingZeroDisplay: 'stripIfInteger',
});

export const rupees = (amount: number) => formatter.format(amount);

/** Adds amounts in paise, so 0.1 + 0.2 is exactly 0.3. */
export const addUp = (amounts: number[]) => amounts.reduce((sum, value) => sum + Math.round(value * 100), 0) / 100;

/** A money field: people type "1,500" or "₹1500.50", the server gets a number. */
export const moneyText = (emptyMessage: string) =>
  z
    .string()
    .transform((value) => value.replace(/[₹,\s]/g, ''))
    .pipe(z.string().min(1, emptyMessage).regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount like 1500 or 1500.50.'))
    .transform(Number)
    .refine((value) => value <= MAX_AMOUNT, 'This amount is too large.');
