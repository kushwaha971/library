import { z } from 'zod';
import { TIMINGS } from '../constants/enums';

export const seatIdParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const createSeatSchema = z.object({
  seatNumber: z.coerce.number().int().positive()
});

export const updateSeatSchema = z.object({
  seatNumber: z.coerce.number().int().positive()
});

export const assignSeatSchema = z.object({
  studentId: z.coerce.number().int().positive()
});

export const moveSeatSchema = z.object({
  targetSeatId: z.coerce.number().int().positive(),
  studentId: z.coerce.number().int().positive().optional()
});

export const vacateSeatSchema = z.object({
  studentId: z.coerce.number().int().positive().optional()
});

export const availabilityQuerySchema = z.object({
  shift: z.enum(TIMINGS).optional(),
  search: z.string().trim().optional()
});

export const bookSeatSchema = z.object({
  seatId: z.coerce.number().int().positive(),
  studentId: z.coerce.number().int().positive()
});
