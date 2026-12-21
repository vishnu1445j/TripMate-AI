import * as z from 'zod';

const email = z.string().trim().min(1, 'Enter your email.').pipe(z.email('Enter an email like name@example.com.'));

export const nameField = z.string().trim().min(1, 'Enter your name.').max(80, 'Use at most 80 characters.');
export const newPasswordField = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Use at most 72 characters.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ password: newPasswordField });

export const signupSchema = z.object({
  name: nameField,
  email,
  password: newPasswordField,
});
