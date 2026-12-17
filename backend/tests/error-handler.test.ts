import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppError } from '../src/errors/app-error';
import { errorHandler } from '../src/middleware/error-handler';

describe('notFoundHandler', () => {
  it('responde 404 para rotas inexistentes', async () => {
    const app = createApp();

    const response = await request(app).get('/rota-que-nao-existe');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not Found' });
  });
});

describe('errorHandler', () => {
  it('responde 500 quando uma rota lança erro síncrono', async () => {
    const app = express();
    app.get('/boom', () => {
      throw new Error('falha inesperada');
    });
    app.use(errorHandler);

    const response = await request(app).get('/boom');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Internal Server Error' });
  });

  it('responde 500 quando uma rota lança erro assíncrono', async () => {
    const app = express();
    app.get('/boom-async', async () => {
      throw new Error('falha assíncrona');
    });
    app.use(errorHandler);

    const response = await request(app).get('/boom-async');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Internal Server Error' });
  });

  it('responde com o statusCode e a mensagem quando o erro é um AppError', async () => {
    const app = express();
    app.get('/conflito', () => {
      throw new AppError(409, 'Email já cadastrado');
    });
    app.use(errorHandler);

    const response = await request(app).get('/conflito');

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: 'Email já cadastrado' });
  });
});
