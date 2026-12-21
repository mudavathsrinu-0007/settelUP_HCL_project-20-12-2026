import { z } from 'zod';

export const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Member name must be at least 2 characters')
    .max(100, 'Member name cannot exceed 100 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address')
    .max(254, 'Email is too long'),
});

export type MemberFormData = z.infer<typeof memberSchema>;

export const memberSearchSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address')
    .max(254, 'Email is too long'),
});

export type MemberSearchFormData = z.infer<typeof memberSearchSchema>;
