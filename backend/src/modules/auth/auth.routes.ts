import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { createRateLimiter } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate-body';
import {
  changePasswordSchema,
  deleteAccountSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  verifyEmailSchema,
} from './auth.schemas';
import * as authService from './auth.service';

export const authRouter = Router();

const registerLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10, keyPrefix: 'auth:register' });
const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 15, keyPrefix: 'auth:login' });
const forgotPasswordLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyPrefix: 'auth:forgot-password',
});
const resetPasswordLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyPrefix: 'auth:reset-password',
});
const resendVerifyLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyPrefix: 'auth:resend-verify',
});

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

authRouter.patch('/auth/me', authGuard, validateBody(updateProfileSchema), async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.userId!, req.body);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

authRouter.delete('/auth/me', authGuard, validateBody(deleteAccountSchema), async (req, res, next) => {
  try {
    await authService.deleteAccount(req.userId!, req.body);
    res.status(204).end();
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
      const newToken = await authService.changePassword(req.userId!, req.body);
      res.setHeader('X-Auth-Token', newToken).status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post('/auth/logout-all', authGuard, async (req, res, next) => {
  try {
    await authService.logoutAllSessions(req.userId!);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

authRouter.post(
  '/auth/forgot-password',
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  async (req, res, next) => {
    try {
      await authService.forgotPassword(req.body);
      res.json({
        message: 'Se o e-mail estiver cadastrado, você receberá as instruções para redefinir sua senha.',
      });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  '/auth/reset-password',
  resetPasswordLimiter,
  validateBody(resetPasswordSchema),
  async (req, res, next) => {
    try {
      await authService.resetPassword(req.body);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post('/auth/verify-email', validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    await authService.verifyEmail(req.body);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

authRouter.post('/auth/verify-email/resend', authGuard, resendVerifyLimiter, async (req, res, next) => {
  try {
    const result = await authService.resendVerificationEmail(req.userId!);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
