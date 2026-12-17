import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../errors/app-error';
import { authGuard } from '../../middleware/auth-guard';
import { validateBody } from '../../middleware/validate-body';
import { onMesaUpdate } from './mesa-ao-vivo.events';
import {
  addMonstroSchema,
  atacarSchema,
  createRecursoSchema,
  danoCuraSchema,
  deathSaveSchema,
  descansoSchema,
  editIniciativaSchema,
  patchMonstroSchema,
  patchRecursoSchema,
  toggleCondicaoSchema,
} from './mesa-ao-vivo.schemas';
import * as service from './mesa-ao-vivo.service';

export const mesaAoVivoRouter = Router();

mesaAoVivoRouter.get('/mesas/:id/ao-vivo', authGuard, async (req, res, next) => {
  try {
    res.json(await service.getMesaAoVivo(req.params.id as string, req.userId!));
  } catch (err) {
    next(err);
  }
});

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/dano-cura',
  authGuard,
  validateBody(danoCuraSchema),
  async (req, res, next) => {
    try {
      res.json(await service.aplicarDanoCura(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/condicoes',
  authGuard,
  validateBody(toggleCondicaoSchema),
  async (req, res, next) => {
    try {
      res.json(await service.toggleCondicao(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/death-saves',
  authGuard,
  validateBody(deathSaveSchema),
  async (req, res, next) => {
    try {
      res.json(await service.cycleDeathSave(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/monstros',
  authGuard,
  validateBody(addMonstroSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.addMonstro(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/monstros/:combatenteId',
  authGuard,
  validateBody(patchMonstroSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.toggleMonstroPosicionado(
          req.params.id as string,
          req.userId!,
          req.params.combatenteId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/monstros/:combatenteId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.removeMonstro(
          req.params.id as string,
          req.userId!,
          req.params.combatenteId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post('/mesas/:id/ao-vivo/iniciativa/rolar', authGuard, async (req, res, next) => {
  try {
    res.json(await service.rolarIniciativa(req.params.id as string, req.userId!));
  } catch (err) {
    next(err);
  }
});

mesaAoVivoRouter.post('/mesas/:id/ao-vivo/iniciativa/iniciar', authGuard, async (req, res, next) => {
  try {
    res.json(await service.iniciarIniciativaManual(req.params.id as string, req.userId!));
  } catch (err) {
    next(err);
  }
});

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/iniciativa/:combatenteId',
  authGuard,
  validateBody(editIniciativaSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.editarIniciativa(
          req.params.id as string,
          req.userId!,
          req.params.combatenteId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/iniciativa/proximo-turno',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(await service.proximoTurno(req.params.id as string, req.userId!));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/iniciativa/encerrar',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(await service.encerrarIniciativa(req.params.id as string, req.userId!));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/descanso',
  authGuard,
  validateBody(descansoSchema),
  async (req, res, next) => {
    try {
      res.json(await service.aplicarDescanso(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/atacar',
  authGuard,
  validateBody(atacarSchema),
  async (req, res, next) => {
    try {
      res.json(await service.atacar(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/recursos',
  authGuard,
  validateBody(createRecursoSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.createRecurso(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/recursos/:recursoId',
  authGuard,
  validateBody(patchRecursoSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateRecurso(
          req.params.id as string,
          req.userId!,
          req.params.recursoId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/recursos/:recursoId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.deleteRecurso(
          req.params.id as string,
          req.userId!,
          req.params.recursoId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.get('/mesas/:id/ao-vivo/stream', async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    const queryToken = typeof req.query.token === 'string' ? req.query.token : undefined;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : queryToken;
    if (!token) {
      throw new AppError(401, 'Token não fornecido');
    }
    let userId: string;
    try {
      const payload = jwt.verify(token, env.jwtSecret) as { sub: string };
      userId = payload.sub;
    } catch {
      throw new AppError(401, 'Token inválido');
    }

    const mesaId = req.params.id as string;
    await service.getMesaAoVivo(mesaId, userId);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write('event: connected\ndata: {}\n\n');

    const unsubscribe = onMesaUpdate(mesaId, () => {
      res.write('event: update\ndata: {}\n\n');
    });

    req.on('close', () => {
      unsubscribe();
      res.end();
    });
  } catch (err) {
    next(err);
  }
});
