import { z } from 'zod';
import { MAX_AMOUNT } from '../lib/constants.js';

export const objectId = z.string().regex(/^[0-9a-f]{24}$/i, 'This id is not valid.');
export const idParams = z.object({ id: objectId });
export const isoDate = z.iso.date('Enter a valid date (YYYY-MM-DD).');

export const text = (label, max) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} can be at most ${max} characters.`);

/** Rupees, at most two decimals. */
export const money = (label) =>
  z
    .number({ error: `${label} must be a number.` })
    .min(0, `${label} cannot be negative.`)
    .max(MAX_AMOUNT, `${label} is too large.`)
    .transform((value) => Math.round(value * 100) / 100);
