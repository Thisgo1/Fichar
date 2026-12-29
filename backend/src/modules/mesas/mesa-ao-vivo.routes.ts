import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../errors/app-error';
import { authGuard } from '../../middleware/auth-guard';
import { validateBody } from '../../middleware/validate-body';
import { onMesaUpdate } from './mesa-ao-vivo.events';
import { consumeStreamTicket, issueStreamTicket } from './stream-ticket';
import {
  addMonstroSchema,
  atacarSchema,
  createItemSchema,
  createMagiaSchema,
  createMapaAreaSchema,
  createMapaObjetoSchema,
  createMapaPingSchema,
  createMapaSchema,
  createRecursoSchema,
  danoCuraSchema,
  deathSaveSchema,
  descansoSchema,
  editIniciativaSchema,
  patchItemSchema,
  patchMagiaSchema,
  patchMapaObjetoSchema,
  patchMapaSchema,
  patchMonstroSchema,
  patchRecursoSchema,
  toggleCondicaoSchema,
  updateMapaFogSchema,
  updateMembroPixelAvatarSchema,
  uploadMapaImagemSchema,
  upsertMapaPosicaoSchema,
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

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/itens',
  authGuard,
  validateBody(createItemSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.addMembroItem(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/itens/:itemId',
  authGuard,
  validateBody(patchItemSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateMembroItem(
          req.params.id as string,
          req.userId!,
          req.params.itemId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/itens/:itemId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.deleteMembroItem(
          req.params.id as string,
          req.userId!,
          req.params.itemId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/magias',
  authGuard,
  validateBody(createMagiaSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.addMembroMagia(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/magias/:magiaId',
  authGuard,
  validateBody(patchMagiaSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateMembroMagia(
          req.params.id as string,
          req.userId!,
          req.params.magiaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/magias/:magiaId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.deleteMembroMagia(
          req.params.id as string,
          req.userId!,
          req.params.magiaId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/mapas',
  authGuard,
  validateBody(createMapaSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.createMapa(req.params.id as string, req.userId!, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/mapas/:mapaId',
  authGuard,
  validateBody(patchMapaSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateMapa(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.put(
  '/mesas/:id/ao-vivo/mapas/:mapaId/imagem',
  authGuard,
  validateBody(uploadMapaImagemSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.uploadMapaImagem(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.get(
  '/mesas/:id/ao-vivo/mapas/:mapaId/imagem',
  authGuard,
  async (req, res, next) => {
    try {
      const { buffer, mime } = await service.getMapaImagem(
        req.params.id as string,
        req.userId!,
        req.params.mapaId as string,
      );
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.send(buffer);
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/mapas/:mapaId/ativar',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.ativarMapa(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/mapas/:mapaId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.deleteMapa(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.put(
  '/mesas/:id/ao-vivo/mapas/:mapaId/posicoes/:combatenteId',
  authGuard,
  validateBody(upsertMapaPosicaoSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.upsertMapaPosicao(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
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
  '/mesas/:id/ao-vivo/mapas/:mapaId/posicoes/:combatenteId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.removeMapaPosicao(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.params.combatenteId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/membros/:membroId/pixel-avatar',
  authGuard,
  validateBody(updateMembroPixelAvatarSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateMembroPixelAvatar(
          req.params.id as string,
          req.userId!,
          req.params.membroId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/mapas/:mapaId/fog',
  authGuard,
  validateBody(updateMapaFogSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateMapaFog(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/mapas/:mapaId/ping',
  authGuard,
  validateBody(createMapaPingSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.createMapaPing(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/mapas/:mapaId/areas',
  authGuard,
  validateBody(createMapaAreaSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.createMapaArea(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/mapas/:mapaId/areas/:areaId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.deleteMapaArea(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.params.areaId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post(
  '/mesas/:id/ao-vivo/mapas/:mapaId/objetos',
  authGuard,
  validateBody(createMapaObjetoSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(
        await service.createMapaObjeto(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.patch(
  '/mesas/:id/ao-vivo/mapas/:mapaId/objetos/:objetoId',
  authGuard,
  validateBody(patchMapaObjetoSchema),
  async (req, res, next) => {
    try {
      res.json(
        await service.updateMapaObjeto(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.params.objetoId as string,
          req.body,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.delete(
  '/mesas/:id/ao-vivo/mapas/:mapaId/objetos/:objetoId',
  authGuard,
  async (req, res, next) => {
    try {
      res.json(
        await service.deleteMapaObjeto(
          req.params.id as string,
          req.userId!,
          req.params.mapaId as string,
          req.params.objetoId as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

mesaAoVivoRouter.post('/mesas/:id/ao-vivo/stream-ticket', authGuard, async (req, res, next) => {
  try {
    const mesaId = req.params.id as string;
    await service.assertMesaParticipant(mesaId, req.userId!);
    const ticket = issueStreamTicket(req.userId!, mesaId);
    res.status(201).json({ ticket });
  } catch (err) {
    next(err);
  }
});

mesaAoVivoRouter.get('/mesas/:id/ao-vivo/stream', async (req, res, next) => {
  try {
    const mesaId = req.params.id as string;
    const header = req.headers.authorization;
    const queryTicket = typeof req.query.ticket === 'string' ? req.query.ticket : undefined;

    let userId: string | null = null;
    if (header?.startsWith('Bearer ')) {
      try {
        const payload = jwt.verify(header.slice(7), env.jwtSecret) as { sub: string };
        userId = payload.sub;
      } catch {
        throw new AppError(401, 'Token inválido');
      }
    } else if (queryTicket) {
      userId = consumeStreamTicket(queryTicket, mesaId);
      if (!userId) {
        throw new AppError(401, 'Ticket inválido ou expirado');
      }
    } else {
      throw new AppError(401, 'Token não fornecido');
    }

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
