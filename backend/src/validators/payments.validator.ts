import { z } from 'zod';
import { zDateString } from '../middlewares/validate';

export const createPaymentSchema = z.object({
  studentId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  paidAt: zDateString
});

export const paymentStudentParamSchema = z.object({
  id: z.coerce.number().int().positive()
});
