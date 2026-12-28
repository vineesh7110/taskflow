import { z } from 'zod';

const email = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

const newPassword = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password must be at most 72 bytes');

const passwordsMatch = (data) => data.password === data.confirm_password;
const mismatch = { path: ['confirm_password'], error: 'Passwords do not match' };
const confirmPassword = z.string({ error: 'Confirm your password' }).min(1, 'Confirm your password');

export const registerSchema = {
  body: z
    .object({
      name: z.string({ error: 'Full name is required' }).trim().min(1, 'Full name is required').max(80, 'Full name is too long'),
      email,
      password: newPassword,
      confirm_password: confirmPassword,
    })
    .refine(passwordsMatch, mismatch),
};

export const loginSchema = {
  body: z.object({
    email,
    password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
  }),
};

export const forgotPasswordSchema = { body: z.object({ email }) };

export const resetPasswordSchema = {
  body: z
    .object({
      token: z.string({ error: 'Reset token is required' }).regex(/^[a-f0-9]{64}$/, 'This reset link is not valid'),
      password: newPassword,
      confirm_password: confirmPassword,
    })
    .refine(passwordsMatch, mismatch),
};
