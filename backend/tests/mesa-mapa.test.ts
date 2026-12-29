import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

const validValues = {
  race: 'Elfo',
  class: 'Guerreiro',
  level: 4,
  strength: 12,
  dexterity: 18,
  constitution: 14,
  intelligence: 10,
  wisdom: 14,
  charisma: 10,
  hitPointsMax: 32,
  armorClass: 16,
};

// PNG 1x1 válido em base64
const VALID_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const VALID_PNG_DATA_URL = `data:image/png;base64,${VALID_PNG_BASE64}`;

const validFamiliarValues = {
  size: 'Pequeno',
  type: 'Fera',
  armorClass: 13,
  hitPoints: 7,
  speed: '10 ft., fly 60 ft.',
  strength: 5,
  dexterity: 16,
  constitution: 10,
  intelligence: 3,
  wisdom: 14,
  charisma: 6,
  challengeRating: '0',
};

async function authHeader(email = `map-${Math.random()}@test.com`): Promise<{ header: string; userId: string }> {
  const response = await request(app).post('/auth/register').send({
    name: `User ${email.split('@')[0]}`,
    email,
    password: 'senha123',
  });
  return { header: `Bearer ${response.body.token}`, userId: response.body.user.id };
}

async function createSheet(
  token: string,
  name: string,
  kind: 'PERSONAGEM' | 'FAMILIAR' = 'PERSONAGEM',
  parentId?: string,
): Promise<string> {
  const templates = await request(app).get(`/templates?kind=${kind}`).set('Authorization', token);
  const tpl5e = templates.body.find((t: { system: string }) => t.system === 'D&D 5e') ?? templates.body[0];
  const response = await request(app)
    .post('/sheets')
    .set('Authorization', token)
    .send({
      name,
      templateId: tpl5e.id,
      ...(parentId ? { parentId } : {}),
      values: kind === 'FAMILIAR' ? validFamiliarValues : validValues,
    });
  expect(response.status).toBe(201);
  return response.body.id;
}

async function setupMesaComDoisJogadores() {
  const mestre = await authHeader();
  const jog1 = await authHeader();
  const jog2 = await authHeader();

  const mesaRes = await request(app)
    .post('/mesas')
    .set('Authorization', mestre.header)
    .send({ name: 'Campanha Tática' });
  const mesaId = mesaRes.body.id as string;
  const inviteCode = mesaRes.body.inviteCode as string;

  const sheet1 = await createSheet(jog1.header, 'Legolas');
  await createSheet(jog1.header, 'Falcão', 'FAMILIAR', sheet1);

  const sheet2 = await createSheet(jog2.header, 'Gimli');

  const j1Res = await request(app)
    .post(`/mesas/${mesaId}/membros`)
    .set('Authorization', jog1.header)
    .send({ code: inviteCode, sheetId: sheet1 });
  expect(j1Res.status).toBe(201);

  const j2Res = await request(app)
    .post(`/mesas/${mesaId}/membros`)
    .set('Authorization', jog2.header)
    .send({ code: inviteCode, sheetId: sheet2 });
  expect(j2Res.status).toBe(201);

  return { mestre, jog1, jog2, mesaId };
}

describe('Mapas Táticos na Mesa Ao Vivo', () => {
  it('gerencia múltiplos mapas por Mesa com apenas 1 ativo e auto-posiciona aliados', async () => {
    const { mestre, jog1, mesaId } = await setupMesaComDoisJogadores();

    // Jogador não pode criar mapa
    const rForb = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', jog1.header)
      .send({ nome: 'Mapa Hacker' });
    expect(rForb.status).toBe(403);

    // Mestre cria Mapa 1 (Taverna)
    const rMapa1 = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Taverna do Javali', presetId: 'preset_tavern', larguraCols: 20, alturaRows: 15 });
    expect(rMapa1.status).toBe(201);
    expect(rMapa1.body.mapas).toHaveLength(1);
    expect(rMapa1.body.mapaAtivo.nome).toBe('Taverna do Javali');
    // 2 personagens + 1 familiar = 3 aliados auto-posicionados
    expect(rMapa1.body.mapaAtivo.posicoes).toHaveLength(3);
    const mapa1Id = rMapa1.body.mapaAtivo.id as string;

    // Mestre cria Mapa 2 (Cripta) já ativando
    const rMapa2 = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Cripta Sombria', presetId: 'preset_crypt', larguraCols: 18, alturaRows: 14, ativar: true });
    expect(rMapa2.status).toBe(201);
    expect(rMapa2.body.mapas).toHaveLength(2);
    expect(rMapa2.body.mapas.filter((m: { ativo: boolean }) => m.ativo)).toHaveLength(1);
    expect(rMapa2.body.mapaAtivo.nome).toBe('Cripta Sombria');
    const mapa2Id = rMapa2.body.mapaAtivo.id as string;

    // Mestre reativa Mapa 1
    const rAtivar1 = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas/${mapa1Id}/ativar`)
      .set('Authorization', mestre.header);
    expect(rAtivar1.status).toBe(200);
    expect(rAtivar1.body.mapaAtivo.id).toBe(mapa1Id);

    // Excluir o mapa ativo promove automaticamente o restante
    const rDel1 = await request(app)
      .delete(`/mesas/${mesaId}/ao-vivo/mapas/${mapa1Id}`)
      .set('Authorization', mestre.header);
    expect(rDel1.status).toBe(200);
    expect(rDel1.body.mapas).toHaveLength(1);
    expect(rDel1.body.mapaAtivo.id).toBe(mapa2Id);
  });

  it('faz upload de imagem customizada, valida magic bytes e serve binário apenas a participantes', async () => {
    const { mestre, jog1, mesaId } = await setupMesaComDoisJogadores();
    const intruso = await authHeader();

    const rCreate = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Mapa Customizado', presetId: 'preset_dungeon' });
    const mapaId = rCreate.body.mapaAtivo.id as string;

    // Rejeita base64 que não é imagem real
    const rFake = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/imagem`)
      .set('Authorization', mestre.header)
      .send({ dataUrl: 'data:image/png;base64,bmFvLWUtdW1hLWltYWdlbS1yZWFs' });
    expect(rFake.status).toBe(400);

    // Aceita PNG válido
    const rUpload = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/imagem`)
      .set('Authorization', mestre.header)
      .send({ dataUrl: VALID_PNG_DATA_URL });
    expect(rUpload.status).toBe(200);
    expect(rUpload.body.mapaAtivo.hasCustomImage).toBe(true);
    expect(rUpload.body.mapaAtivo.presetId).toBeNull();
    // Garante que imagemData não vaza no payload JSON do estado ao vivo
    expect(rUpload.body.mapaAtivo.imagemData).toBeUndefined();

    // Jogador participante consegue baixar a imagem
    const rGetImg = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/imagem`)
      .set('Authorization', jog1.header);
    expect(rGetImg.status).toBe(200);
    expect(rGetImg.headers['content-type']).toContain('image/png');
    expect(Buffer.from(rGetImg.body).equals(Buffer.from(VALID_PNG_BASE64, 'base64'))).toBe(true);

    // Intruso fora da mesa recebe 404
    const rIntruso = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/imagem`)
      .set('Authorization', intruso.header);
    expect(rIntruso.status).toBe(404);
  });

  it('permite ao Jogador mover seu Personagem e Familiar, bloqueia mover terceiros/monstros e oculta emboscadas', async () => {
    const { mestre, jog1, jog2, mesaId } = await setupMesaComDoisJogadores();

    const rMapa = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Floresta', presetId: 'preset_forest', larguraCols: 15, alturaRows: 12 });
    const mapaId = rMapa.body.mapaAtivo.id as string;

    // Mestre cria um Monstro
    const rMon = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/monstros`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Aranha Gigante', hpMax: 26, ca: 14, dex: 16 });
    const monstroId = rMon.body.monstros[0].id as string;

    const memJog1 = rMon.body.membros.find((m: { userId: string }) => m.userId === jog1.userId);
    const combJog1Id = memJog1.combatenteId as string;
    const famJog1Id = memJog1.familiares[0].id as string;
    const combJog2Id = rMon.body.membros.find((m: { userId: string }) => m.userId === jog2.userId)
      .combatenteId as string;

    // Jogador 1 move seu próprio personagem e seu familiar
    const rMoveSelf = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${combJog1Id}`)
      .set('Authorization', jog1.header)
      .send({ col: 5, row: 6 });
    expect(rMoveSelf.status).toBe(200);

    const rMoveFam = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${famJog1Id}`)
      .set('Authorization', jog1.header)
      .send({ col: 6, row: 6 });
    expect(rMoveFam.status).toBe(200);

    // Jogador 1 NÃO pode mover personagem do Jogador 2 nem Monstro
    const rMoveOther = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${combJog2Id}`)
      .set('Authorization', jog1.header)
      .send({ col: 3, row: 3 });
    expect(rMoveOther.status).toBe(403);

    const rMoveMon = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${monstroId}`)
      .set('Authorization', jog1.header)
      .send({ col: 3, row: 3 });
    expect(rMoveMon.status).toBe(403);

    // Fora dos limites do grid retorna 400
    const rOut = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${combJog1Id}`)
      .set('Authorization', jog1.header)
      .send({ col: 15, row: 6 });
    expect(rOut.status).toBe(400);

    // Mestre posiciona Aranha Gigante 2x2 OCULTA (emboscada)
    const rHide = await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${monstroId}`)
      .set('Authorization', mestre.header)
      .send({ col: 10, row: 8, tamanho: 2, visivel: false });
    expect(rHide.status).toBe(200);
    expect(
      rHide.body.mapaAtivo.posicoes.some((p: { combatenteId: string }) => p.combatenteId === monstroId),
    ).toBe(true);

    // Jogador 1 consulta a mesa ao vivo e NÃO vê a Aranha oculta nas posições do mapa
    const rViewJog = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo`)
      .set('Authorization', jog1.header);
    expect(rViewJog.status).toBe(200);
    expect(
      rViewJog.body.mapaAtivo.posicoes.some((p: { combatenteId: string }) => p.combatenteId === monstroId),
    ).toBe(false);

    // Mestre revela a Aranha -> Jogador passa a vê-la
    await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${monstroId}`)
      .set('Authorization', mestre.header)
      .send({ col: 10, row: 8, tamanho: 2, visivel: true });

    const rViewJogAfter = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo`)
      .set('Authorization', jog1.header);
    expect(
      rViewJogAfter.body.mapaAtivo.posicoes.some((p: { combatenteId: string }) => p.combatenteId === monstroId),
    ).toBe(true);

    // Personagem criado no site (Elfo Guerreiro) já traz pixelAvatar derivado da ficha como token
    const legolas = rViewJogAfter.body.membros.find((m: { userId: string }) => m.userId === jog1.userId);
    expect(legolas.pixelAvatar).toMatchObject({
      species: 'species_elf',
      armor: 'armor_knight',
      weapon: 'weapon_sword',
    });

    // Jogador 1 pode personalizar o boneco do próprio personagem na mesa (salvando na ficha), mas não o do Jogador 2
    const gimli = rViewJogAfter.body.membros.find((m: { userId: string }) => m.userId === jog2.userId);
    const customBuild = {
      background: 'bg_forest',
      species: 'species_elf',
      bodyShape: 'slender',
      skinColor: '#f3d2b3',
      expression: 'eyes_smile',
      hair: 'hair_long',
      hairColor: '#d9b36c',
      faceAccessory: 'acc_none',
      facialHair: 'facial_none',
      armor: 'armor_ranger',
      hat: 'hat_hood',
      back: 'back_quiver',
      weapon: 'weapon_longbow',
    };

    const rForbAvatar = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/membros/${gimli.id}/pixel-avatar`)
      .set('Authorization', jog1.header)
      .send({ pixelAvatar: customBuild });
    expect(rForbAvatar.status).toBe(403);

    const rSaveAvatar = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/membros/${legolas.id}/pixel-avatar`)
      .set('Authorization', jog1.header)
      .send({ pixelAvatar: customBuild });
    expect(rSaveAvatar.status).toBe(200);
    const updatedLegolas = rSaveAvatar.body.membros.find((m: { id: string }) => m.id === legolas.id);
    expect(updatedLegolas.pixelAvatar).toEqual(customBuild);
  });

  it('controla Névoa de Guerra com anti-spoiler, Ping sincronizado e Áreas de Magia (Fase 2)', async () => {
    const { mestre, jog1, mesaId } = await setupMesaComDoisJogadores();

    const rMapa = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Masmorra Escura', presetId: 'preset_dungeon', larguraCols: 10, alturaRows: 10 });
    const mapaId = rMapa.body.mapaAtivo.id as string;

    const rMon = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/monstros`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Mímico', hpMax: 58, ca: 12, dex: 12 });
    const monstroId = rMon.body.monstros[0].id as string;

    await request(app)
      .put(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${monstroId}`)
      .set('Authorization', mestre.header)
      .send({ col: 8, row: 8, tamanho: 1, visivel: true });

    // Jogador não pode mexer na névoa
    const rForbFog = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/fog`)
      .set('Authorization', jog1.header)
      .send({ modo: 'cobrir_tudo' });
    expect(rForbFog.status).toBe(403);

    // Mestre cobre tudo com Névoa de Guerra -> Jogador não vê o Mímico em (8,8)
    const rCover = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/fog`)
      .set('Authorization', mestre.header)
      .send({ modo: 'cobrir_tudo' });
    expect(rCover.status).toBe(200);
    expect(rCover.body.mapaAtivo.fogAtivo).toBe(true);
    expect(rCover.body.mapaAtivo.fogOcultas).toHaveLength(100);

    const rJogFog = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo`)
      .set('Authorization', jog1.header);
    expect(
      rJogFog.body.mapaAtivo.posicoes.some((p: { combatenteId: string }) => p.combatenteId === monstroId),
    ).toBe(false);

    // Mestre revela a célula (8,8) -> Jogador passa a ver o Mímico
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/fog`)
      .set('Authorization', mestre.header)
      .send({ modo: 'revelar', celulas: [{ col: 8, row: 8 }] });

    const rJogReveal = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo`)
      .set('Authorization', jog1.header);
    expect(
      rJogReveal.body.mapaAtivo.posicoes.some((p: { combatenteId: string }) => p.combatenteId === monstroId),
    ).toBe(true);

    // Ping sincronizado por Jogador
    const rPing = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/ping`)
      .set('Authorization', jog1.header)
      .send({ col: 4, row: 5 });
    expect(rPing.status).toBe(200);
    expect(rPing.body.mapaAtivo.ultimoPing).toMatchObject({
      col: 4,
      row: 5,
      autorNome: 'Legolas',
    });

    // Área de Magia (Bola de Fogo em círculo) criada pelo Jogador
    const rArea = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/areas`)
      .set('Authorization', jog1.header)
      .send({ tipo: 'circulo', origemCol: 5, origemRow: 5, alvoCol: 7, alvoRow: 5, label: 'Bola de Fogo' });
    expect(rArea.status).toBe(200);
    expect(rArea.body.mapaAtivo.marcadoresArea).toHaveLength(1);
    const areaId = rArea.body.mapaAtivo.marcadoresArea[0].id as string;

    // Remove marcador de área
    const rDelArea = await request(app)
      .delete(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/areas/${areaId}`)
      .set('Authorization', jog1.header);
    expect(rDelArea.status).toBe(200);
    expect(rDelArea.body.mapaAtivo.marcadoresArea).toHaveLength(0);
  });

  it('gerencia Objetos de Cenário (com ocultação) e Iluminação Dinâmica (Fase 3)', async () => {
    const { mestre, jog1, mesaId } = await setupMesaComDoisJogadores();

    const rMapa = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas`)
      .set('Authorization', mestre.header)
      .send({ nome: 'Caverna Escura', presetId: 'preset_crypt', larguraCols: 12, alturaRows: 12 });
    const mapaId = rMapa.body.mapaAtivo.id as string;

    // Mestre ativa ambiente escuro
    const rEscuro = await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}`)
      .set('Authorization', mestre.header)
      .send({ escuroAtivo: true });
    expect(rEscuro.status).toBe(200);
    expect(rEscuro.body.mapaAtivo.escuroAtivo).toBe(true);

    // Jogador não pode criar objeto de cenário
    const rForbObj = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos`)
      .set('Authorization', jog1.header)
      .send({ tipo: 'tocha', col: 2, row: 2 });
    expect(rForbObj.status).toBe(403);

    // Mestre cria uma Tocha visível e uma Armadilha oculta
    const rTocha = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos`)
      .set('Authorization', mestre.header)
      .send({ tipo: 'tocha', col: 3, row: 3, visivel: true });
    expect(rTocha.status).toBe(201);
    const tochaId = rTocha.body.mapaAtivo.objetos[0].id as string;
    expect(rTocha.body.mapaAtivo.objetos[0].raioLuz).toBe(4);

    const rArm = await request(app)
      .post(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos`)
      .set('Authorization', mestre.header)
      .send({ tipo: 'armadilha', col: 6, row: 6, visivel: false });
    expect(rArm.status).toBe(201);
    const armId = rArm.body.mapaAtivo.objetos[1].id as string;

    // Jogador vê apenas a Tocha, não a Armadilha oculta
    const rViewJog = await request(app)
      .get(`/mesas/${mesaId}/ao-vivo`)
      .set('Authorization', jog1.header);
    expect(rViewJog.body.mapaAtivo.objetos).toHaveLength(1);
    expect(rViewJog.body.mapaAtivo.objetos[0].id).toBe(tochaId);

    // Mestre revela a armadilha e depois remove a tocha
    await request(app)
      .patch(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos/${armId}`)
      .set('Authorization', mestre.header)
      .send({ visivel: true });

    const rDel = await request(app)
      .delete(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos/${tochaId}`)
      .set('Authorization', mestre.header);
    expect(rDel.status).toBe(200);
    expect(rDel.body.mapaAtivo.objetos).toHaveLength(1);
    expect(rDel.body.mapaAtivo.objetos[0].id).toBe(armId);
  });
});
