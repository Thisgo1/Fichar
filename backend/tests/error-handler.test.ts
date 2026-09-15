import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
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
});
