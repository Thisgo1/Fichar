import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  keyPrefix: string;
  enabled?: boolean;
}

interface Bucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: RateLimitOptions) {
  const isEnabled = options.enabled ?? process.env.NODE_ENV !== 'test';
  const buckets = new Map<string, Bucket>();

  if (isEnabled) {
    const timer = setInterval(() => {
      const now = Date.now();
      for (const [key, bucket] of buckets.entries()) {
        if (bucket.resetAt <= now) {
          buckets.delete(key);
        }
      }
    }, options.windowMs);
    timer.unref();
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isEnabled) {
      next();
      return;
    }

    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${options.keyPrefix}:${clientIp}`;
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      next(new AppError(429, 'Muitas requisições. Tente novamente em instantes.'));
      return;
    }

    existing.count += 1;
    next();
  };
}
