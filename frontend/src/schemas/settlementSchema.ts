import { z } from 'zod';

export const settlementSchema = z.object({
  paidById: z.string().min(1, 'Select who paid'),
  paidToId: z.string().min(1, 'Select who received'),
  amount: z
    .string()
    .refine((value) => {
      const num = Number(value);
      return Number.isFinite(num) && num >= 0.01;
    }, 'Amount must be at least ₹0.01'),
});

export type SettlementFormData = z.infer<typeof settlementSchema>;
