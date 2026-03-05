import { NextFunction, Request, Response } from 'express';
import { z, ZodTypeAny } from 'zod';
import { validationError } from '../utils/errors';

type Source = 'body' | 'query' | 'params';

export const validate = (schema: ZodTypeAny, source: Source = 'body') => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.flatten();
      next(validationError('Validation failed', details));
      return;
    }

    (req as any)[source] = result.data;
    next();
  };
};

export const zDateString = z
  .string()
  .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), 'Invalid date format. Expected YYYY-MM-DD');
