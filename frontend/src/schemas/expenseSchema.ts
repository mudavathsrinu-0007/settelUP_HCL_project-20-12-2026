import { z } from 'zod';

export const expenseSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(255, 'Description is too long'),
  amount: z
    .string()
    .refine((value) => {
      const num = Number(value);
      return Number.isFinite(num) && num >= 0.01;
    }, 'Amount must be at least ₹0.01'),
  paidById: z.string().min(1, 'Select who paid'),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
