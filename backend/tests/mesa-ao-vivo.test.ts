import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

const validValues = {
  race: 'Anão',
  class: 'Guerreiro',
  level: 3,
  strength: 16,
  dexterity: 14,
  constitution: 14,
  intelligence: 10,
  wisdom: 12,
  charisma: 8,
  hitPointsMax: 28,
  armorClass: 17,
};

async function authHeader(email = `u${Math.random()}@test.com`): Promise<{ header: string; userId: string }> {
  const response = await request(app).post('/auth/register').send({
    name: `User ${email.split('@')[0]}`,
    email,
    password: 'senha123',
  });
  return { header: `Bearer ${response.body.token}`, userId: response.body.user.id };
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

async function setupMesaComJogador() {
  const mestre = await authHeader();
  const jogador = await authHeader();
  const mesaRes = await request(app)
    .post('/mesas')
    .set('Authorization', mestre.header)
    .send({ name: 'Mesa Ao Vivo Test' });
  const mesaId = mesaRes.body.id as string;
  const inviteCode = mesaRes.body.inviteCode as string;

  const sheetId = await createSheet(jogador.header, 'Thorin');
  const joinRes = await request(app)
    .post(`/mesas/${mesaId}/membros`)
    .set('Authorization', jogador.header)
    .send({ code: inviteCode, sheetId });
  expect(joinRes.status).toBe(201);

  return { mestre, jogador, mesaId, membroId: joinRes.body.id as string, sheetId };
}

describe('Mesa ao Vivo (Fase 5)', () => {
  it('retorna estado inicial com HP Atual da mesa e bloqueia não-participantes', async () => {
    const { mestre, jogador, mesaId } = await setupMesaComJogador();
    const intruso = await authHeader();

    const rIntruso = await request(app).get(`/mesas/${mesaId}/ao-vivo`).set('Authorization', intruso.header);
    expect(rIntruso.status).toBe(404);

    const rMestre = await request(app).get(`/mesas/${mesaId}/ao-vivo`).set('Authorization', mestre.header);
    expect(rMestre.status).toBe(200);
    expect(rMestre.body.role).toBe('MESTRE');
    expect(rMestre.body.membros[0].hpAtual).toBe(28);
    expect(rMestre.body.membros[0].hpMax).toBe(28);
    expect(rMestre.body.membros[0].ca).toBe(17);

    const rJog = await request(app).get(`/mesas/${mesaId}/ao-vivo`).set('Authorization', jogador.header);
    expect(rJog.status).toBe(200);
    expect(rJog.body.role).toBe('JOGADOR');
  });

  it('aplica dano com HP Temporário, cura sem mexer na ficha e alerta Concentração', async () => {
    const { mestre, jogador, mesaId, membroId, sheetId } = await setupMesaComJogador();

    // Jogador não pode aplicar dano
    const rForbidden = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/dano-cura`)
      .set('Authorization', jogador.header)
      .send({ alvoTipo: 'MEMBRO', alvoId: membroId, tipo: 'dano', valor: 5 });
    expect(rForbidden.status).toBe(403);

    // Ativa condição Concentrando
    await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/condicoes`)
      .set('Authorization', mestre.header)
      .send({ alvoTipo: 'MEMBRO', alvoId: membroId, condicao: 'Concentrando' });

    // Dá 5 de HP Temp e depois aplica 12 de dano -> 5 temp + 7 real -> hpAtual = 21
    await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/dano-cura`)
      .set('Authorization', mestre.header)
      .send({ alvoTipo: 'MEMBRO', alvoId: membroId, tipo: 'hpTemp', valor: 5, motivo: 'Escudo' });

    const rDano = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/dano-cura`)
      .set('Authorization', mestre.header)
      .send({ alvoTipo: 'MEMBRO', alvoId: membroId, tipo: 'dano', valor: 12, ator: 'Ogro', motivo: 'Clava' });
    expect(rDano.status).toBe(200);
    expect(rDano.body.membros[0].hpTemp).toBe(0);
    expect(rDano.body.membros[0].hpAtual).toBe(21);
    expect(rDano.body.eventos.some((e: { tipo: string; texto: string }) => e.tipo === 'alerta' && e.texto.includes('CD 10'))).toBe(true);

    // Ficha original permanece intacta (ADR-0001)
    const sheetRes = await request(app).get(`/sheets/${sheetId}`).set('Authorization', jogador.header);
    expect(sheetRes.body.values.hitPointsMax).toBe(28);
  });

  it('cicla testes contra a morte e zera ao curar', async () => {
    const { mestre, mesaId, membroId } = await setupMesaComJogador();

    await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/dano-cura`)
      .set('Authorization', mestre.header)
      .send({ alvoTipo: 'MEMBRO', alvoId: membroId, tipo: 'dano', valor: 50 });

    const r1 = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/death-saves`)
      .set('Authorization', mestre.header)
      .send({ membroId, campo: 'sucessos' });
    expect(r1.body.membros[0].deathSaves.sucessos).toBe(1);

    const rCura = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/dano-cura`)
      .set('Authorization', mestre.header)
      .send({ alvoTipo: 'MEMBRO', alvoId: membroId, tipo: 'cura', valor: 5 });
    expect(rCura.body.membros[0].hpAtual).toBe(5);
    expect(rCura.body.membros[0].deathSaves).toEqual({ sucessos: 0, falhas: 0 });
  });

  it('gerencia monstros, iniciativa, remoção no turno e bloqueio de descanso durante combate', async () => {
    const { mestre, mesaId } = await setupMesaComJogador();

    const rAdd = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/monstros`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Ogro', hpMax: 59, ca: 11, dex: 8 });
    expect(rAdd.status).toBe(201);
    const ogroId = rAdd.body.monstros[0].id as string;

    // Posiciona o Ogro
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/monstros/${ogroId}`)
      .set('Authorization', mestre.header)
      .send({ posicionado: true });

    // Rola iniciativa -> 2 combatentes (Thorin + Ogro)
    const rIni = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/iniciativa/rolar`)
      .set('Authorization', mestre.header);
    expect(rIni.status).toBe(200);
    expect(rIni.body.combateAtivo).toBe(true);
    expect(rIni.body.iniciativa).toHaveLength(2);

    // Descanso ilegal durante combate
    const rDescansoIlegal = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/descanso`)
      .set('Authorization', mestre.header)
      .send({ tipo: 'LONGO' });
    expect(rDescansoIlegal.status).toBe(400);

    // Edita iniciativa do Ogro para 99 (fica em primeiro) e remove no turno dele
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/iniciativa/${ogroId}`)
      .set('Authorization', mestre.header)
      .send({ iniciativa: 99 });

    const rRem = await request(app)
      .delete(`/mesas/${mesaId}/ao-vivo/monstros/${ogroId}`)
      .set('Authorization', mestre.header);
    expect(rRem.status).toBe(200);
    expect(rRem.body.iniciativa).toHaveLength(1);
    expect(rRem.body.turnoAtual).toBe(0);

    // Avança turno (vira rodada 2)
    const rProx = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/iniciativa/proximo-turno`)
      .set('Authorization', mestre.header);
    expect(rProx.body.rodada).toBe(2);

    // Encerra iniciativa e faz descanso longo
    await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/iniciativa/encerrar`)
      .set('Authorization', mestre.header);

    const rDescansoOk = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/descanso`)
      .set('Authorization', mestre.header)
      .send({ tipo: 'LONGO' });
    expect(rDescansoOk.status).toBe(200);
    expect(rDescansoOk.body.combateAtivo).toBe(false);
    expect(rDescansoOk.body.membros[0].hpAtual).toBe(28);
  });
});
