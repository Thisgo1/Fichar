import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import { AppError } from '../errors/app-error';

export function validateBody(schema: z.ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new AppError(400, 'Dados inválidos'));
      return;
    }
    req.body = result.data;
    next();
  };
}
