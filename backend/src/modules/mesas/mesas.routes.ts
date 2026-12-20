import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { createRateLimiter } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate-body';
import { createMesaSchema, joinMesaSchema, renameMesaSchema } from './mesas.schemas';
import * as mesasService from './mesas.service';

export const mesasRouter = Router();

const invitePreviewLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30, keyPrefix: 'mesas:convite' });
const joinMesaLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, keyPrefix: 'mesas:join' });

mesasRouter.post(
  '/mesas',
  authGuard,
  validateBody(createMesaSchema),
  async (req, res, next) => {
    try {
      const mesa = await mesasService.createMesa(req.userId!, req.body);
      res.status(201).json(mesa);
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.get(
  '/mesas',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(await mesasService.listMyMesas(req.userId!));
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.get(
  '/mesas/convite/:code',
  authGuard,
  invitePreviewLimiter,
  async (req, res, next) => {
    try {
      res.json(await mesasService.getConvitePreview(req.params.code as string, req.userId!));
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.get(
  '/mesas/:id',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(await mesasService.getMesaLobby(req.params.id as string, req.userId!));
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.patch(
  '/mesas/:id',
  authGuard,
  validateBody(renameMesaSchema),
  async (req, res, next) => {
    try {
      res.json(await mesasService.renameMesa(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.delete(
  '/mesas/:id',
  authGuard,
  async (req, res, next) => {
    try {
      await mesasService.deleteMesa(req.params.id as string, req.userId!);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.post(
  '/mesas/:id/membros',
  authGuard,
  joinMesaLimiter,
  validateBody(joinMesaSchema),
  async (req, res, next) => {
    try {
      const membro = await mesasService.joinMesa(req.params.id as string, req.userId!, req.body);
      res.status(201).json(membro);
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.delete(
  '/mesas/:id/membros/:userId',
  authGuard,
  async (req, res, next) => {
    try {
      await mesasService.removeMember(req.params.id as string, req.params.userId as string, req.userId!);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

mesasRouter.post(
  '/mesas/:id/regenerar-convite',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(await mesasService.regenerateInviteCode(req.params.id as string, req.userId!));
    } catch (err) {
      next(err);
    }
  },
);
