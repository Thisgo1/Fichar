import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { validateBody } from '../../middleware/validate-body';
import { AppError } from '../../errors/app-error';
import { isSheetKind } from './sheet-kind';
import { createSheetSchema, shareSheetSchema, updateSheetSchema } from './sheets.schemas';
import * as sheetsService from './sheets.service';

export const sheetsRouter = Router();

sheetsRouter.post('/sheets', authGuard, validateBody(createSheetSchema), async (req, res, next) => {
  try {
    const sheet = await sheetsService.createSheet(req.userId!, req.body);
    res.status(201).json(sheet);
  } catch (err) {
    next(err);
  }
});

sheetsRouter.get('/sheets', authGuard, async (req, res, next) => {
  try {
    const { kind } = req.query;
    if (kind !== undefined && !isSheetKind(kind)) {
      throw new AppError(400, 'Tipo de ficha inválido');
    }
    res.json(await sheetsService.listSheets(req.userId!, kind));
  } catch (err) {
    next(err);
  }
});

sheetsRouter.get('/sheets/:id', authGuard, async (req, res, next) => {
  try {
    res.json(await sheetsService.getSheet(req.userId!, req.params.id as string));
  } catch (err) {
    next(err);
  }
});

sheetsRouter.put('/sheets/:id', authGuard, validateBody(updateSheetSchema), async (req, res, next) => {
  try {
    res.json(await sheetsService.updateSheet(req.userId!, req.params.id as string, req.body));
  } catch (err) {
    next(err);
  }
});

sheetsRouter.delete('/sheets/:id', authGuard, async (req, res, next) => {
  try {
    await sheetsService.deleteSheet(req.userId!, req.params.id as string);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

sheetsRouter.get('/sheets/:id/shares', authGuard, async (req, res, next) => {
  try {
    res.json(await sheetsService.listSheetShares(req.userId!, req.params.id as string));
  } catch (err) {
    next(err);
  }
});

sheetsRouter.post('/sheets/:id/shares', authGuard, validateBody(shareSheetSchema), async (req, res, next) => {
  try {
    const share = await sheetsService.shareSheet(req.userId!, req.params.id as string, req.body);
    res.status(201).json(share);
  } catch (err) {
    next(err);
  }
});

sheetsRouter.delete('/sheets/:id/shares/:userId', authGuard, async (req, res, next) => {
  try {
    await sheetsService.removeSheetShare(req.userId!, req.params.id as string, req.params.userId as string);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
