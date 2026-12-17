import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { AppError } from '../../errors/app-error';
import { prisma } from '../../lib/prisma';
import { isSheetKind } from '../sheets/sheet-kind';

export const templatesRouter = Router();

templatesRouter.get('/templates', authGuard, async (req, res, next) => {
  try {
    const { kind } = req.query;
    if (kind !== undefined && !isSheetKind(kind)) {
      throw new AppError(400, 'Tipo de ficha inválido');
    }

    const templates = await prisma.sheetTemplate.findMany({
      where: kind ? { kind } : {},
      orderBy: { createdAt: 'asc' },
    });
    res.json(
      templates.map((template) => ({
        id: template.id,
        name: template.name,
        system: template.system,
        kind: template.kind,
        fields: JSON.parse(template.fields),
      })),
    );
  } catch (err) {
    next(err);
  }
});
