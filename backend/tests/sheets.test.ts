import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

const validValues = {
  race: 'Elfo',
  class: 'Mago',
  level: 5,
  strength: 8,
  dexterity: 14,
  constitution: 12,
  intelligence: 18,
  wisdom: 11,
  charisma: 10,
  hitPointsMax: 28,
};

async function authHeader(email = `user${Math.random()}@test.com`): Promise<string> {
  const response = await request(app).post('/auth/register').send({
    name: 'Teste',
    email,
    password: 'senha123',
  });
  return `Bearer ${response.body.token}`;
}

async function getTemplateId(token: string): Promise<string> {
  const response = await request(app).get('/templates').set('Authorization', token);
  const template = response.body.find((t: { kind: string }) => t.kind === 'PERSONAGEM');
  return template.id;
}

describe('GET /templates', () => {
  it('exige autenticação (401)', async () => {
    const response = await request(app).get('/templates');
    expect(response.status).toBe(401);
  });

  it('lista o template D&D 5e com seções e campos parseados', async () => {
    const token = await authHeader();

    const response = await request(app).get('/templates').set('Authorization', token);

    expect(response.status).toBe(200);
    const dnd = response.body.find((t: { system: string }) => t.system === 'D&D 5e');
    expect(dnd).toBeDefined();
    expect(Array.isArray(dnd.fields.sections)).toBe(true);
    expect(dnd.fields.sections.length).toBeGreaterThan(0);
    expect(dnd.fields.sections[0].fields[0].key).toBeDefined();
  });
});

describe('POST /sheets', () => {
  it('cria ficha com valores válidos (201) e retorna valores como objeto', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Gandalf', templateId, values: validValues });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    expect(response.body.name).toBe('Gandalf');
    expect(response.body.values).toMatchObject({ race: 'Elfo', intelligence: 18 });
  });

  it('rejeita valores inválidos do template (400)', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Quebrado', templateId, values: { ...validValues, strength: 99 } });

    expect(response.status).toBe(400);
    expect(response.body.error).toBeDefined();
  });

  it('rejeita valores incompletos (400)', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Incompleto', templateId, values: { race: 'Anão' } });

    expect(response.status).toBe(400);
  });

  it('rejeita raça fora da lista oficial (400)', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Inventada', templateId, values: { ...validValues, race: 'Raça Inventada' } });

    expect(response.status).toBe(400);
  });

  it('rejeita template inexistente (400)', async () => {
    const token = await authHeader();

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Órfã', templateId: 'template-que-nao-existe', values: validValues });

    expect(response.status).toBe(400);
  });

  it('exige autenticação (401)', async () => {
    const response = await request(app).post('/sheets').send({});
    expect(response.status).toBe(401);
  });
});

describe('listagem e ownership', () => {
  it('lista apenas as fichas do próprio usuário', async () => {
    const tokenA = await authHeader('a@test.com');
    const tokenB = await authHeader('b@test.com');
    const templateId = await getTemplateId(tokenA);

    await request(app)
      .post('/sheets')
      .set('Authorization', tokenA)
      .send({ name: 'Ficha de A', templateId, values: validValues });

    const responseB = await request(app).get('/sheets').set('Authorization', tokenB);
    expect(responseB.status).toBe(200);
    expect(responseB.body).toHaveLength(0);

    const responseA = await request(app).get('/sheets').set('Authorization', tokenA);
    expect(responseA.body).toHaveLength(1);
    expect(responseA.body[0].name).toBe('Ficha de A');
  });

  it('não expõe ficha de outro usuário (404)', async () => {
    const tokenOwner = await authHeader('owner@test.com');
    const tokenOutsider = await authHeader('outsider@test.com');
    const templateId = await getTemplateId(tokenOwner);

    const created = await request(app)
      .post('/sheets')
      .set('Authorization', tokenOwner)
      .send({ name: 'Segredo', templateId, values: validValues });

    const response = await request(app)
      .get(`/sheets/${created.body.id}`)
      .set('Authorization', tokenOutsider);

    expect(response.status).toBe(404);
  });
});

describe('PUT /sheets/:id', () => {
  it('atualiza nome e valores (200)', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);
    const created = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Antes', templateId, values: validValues });

    const response = await request(app)
      .put(`/sheets/${created.body.id}`)
      .set('Authorization', token)
      .send({ name: 'Depois', values: { ...validValues, level: 9 } });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Depois');
    expect(response.body.values.level).toBe(9);
  });

  it('rejeita valores inválidos na atualização (400)', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);
    const created = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Ok', templateId, values: validValues });

    const response = await request(app)
      .put(`/sheets/${created.body.id}`)
      .set('Authorization', token)
      .send({ values: { ...validValues, level: 999 } });

    expect(response.status).toBe(400);
  });
});

describe('DELETE /sheets/:id', () => {
  it('remove a ficha (204) e depois retorna 404', async () => {
    const token = await authHeader();
    const templateId = await getTemplateId(token);
    const created = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Temporária', templateId, values: validValues });

    const del = await request(app)
      .delete(`/sheets/${created.body.id}`)
      .set('Authorization', token);
    expect(del.status).toBe(204);

    const get = await request(app)
      .get(`/sheets/${created.body.id}`)
      .set('Authorization', token);
    expect(get.status).toBe(404);
  });
});

describe('Compartilhamento de fichas (/sheets/:id/shares)', () => {
  it('permite compartilhar ficha com outro usuário, listar, editar quando canEdit=true e revogar', async () => {
    const ownerToken = await authHeader();
    const playerEmail = `player-${Date.now()}@example.com`;
    const playerReg = await request(app)
      .post('/auth/register')
      .send({ name: 'Jogador', email: playerEmail, password: 'password123' });
    const playerToken = `Bearer ${playerReg.body.token}`;

    const templateId = await getTemplateId(ownerToken);
    const created = await request(app)
      .post('/sheets')
      .set('Authorization', ownerToken)
      .send({ name: 'Herói Pronto', templateId, values: validValues });

    const shareRes = await request(app)
      .post(`/sheets/${created.body.id}/shares`)
      .set('Authorization', ownerToken)
      .send({ email: playerEmail, canEdit: true });
    expect(shareRes.status).toBe(201);
    expect(shareRes.body).toMatchObject({
      userEmail: playerEmail,
      canEdit: true,
    });

    const listPlayer = await request(app).get('/sheets').set('Authorization', playerToken);
    expect(listPlayer.status).toBe(200);
    expect(listPlayer.body).toHaveLength(1);
    expect(listPlayer.body[0]).toMatchObject({
      id: created.body.id,
      owner: false,
      canEdit: true,
    });

    const editRes = await request(app)
      .put(`/sheets/${created.body.id}`)
      .set('Authorization', playerToken)
      .send({ name: 'Herói Editado' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.name).toBe('Herói Editado');

    const delShare = await request(app)
      .delete(`/sheets/${created.body.id}/shares/${playerReg.body.user.id}`)
      .set('Authorization', ownerToken);
    expect(delShare.status).toBe(204);

    const listAfter = await request(app).get('/sheets').set('Authorization', playerToken);
    expect(listAfter.body).toHaveLength(0);
  });

  it('bloqueia edição quando compartilhada como somente leitura (canEdit=false)', async () => {
    const ownerToken = await authHeader();
    const playerEmail = `reader-${Date.now()}@example.com`;
    const playerReg = await request(app)
      .post('/auth/register')
      .send({ name: 'Leitor', email: playerEmail, password: 'password123' });
    const playerToken = `Bearer ${playerReg.body.token}`;

    const templateId = await getTemplateId(ownerToken);
    const created = await request(app)
      .post('/sheets')
      .set('Authorization', ownerToken)
      .send({ name: 'Somente Leitura', templateId, values: validValues });

    await request(app)
      .post(`/sheets/${created.body.id}/shares`)
      .set('Authorization', ownerToken)
      .send({ email: playerEmail, canEdit: false });

    const getRes = await request(app).get(`/sheets/${created.body.id}`).set('Authorization', playerToken);
    expect(getRes.status).toBe(200);
    expect(getRes.body.canEdit).toBe(false);

    const editRes = await request(app)
      .put(`/sheets/${created.body.id}`)
      .set('Authorization', playerToken)
      .send({ name: 'Tentativa' });
    expect(editRes.status).toBe(404);
  });
});
