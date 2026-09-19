import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

async function authHeader(email = `user${Math.random()}@test.com`): Promise<string> {
  const response = await request(app).post('/auth/register').send({
    name: 'Teste',
    email,
    password: 'senha123',
  });
  return `Bearer ${response.body.token}`;
}

async function templateIdByKind(token: string, kind: string): Promise<string> {
  const response = await request(app).get(`/templates?kind=${kind}`).set('Authorization', token);
  expect(response.status).toBe(200);
  expect(response.body.length).toBeGreaterThan(0);
  return response.body[0].id;
}

const magiaDetectMagic = {
  level: 1,
  school: 'Adivinhação',
  castingTime: '1 ação',
  rangeArea: 'Pessoal',
  duration: 'Concentração, até 10 minutos',
  components: ['V', 'S'],
  ritual: true,
  classes: 'Bardo, Clérigo, Druida, Ladino, Feiticeiro, Mago',
  description: 'Pelo tempo da magia, você sente a presença de magia a até 9 metros.',
};

describe('template e criação de MAGIA', () => {
  it('seed cria o template de magia D&D 5e', async () => {
    const token = await authHeader();
    const response = await request(app).get('/templates?kind=MAGIA').set('Authorization', token);

    expect(response.status).toBe(200);
    expect(response.body[0].kind).toBe('MAGIA');
  });

  it('cria magia com valores válidos (201)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'MAGIA');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Detectar Magia', templateId, values: magiaDetectMagic });

    expect(response.status).toBe(201);
    expect(response.body.kind).toBe('MAGIA');
    expect(response.body.values.components).toEqual(['V', 'S']);
    expect(response.body.values.ritual).toBe(true);
  });

  it('rejeita nível de magia fora de 0–9 (400)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'MAGIA');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Impossível', templateId, values: { ...magiaDetectMagic, level: 10 } });

    expect(response.status).toBe(400);
  });

  it('rejeita components fora do vocabulário V/S/M (400)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'MAGIA');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Toscana', templateId, values: { ...magiaDetectMagic, components: ['V', 'G'] } });

    expect(response.status).toBe(400);
  });

  it('rejeita ritual que não é boolean (400)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'MAGIA');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Confusa', templateId, values: { ...magiaDetectMagic, ritual: 'sim' } });

    expect(response.status).toBe(400);
  });
});

describe('item agora com attunement boolean', () => {
  it('aceita sintonização true (201)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'ITEM');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Capa de Proteçao +1', templateId, values: { itemType: 'Armadura', attunement: true, rarity: 'Raro' } });

    expect(response.status).toBe(201);
    expect(response.body.values.attunement).toBe(true);
  });

  it('rejeita sintonização que não é boolean (400)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'ITEM');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Confuso', templateId, values: { itemType: 'Armadura', attunement: 'Sim' } });

    expect(response.status).toBe(400);
  });
});

describe('magia não entra na mesa', () => {
  async function setup(kind: string, token: string, valores: object) {
    const mestre = await authHeader(`mestre-${kind}@test.com`);
    const mesa = await request(app).post('/mesas').set('Authorization', mestre).send({ name: 'Mesa' });
    const tpl = await templateIdByKind(token, kind);
    const sheet = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: `Ficha ${kind}`, templateId: tpl, values: valores });
    return { mesaId: mesa.body.id, code: mesa.body.inviteCode, sheetId: sheet.body.id };
  }

  it('jogador entra com MAGIA → 400', async () => {
    const jogador = await authHeader();
    const { mesaId, code, sheetId } = await setup('MAGIA', jogador, magiaDetectMagic);

    const response = await request(app)
      .post(`/mesas/${mesaId}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code });

    expect(response.status).toBe(400);
  });

  it('mestre entra com MAGIA na própria mesa → 400 (nem o mestre)', async () => {
    const mestre = await authHeader('mestre-magia@test.com');
    const mesa = await request(app).post('/mesas').set('Authorization', mestre).send({ name: 'Mesa M' });
    const tpl = await templateIdByKind(mestre, 'MAGIA');
    const sheet = await request(app)
      .post('/sheets')
      .set('Authorization', mestre)
      .send({ name: 'Detectar Magia', templateId: tpl, values: magiaDetectMagic });

    const response = await request(app)
      .post(`/mesas/${mesa.body.id}/membros`)
      .set('Authorization', mestre)
      .send({ sheetId: sheet.body.id });

    expect(response.status).toBe(400);
  });
});
