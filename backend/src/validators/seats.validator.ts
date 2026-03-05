import { z } from 'zod';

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
  targetSeatId: z.coerce.number().int().positive()
});
