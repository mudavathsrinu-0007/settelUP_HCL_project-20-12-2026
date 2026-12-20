import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address')
    .max(254, 'Email is too long'),
  password: z
    .string()
    .min(1, 'Password is required')
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      'Password cannot exceed 72 UTF-8 bytes'
    ),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
