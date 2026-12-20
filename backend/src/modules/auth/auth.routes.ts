import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { createRateLimiter } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate-body';
import { changePasswordSchema, loginSchema, registerSchema } from './auth.schemas';
import * as authService from './auth.service';

export const authRouter = Router();

const registerLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10, keyPrefix: 'auth:register' });
const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 15, keyPrefix: 'auth:login' });

authRouter.post('/auth/register', registerLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/auth/login', loginLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.get('/auth/me', authGuard, async (req, res, next) => {
  try {
    const user = await authService.getMe(req.userId!);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

authRouter.patch(
  '/auth/password',
  authGuard,
  validateBody(changePasswordSchema),
  async (req, res, next) => {
    try {
      await authService.changePassword(req.userId!, req.body);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);
