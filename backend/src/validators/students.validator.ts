import { z } from 'zod';
import { DUE_STATUSES, TIMINGS } from '../constants/enums';
import { zDateString } from '../middlewares/validate';

const optionalSeatId = z.preprocess((value) => {
  if (value === '' || value === null || value === undefined) {
    return undefined;
  }

  return typeof value === 'string' ? Number(value) : value;
}, z.number().int().positive().optional());

export const createStudentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().nullable(),
  timing: z.enum(TIMINGS),
  seatId: optionalSeatId,
  feesTotal: z.coerce.number().positive(),
  paidAmount: z.coerce.number().min(0).default(0),
  feesFromDate: zDateString,
  feesToDate: zDateString,
  dueDate: zDateString.optional()
});

export const updateStudentSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().max(30).optional().nullable(),
    timing: z.enum(TIMINGS).optional(),
    feesTotal: z.coerce.number().positive().optional(),
    feesFromDate: zDateString.optional(),
    feesToDate: zDateString.optional(),
    dueDate: zDateString.optional()
  })
  .refine((data) => Object.keys(data).length > 0, 'At least one field is required');

export const studentIdParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const listStudentsQuerySchema = z.object({
  timing: z.string().optional(),
  dueStatus: z.string().optional(),
  seatStatus: z.enum(['available', 'occupied']).optional(),
  unpaidOnly: z.union([z.literal('true'), z.literal('false')]).optional(),
  dueDateFrom: zDateString.optional(),
  dueDateTo: zDateString.optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20)
});

export const dueStatusArraySchema = z.array(z.enum(DUE_STATUSES));
