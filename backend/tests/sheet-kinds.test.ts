import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

const valoresPersonagem = {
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

const valoresMonstro = {
  size: 'Grande',
  type: 'Dragão',
  armorClass: 17,
  hitPoints: 127,
  speed: '40 ft., climb 40 ft., fly 80 ft.',
  strength: 23,
  dexterity: 10,
  constitution: 23,
  intelligence: 16,
  wisdom: 15,
  charisma: 19,
  challengeRating: '10',
};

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

describe('templates por kind', () => {
  it('seed cria templates para todos os kinds de D&D 5e, D&D 5.5 (2024) e Chamado de Cthulhu 7e', async () => {
    const token = await authHeader();
    const response = await request(app).get('/templates').set('Authorization', token);

    expect(response.status).toBe(200);
    const systems = new Set(response.body.map((t: { system: string }) => t.system));
    expect(systems).toEqual(new Set(['D&D 5e', 'D&D 5.5 (2024)', 'Chamado de Cthulhu 7e']));
    const kinds5e = response.body
      .filter((t: { system: string }) => t.system === 'D&D 5e')
      .map((t: { kind: string }) => t.kind)
      .sort();
    expect(kinds5e).toEqual(['FAMILIAR', 'ITEM', 'MAGIA', 'MONSTRO', 'NPC', 'PERSONAGEM']);
    const kinds55 = response.body
      .filter((t: { system: string }) => t.system === 'D&D 5.5 (2024)')
      .map((t: { kind: string }) => t.kind)
      .sort();
    expect(kinds55).toEqual(['FAMILIAR', 'ITEM', 'MAGIA', 'MONSTRO', 'NPC', 'PERSONAGEM']);
    const kindsCoc = response.body
      .filter((t: { system: string }) => t.system === 'Chamado de Cthulhu 7e')
      .map((t: { kind: string }) => t.kind)
      .sort();
    expect(kindsCoc).toEqual(['ITEM', 'MAGIA', 'MONSTRO', 'NPC', 'PERSONAGEM']);
  });

  it('filtra templates por kind', async () => {
    const token = await authHeader();
    const response = await request(app).get('/templates?kind=ITEM').set('Authorization', token);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
    for (const t of response.body) {
      expect(t.kind).toBe('ITEM');
    }
  });

  it('rejeita kind desconhecido no filtro (400)', async () => {
    const token = await authHeader();
    const response = await request(app).get('/templates?kind=NAO_EXISTE').set('Authorization', token);
    expect(response.status).toBe(400);
  });
});

describe('criação de fichas por kind', () => {
  it('cria monstro com valores válidos e kind derivado do template', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'MONSTRO');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Dragon', templateId, values: valoresMonstro });

    expect(response.status).toBe(201);
    expect(response.body.kind).toBe('MONSTRO');
    expect(response.body.values.armorClass).toBe(17);
  });

  it('rejeita valores inválidos para o template de monstro (400)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'MONSTRO');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Quebrado', templateId, values: { ...valoresMonstro, armorClass: 'dezoito' } });

    expect(response.status).toBe(400);
  });

  it('cria item com quantidade', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'ITEM');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Tocha', templateId, values: { itemType: 'Equipamento', quantity: 10 } });

    expect(response.status).toBe(201);
    expect(response.body.kind).toBe('ITEM');
    expect(response.body.values.quantity).toBe(10);
  });

  it('cria npc', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'NPC');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Espadachim', templateId, values: { ...valoresMonstro, type: 'Humanoide' } });

    expect(response.status).toBe(201);
    expect(response.body.kind).toBe('NPC');
  });
});

describe('familiar exige pai Personagem', () => {
  it('rejeita familiar sem parentId (400)', async () => {
    const token = await authHeader();
    const templateId = await templateIdByKind(token, 'FAMILIAR');

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Imp', templateId, values: { ...valoresMonstro, size: 'Tiny' } });

    expect(response.status).toBe(400);
  });

  it('rejeita pai de outro usuário (404)', async () => {
    const tokenDono = await authHeader('dono@test.com');
    const tokenOutro = await authHeader('outro@test.com');
    const tplPersonagem = await templateIdByKind(tokenDono, 'PERSONAGEM');
    const personagem = await request(app)
      .post('/sheets')
      .set('Authorization', tokenDono)
      .send({ name: 'Druida', templateId: tplPersonagem, values: valoresPersonagem });

    const tplFamiliar = await templateIdByKind(tokenOutro, 'FAMILIAR');
    const response = await request(app)
      .post('/sheets')
      .set('Authorization', tokenOutro)
      .send({ name: 'Lobo', templateId: tplFamiliar, values: valoresMonstro, parentId: personagem.body.id });

    expect(response.status).toBe(404);
  });

  it('rejeita pai que não é Personagem (400)', async () => {
    const token = await authHeader();
    const tplItem = await templateIdByKind(token, 'ITEM');
    const item = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Corda', templateId: tplItem, values: { itemType: 'Equipamento' } });

    const tplFamiliar = await templateIdByKind(token, 'FAMILIAR');
    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Fam', templateId: tplFamiliar, values: valoresMonstro, parentId: item.body.id });

    expect(response.status).toBe(400);
  });

  it('cria familiar com parentId válido e retorna kind + parentId', async () => {
    const token = await authHeader();
    const tplPersonagem = await templateIdByKind(token, 'PERSONAGEM');
    const personagem = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Ranger', templateId: tplPersonagem, values: valoresPersonagem });

    const tplFamiliar = await templateIdByKind(token, 'FAMILIAR');
    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({
        name: 'Besta Celeste',
        templateId: tplFamiliar,
        values: { ...valoresMonstro, type: 'Céu' },
        parentId: personagem.body.id,
      });

    expect(response.status).toBe(201);
    expect(response.body.kind).toBe('FAMILIAR');
    expect(response.body.parentId).toBe(personagem.body.id);
  });

  it('rejeita parentId em ficha que não é familiar (400)', async () => {
    const token = await authHeader();
    const tplPersonagem = await templateIdByKind(token, 'PERSONAGEM');
    const personagem = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Pai', templateId: tplPersonagem, values: valoresPersonagem });

    const response = await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({
        name: 'Não órfã',
        templateId: tplPersonagem,
        values: valoresPersonagem,
        parentId: personagem.body.id,
      });

    expect(response.status).toBe(400);
  });
});

describe('listagem com filtro de kind', () => {
  it('GET /sheets?kind=ITEM lista apenas itens', async () => {
    const token = await authHeader();
    const tplPersonagem = await templateIdByKind(token, 'PERSONAGEM');
    const tplItem = await templateIdByKind(token, 'ITEM');
    await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Herói', templateId: tplPersonagem, values: valoresPersonagem });
    await request(app)
      .post('/sheets')
      .set('Authorization', token)
      .send({ name: 'Poção', templateId: tplItem, values: { itemType: 'Poção' } });

    const response = await request(app).get('/sheets?kind=ITEM').set('Authorization', token);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].kind).toBe('ITEM');
  });
});

describe('regras de entrada na mesa por kind', () => {
  async function setupMesaComFicha(tokenJogador: string, kind: string) {
    const mestre = await authHeader('mestre-join@test.com');
    const mesa = await request(app).post('/mesas').set('Authorization', mestre).send({ name: 'Mesa de Kinds' });
    const tpl = await templateIdByKind(tokenJogador, kind);
    const valores = kind === 'ITEM' ? { itemType: 'Arma' } : kind === 'PERSONAGEM' ? valoresPersonagem : valoresMonstro;
    const sheet = await request(app)
      .post('/sheets')
      .set('Authorization', tokenJogador)
      .send({ name: `Ficha ${kind}`, templateId: tpl, values: valores });
    return {
      mesaId: mesa.body.id,
      code: mesa.body.inviteCode,
      sheetId: sheet.body.id,
    };
  }

  it('jogador NÃO entra com ITEM (400)', async () => {
    const jogador = await authHeader();
    const { mesaId, code, sheetId } = await setupMesaComFicha(jogador, 'ITEM');

    const response = await request(app)
      .post(`/mesas/${mesaId}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code });

    expect(response.status).toBe(400);
  });

  it('jogador NÃO entra com NPC (400)', async () => {
    const jogador = await authHeader();
    const { mesaId, code, sheetId } = await setupMesaComFicha(jogador, 'NPC');

    const response = await request(app)
      .post(`/mesas/${mesaId}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code });

    expect(response.status).toBe(400);
  });

  it('monstro não entra na mesa como membro (400)', async () => {
    const jogador = await authHeader();
    const { mesaId, code, sheetId } = await setupMesaComFicha(jogador, 'MONSTRO');

    const response = await request(app)
      .post(`/mesas/${mesaId}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code });

    expect(response.status).toBe(400);
  });

  it('mestre entra na própria mesa com NPC (201)', async () => {
    const mestre = await authHeader('mestre-npc@test.com');
    const mesa = await request(app).post('/mesas').set('Authorization', mestre).send({ name: 'Mesa do NPC' });
    const tpl = await templateIdByKind(mestre, 'NPC');
    const npc = await request(app)
      .post('/sheets')
      .set('Authorization', mestre)
      .send({ name: 'Tharivol', templateId: tpl, values: { ...valoresMonstro, type: 'Humanoide' } });

    const response = await request(app)
      .post(`/mesas/${mesa.body.id}/membros`)
      .set('Authorization', mestre)
      .send({ sheetId: npc.body.id });

    expect(response.status).toBe(201);
    expect(response.body.role).toBe('MESTRE');
  });
});

describe('preview de convite com papel do requisitante', () => {
  it('dono vê papel MESTRE no preview', async () => {
    const mestre = await authHeader('mestre-preview@test.com');
    const mesa = await request(app).post('/mesas').set('Authorization', mestre).send({ name: 'Preview' });

    const response = await request(app)
      .get(`/mesas/convite/${mesa.body.inviteCode}`)
      .set('Authorization', mestre);

    expect(response.status).toBe(200);
    expect(response.body.role).toBe('MESTRE');
  });

  it('estranho vê papel VISITANTE no preview', async () => {
    const mestre = await authHeader();
    const estranho = await authHeader();
    const mesa = await request(app).post('/mesas').set('Authorization', mestre).send({ name: 'Preview 2' });

    const response = await request(app)
      .get(`/mesas/convite/${mesa.body.inviteCode}`)
      .set('Authorization', estranho);

    expect(response.status).toBe(200);
    expect(response.body.role).toBe('VISITANTE');
  });
});
