import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(100, 'Name cannot exceed 100 characters'),

    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .email('Enter a valid email address')
      .max(254, 'Email is too long'),

      

    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .refine(
        (value) => value.trim().length > 0,
        'Password cannot be blank'
      )
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        'Password cannot exceed 72 UTF-8 bytes'
      ),



    confirmPassword: z
      .string()
      .min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match please enter above password',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
