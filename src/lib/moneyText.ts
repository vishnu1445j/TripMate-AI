import * as z from 'zod';

const MAX_AMOUNT = 100_000_000;

/** A money field: people type "1,500" or "₹1500.50", the server gets a number. */
export const moneyText = (emptyMessage: string) =>
  z
    .string()
    .transform((value) => value.replace(/[₹,\s]/g, ''))
    .pipe(z.string().min(1, emptyMessage).regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount like 1500 or 1500.50.'))
    .transform(Number)
    .refine((value) => value <= MAX_AMOUNT, 'This amount is too large.');
