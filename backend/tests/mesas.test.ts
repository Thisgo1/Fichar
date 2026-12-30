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
    name: `Jogador ${email.split('@')[0]}`,
    email,
    password: 'senha123',
  });
  return `Bearer ${response.body.token}`;
}

async function createSheet(token: string, name: string): Promise<string> {
  const templates = await request(app).get('/templates').set('Authorization', token);
  const response = await request(app)
    .post('/sheets')
    .set('Authorization', token)
    .send({ name, templateId: templates.body[0].id, values: validValues });
  expect(response.status).toBe(201);
  return response.body.id;
}

async function createMesa(token: string, name = 'Aventura em Neverwinter'): Promise<{ id: string; inviteCode: string }> {
  const response = await request(app).post('/mesas').set('Authorization', token).send({ name });
  expect(response.status).toBe(201);
  return { id: response.body.id, inviteCode: response.body.inviteCode };
}

describe('POST /mesas', () => {
  it('cria mesa com código de convite único (201)', async () => {
    const token = await authHeader();

    const response = await request(app).post('/mesas').set('Authorization', token).send({ name: 'Mesa Épica' });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('Mesa Épica');
    expect(response.body.inviteCode).toMatch(/^[A-Z2-9]{6}$/);
    expect(response.body.members).toEqual([]);
  });

  it('exige autenticação (401)', async () => {
    const response = await request(app).post('/mesas').send({ name: 'Qualquer' });
    expect(response.status).toBe(401);
  });

  it('rejeita nome vazio (400)', async () => {
    const token = await authHeader();
    const response = await request(app).post('/mesas').set('Authorization', token).send({ name: '' });
    expect(response.status).toBe(400);
  });
});

describe('GET /mesas', () => {
  it('lista mesas onde sou mestre ou membro, com meu papel', async () => {
    const mestre = await authHeader('mestre1@test.com');
    const jogador = await authHeader('jogador1@test.com');
    const { id: mesa1 } = await createMesa(mestre);
    const { id: mesa2, inviteCode: code2 } = await createMesa(mestre, 'Segunda Mesa');
    const sheetId = await createSheet(jogador, 'Thorin');
    await request(app)
      .post(`/mesas/${mesa2}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code: code2 });

    const minhas = await request(app).get('/mesas').set('Authorization', jogador);
    expect(minhas.body).toHaveLength(1);
    expect(minhas.body[0]).toMatchObject({ id: mesa2, name: 'Segunda Mesa', role: 'JOGADOR' });

    const doMestre = await request(app).get('/mesas').set('Authorization', mestre);
    expect(doMestre.body).toHaveLength(2);
    expect(doMestre.body.every((m: { role: string }) => m.role === 'MESTRE')).toBe(true);
  });
});

describe('GET /mesas/convite/:code', () => {
  it('retorna preview da mesa pelo código', async () => {
    const mestre = await authHeader('mestre2@test.com');
    const jogador = await authHeader('jogador2@test.com');
    const { inviteCode } = await createMesa(mestre, 'Campanha do Rei');

    const response = await request(app)
      .get(`/mesas/convite/${inviteCode.toLowerCase()}`)
      .set('Authorization', jogador);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Campanha do Rei', ownerName: 'Jogador mestre2', memberCount: 0 });
  });

  it('rejeita código desconhecido (404)', async () => {
    const token = await authHeader();
    const response = await request(app).get('/mesas/convite/ZZZZZZ').set('Authorization', token);
    expect(response.status).toBe(404);
  });
});

describe('POST /mesas/:id/membros', () => {
  it('jogador entra com código válido e ficha própria (201)', async () => {
    const mestre = await authHeader('mestre3@test.com');
    const jogador = await authHeader('jogador3@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const sheetId = await createSheet(jogador, 'Frodo');

    const response = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code: inviteCode });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ role: 'JOGADOR' });
  });

  it('mestre entra na própria mesa sem código (201)', async () => {
    const mestre = await authHeader('mestre4@test.com');
    const { id } = await createMesa(mestre);
    const sheetId = await createSheet(mestre, 'Sidekick do Mestre');

    const response = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', mestre)
      .send({ sheetId });

    expect(response.status).toBe(201);
    expect(response.body.role).toBe('MESTRE');
  });

  it('rejeita código errado (403)', async () => {
    const mestre = await authHeader('mestre5@test.com');
    const jogador = await authHeader('jogador5@test.com');
    const { id } = await createMesa(mestre);
    const sheetId = await createSheet(jogador, 'Qualquer');

    const response = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId, code: 'XX11XX' });

    expect(response.status).toBe(403);
  });

  it('exige código de quem não é mestre (403)', async () => {
    const mestre = await authHeader('mestre6@test.com');
    const jogador = await authHeader('jogador6@test.com');
    const { id } = await createMesa(mestre);
    const sheetId = await createSheet(jogador, 'Sem Código');

    const response = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId });

    expect(response.status).toBe(403);
  });

  it('bloqueia segunda entrada na mesma mesa (409)', async () => {
    const mestre = await authHeader('mestre7@test.com');
    const jogador = await authHeader('jogador7@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const ficha1 = await createSheet(jogador, 'Troca 1');
    const ficha2 = await createSheet(jogador, 'Troca 2');
    await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: ficha1, code: inviteCode });

    const response = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: ficha2, code: inviteCode });

    expect(response.status).toBe(409);
  });

  it('rejeita ficha de outra pessoa (404)', async () => {
    const mestre = await authHeader('mestre8@test.com');
    const jogador = await authHeader('jogador8@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const fichaAlheia = await createSheet(mestre, 'Ficha do Mestre');

    const response = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: fichaAlheia, code: inviteCode });

    expect(response.status).toBe(404);
  });
});

describe('GET /mesas/:id', () => {
  it('membro vê o lobby com resumo das fichas de todos', async () => {
    const mestre = await authHeader('mestre9@test.com');
    const jogador = await authHeader('jogador9@test.com');
    const { id, inviteCode } = await createMesa(mestre, 'Mesa do Lobby');
    await createSheet(mestre, 'Gandalf');
    const fichaJogador = await createSheet(jogador, 'Outro');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', jogador).send({ sheetId: fichaJogador, code: inviteCode });

    const lobby = await request(app).get(`/mesas/${id}`).set('Authorization', jogador);

    expect(lobby.status).toBe(200);
    expect(lobby.body.name).toBe('Mesa do Lobby');
    expect(lobby.body.inviteCode).toBeUndefined();
    const membros = lobby.body.members;
    expect(membros).toHaveLength(1);
    expect(membros[0].sheet).toMatchObject({ name: 'Outro', race: 'Elfo', class: 'Mago', level: 5 });
  });

  it('mestre vê o código de convite no lobby', async () => {
    const mestre = await authHeader('mestre10@test.com');
    const { id, inviteCode } = await createMesa(mestre);

    const lobby = await request(app).get(`/mesas/${id}`).set('Authorization', mestre);

    expect(lobby.status).toBe(200);
    expect(lobby.body.inviteCode).toBe(inviteCode);
  });

  it('fora da mesa não vê nada (404)', async () => {
    const mestre = await authHeader('mestre11@test.com');
    const estranho = await authHeader('estranho11@test.com');
    const { id, inviteCode } = await createMesa(mestre);

    const response = await request(app).get(`/mesas/${id}`).set('Authorization', estranho);
    expect(response.status).toBe(404);

    const preview = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', estranho)
      .send({ sheetId: 'qualquer', code: inviteCode });
    expect(preview.status).toBe(404);
  });
});

describe('acesso a fichas entre colegas de mesa', () => {
  it('colega de mesa lê a ficha do outro (200, owner: false)', async () => {
    const mestre = await authHeader('mestre12@test.com');
    const jogador = await authHeader('jogador12@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const fichaMestre = await createSheet(mestre, 'Mestre da Mesa');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', mestre).send({ sheetId: fichaMestre });
    const fichaJogador = await createSheet(jogador, 'Herói');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', jogador).send({ sheetId: fichaJogador, code: inviteCode });

    const lida = await request(app).get(`/sheets/${fichaMestre}`).set('Authorization', jogador);

    expect(lida.status).toBe(200);
    expect(lida.body.name).toBe('Mestre da Mesa');
    expect(lida.body.owner).toBe(false);
  });

  it('dono lê a própria ficha com owner: true', async () => {
    const token = await authHeader('dono13@test.com');
    const ficha = await createSheet(token, 'Meu');

    const lida = await request(app).get(`/sheets/${ficha}`).set('Authorization', token);

    expect(lida.status).toBe(200);
    expect(lida.body.owner).toBe(true);
  });

  it('estranho não lê ficha (404)', async () => {
    const dono = await authHeader('dono14@test.com');
    const estranho = await authHeader('estranho14@test.com');
    const ficha = await createSheet(dono, 'Privada');

    const response = await request(app).get(`/sheets/${ficha}`).set('Authorization', estranho);
    expect(response.status).toBe(404);
  });

  it('colega de mesa NÃO edita ficha do outro (404)', async () => {
    const mestre = await authHeader('mestre15@test.com');
    const jogador = await authHeader('jogador15@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const fichaJogador = await createSheet(jogador, 'Intocável');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', jogador).send({ sheetId: fichaJogador, code: inviteCode });

    const response = await request(app)
      .put(`/sheets/${fichaJogador}`)
      .set('Authorization', mestre)
      .send({ name: 'Violada' });

    expect(response.status).toBe(404);
  });
});

describe('saída e expulsão', () => {
  it('membro sai da mesa (204)', async () => {
    const mestre = await authHeader('mestre16@test.com');
    const jogador = await authHeader('jogador16@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const ficha = await createSheet(jogador, 'Saidento');
    const entrada = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: ficha, code: inviteCode });

    const response = await request(app)
      .delete(`/mesas/${id}/membros/${entrada.body.userId}`)
      .set('Authorization', jogador);

    expect(response.status).toBe(204);
    const lobby = await request(app).get(`/mesas/${id}`).set('Authorization', mestre);
    expect(lobby.body.members).toHaveLength(0);
  });

  it('mestre expulsa membro (204)', async () => {
    const mestre = await authHeader('mestre17@test.com');
    const jogador = await authHeader('jogador17@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const ficha = await createSheet(jogador, 'Expulso');
    const entrada = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: ficha, code: inviteCode });

    const response = await request(app)
      .delete(`/mesas/${id}/membros/${entrada.body.userId}`)
      .set('Authorization', mestre);

    expect(response.status).toBe(204);
  });

  it('jogador não expulsa outro jogador (403)', async () => {
    const mestre = await authHeader('mestre18@test.com');
    const alice = await authHeader('alice18@test.com');
    const bob = await authHeader('bob18@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const fichaBob = await createSheet(bob, 'Ficha do Bob');
    const entradaBob = await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', bob)
      .send({ sheetId: fichaBob, code: inviteCode });
    await request(app)
      .post(`/mesas/${id}/membros`)
      .set('Authorization', alice)
      .send({ sheetId: await createSheet(alice, 'Ficha da Alice'), code: inviteCode });

    const response = await request(app)
      .delete(`/mesas/${id}/membros/${entradaBob.body.userId}`)
      .set('Authorization', alice);

    expect(response.status).toBe(403);
  });

  it('mestre não sai da própria mesa (400)', async () => {
    const mestre = await authHeader('mestre19@test.com');
    const { id } = await createMesa(mestre);
    const ficha = await createSheet(mestre, 'Preso Aqui');
    const entrada = await request(app).post(`/mesas/${id}/membros`).set('Authorization', mestre).send({ sheetId: ficha });

    const response = await request(app)
      .delete(`/mesas/${id}/membros/${entrada.body.userId}`)
      .set('Authorization', mestre);

    expect(response.status).toBe(400);
  });
});

describe('convite regenerável', () => {
  it('mestre regenera código e o antigo morre', async () => {
    const mestre = await authHeader('mestre20@test.com');
    const { id, inviteCode } = await createMesa(mestre);

    const response = await request(app).post(`/mesas/${id}/regenerar-convite`).set('Authorization', mestre);

    expect(response.status).toBe(200);
    expect(response.body.inviteCode).not.toBe(inviteCode);
    const antigo = await request(app).get(`/mesas/convite/${inviteCode}`).set('Authorization', mestre);
    expect(antigo.status).toBe(404);
  });

  it('não-mestre não regenera (403)', async () => {
    const mestre = await authHeader('mestre21@test.com');
    const jogador = await authHeader('jogador21@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const ficha = await createSheet(jogador, 'Membro Simples');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', jogador).send({ sheetId: ficha, code: inviteCode });

    const response = await request(app).post(`/mesas/${id}/regenerar-convite`).set('Authorization', jogador);
    expect(response.status).toBe(403);
  });
});

describe('renomear e extinguir mesa', () => {
  it('mestre renomeia (200)', async () => {
    const mestre = await authHeader('mestre22@test.com');
    const { id } = await createMesa(mestre);

    const response = await request(app).patch(`/mesas/${id}`).set('Authorization', mestre).send({ name: 'Novo Nome' });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Novo Nome');
  });

  it('membro não renomeia (403)', async () => {
    const mestre = await authHeader('mestre23@test.com');
    const jogador = await authHeader('jogador23@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const ficha = await createSheet(jogador, 'X');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', jogador).send({ sheetId: ficha, code: inviteCode });

    const response = await request(app).patch(`/mesas/${id}`).set('Authorization', jogador).send({ name: 'Hack' });
    expect(response.status).toBe(403);
  });

  it('mestre extingue a mesa e fichas permanecem', async () => {
    const mestre = await authHeader('mestre24@test.com');
    const jogador = await authHeader('jogador24@test.com');
    const { id, inviteCode } = await createMesa(mestre);
    const fichaJogador = await createSheet(jogador, 'Sobrevive');
    await request(app).post(`/mesas/${id}/membros`).set('Authorization', jogador).send({ sheetId: fichaJogador, code: inviteCode });

    const del = await request(app).delete(`/mesas/${id}`).set('Authorization', mestre);
    expect(del.status).toBe(204);

    const lobby = await request(app).get(`/mesas/${id}`).set('Authorization', jogador);
    expect(lobby.status).toBe(404);
    const minhaLista = await request(app).get('/mesas').set('Authorization', jogador);
    expect(minhaLista.body).toHaveLength(0);
    const fichaAindaViva = await request(app).get(`/sheets/${fichaJogador}`).set('Authorization', jogador);
    expect(fichaAindaViva.status).toBe(200);
  });
});

describe('mesma ficha em mesas diferentes', () => {
  it('participa de duas mesas com a mesma ficha', async () => {
    const mestre = await authHeader('mestre25@test.com');
    const jogador = await authHeader('jogador25@test.com');
    const mesaA = await createMesa(mestre, 'Mesa A');
    const mesaB = await createMesa(mestre, 'Mesa B');
    const ficha = await createSheet(jogador, 'Viajante');

    const a = await request(app)
      .post(`/mesas/${mesaA.id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: ficha, code: mesaA.inviteCode });
    const b = await request(app)
      .post(`/mesas/${mesaB.id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: ficha, code: mesaB.inviteCode });

    expect(a.status).toBe(201);
    expect(b.status).toBe(201);
  });
});

describe('nível opcional da mesa e sincronização de fichas', () => {
  it('mestre cria mesa com nível 3, jogador entra e sobe para nível 5 sincronizando a ficha', async () => {
    const mestre = await authHeader('mestre-nivel@test.com');
    const jogador = await authHeader('jogador-nivel@test.com');

    const created = await request(app)
      .post('/mesas')
      .set('Authorization', mestre)
      .send({ name: 'Campanha Épica', nivel: 3 });

    expect(created.status).toBe(201);
    expect(created.body.nivel).toBe(3);

    const fichaId = await createSheet(jogador, 'Aventureiro Nv1');
    const joinRes = await request(app)
      .post(`/mesas/${created.body.id}/membros`)
      .set('Authorization', jogador)
      .send({ sheetId: fichaId, code: created.body.inviteCode });

    expect(joinRes.status).toBe(201);
    expect(joinRes.body.sheet.level).toBe(3);

    const levelUp = await request(app)
      .patch(`/mesas/${created.body.id}`)
      .set('Authorization', mestre)
      .send({ nivel: 5 });

    expect(levelUp.status).toBe(200);
    expect(levelUp.body.nivel).toBe(5);
    expect(levelUp.body.members[0].sheet.level).toBe(5);

    const sheetRes = await request(app).get(`/sheets/${fichaId}`).set('Authorization', jogador);
    expect(sheetRes.status).toBe(200);
    expect(sheetRes.body.values.level).toBe(5);
    expect(sheetRes.body.values.proficiencyBonus).toBe(3);
    expect(sheetRes.body.mesaNivel).toEqual({
      mesaId: created.body.id,
      mesaName: 'Campanha Épica',
      nivel: 5,
    });
  });
});
