import { Router } from 'express';
import { authGuard } from '../../middleware/auth-guard';
import { prisma } from '../../lib/prisma';

export const templatesRouter = Router();

templatesRouter.get('/templates', authGuard, async (_req, res, next) => {
  try {
    const templates = await prisma.sheetTemplate.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(
      templates.map((template) => ({
        id: template.id,
        name: template.name,
        system: template.system,
        fields: JSON.parse(template.fields),
      })),
    );
  } catch (err) {
    next(err);
  }
});
