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

  it('gerencia recursos de combate/magia por descanso e executa rolagem de ataque', async () => {
    const { mestre, jogador, mesaId, membroId } = await setupMesaComJogador();

    // Cria ITEM e MAGIA para o jogador
    const templates = await request(app).get('/templates').set('Authorization', jogador.header);
    const tplItem = templates.body.find((t: { kind: string }) => t.kind === 'ITEM');
    const tplMagia = templates.body.find((t: { kind: string }) => t.kind === 'MAGIA');
    await request(app)
      .post('/sheets')
      .set('Authorization', jogador.header)
      .send({ name: 'Espada Longa +1', templateId: tplItem.id, values: { itemType: 'Arma' } });
    await request(app)
      .post('/sheets')
      .set('Authorization', jogador.header)
      .send({ name: 'Mísseis Mágicos', templateId: tplMagia.id, values: { level: 1, school: 'Evocação', components: ['V', 'S'] } });

    // Adiciona recursos: 1 de descanso curto e 1 de descanso longo
    const rCurto = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/recursos`)
      .set('Authorization', mestre.header)
      .send({ membroId, nome: 'Action Surge', max: 1, descanso: 'CURTO' });
    expect(rCurto.status).toBe(201);
    const recCurtoId = rCurto.body.membros[0].recursos[0].id as string;

    const rLongo = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/recursos`)
      .set('Authorization', mestre.header)
      .send({ membroId, nome: 'Espaços 1º Nível', max: 3, descanso: 'LONGO' });
    const recLongoId = rLongo.body.membros[0].recursos[1].id as string;

    // Gasta ambos
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/recursos/${recCurtoId}`)
      .set('Authorization', mestre.header)
      .send({ delta: -1 });
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/recursos/${recLongoId}`)
      .set('Authorization', mestre.header)
      .send({ delta: -2 });

    // Descanso curto restaura apenas CURTO
    const afterShort = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/descanso`)
      .set('Authorization', mestre.header)
      .send({ tipo: 'CURTO' });
    expect(afterShort.body.membros[0].recursos[0].atual).toBe(1);
    expect(afterShort.body.membros[0].recursos[1].atual).toBe(1);
    expect(afterShort.body.membros[0].itens[0].nome).toBe('Espada Longa +1');
    expect(afterShort.body.membros[0].magias[0].nome).toBe('Mísseis Mágicos');

    // Descanso longo restaura todos
    const afterLong = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/descanso`)
      .set('Authorization', mestre.header)
      .send({ tipo: 'LONGO' });
    expect(afterLong.body.membros[0].recursos[1].atual).toBe(3);

    // Rolagem de ataque contra monstro
    const rMon = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/monstros`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Goblin', hpMax: 7, ca: 1, dex: 14 });
    const goblinId = rMon.body.monstros[0].id as string;

    const rAtk = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/atacar`)
      .set('Authorization', mestre.header)
      .send({
        atorNome: 'Thorin',
        alvoTipo: 'COMBATENTE',
        alvoId: goblinId,
        nomeAtaque: 'Espada Longa +1',
        bonusAtaque: 5,
        formulaDano: '1d8+3',
        aplicarDano: true,
      });
    expect(rAtk.status).toBe(200);
    expect(rAtk.body.eventos.some((e: { texto: string }) => e.texto.includes('Thorin ataca Goblin'))).toBe(true);
  });

  it('permite definir iniciativa manualmente antes do combate e iniciar ordenado', async () => {
    const { mestre, mesaId } = await setupMesaComJogador();

    const initial = await request(app).get(`/mesas/${mesaId}/ao-vivo`).set('Authorization', mestre.header);
    const thorinCombId = initial.body.membros[0].combatenteId as string;
    expect(thorinCombId).toBeTruthy();

    const rMon = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/monstros`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Ogro', hpMax: 59, ca: 11, dex: 8 });
    const ogroId = rMon.body.monstros[0].id as string;

    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/monstros/${ogroId}`)
      .set('Authorization', mestre.header)
      .send({ posicionado: true });

    // Define iniciativas antes do combate (Ogro 20, Thorin 12)
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/iniciativa/${ogroId}`)
      .set('Authorization', mestre.header)
      .send({ iniciativa: 20 });
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/iniciativa/${thorinCombId}`)
      .set('Authorization', mestre.header)
      .send({ iniciativa: 12 });

    const rStart = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/iniciativa/iniciar`)
      .set('Authorization', mestre.header);
    expect(rStart.status).toBe(200);
    expect(rStart.body.combateAtivo).toBe(true);
    expect(rStart.body.iniciativa[0].nome).toBe('Ogro');
    expect(rStart.body.iniciativa[1].nome).toBe('Thorin');
  });

  it('gerencia inventário (itens) e grimório (magias) do membro na mesa', async () => {
    const { mestre, jogador, mesaId, membroId } = await setupMesaComJogador();
    const intruso = await authHeader();

    // Jogador adiciona item no próprio inventário
    const rAddItem = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/itens`)
      .set('Authorization', jogador.header)
      .send({ membroId, nome: 'Poção de Cura', tipo: 'Poção', quantidade: 2 });
    expect(rAddItem.status).toBe(201);
    const itemId = rAddItem.body.membros[0].inventario[0].id as string;
    expect(rAddItem.body.membros[0].inventario[0].quantidade).toBe(2);

    // Intruso não pode mexer (403)
    const rForbidden = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/itens/${itemId}`)
      .set('Authorization', intruso.header)
      .send({ delta: -1 });
    expect(rForbidden.status).toBe(403);

    // Mestre equipa e ajusta quantidade
    const rUpdItem = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/itens/${itemId}`)
      .set('Authorization', mestre.header)
      .send({ delta: -1, equipado: true });
    expect(rUpdItem.body.membros[0].inventario[0].quantidade).toBe(1);
    expect(rUpdItem.body.membros[0].inventario[0].equipado).toBe(true);

    // Jogador adiciona magia no grimório e lança
    const rAddMagia = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/magias`)
      .set('Authorization', jogador.header)
      .send({ membroId, nome: 'Bola de Fogo', nivel: 3, escola: 'Evocação' });
    expect(rAddMagia.status).toBe(201);
    const magiaId = rAddMagia.body.membros[0].grimorio[0].id as string;

    const rCast = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/magias/${magiaId}`)
      .set('Authorization', jogador.header)
      .send({ lancar: true });
    expect(rCast.status).toBe(200);
    expect(rCast.body.eventos.some((e: { texto: string }) => e.texto.includes('lançou Bola de Fogo (3º círculo)'))).toBe(true);

    // Remove item e magia
    const rDelItem = await request(app)
      .delete(`/mesas/${mesaId}/ao-vivo/itens/${itemId}`)
      .set('Authorization', jogador.header);
    expect(rDelItem.body.membros[0].inventario).toHaveLength(0);

    const rDelMagia = await request(app)
      .delete(`/mesas/${mesaId}/ao-vivo/magias/${magiaId}`)
      .set('Authorization', jogador.header);
    expect(rDelMagia.body.membros[0].grimorio).toHaveLength(0);
  });
});
