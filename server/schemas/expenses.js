import { z } from 'zod';
import { CATEGORIES, PAYMENT_METHODS } from '../lib/constants.js';
import { isoDate, money, objectId, text } from './common.js';

const fields = z.object({
  tripId: objectId.nullable().optional(),
  description: text('Description', 200),
  category: z.enum(CATEGORIES, 'Choose a category.'),
  amount: money('Amount').refine((value) => value > 0, 'Amount must be more than 0.'),
  date: isoDate,
  paymentMethod: z.enum(PAYMENT_METHODS, 'Choose a payment method.').optional(),
});

export const createExpenseBody = fields;
export const updateExpenseBody = fields.partial();
export const listExpensesQuery = z.object({ tripId: objectId.optional() });
