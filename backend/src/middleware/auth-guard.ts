import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../errors/app-error';
import { findUserById } from '../modules/users/user.service';

interface TokenPayload {
  sub: string;
  ver?: number;
}

export async function authGuard(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(new AppError(401, 'Token não fornecido'));
    return;
  }

  let payload: TokenPayload;
  try {
    payload = jwt.verify(header.slice(7), env.jwtSecret) as TokenPayload;
  } catch {
    next(new AppError(401, 'Token inválido'));
    return;
  }

  try {
    const user = await findUserById(payload.sub);
    if (!user || (payload.ver ?? 0) !== user.tokenVersion) {
      next(new AppError(401, 'Sessão expirada ou revogada'));
      return;
    }

    req.userId = user.id;
    next();
  } catch (err) {
    next(err);
  }
}
