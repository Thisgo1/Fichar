import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { errorHandler } from '../src/middleware/error-handler';
import { createRateLimiter } from '../src/middleware/rate-limit';
import { consumeStreamTicket, issueStreamTicket } from '../src/modules/mesas/stream-ticket';

const app = createApp();

async function authHeader(email = `sec-${Math.random()}@test.com`) {
  const res = await request(app).post('/auth/register').send({
    name: 'Sec User',
    email,
    password: 'password123',
  });
  expect(res.status).toBe(201);
  return { header: `Bearer ${res.body.token}`, userId: res.body.user.id as string, token: res.body.token as string };
}

async function getTemplateId(token: string, kind: 'PERSONAGEM' | 'ITEM' | 'MAGIA') {
  const res = await request(app).get(`/templates?kind=${kind}`).set('Authorization', token);
  expect(res.status).toBe(200);
  return res.body[0].id as string;
}

describe('Segurança das rotas', () => {
  it('inclui headers de segurança e oculta X-Powered-By', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('no-referrer');
  });

  it('bloqueia IDOR ao vincular ficha ITEM ou MAGIA de terceiro na mesa ao vivo', async () => {
    const mestre = await authHeader();
    const jogador = await authHeader();
    const terceiro = await authHeader();

    const mesaRes = await request(app)
      .post('/mesas')
      .set('Authorization', mestre.header)
      .send({ name: 'Mesa Segura' });
    const mesaId = mesaRes.body.id as string;

    const charTemplate = await getTemplateId(jogador.header, 'PERSONAGEM');
    const charRes = await request(app)
      .post('/sheets')
      .set('Authorization', jogador.header)
      .send({
        name: 'Alden',
        templateId: charTemplate,
        values: {
          race: 'Humano',
          class: 'Guerreiro',
          level: 1,
          strength: 16,
          dexterity: 12,
          constitution: 14,
          intelligence: 10,
          wisdom: 10,
          charisma: 10,
          hitPointsMax: 20,
          armorClass: 15,
        },
      });
    expect(charRes.status).toBe(201);

    const joinRes = await request(app)
      .post(`/mesas/${mesaId}/membros`)
      .set('Authorization', jogador.header)
      .send({ code: mesaRes.body.inviteCode, sheetId: charRes.body.id });
    expect(joinRes.status).toBe(201);
    const membroId = joinRes.body.id as string;

    const itemTemplate = await getTemplateId(terceiro.header, 'ITEM');
    const itemTerceiro = await request(app)
      .post('/sheets')
      .set('Authorization', terceiro.header)
      .send({ name: 'Relíquia Secreta', templateId: itemTemplate, values: { itemType: 'Artefato' } });
    expect(itemTerceiro.status).toBe(201);

    const magiaTemplate = await getTemplateId(terceiro.header, 'MAGIA');
    const magiaTerceiro = await request(app)
      .post('/sheets')
      .set('Authorization', terceiro.header)
      .send({
        name: 'Feitiço Proibido',
        templateId: magiaTemplate,
        values: { level: 9, school: 'Necromancia', components: ['V', 'S'] },
      });
    expect(magiaTerceiro.status).toBe(201);

    const idorItem = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/itens`)
      .set('Authorization', jogador.header)
      .send({ membroId, sheetId: itemTerceiro.body.id });
    expect(idorItem.status).toBe(404);

    const idorMagia = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/magias`)
      .set('Authorization', jogador.header)
      .send({ membroId, sheetId: magiaTerceiro.body.id });
    expect(idorMagia.status).toBe(404);

    const ownItem = await request(app)
      .post('/sheets')
      .set('Authorization', jogador.header)
      .send({ name: 'Poção de Cura', templateId: itemTemplate, values: { itemType: 'Poção' } });
    expect(ownItem.status).toBe(201);

    const allowedItem = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/itens`)
      .set('Authorization', jogador.header)
      .send({ membroId, sheetId: ownItem.body.id });
    expect(allowedItem.status).toBe(201);
  });

  it('rejeita JWT na query string do stream e emite ticket efêmero de uso único', async () => {
    const mestre = await authHeader();
    const intruso = await authHeader();

    const mesaRes = await request(app)
      .post('/mesas')
      .set('Authorization', mestre.header)
      .send({ name: 'Mesa SSE' });
    const mesaId = mesaRes.body.id as string;

    const queryJwtRes = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo/stream?token=${encodeURIComponent(mestre.token)}`);
    expect(queryJwtRes.status).toBe(401);

    const intrusoTicketRes = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/stream-ticket`)
      .set('Authorization', intruso.header);
    expect(intrusoTicketRes.status).toBe(404);

    const ticketRes = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/stream-ticket`)
      .set('Authorization', mestre.header);
    expect(ticketRes.status).toBe(201);
    expect(typeof ticketRes.body.ticket).toBe('string');

    // Ticket é de uso único e vinculado à mesaId
    expect(consumeStreamTicket(ticketRes.body.ticket, 'outra-mesa')).toBeNull();
    expect(consumeStreamTicket(ticketRes.body.ticket, mesaId)).toBeNull();

    const freshTicket = issueStreamTicket(mestre.userId, mesaId);
    expect(consumeStreamTicket(freshTicket, mesaId)).toBe(mestre.userId);
    expect(consumeStreamTicket(freshTicket, mesaId)).toBeNull();
  });

  it('rate limiter retorna 429 e Retry-After ao exceder o limite', async () => {
    const testApp = express();
    testApp.get(
      '/limited',
      createRateLimiter({ windowMs: 60_000, max: 2, keyPrefix: 'test', enabled: true }),
      (_req, res) => res.json({ ok: true }),
    );
    testApp.use(errorHandler);

    expect((await request(testApp).get('/limited')).status).toBe(200);
    expect((await request(testApp).get('/limited')).status).toBe(200);

    const blocked = await request(testApp).get('/limited');
    expect(blocked.status).toBe(429);
    expect(blocked.headers['retry-after']).toBeDefined();
  });
});
