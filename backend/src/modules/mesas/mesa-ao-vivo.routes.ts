import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { validateBody } from '../../middleware/validate-body';
import {
  addMonstroSchema,
  danoCuraSchema,
  deathSaveSchema,
  descansoSchema,
  editIniciativaSchema,
  patchMonstroSchema,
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
