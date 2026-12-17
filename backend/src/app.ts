import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { authRouter } from './modules/auth/auth.routes';
import { healthRouter } from './modules/health/health.routes';
import { mesasRouter } from './modules/mesas/mesas.routes';
import { mesaAoVivoRouter } from './modules/mesas/mesa-ao-vivo.routes';
import { sheetsRouter } from './modules/sheets/sheets.routes';
import { templatesRouter } from './modules/templates/templates.routes';

export function createApp(): express.Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use(healthRouter);
  app.use(authRouter);
  app.use(templatesRouter);
  app.use(sheetsRouter);
  app.use(mesasRouter);
  app.use(mesaAoVivoRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
