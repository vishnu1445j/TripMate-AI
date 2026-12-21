import { z } from 'zod';
import { TRAVEL_STYLES } from '../lib/constants.js';
import { text } from './common.js';

const email = z
  .string({ error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address.').max(254));

const newPassword = z
  .string({ error: 'Password is required.' })
  .min(8, 'Password must be at least 8 characters.')
  // bcrypt ignores everything after 72 bytes.
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long.');

const currentPassword = z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200);

export const registerBody = z.object({ name: text('Name', 80), email, password: newPassword });
export const loginBody = z.object({ email, password: currentPassword });
export const deleteAccountBody = z.object({ password: currentPassword });
export const forgotPasswordBody = z.object({ email });
export const resetPasswordBody = z.object({ token: z.string().min(1).max(1000), password: newPassword });
export const changePasswordBody = z.object({ currentPassword, newPassword });

export const profileBody = z
  .object({
    name: text('Name', 80),
    phone: z
      .string()
      .trim()
      .regex(/^(\+?[0-9 ()-]{7,20})?$/, 'Enter a valid phone number.'),
    homeCity: z.string().trim().max(80),
    travelStyle: z.enum(TRAVEL_STYLES, 'Choose Budget, Standard or Premium.'),
  })
  .partial();
