import type { Combatente, Membro, Mesa, MesaRecurso, Sheet, User } from '@prisma/client';
import { AppError } from '../../errors/app-error';
import { parseAndRollDice, rollD20 } from '../../lib/dice';
import { prisma } from '../../lib/prisma';
import { emitMesaUpdate } from './mesa-ao-vivo.events';
import type {
  AddMonstroInput,
  AtacarInput,
  CreateItemInput,
  CreateMagiaInput,
  CreateMapaAreaInput,
  CreateMapaInput,
  CreateMapaObjetoInput,
  CreateMapaPingInput,
  CreateRecursoInput,
  DanoCuraInput,
  DeathSaveInput,
  DescansoInput,
  EditIniciativaInput,
  PatchItemInput,
  PatchMagiaInput,
  PatchMapaInput,
  PatchMapaObjetoInput,
  PatchMonstroInput,
  PatchRecursoInput,
  ToggleCondicaoInput,
  UpdateMapaFogInput,
  UpdateMembroPixelAvatarInput,
  UploadMapaImagemInput,
  UpsertMapaPosicaoInput,
} from './mesa-ao-vivo.schemas';
import type { PapelMembro } from './mesas.service';

export interface CombatenteDto {
  id: string;
  tipo: 'MEMBRO' | 'FAMILIAR' | 'MONSTRO';
  membroId: string | null;
  sheetId: string | null;
  nome: string;
  iniciativa: number;
  hpMax: number;
  hpAtual: number;
  hpTemp: number;
  ca: number | null;
  dex: number;
  condicoes: string[];
  posicionado: boolean;
  ordem: number;
  pixelAvatar: Record<string, unknown> | null;
}

export interface MesaRecursoDto {
  id: string;
  nome: string;
  atual: number;
  max: number;
  descanso: 'CURTO' | 'LONGO';
}

export interface ItemResumoDto {
  id: string;
  nome: string;
  tipo: string | null;
}

export interface MagiaResumoDto {
  id: string;
  nome: string;
  nivel: number;
  escola: string;
}

export interface AcaoPadraoDto {
  nome: string;
  bonusAtaque: number;
  formulaDano: string;
}

export interface MembroItemDto {
  id: string;
  sheetId: string | null;
  nome: string;
  tipo: string;
  quantidade: number;
  equipado: boolean;
  sintonizado: boolean;
  notas: string | null;
}

export interface MembroMagiaDto {
  id: string;
  sheetId: string | null;
  nome: string;
  nivel: number;
  escola: string;
  preparada: boolean;
  alcance: string | null;
  descricao: string | null;
}

export interface MembroAoVivoDto {
  id: string;
  combatenteId: string | null;
  iniciativa: number;
  userId: string;
  userName: string;
  role: PapelMembro;
  sheetId: string;
  nome: string;
  hpMax: number;
  hpAtual: number;
  hpTemp: number;
  ca: number | null;
  dex: number;
  condicoes: string[];
  deathSaves: { sucessos: number; falhas: number };
  familiares: CombatenteDto[];
  recursos: MesaRecursoDto[];
  equipamentoTexto: string | null;
  pixelAvatar: Record<string, unknown> | null;
  itens: ItemResumoDto[];
  magias: MagiaResumoDto[];
  inventario: MembroItemDto[];
  grimorio: MembroMagiaDto[];
  acoesPadrao: AcaoPadraoDto[];
}

export interface MesaEventoDto {
  id: string;
  tipo: string;
  texto: string;
  createdAt: Date;
}

export interface MesaMapaResumoDto {
  id: string;
  nome: string;
  presetId: string | null;
  hasCustomImage: boolean;
  larguraCols: number;
  alturaRows: number;
  ativo: boolean;
  updatedAt: Date;
}

export interface MapaPosicaoDto {
  combatenteId: string;
  col: number;
  row: number;
  tamanho: number;
  visivel: boolean;
}

export interface MapaPingDto {
  col: number;
  row: number;
  autorNome: string;
  cor: string;
  timestamp: number;
}

export interface MapaAreaDto {
  id: string;
  tipo: 'circulo' | 'cone' | 'linha' | 'cubo';
  origemCol: number;
  origemRow: number;
  alvoCol: number;
  alvoRow: number;
  cor: string;
  label?: string;
  autorId: string;
  autorNome: string;
}

export interface MapaObjetoDto {
  id: string;
  tipo: 'porta' | 'bau' | 'armadilha' | 'tocha' | 'nota' | 'portal';
  col: number;
  row: number;
  nome: string;
  visivel: boolean;
  aberto: boolean;
  nota?: string | null;
  raioLuz: number;
}

export interface MesaMapaDetalheDto {
  id: string;
  nome: string;
  presetId: string | null;
  hasCustomImage: boolean;
  larguraCols: number;
  alturaRows: number;
  escalaMetros: number;
  gridVisivel: boolean;
  gridOpacidade: number;
  ativo: boolean;
  fogAtivo: boolean;
  fogOcultas: string[];
  ultimoPing: MapaPingDto | null;
  marcadoresArea: MapaAreaDto[];
  objetos: MapaObjetoDto[];
  escuroAtivo: boolean;
  imagemOffsetX: number;
  imagemOffsetY: number;
  imagemEscala: number;
  updatedAt: Date;
  posicoes: MapaPosicaoDto[];
}

export interface MesaAoVivoDto {
  id: string;
  name: string;
  role: PapelMembro;
  currentUserId: string;
  combateAtivo: boolean;
  rodada: number;
  turnoAtual: number;
  membros: MembroAoVivoDto[];
  monstros: CombatenteDto[];
  iniciativa: CombatenteDto[];
  eventos: MesaEventoDto[];
  mapas: MesaMapaResumoDto[];
  mapaAtivo: MesaMapaDetalheDto | null;
}

export function extractSheetStats(sheet: Sheet): { hpMax: number; ca: number | null; dex: number } {
  try {
    const values = JSON.parse(sheet.values) as Record<string, unknown>;
    const rawHp =
      typeof values.hitPointsMax === 'number'
        ? values.hitPointsMax
        : typeof values.hitPoints === 'number'
          ? values.hitPoints
          : 10;
    const ca = typeof values.armorClass === 'number' ? values.armorClass : null;
    const dex = typeof values.dexterity === 'number' ? values.dexterity : 10;
    return { hpMax: Math.max(1, rawHp), ca, dex };
  } catch {
    return { hpMax: 10, ca: null, dex: 10 };
  }
}

function parseCondicoes(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const DEFAULT_SKIN_TONES = ['#f6dcc7', '#f3d2b3', '#e2b58e', '#c68e65', '#8d5b3c'];
const DEFAULT_HAIR_TONES = ['#2a1d17', '#5c3c24', '#a85a2a', '#d9b36c', '#cbd5e1'];
const DEFAULT_HAIRS = ['hair_spiky', 'hair_long', 'hair_ponytail', 'hair_braids', 'hair_curly', 'hair_bob'];

function simpleSeedHash(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function deriveCharacterPixelAvatar(
  values: Record<string, unknown>,
  seedKey: string,
): Record<string, unknown> {
  if (values.pixelAvatar && typeof values.pixelAvatar === 'object' && !Array.isArray(values.pixelAvatar)) {
    return values.pixelAvatar as Record<string, unknown>;
  }

  const h = simpleSeedHash(seedKey || 'fichar');
  const rawRace = String(values.species ?? values.race ?? '').toLowerCase();
  const rawClass = String(values.class ?? '').toLowerCase();
  const rawOccupation = String(values.occupation ?? '').toLowerCase();

  let species = 'species_human';
  let bodyShape = 'standard';
  let skinColor = DEFAULT_SKIN_TONES[h % DEFAULT_SKIN_TONES.length];
  let facialHair = 'facial_none';

  if (rawRace.includes('elf')) {
    species = 'species_elf';
    bodyShape = 'slender';
  } else if (rawRace.includes('anão') || rawRace.includes('anao')) {
    species = 'species_dwarf';
    bodyShape = 'stout';
    facialHair = 'facial_beard_long';
  } else if (rawRace.includes('orc')) {
    species = 'species_orc';
    bodyShape = 'muscular';
    skinColor = '#739860';
  } else if (rawRace.includes('tiefling') || rawRace.includes('tiferino')) {
    species = 'species_tiefling';
    skinColor = '#c95c5c';
  } else if (rawRace.includes('draconato')) {
    species = 'species_dragonborn';
    bodyShape = 'tall';
    skinColor = '#b85d38';
  } else if (rawRace.includes('aasimar')) {
    species = 'species_aasimar';
  } else if (rawRace.includes('halfling') || rawRace.includes('pequenino')) {
    species = 'species_halfling';
    bodyShape = 'small';
  } else if (rawRace.includes('gnomo')) {
    species = 'species_gnome';
    bodyShape = 'small';
  } else if (rawRace.includes('golias')) {
    species = 'species_goliath';
    bodyShape = 'tall';
  }

  let background = 'bg_tavern';
  let armor = 'armor_leather';
  let hat = 'hat_none';
  let back = 'back_none';
  let weapon = 'weapon_sword';
  let expression = 'eyes_default';
  let hair = DEFAULT_HAIRS[(h >> 3) % DEFAULT_HAIRS.length];

  if (rawOccupation) {
    background = 'bg_arkham';
    hair = 'hair_slick';
    if (rawOccupation.includes('médic') || rawOccupation.includes('medic') || rawOccupation.includes('doutor')) {
      armor = 'armor_doctor';
      weapon = 'weapon_tome';
      background = 'bg_mansion';
    } else if (rawOccupation.includes('polic') || rawOccupation.includes('soldad') || rawOccupation.includes('guarda')) {
      armor = 'armor_police';
      weapon = 'weapon_revolver';
    } else if (rawOccupation.includes('detetive') || rawOccupation.includes('investig') || rawOccupation.includes('jornal')) {
      armor = 'armor_trenchcoat';
      hat = 'hat_fedora';
      weapon = 'weapon_revolver';
    } else {
      armor = 'armor_suit';
      weapon = 'weapon_tome';
      background = 'bg_library';
    }
  } else if (rawClass.includes('bárbaro') || rawClass.includes('barbaro')) {
    armor = 'armor_barbarian';
    weapon = 'weapon_greataxe';
    expression = 'eyes_angry';
  } else if (rawClass.includes('bardo')) {
    armor = 'armor_bard';
    weapon = 'weapon_lute';
    expression = 'eyes_smile';
  } else if (rawClass.includes('bruxo')) {
    armor = 'armor_warlock';
    weapon = 'weapon_tome';
    expression = 'eyes_arcane';
  } else if (rawClass.includes('clérigo') || rawClass.includes('clerigo')) {
    armor = 'armor_paladin';
    weapon = 'weapon_warhammer';
  } else if (rawClass.includes('druida')) {
    armor = 'armor_druid';
    weapon = 'weapon_staff';
    back = 'back_elven_cloak';
    background = 'bg_forest';
  } else if (rawClass.includes('mago') || rawClass.includes('feiticeiro')) {
    armor = 'armor_mage';
    hat = 'hat_wizard';
    weapon = 'weapon_staff';
    expression = 'eyes_arcane';
  } else if (rawClass.includes('guardião') || rawClass.includes('guardiao') || rawClass.includes('patrulheiro')) {
    armor = 'armor_ranger';
    hat = 'hat_hood';
    weapon = 'weapon_longbow';
    back = 'back_quiver';
    background = 'bg_forest';
  } else if (rawClass.includes('ladino')) {
    armor = 'armor_leather';
    hat = 'hat_hood';
    weapon = 'weapon_daggers';
    background = 'bg_dungeon';
  } else if (rawClass.includes('monge')) {
    armor = 'armor_monk';
    weapon = 'weapon_staff';
  } else if (rawClass.includes('paladino')) {
    armor = 'armor_paladin';
    weapon = 'weapon_sword';
    back = 'back_cape_red';
  } else if (rawClass.includes('gunner')) {
    armor = 'armor_leather';
    weapon = 'weapon_pistol';
  } else if (rawClass.includes('guerreiro')) {
    armor = 'armor_knight';
    weapon = 'weapon_sword';
    back = 'back_cape_red';
  }

  return {
    background,
    species,
    bodyShape,
    skinColor,
    expression,
    hair,
    hairColor: DEFAULT_HAIR_TONES[(h >> 6) % DEFAULT_HAIR_TONES.length],
    faceAccessory: 'acc_none',
    facialHair,
    armor,
    hat,
    back,
    weapon,
  };
}

function extractPixelAvatar(
  rawValues?: string | null,
  deriveIfCharacter = false,
  seedKey = '',
): Record<string, unknown> | null {
  if (!rawValues) return null;
  try {
    const parsed = JSON.parse(rawValues) as Record<string, unknown>;
    if (parsed.pixelAvatar && typeof parsed.pixelAvatar === 'object' && !Array.isArray(parsed.pixelAvatar)) {
      return parsed.pixelAvatar as Record<string, unknown>;
    }
    if (deriveIfCharacter) {
      return deriveCharacterPixelAvatar(parsed, seedKey);
    }
    return null;
  } catch {
    return null;
  }
}

function toCombatenteDto(c: Combatente & { sheet?: { values: string } | null }): CombatenteDto {
  return {
    id: c.id,
    tipo: c.tipo as CombatenteDto['tipo'],
    membroId: c.membroId,
    sheetId: c.sheetId,
    nome: c.nome,
    iniciativa: c.iniciativa,
    hpMax: c.hpMax,
    hpAtual: c.hpAtual,
    hpTemp: c.hpTemp,
    ca: c.ca,
    dex: c.dex,
    condicoes: parseCondicoes(c.condicoes),
    posicionado: c.posicionado,
    ordem: c.ordem,
    pixelAvatar: extractPixelAvatar(c.sheet?.values, c.tipo === 'MEMBRO', c.sheetId ?? c.id),
  };
}

async function addEvento(mesaId: string, tipo: 'dano' | 'cura' | 'alerta' | 'sistema', texto: string): Promise<void> {
  await prisma.mesaEvento.create({ data: { mesaId, tipo, texto } });
  emitMesaUpdate(mesaId);
}

async function findMesaOrThrow(mesaId: string): Promise<Mesa> {
  const mesa = await prisma.mesa.findUnique({ where: { id: mesaId } });
  if (!mesa) {
    throw new AppError(404, 'Mesa não encontrada');
  }
  return mesa;
}

async function requireMesaOwner(mesaId: string, userId: string): Promise<Mesa> {
  const mesa = await findMesaOrThrow(mesaId);
  if (mesa.ownerId !== userId) {
    throw new AppError(403, 'Apenas o mestre pode fazer isso');
  }
  return mesa;
}

async function syncFamiliaresAndMembers(mesaId: string): Promise<void> {
  const membros = await prisma.membro.findMany({
    where: { mesaId },
    include: { sheet: true },
  });

  for (const membro of membros) {
    const stats = extractSheetStats(membro.sheet);
    if (membro.hpAtual === null) {
      await prisma.membro.update({
        where: { id: membro.id },
        data: { hpAtual: stats.hpMax },
      });
    }

    const existingMembroComb = await prisma.combatente.findFirst({
      where: { mesaId, tipo: 'MEMBRO', membroId: membro.id },
    });
    if (!existingMembroComb) {
      await prisma.combatente.create({
        data: {
          mesaId,
          tipo: 'MEMBRO',
          membroId: membro.id,
          sheetId: membro.sheetId,
          nome: membro.sheet.name,
          hpMax: stats.hpMax,
          hpAtual: membro.hpAtual ?? stats.hpMax,
          hpTemp: membro.hpTemp,
          ca: stats.ca,
          dex: stats.dex,
          condicoes: membro.condicoes,
          posicionado: true,
        },
      });
    }

    const familiares = await prisma.sheet.findMany({
      where: { userId: membro.userId, parentId: membro.sheetId, kind: 'FAMILIAR' },
    });

    for (const fam of familiares) {
      const existing = await prisma.combatente.findFirst({
        where: { mesaId, tipo: 'FAMILIAR', sheetId: fam.id },
      });
      if (!existing) {
        const famStats = extractSheetStats(fam);
        await prisma.combatente.create({
          data: {
            mesaId,
            tipo: 'FAMILIAR',
            membroId: membro.id,
            sheetId: fam.id,
            nome: fam.name,
            hpMax: famStats.hpMax,
            hpAtual: famStats.hpMax,
            ca: famStats.ca,
            dex: famStats.dex,
            posicionado: true,
          },
        });
      }
    }
  }
}

async function reajustarTurnoAposRemocao(mesaId: string, removidoId: string): Promise<void> {
  const mesa = await prisma.mesa.findUnique({ where: { id: mesaId } });
  if (!mesa || !mesa.combateAtivo) return;

  const ordemAtual = await prisma.combatente.findMany({
    where: {
      mesaId,
      OR: [{ tipo: 'MEMBRO' }, { tipo: 'FAMILIAR' }, { tipo: 'MONSTRO', posicionado: true }],
    },
    orderBy: [{ ordem: 'asc' }, { createdAt: 'asc' }],
  });

  const quemEra = ordemAtual[mesa.turnoAtual]?.id ?? null;
  const restantes = ordemAtual.filter((c) => c.id !== removidoId);

  if (restantes.length === 0) {
    await prisma.mesa.update({
      where: { id: mesaId },
      data: { combateAtivo: false, turnoAtual: 0, rodada: 1 },
    });
    await addEvento(mesaId, 'sistema', 'Não restou ninguém para combater — a iniciativa acabou sozinha.');
    return;
  }

  // Reindex ordem
  for (let i = 0; i < restantes.length; i++) {
    if (restantes[i].ordem !== i) {
      await prisma.combatente.update({ where: { id: restantes[i].id }, data: { ordem: i } });
    }
  }

  let novoTurno = mesa.turnoAtual;
  if (quemEra === removidoId) {
    if (novoTurno >= restantes.length) novoTurno = 0;
  } else if (quemEra) {
    const idx = restantes.findIndex((c) => c.id === quemEra);
    novoTurno = idx >= 0 ? idx : 0;
  }

  await prisma.mesa.update({ where: { id: mesaId }, data: { turnoAtual: novoTurno } });
}

export async function cleanupMemberFromCombat(mesaId: string, membroId: string): Promise<void> {
  const mesa = await prisma.mesa.findUnique({ where: { id: mesaId } });
  if (!mesa) return;

  const relacionados = await prisma.combatente.findMany({
    where: { mesaId, membroId },
  });

  for (const c of relacionados) {
    if (mesa.combateAtivo) {
      await reajustarTurnoAposRemocao(mesaId, c.id);
    }
    await prisma.combatente.delete({ where: { id: c.id } }).catch(() => {});
  }
}

export async function getMesaAoVivo(mesaId: string, userId: string): Promise<MesaAoVivoDto> {
  const mesa = await findMesaOrThrow(mesaId);
  const isOwner = mesa.ownerId === userId;
  const isMember = await prisma.membro.findUnique({
    where: { mesaId_userId: { mesaId, userId } },
  });
  if (!isOwner && !isMember) {
    throw new AppError(404, 'Mesa não encontrada');
  }

  await syncFamiliaresAndMembers(mesaId);

  const membros = await prisma.membro.findMany({
    where: { mesaId },
    include: { user: true, sheet: true },
    orderBy: { createdAt: 'asc' },
  });

  const combatentes = await prisma.combatente.findMany({
    where: { mesaId },
    include: { sheet: { select: { values: true } } },
    orderBy: [{ ordem: 'asc' }, { createdAt: 'asc' }],
  });

  const eventos = await prisma.mesaEvento.findMany({
    where: { mesaId },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });

  const recursos = await prisma.mesaRecurso.findMany({
    where: { mesaId },
    orderBy: { createdAt: 'asc' },
  });

  const membroItens = await prisma.membroItem.findMany({
    where: { mesaId },
    orderBy: { createdAt: 'asc' },
  });

  const membroMagias = await prisma.membroMagia.findMany({
    where: { mesaId },
    orderBy: [{ nivel: 'asc' }, { nome: 'asc' }],
  });

  const inventarioPorMembro = new Map<string, MembroItemDto[]>();
  for (const it of membroItens) {
    const list = inventarioPorMembro.get(it.membroId) ?? [];
    list.push({
      id: it.id,
      sheetId: it.sheetId,
      nome: it.nome,
      tipo: it.tipo,
      quantidade: it.quantidade,
      equipado: it.equipado,
      sintonizado: it.sintonizado,
      notas: it.notas,
    });
    inventarioPorMembro.set(it.membroId, list);
  }

  const grimorioPorMembro = new Map<string, MembroMagiaDto[]>();
  for (const mg of membroMagias) {
    const list = grimorioPorMembro.get(mg.membroId) ?? [];
    list.push({
      id: mg.id,
      sheetId: mg.sheetId,
      nome: mg.nome,
      nivel: mg.nivel,
      escola: mg.escola,
      preparada: mg.preparada,
      alcance: mg.alcance,
      descricao: mg.descricao,
    });
    grimorioPorMembro.set(mg.membroId, list);
  }

  const userIds = [...new Set(membros.map((m) => m.userId))];
  const arsenalSheets = userIds.length
    ? await prisma.sheet.findMany({
        where: { userId: { in: userIds }, kind: { in: ['ITEM', 'MAGIA'] } },
        orderBy: { name: 'asc' },
      })
    : [];

  const recursosPorMembro = new Map<string, MesaRecursoDto[]>();
  for (const r of recursos) {
    const list = recursosPorMembro.get(r.membroId) ?? [];
    list.push({
      id: r.id,
      nome: r.nome,
      atual: r.atual,
      max: r.max,
      descanso: r.descanso === 'CURTO' ? 'CURTO' : 'LONGO',
    });
    recursosPorMembro.set(r.membroId, list);
  }

  const membroCombMap = new Map<string, Combatente>();
  const familiaresPorMembro = new Map<string, CombatenteDto[]>();
  for (const c of combatentes) {
    if (c.tipo === 'MEMBRO' && c.membroId) {
      membroCombMap.set(c.membroId, c);
    } else if (c.tipo === 'FAMILIAR' && c.membroId) {
      const list = familiaresPorMembro.get(c.membroId) ?? [];
      list.push(toCombatenteDto(c));
      familiaresPorMembro.set(c.membroId, list);
    }
  }

  const membrosDto: MembroAoVivoDto[] = membros.map((m: Membro & { user: User; sheet: Sheet }) => {
    const stats = extractSheetStats(m.sheet);
    const comb = membroCombMap.get(m.id);
    let values: Record<string, unknown> = {};
    try {
      values = JSON.parse(m.sheet.values) as Record<string, unknown>;
    } catch {
      values = {};
    }
    const strMod = Math.floor(((typeof values.strength === 'number' ? values.strength : 10) - 10) / 2);
    const dexMod = Math.floor((stats.dex - 10) / 2);
    const prof = typeof values.proficiencyBonus === 'number' ? values.proficiencyBonus : 2;
    const equipTxt = typeof values.equipment === 'string' && values.equipment.trim() ? values.equipment.trim() : null;
    const pixelAvatar = deriveCharacterPixelAvatar(values, m.sheetId);

    const userArsenal = arsenalSheets.filter((s) => s.userId === m.userId);
    const itens: ItemResumoDto[] = userArsenal
      .filter((s) => s.kind === 'ITEM')
      .map((s) => {
        let tipo: string | null = null;
        try {
          const v = JSON.parse(s.values) as Record<string, unknown>;
          if (typeof v.itemType === 'string') tipo = v.itemType;
        } catch {
          tipo = null;
        }
        return { id: s.id, nome: s.name, tipo };
      });
    const magias: MagiaResumoDto[] = userArsenal
      .filter((s) => s.kind === 'MAGIA')
      .map((s) => {
        let nivel = 0;
        let escola = '';
        try {
          const v = JSON.parse(s.values) as Record<string, unknown>;
          if (typeof v.level === 'number') nivel = v.level;
          if (typeof v.school === 'string') escola = v.school;
        } catch {
          // ignore
        }
        return { id: s.id, nome: s.name, nivel, escola };
      });

    return {
      id: m.id,
      combatenteId: comb?.id ?? null,
      iniciativa: comb?.iniciativa ?? 0,
      userId: m.userId,
      userName: m.user.name,
      role: m.userId === mesa.ownerId ? 'MESTRE' : 'JOGADOR',
      sheetId: m.sheetId,
      nome: m.sheet.name,
      hpMax: stats.hpMax,
      hpAtual: m.hpAtual ?? stats.hpMax,
      hpTemp: m.hpTemp,
      ca: stats.ca,
      dex: stats.dex,
      condicoes: parseCondicoes(m.condicoes),
      deathSaves: { sucessos: m.deathSavesSucessos, falhas: m.deathSavesFalhas },
      familiares: familiaresPorMembro.get(m.id) ?? [],
      recursos: recursosPorMembro.get(m.id) ?? [],
      equipamentoTexto: equipTxt,
      pixelAvatar,
      itens,
      magias,
      inventario: inventarioPorMembro.get(m.id) ?? [],
      grimorio: grimorioPorMembro.get(m.id) ?? [],
      acoesPadrao: [
        { nome: 'Ataque Corpo a Corpo', bonusAtaque: strMod + prof, formulaDano: `1d8${strMod >= 0 ? `+${strMod}` : strMod}` },
        { nome: 'Ataque à Distância', bonusAtaque: dexMod + prof, formulaDano: `1d6${dexMod >= 0 ? `+${dexMod}` : dexMod}` },
      ],
    };
  });

  const monstros = combatentes.filter((c) => c.tipo === 'MONSTRO').map(toCombatenteDto);
  const iniciativa = mesa.combateAtivo
    ? combatentes
        .filter((c) => c.tipo === 'MEMBRO' || c.tipo === 'FAMILIAR' || (c.tipo === 'MONSTRO' && c.posicionado))
        .map(toCombatenteDto)
    : [];

  const mapasRows = await prisma.mesaMapa.findMany({
    where: { mesaId },
    select: {
      id: true,
      nome: true,
      presetId: true,
      imagemMime: true,
      larguraCols: true,
      alturaRows: true,
      escalaMetros: true,
      gridVisivel: true,
      gridOpacidade: true,
      ativo: true,
      fogAtivo: true,
      fogOcultas: true,
      ultimoPing: true,
      marcadoresArea: true,
      objetos: true,
      escuroAtivo: true,
      imagemOffsetX: true,
      imagemOffsetY: true,
      imagemEscala: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  const mapasDto: MesaMapaResumoDto[] = mapasRows.map((mp) => ({
    id: mp.id,
    nome: mp.nome,
    presetId: mp.presetId,
    hasCustomImage: Boolean(mp.imagemMime),
    larguraCols: mp.larguraCols,
    alturaRows: mp.alturaRows,
    ativo: mp.ativo,
    updatedAt: mp.updatedAt,
  }));

  const ativoRow = mapasRows.find((mp) => mp.ativo) ?? null;
  let mapaAtivoDto: MesaMapaDetalheDto | null = null;

  if (ativoRow) {
    const posicoesRows = await prisma.mesaMapaPosicao.findMany({
      where: { mapaId: ativoRow.id },
      orderBy: { updatedAt: 'asc' },
    });
    const fogOcultas = parseFogOcultas(ativoRow.fogOcultas);
    const fogSet = ativoRow.fogAtivo ? new Set(fogOcultas) : null;
    const jogadorMembroId = isOwner
      ? null
      : (membros.find((m) => m.userId === userId)?.id ?? null);

    const combById = new Map(combatentes.map((c) => [c.id, c]));
    const posicoesDto: MapaPosicaoDto[] = posicoesRows
      .filter((p) => {
        const comb = combById.get(p.combatenteId);
        if (!comb) return false;
        if (!isOwner && !p.visivel) {
          return false;
        }
        if (!isOwner && fogSet) {
          const pertenceAoJogador =
            jogadorMembroId !== null &&
            comb.membroId === jogadorMembroId &&
            (comb.tipo === 'MEMBRO' || comb.tipo === 'FAMILIAR');
          if (!pertenceAoJogador && isPosicaoTotalmenteNaNevoa(p.col, p.row, p.tamanho, fogSet)) {
            return false;
          }
        }
        return true;
      })
      .map((p) => ({
        combatenteId: p.combatenteId,
        col: p.col,
        row: p.row,
        tamanho: p.tamanho,
        visivel: p.visivel,
      }));

    const todosObjetos = parseObjetosMapa(ativoRow.objetos);
    const objetosVisiveis = isOwner
      ? todosObjetos
      : todosObjetos.filter((obj) => {
          if (!obj.visivel) return false;
          if (fogSet && fogSet.has(`${obj.col},${obj.row}`)) return false;
          return true;
        });

    mapaAtivoDto = {
      id: ativoRow.id,
      nome: ativoRow.nome,
      presetId: ativoRow.presetId,
      hasCustomImage: Boolean(ativoRow.imagemMime),
      larguraCols: ativoRow.larguraCols,
      alturaRows: ativoRow.alturaRows,
      escalaMetros: ativoRow.escalaMetros,
      gridVisivel: ativoRow.gridVisivel,
      gridOpacidade: ativoRow.gridOpacidade,
      ativo: ativoRow.ativo,
      fogAtivo: ativoRow.fogAtivo,
      fogOcultas,
      ultimoPing: parseUltimoPing(ativoRow.ultimoPing),
      marcadoresArea: parseMarcadoresArea(ativoRow.marcadoresArea),
      objetos: objetosVisiveis,
      escuroAtivo: ativoRow.escuroAtivo,
      imagemOffsetX: ativoRow.imagemOffsetX,
      imagemOffsetY: ativoRow.imagemOffsetY,
      imagemEscala: ativoRow.imagemEscala,
      updatedAt: ativoRow.updatedAt,
      posicoes: posicoesDto,
    };
  }

  return {
    id: mesa.id,
    name: mesa.name,
    role: isOwner ? 'MESTRE' : 'JOGADOR',
    currentUserId: userId,
    combateAtivo: mesa.combateAtivo,
    rodada: mesa.rodada,
    turnoAtual: mesa.turnoAtual,
    membros: membrosDto,
    monstros,
    iniciativa,
    eventos: eventos.map((e) => ({ id: e.id, tipo: e.tipo, texto: e.texto, createdAt: e.createdAt })),
    mapas: mapasDto,
    mapaAtivo: mapaAtivoDto,
  };
}

export async function aplicarDanoCura(
  mesaId: string,
  userId: string,
  input: DanoCuraInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const ator = input.ator || 'Mestre';
  const motivoTxt = input.motivo ? ` (${input.motivo})` : '';

  if (input.alvoTipo === 'MEMBRO') {
    const membro = await prisma.membro.findFirst({
      where: { id: input.alvoId, mesaId },
      include: { sheet: true },
    });
    if (!membro) throw new AppError(404, 'Membro não encontrado');

    const stats = extractSheetStats(membro.sheet);
    const hpAtual = membro.hpAtual ?? stats.hpMax;
    let novoHp = hpAtual;
    let novoTemp = membro.hpTemp;
    let deathSucessos = membro.deathSavesSucessos;
    let deathFalhas = membro.deathSavesFalhas;
    const condicoes = parseCondicoes(membro.condicoes);

    if (input.tipo === 'hpTemp') {
      novoTemp = Math.max(novoTemp, input.valor);
      await addEvento(mesaId, 'cura', `${membro.sheet.name} recebeu ${novoTemp} de HP Temporário${motivoTxt}`);
    } else if (input.tipo === 'dano') {
      let restante = input.valor;
      if (novoTemp > 0) {
        const absorvido = Math.min(novoTemp, restante);
        novoTemp -= absorvido;
        restante -= absorvido;
      }
      novoHp = Math.max(0, hpAtual - restante);
      const danoTotal = (membro.hpTemp - novoTemp) + (hpAtual - novoHp);
      await addEvento(mesaId, 'dano', `${ator} causa ${danoTotal} de dano em ${membro.sheet.name}${motivoTxt}`);

      if (danoTotal > 0 && condicoes.includes('Concentrando') && novoHp > 0) {
        const cd = Math.max(10, Math.floor(danoTotal / 2));
        await addEvento(mesaId, 'alerta', `⚠️ ${membro.sheet.name} precisa testar Concentração (CD ${cd})`);
      }
      if (novoHp === 0 && hpAtual > 0) {
        await addEvento(mesaId, 'alerta', `💀 ${membro.sheet.name} caiu a 0 PV!`);
      }
    } else {
      novoHp = Math.min(stats.hpMax, hpAtual + input.valor);
      if (novoHp > 0) {
        deathSucessos = 0;
        deathFalhas = 0;
      }
      await addEvento(mesaId, 'cura', `${ator} cura ${novoHp - hpAtual} de ${membro.sheet.name}${motivoTxt}`);
    }

    await prisma.membro.update({
      where: { id: membro.id },
      data: {
        hpAtual: novoHp,
        hpTemp: novoTemp,
        deathSavesSucessos: deathSucessos,
        deathSavesFalhas: deathFalhas,
      },
    });
    await prisma.combatente.updateMany({
      where: { mesaId, membroId: membro.id, tipo: 'MEMBRO' },
      data: { hpAtual: novoHp, hpTemp: novoTemp },
    });
  } else {
    const comb = await prisma.combatente.findFirst({ where: { id: input.alvoId, mesaId } });
    if (!comb) throw new AppError(404, 'Combatente não encontrado');

    if (comb.tipo === 'MEMBRO' && comb.membroId) {
      return aplicarDanoCura(mesaId, userId, { ...input, alvoTipo: 'MEMBRO', alvoId: comb.membroId });
    }

    let novoHp = comb.hpAtual;
    let novoTemp = comb.hpTemp;
    const condicoes = parseCondicoes(comb.condicoes);

    if (input.tipo === 'hpTemp') {
      novoTemp = Math.max(novoTemp, input.valor);
      await addEvento(mesaId, 'cura', `${comb.nome} recebeu ${novoTemp} de HP Temporário${motivoTxt}`);
    } else if (input.tipo === 'dano') {
      let restante = input.valor;
      if (novoTemp > 0) {
        const absorvido = Math.min(novoTemp, restante);
        novoTemp -= absorvido;
        restante -= absorvido;
      }
      novoHp = Math.max(0, comb.hpAtual - restante);
      const danoTotal = (comb.hpTemp - novoTemp) + (comb.hpAtual - novoHp);
      await addEvento(mesaId, 'dano', `${ator} causa ${danoTotal} de dano em ${comb.nome}${motivoTxt}`);

      if (danoTotal > 0 && condicoes.includes('Concentrando') && novoHp > 0) {
        const cd = Math.max(10, Math.floor(danoTotal / 2));
        await addEvento(mesaId, 'alerta', `⚠️ ${comb.nome} precisa testar Concentração (CD ${cd})`);
      }
      if (novoHp === 0 && comb.hpAtual > 0) {
        await addEvento(mesaId, 'sistema', `${comb.nome} caiu — o mestre decide se remove do combate`);
      }
    } else {
      novoHp = Math.min(comb.hpMax, comb.hpAtual + input.valor);
      await addEvento(mesaId, 'cura', `${ator} cura ${novoHp - comb.hpAtual} de ${comb.nome}${motivoTxt}`);
    }

    await prisma.combatente.update({
      where: { id: comb.id },
      data: { hpAtual: novoHp, hpTemp: novoTemp },
    });
  }

  return getMesaAoVivo(mesaId, userId);
}

export async function toggleCondicao(
  mesaId: string,
  userId: string,
  input: ToggleCondicaoInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);

  if (input.alvoTipo === 'MEMBRO') {
    const membro = await prisma.membro.findFirst({ where: { id: input.alvoId, mesaId } });
    if (!membro) throw new AppError(404, 'Membro não encontrado');
    const atuais = parseCondicoes(membro.condicoes);
    const novas = atuais.includes(input.condicao)
      ? atuais.filter((c) => c !== input.condicao)
      : [...atuais, input.condicao];
    const json = JSON.stringify(novas);
    await prisma.membro.update({ where: { id: membro.id }, data: { condicoes: json } });
    await prisma.combatente.updateMany({
      where: { mesaId, membroId: membro.id, tipo: 'MEMBRO' },
      data: { condicoes: json },
    });
  } else {
    const comb = await prisma.combatente.findFirst({ where: { id: input.alvoId, mesaId } });
    if (!comb) throw new AppError(404, 'Combatente não encontrado');
    if (comb.tipo === 'MEMBRO' && comb.membroId) {
      return toggleCondicao(mesaId, userId, { ...input, alvoTipo: 'MEMBRO', alvoId: comb.membroId });
    }
    const atuais = parseCondicoes(comb.condicoes);
    const novas = atuais.includes(input.condicao)
      ? atuais.filter((c) => c !== input.condicao)
      : [...atuais, input.condicao];
    await prisma.combatente.update({ where: { id: comb.id }, data: { condicoes: JSON.stringify(novas) } });
  }

  return getMesaAoVivo(mesaId, userId);
}

export async function cycleDeathSave(
  mesaId: string,
  userId: string,
  input: DeathSaveInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const membro = await prisma.membro.findFirst({
    where: { id: input.membroId, mesaId },
    include: { sheet: true },
  });
  if (!membro) throw new AppError(404, 'Membro não encontrado');

  if (input.campo === 'sucessos') {
    const next = (membro.deathSavesSucessos + 1) % 4;
    await prisma.membro.update({ where: { id: membro.id }, data: { deathSavesSucessos: next } });
    if (next === 3) await addEvento(mesaId, 'cura', `✨ ${membro.sheet.name} estabilizou com 3 sucessos!`);
  } else {
    const next = (membro.deathSavesFalhas + 1) % 4;
    await prisma.membro.update({ where: { id: membro.id }, data: { deathSavesFalhas: next } });
    if (next === 3) await addEvento(mesaId, 'alerta', `☠️ ${membro.sheet.name} acumulou 3 falhas contra a morte!`);
  }

  return getMesaAoVivo(mesaId, userId);
}

export async function addMonstro(
  mesaId: string,
  userId: string,
  input: AddMonstroInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);

  let nome: string;
  let hpMax: number;
  let ca: number | null = null;
  let dex = 10;
  let sheetId: string | null = null;

  if ('sheetId' in input) {
    const sheet = await prisma.sheet.findUnique({ where: { id: input.sheetId } });
    if (!sheet || sheet.userId !== userId || sheet.kind !== 'MONSTRO') {
      throw new AppError(404, 'Ficha de monstro não encontrada');
    }
    const stats = extractSheetStats(sheet);
    nome = sheet.name;
    hpMax = stats.hpMax;
    ca = stats.ca;
    dex = stats.dex;
    sheetId = sheet.id;
  } else {
    nome = input.nome;
    hpMax = input.hpMax;
    ca = input.ca ?? null;
    dex = input.dex ?? 10;
  }

  const existentes = await prisma.combatente.count({
    where: { mesaId, tipo: 'MONSTRO', nome: { startsWith: nome } },
  });
  const nomeFinal = existentes > 0 ? `${nome} #${existentes + 1}` : nome;

  await prisma.combatente.create({
    data: {
      mesaId,
      tipo: 'MONSTRO',
      sheetId,
      nome: nomeFinal,
      hpMax,
      hpAtual: hpMax,
      ca,
      dex,
      posicionado: false,
    },
  });

  await addEvento(mesaId, 'sistema', `${nomeFinal} adicionado ao bestiário da mesa`);
  return getMesaAoVivo(mesaId, userId);
}

export async function toggleMonstroPosicionado(
  mesaId: string,
  userId: string,
  combatenteId: string,
  input: PatchMonstroInput,
): Promise<MesaAoVivoDto> {
  const mesa = await requireMesaOwner(mesaId, userId);
  const monstro = await prisma.combatente.findFirst({
    where: { id: combatenteId, mesaId, tipo: 'MONSTRO' },
  });
  if (!monstro) throw new AppError(404, 'Monstro não encontrado na mesa');

  if (monstro.posicionado === input.posicionado) {
    return getMesaAoVivo(mesaId, userId);
  }

  if (mesa.combateAtivo) {
    if (input.posicionado) {
      const ini = 1 + Math.floor(Math.random() * 20) + Math.floor((monstro.dex - 10) / 2);
      await prisma.combatente.update({
        where: { id: monstro.id },
        data: { posicionado: true, iniciativa: ini },
      });
      await reordenarIniciativaPreservandoTurno(mesaId);
      await addEvento(mesaId, 'sistema', `${monstro.nome} entrou na iniciativa com ${ini}`);
    } else {
      await reajustarTurnoAposRemocao(mesaId, monstro.id);
      await prisma.combatente.update({
        where: { id: monstro.id },
        data: { posicionado: false },
      });
      await addEvento(mesaId, 'sistema', `${monstro.nome} saiu da ordem de iniciativa`);
    }
  } else {
    await prisma.combatente.update({
      where: { id: monstro.id },
      data: { posicionado: input.posicionado },
    });
    await addEvento(
      mesaId,
      'sistema',
      input.posicionado ? `${monstro.nome} foi posicionado na mesa` : `${monstro.nome} saiu de cena`,
    );
  }

  return getMesaAoVivo(mesaId, userId);
}

export async function removeMonstro(
  mesaId: string,
  userId: string,
  combatenteId: string,
): Promise<MesaAoVivoDto> {
  const mesa = await requireMesaOwner(mesaId, userId);
  const monstro = await prisma.combatente.findFirst({
    where: { id: combatenteId, mesaId, tipo: 'MONSTRO' },
  });
  if (!monstro) throw new AppError(404, 'Monstro não encontrado na mesa');

  if (mesa.combateAtivo && monstro.posicionado) {
    await reajustarTurnoAposRemocao(mesaId, monstro.id);
  }
  await prisma.combatente.delete({ where: { id: monstro.id } });
  await addEvento(mesaId, 'sistema', `${monstro.nome} saiu do campo de batalha`);

  return getMesaAoVivo(mesaId, userId);
}

async function reordenarIniciativaPreservandoTurno(mesaId: string): Promise<void> {
  const mesa = await prisma.mesa.findUnique({ where: { id: mesaId } });
  if (!mesa || !mesa.combateAtivo) return;

  const atuais = await prisma.combatente.findMany({
    where: {
      mesaId,
      OR: [{ tipo: 'MEMBRO' }, { tipo: 'FAMILIAR' }, { tipo: 'MONSTRO', posicionado: true }],
    },
    orderBy: [{ ordem: 'asc' }, { createdAt: 'asc' }],
  });

  const quemEra = atuais[mesa.turnoAtual]?.id ?? null;
  const ordenados = [...atuais].sort((a, b) => b.iniciativa - a.iniciativa);

  for (let i = 0; i < ordenados.length; i++) {
    await prisma.combatente.update({ where: { id: ordenados[i].id }, data: { ordem: i } });
  }

  const novoIdx = quemEra ? ordenados.findIndex((c) => c.id === quemEra) : 0;
  await prisma.mesa.update({
    where: { id: mesaId },
    data: { turnoAtual: novoIdx >= 0 ? novoIdx : 0 },
  });
}

export async function rolarIniciativa(mesaId: string, userId: string): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  await syncFamiliaresAndMembers(mesaId);

  const membros = await prisma.membro.findMany({
    where: { mesaId },
    include: { sheet: true },
  });

  for (const m of membros) {
    const stats = extractSheetStats(m.sheet);
    const existing = await prisma.combatente.findFirst({
      where: { mesaId, tipo: 'MEMBRO', membroId: m.id },
    });
    if (!existing) {
      await prisma.combatente.create({
        data: {
          mesaId,
          tipo: 'MEMBRO',
          membroId: m.id,
          sheetId: m.sheetId,
          nome: m.sheet.name,
          hpMax: stats.hpMax,
          hpAtual: m.hpAtual ?? stats.hpMax,
          hpTemp: m.hpTemp,
          ca: stats.ca,
          dex: stats.dex,
          condicoes: m.condicoes,
          posicionado: true,
        },
      });
    }
  }

  const combatentes = await prisma.combatente.findMany({
    where: {
      mesaId,
      OR: [{ tipo: 'MEMBRO' }, { tipo: 'FAMILIAR' }, { tipo: 'MONSTRO', posicionado: true }],
    },
  });

  if (combatentes.length === 0) {
    throw new AppError(400, 'Não há combatentes para rolar iniciativa');
  }

  const rolados = combatentes
    .map((c) => ({
      id: c.id,
      iniciativa: 1 + Math.floor(Math.random() * 20) + Math.floor((c.dex - 10) / 2),
    }))
    .sort((a, b) => b.iniciativa - a.iniciativa);

  for (let i = 0; i < rolados.length; i++) {
    await prisma.combatente.update({
      where: { id: rolados[i].id },
      data: { iniciativa: rolados[i].iniciativa, ordem: i },
    });
  }

  await prisma.mesa.update({
    where: { id: mesaId },
    data: { combateAtivo: true, rodada: 1, turnoAtual: 0 },
  });

  await addEvento(mesaId, 'sistema', `Iniciativa rolada (${rolados.length} combatentes)`);
  return getMesaAoVivo(mesaId, userId);
}

export async function iniciarIniciativaManual(mesaId: string, userId: string): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  await syncFamiliaresAndMembers(mesaId);

  const combatentes = await prisma.combatente.findMany({
    where: {
      mesaId,
      OR: [{ tipo: 'MEMBRO' }, { tipo: 'FAMILIAR' }, { tipo: 'MONSTRO', posicionado: true }],
    },
    orderBy: [{ iniciativa: 'desc' }, { dex: 'desc' }, { createdAt: 'asc' }],
  });

  if (combatentes.length === 0) {
    throw new AppError(400, 'Não há combatentes para iniciar iniciativa');
  }

  for (let i = 0; i < combatentes.length; i++) {
    await prisma.combatente.update({
      where: { id: combatentes[i].id },
      data: { ordem: i },
    });
  }

  await prisma.mesa.update({
    where: { id: mesaId },
    data: { combateAtivo: true, rodada: 1, turnoAtual: 0 },
  });

  await addEvento(mesaId, 'sistema', `Iniciativa iniciada manualmente (${combatentes.length} combatentes)`);
  return getMesaAoVivo(mesaId, userId);
}

export async function editarIniciativa(
  mesaId: string,
  userId: string,
  combatenteId: string,
  input: EditIniciativaInput,
): Promise<MesaAoVivoDto> {
  const mesa = await requireMesaOwner(mesaId, userId);

  const comb = await prisma.combatente.findFirst({ where: { id: combatenteId, mesaId } });
  if (!comb) throw new AppError(404, 'Combatente não encontrado');

  await prisma.combatente.update({
    where: { id: comb.id },
    data: { iniciativa: input.iniciativa },
  });

  if (mesa.combateAtivo) {
    await reordenarIniciativaPreservandoTurno(mesaId);
    await addEvento(mesaId, 'sistema', `Iniciativa de ${comb.nome} ajustada para ${input.iniciativa}`);
  } else {
    emitMesaUpdate(mesaId);
  }

  return getMesaAoVivo(mesaId, userId);
}

export async function proximoTurno(mesaId: string, userId: string): Promise<MesaAoVivoDto> {
  const mesa = await requireMesaOwner(mesaId, userId);
  if (!mesa.combateAtivo) {
    throw new AppError(400, 'Não há iniciativa em andamento');
  }

  const ordem = await prisma.combatente.findMany({
    where: {
      mesaId,
      OR: [{ tipo: 'MEMBRO' }, { tipo: 'FAMILIAR' }, { tipo: 'MONSTRO', posicionado: true }],
    },
    orderBy: [{ ordem: 'asc' }, { createdAt: 'asc' }],
  });

  if (ordem.length === 0) {
    await prisma.mesa.update({ where: { id: mesaId }, data: { combateAtivo: false, turnoAtual: 0, rodada: 1 } });
    return getMesaAoVivo(mesaId, userId);
  }

  let proximo = mesa.turnoAtual + 1;
  let novaRodada = mesa.rodada;
  if (proximo >= ordem.length) {
    proximo = 0;
    novaRodada += 1;
    await addEvento(mesaId, 'sistema', `— Rodada ${novaRodada} —`);
  }

  await prisma.mesa.update({
    where: { id: mesaId },
    data: { turnoAtual: proximo, rodada: novaRodada },
  });
  emitMesaUpdate(mesaId);

  return getMesaAoVivo(mesaId, userId);
}

export async function encerrarIniciativa(mesaId: string, userId: string): Promise<MesaAoVivoDto> {
  const mesa = await requireMesaOwner(mesaId, userId);
  if (!mesa.combateAtivo) {
    throw new AppError(400, 'Não há iniciativa em andamento');
  }

  await prisma.mesa.update({
    where: { id: mesaId },
    data: { combateAtivo: false, rodada: 1, turnoAtual: 0 },
  });
  await prisma.combatente.updateMany({
    where: { mesaId, tipo: 'MONSTRO' },
    data: { posicionado: false },
  });
  await addEvento(mesaId, 'sistema', 'O mestre encerrou a iniciativa: os posicionados saem de cena, PVs ficam como estão');

  return getMesaAoVivo(mesaId, userId);
}

export async function aplicarDescanso(
  mesaId: string,
  userId: string,
  input: DescansoInput,
): Promise<MesaAoVivoDto> {
  const mesa = await requireMesaOwner(mesaId, userId);
  if (mesa.combateAtivo) {
    throw new AppError(400, 'Não é possível descansar com iniciativa ativa. Encerre a iniciativa primeiro.');
  }

  if (input.tipo === 'CURTO') {
    const curtos = await prisma.mesaRecurso.findMany({ where: { mesaId, descanso: 'CURTO' } });
    for (const r of curtos) {
      await prisma.mesaRecurso.update({ where: { id: r.id }, data: { atual: r.max } });
    }
    await addEvento(mesaId, 'sistema', 'Descanso curto registrado (recursos de descanso curto restaurados)');
    return getMesaAoVivo(mesaId, userId);
  }

  const todosRecursos = await prisma.mesaRecurso.findMany({ where: { mesaId } });
  for (const r of todosRecursos) {
    await prisma.mesaRecurso.update({ where: { id: r.id }, data: { atual: r.max } });
  }

  const membros = await prisma.membro.findMany({
    where: { mesaId },
    include: { sheet: true },
  });

  for (const m of membros) {
    const stats = extractSheetStats(m.sheet);
    await prisma.membro.update({
      where: { id: m.id },
      data: {
        hpAtual: stats.hpMax,
        hpTemp: 0,
        condicoes: '[]',
        deathSavesSucessos: 0,
        deathSavesFalhas: 0,
      },
    });
  }

  const combatentes = await prisma.combatente.findMany({ where: { mesaId } });
  for (const c of combatentes) {
    if (c.tipo === 'MONSTRO') {
      await prisma.combatente.update({ where: { id: c.id }, data: { posicionado: false } });
    } else {
      await prisma.combatente.update({
        where: { id: c.id },
        data: { hpAtual: c.hpMax, hpTemp: 0, condicoes: '[]' },
      });
    }
  }

  await addEvento(mesaId, 'sistema', 'Descanso longo: todos recuperaram PV máximos; criaturas da cena saíram de combate.');
  return getMesaAoVivo(mesaId, userId);
}

export async function createRecurso(
  mesaId: string,
  userId: string,
  input: CreateRecursoInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const membro = await prisma.membro.findFirst({ where: { id: input.membroId, mesaId } });
  if (!membro) throw new AppError(404, 'Membro não encontrado');

  await prisma.mesaRecurso.create({
    data: {
      mesaId,
      membroId: membro.id,
      nome: input.nome,
      atual: input.max,
      max: input.max,
      descanso: input.descanso,
    },
  });
  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function updateRecurso(
  mesaId: string,
  userId: string,
  recursoId: string,
  input: PatchRecursoInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const rec: MesaRecurso | null = await prisma.mesaRecurso.findFirst({
    where: { id: recursoId, mesaId },
  });
  if (!rec) throw new AppError(404, 'Recurso não encontrado');

  let novoAtual = rec.atual;
  if (typeof input.atual === 'number') {
    novoAtual = Math.min(rec.max, Math.max(0, input.atual));
  } else if (typeof input.delta === 'number') {
    novoAtual = Math.min(rec.max, Math.max(0, rec.atual + input.delta));
  }

  await prisma.mesaRecurso.update({ where: { id: rec.id }, data: { atual: novoAtual } });
  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function deleteRecurso(
  mesaId: string,
  userId: string,
  recursoId: string,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const rec = await prisma.mesaRecurso.findFirst({ where: { id: recursoId, mesaId } });
  if (!rec) throw new AppError(404, 'Recurso não encontrado');

  await prisma.mesaRecurso.delete({ where: { id: rec.id } });
  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function atacar(
  mesaId: string,
  userId: string,
  input: AtacarInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);

  let alvoNome = '';
  let alvoCa: number | null = null;
  if (input.alvoTipo === 'MEMBRO') {
    const m = await prisma.membro.findFirst({
      where: { id: input.alvoId, mesaId },
      include: { sheet: true },
    });
    if (!m) throw new AppError(404, 'Membro não encontrado');
    alvoNome = m.sheet.name;
    alvoCa = extractSheetStats(m.sheet).ca;
  } else {
    const c = await prisma.combatente.findFirst({ where: { id: input.alvoId, mesaId } });
    if (!c) throw new AppError(404, 'Combatente não encontrado');
    alvoNome = c.nome;
    alvoCa = c.ca;
  }

  const atk = rollD20(input.bonusAtaque);
  let dmgTotal = 0;
  let dmgFormula = input.formulaDano;
  try {
    const dmg = parseAndRollDice(input.formulaDano, atk.critico);
    dmgTotal = dmg.total;
    dmgFormula = dmg.formula;
  } catch (err) {
    throw new AppError(400, (err as Error).message);
  }

  const acertou = atk.critico || (!atk.falhaCritica && (alvoCa === null || atk.total >= alvoCa));
  const tagCrit = atk.critico ? 'CRÍTICO! ' : atk.falhaCritica ? 'FALHA CRÍTICA! ' : '';
  const caTxt = alvoCa !== null ? ` vs CA ${alvoCa}` : '';

  if (acertou) {
    await addEvento(
      mesaId,
      'sistema',
      `⚔️ ${input.atorNome} ataca ${alvoNome} (${input.nomeAtaque}): ${tagCrit}${atk.total} (d20=${atk.d20})${caTxt} — Acerto! ${dmgTotal} de dano (${dmgFormula})`,
    );
    if (input.aplicarDano && dmgTotal > 0) {
      return aplicarDanoCura(mesaId, userId, {
        alvoTipo: input.alvoTipo,
        alvoId: input.alvoId,
        tipo: 'dano',
        valor: dmgTotal,
        ator: input.atorNome,
        motivo: input.nomeAtaque,
      });
    }
  } else {
    await addEvento(
      mesaId,
      'sistema',
      `⚔️ ${input.atorNome} ataca ${alvoNome} (${input.nomeAtaque}): ${tagCrit}${atk.total} (d20=${atk.d20})${caTxt} — Errou!`,
    );
  }

  return getMesaAoVivo(mesaId, userId);
}

async function requireOwnerOrSelfMember(mesaId: string, userId: string, membroId: string) {
  const mesa = await findMesaOrThrow(mesaId);
  const membro = await prisma.membro.findFirst({
    where: { id: membroId, mesaId },
    include: { sheet: true },
  });
  if (!membro) {
    throw new AppError(404, 'Membro não encontrado');
  }
  if (mesa.ownerId !== userId && membro.userId !== userId) {
    throw new AppError(403, 'Apenas o mestre ou o dono do personagem pode gerenciar isso');
  }
  return { mesa, membro };
}

async function findAccessibleMesaSheet(
  sheetId: string,
  kind: 'ITEM' | 'MAGIA',
  allowedUserIds: string[],
  notFoundMessage: string,
): Promise<Sheet> {
  const sheet = await prisma.sheet.findUnique({ where: { id: sheetId } });
  if (!sheet || sheet.kind !== kind || !allowedUserIds.includes(sheet.userId)) {
    throw new AppError(404, notFoundMessage);
  }
  return sheet;
}

export async function assertMesaParticipant(mesaId: string, userId: string): Promise<void> {
  const mesa = await findMesaOrThrow(mesaId);
  if (mesa.ownerId === userId) {
    return;
  }
  const isMember = await prisma.membro.findUnique({
    where: { mesaId_userId: { mesaId, userId } },
  });
  if (!isMember) {
    throw new AppError(404, 'Mesa não encontrada');
  }
}

export async function addMembroItem(
  mesaId: string,
  userId: string,
  input: CreateItemInput,
): Promise<MesaAoVivoDto> {
  const { mesa, membro } = await requireOwnerOrSelfMember(mesaId, userId, input.membroId);

  let nome = input.nome;
  let tipo = input.tipo ?? 'Item';
  let sintonizado = input.sintonizado ?? false;
  let notas = input.notas ?? null;

  if (input.sheetId) {
    const sheet = await findAccessibleMesaSheet(
      input.sheetId,
      'ITEM',
      [userId, membro.userId, mesa.ownerId],
      'Ficha de item não encontrada',
    );
    nome = nome ?? sheet.name;
    try {
      const v = JSON.parse(sheet.values) as Record<string, unknown>;
      if (!input.tipo && typeof v.itemType === 'string' && v.itemType.trim()) tipo = v.itemType;
      if (input.sintonizado === undefined && typeof v.attunement === 'boolean') sintonizado = v.attunement;
      if (input.notas === undefined && typeof v.notes === 'string') notas = v.notes;
    } catch {
      // ignore
    }
  }

  if (!nome) {
    throw new AppError(400, 'Nome do item é obrigatório');
  }

  await prisma.membroItem.create({
    data: {
      mesaId,
      membroId: input.membroId,
      sheetId: input.sheetId ?? null,
      nome,
      tipo,
      quantidade: input.quantidade ?? 1,
      equipado: input.equipado ?? false,
      sintonizado,
      notas,
    },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function updateMembroItem(
  mesaId: string,
  userId: string,
  itemId: string,
  input: PatchItemInput,
): Promise<MesaAoVivoDto> {
  const item = await prisma.membroItem.findFirst({ where: { id: itemId, mesaId } });
  if (!item) throw new AppError(404, 'Item não encontrado');
  await requireOwnerOrSelfMember(mesaId, userId, item.membroId);

  let novaQtd = item.quantidade;
  if (typeof input.quantidade === 'number') {
    novaQtd = input.quantidade;
  } else if (typeof input.delta === 'number') {
    novaQtd = Math.max(0, item.quantidade + input.delta);
  }

  if (novaQtd === 0) {
    await prisma.membroItem.delete({ where: { id: item.id } });
  } else {
    await prisma.membroItem.update({
      where: { id: item.id },
      data: {
        quantidade: novaQtd,
        equipado: input.equipado ?? item.equipado,
        sintonizado: input.sintonizado ?? item.sintonizado,
        notas: input.notas !== undefined ? input.notas : item.notas,
      },
    });
  }

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function deleteMembroItem(
  mesaId: string,
  userId: string,
  itemId: string,
): Promise<MesaAoVivoDto> {
  const item = await prisma.membroItem.findFirst({ where: { id: itemId, mesaId } });
  if (!item) throw new AppError(404, 'Item não encontrado');
  await requireOwnerOrSelfMember(mesaId, userId, item.membroId);

  await prisma.membroItem.delete({ where: { id: item.id } });
  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function addMembroMagia(
  mesaId: string,
  userId: string,
  input: CreateMagiaInput,
): Promise<MesaAoVivoDto> {
  const { mesa, membro } = await requireOwnerOrSelfMember(mesaId, userId, input.membroId);

  let nome = input.nome;
  let nivel = input.nivel ?? 0;
  let escola = input.escola ?? 'Evocação';
  let alcance = input.alcance ?? null;
  let descricao = input.descricao ?? null;

  if (input.sheetId) {
    const sheet = await findAccessibleMesaSheet(
      input.sheetId,
      'MAGIA',
      [userId, membro.userId, mesa.ownerId],
      'Ficha de magia não encontrada',
    );
    nome = nome ?? sheet.name;
    try {
      const v = JSON.parse(sheet.values) as Record<string, unknown>;
      if (input.nivel === undefined && typeof v.level === 'number') nivel = v.level;
      if (!input.escola && typeof v.school === 'string' && v.school.trim()) escola = v.school;
      if (input.alcance === undefined && typeof v.rangeArea === 'string') alcance = v.rangeArea;
      if (input.descricao === undefined && typeof v.description === 'string') descricao = v.description;
    } catch {
      // ignore
    }
  }

  if (!nome) {
    throw new AppError(400, 'Nome da magia é obrigatório');
  }

  await prisma.membroMagia.create({
    data: {
      mesaId,
      membroId: input.membroId,
      sheetId: input.sheetId ?? null,
      nome,
      nivel,
      escola,
      preparada: input.preparada ?? true,
      alcance,
      descricao,
    },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function updateMembroMagia(
  mesaId: string,
  userId: string,
  magiaId: string,
  input: PatchMagiaInput,
): Promise<MesaAoVivoDto> {
  const magia = await prisma.membroMagia.findFirst({ where: { id: magiaId, mesaId } });
  if (!magia) throw new AppError(404, 'Magia não encontrada');
  const { membro } = await requireOwnerOrSelfMember(mesaId, userId, magia.membroId);

  if (typeof input.preparada === 'boolean') {
    await prisma.membroMagia.update({
      where: { id: magia.id },
      data: { preparada: input.preparada },
    });
  }

  if (input.lancar) {
    const nivelTxt = magia.nivel === 0 ? 'Truque' : `${magia.nivel}º círculo`;
    await addEvento(mesaId, 'sistema', `✨ ${membro.sheet.name} lançou ${magia.nome} (${nivelTxt})`);
  } else {
    emitMesaUpdate(mesaId);
  }

  return getMesaAoVivo(mesaId, userId);
}

export async function deleteMembroMagia(
  mesaId: string,
  userId: string,
  magiaId: string,
): Promise<MesaAoVivoDto> {
  const magia = await prisma.membroMagia.findFirst({ where: { id: magiaId, mesaId } });
  if (!magia) throw new AppError(404, 'Magia não encontrada');
  await requireOwnerOrSelfMember(mesaId, userId, magia.membroId);

  await prisma.membroMagia.delete({ where: { id: magia.id } });
  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

async function autoPosicionarAliadosNoMapa(
  mesaId: string,
  mapaId: string,
  larguraCols: number,
  alturaRows: number,
): Promise<void> {
  await syncFamiliaresAndMembers(mesaId);

  const aliados = await prisma.combatente.findMany({
    where: { mesaId, tipo: { in: ['MEMBRO', 'FAMILIAR'] } },
    orderBy: { createdAt: 'asc' },
  });

  const existentes = await prisma.mesaMapaPosicao.findMany({
    where: { mapaId },
  });

  const jaPosicionados = new Set(existentes.map((p) => p.combatenteId));
  const ocupadas = new Set<string>();
  for (const p of existentes) {
    for (let dx = 0; dx < p.tamanho; dx++) {
      for (let dy = 0; dy < p.tamanho; dy++) {
        ocupadas.add(`${p.col + dx},${p.row + dy}`);
      }
    }
  }

  const startRow = Math.min(alturaRows - 1, Math.max(0, Math.floor(alturaRows / 2)));

  for (const aliado of aliados) {
    if (jaPosicionados.has(aliado.id)) continue;

    let chosenCol = 0;
    let chosenRow = startRow;
    let found = false;

    for (let rOffset = 0; rOffset < alturaRows && !found; rOffset++) {
      const candidateRows =
        rOffset === 0
          ? [startRow]
          : [startRow + rOffset, startRow - rOffset].filter((r) => r >= 0 && r < alturaRows);
      for (const r of candidateRows) {
        for (let c = 1; c < larguraCols; c++) {
          const key = `${c},${r}`;
          if (!ocupadas.has(key)) {
            chosenCol = c;
            chosenRow = r;
            found = true;
            break;
          }
        }
        if (found) break;
      }
    }

    if (!found) {
      for (let r = 0; r < alturaRows && !found; r++) {
        for (let c = 0; c < larguraCols; c++) {
          if (!ocupadas.has(`${c},${r}`)) {
            chosenCol = c;
            chosenRow = r;
            found = true;
            break;
          }
        }
      }
    }

    ocupadas.add(`${chosenCol},${chosenRow}`);
    await prisma.mesaMapaPosicao.create({
      data: {
        mapaId,
        combatenteId: aliado.id,
        col: chosenCol,
        row: chosenRow,
        tamanho: 1,
        visivel: true,
      },
    });
  }
}

export async function createMapa(
  mesaId: string,
  userId: string,
  input: CreateMapaInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);

  const totalExistentes = await prisma.mesaMapa.count({ where: { mesaId } });
  const deveAtivar = input.ativar || totalExistentes === 0;

  if (deveAtivar) {
    await prisma.mesaMapa.updateMany({
      where: { mesaId, ativo: true },
      data: { ativo: false },
    });
  }

  const created = await prisma.mesaMapa.create({
    data: {
      mesaId,
      nome: input.nome,
      presetId: input.presetId ?? 'preset_tavern',
      larguraCols: input.larguraCols,
      alturaRows: input.alturaRows,
      escalaMetros: input.escalaMetros,
      gridVisivel: input.gridVisivel,
      gridOpacidade: input.gridOpacidade,
      ativo: deveAtivar,
    },
  });

  if (deveAtivar) {
    await autoPosicionarAliadosNoMapa(mesaId, created.id, created.larguraCols, created.alturaRows);
  }

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function updateMapa(
  mesaId: string,
  userId: string,
  mapaId: string,
  input: PatchMapaInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  const novaLargura = input.larguraCols ?? mapa.larguraCols;
  const novaAltura = input.alturaRows ?? mapa.alturaRows;
  const mudouParaPreset = typeof input.presetId === 'string' && input.presetId.trim().length > 0;

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: {
      ...(input.nome !== undefined ? { nome: input.nome } : {}),
      ...(input.presetId !== undefined ? { presetId: input.presetId } : {}),
      ...(mudouParaPreset ? { imagemData: null, imagemMime: null } : {}),
      ...(input.larguraCols !== undefined ? { larguraCols: novaLargura } : {}),
      ...(input.alturaRows !== undefined ? { alturaRows: novaAltura } : {}),
      ...(input.escalaMetros !== undefined ? { escalaMetros: input.escalaMetros } : {}),
      ...(input.gridVisivel !== undefined ? { gridVisivel: input.gridVisivel } : {}),
      ...(input.gridOpacidade !== undefined ? { gridOpacidade: input.gridOpacidade } : {}),
      ...(input.escuroAtivo !== undefined ? { escuroAtivo: input.escuroAtivo } : {}),
      ...(input.imagemOffsetX !== undefined ? { imagemOffsetX: input.imagemOffsetX } : {}),
      ...(input.imagemOffsetY !== undefined ? { imagemOffsetY: input.imagemOffsetY } : {}),
      ...(input.imagemEscala !== undefined ? { imagemEscala: input.imagemEscala } : {}),
    },
  });

  if (novaLargura < mapa.larguraCols || novaAltura < mapa.alturaRows) {
    const posicoes = await prisma.mesaMapaPosicao.findMany({ where: { mapaId: mapa.id } });
    for (const p of posicoes) {
      const maxCol = Math.max(0, novaLargura - p.tamanho);
      const maxRow = Math.max(0, novaAltura - p.tamanho);
      if (p.col > maxCol || p.row > maxRow) {
        await prisma.mesaMapaPosicao.update({
          where: { id: p.id },
          data: {
            col: Math.min(p.col, maxCol),
            row: Math.min(p.row, maxRow),
          },
        });
      }
    }
  }

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

function isValidImageBuffer(buf: Buffer, mime: string): boolean {
  if (mime === 'image/png') {
    return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === 'image/jpeg') {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/webp') {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export async function uploadMapaImagem(
  mesaId: string,
  userId: string,
  mapaId: string,
  input: UploadMapaImagemInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  const match = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(input.dataUrl);
  if (!match) {
    throw new AppError(400, 'Formato de imagem inválido');
  }

  const [, mime, base64Payload] = match;
  const buffer = Buffer.from(base64Payload, 'base64');
  if (buffer.length === 0 || buffer.length > 2_621_440 || !isValidImageBuffer(buffer, mime)) {
    throw new AppError(400, 'Arquivo de imagem inválido ou acima do limite permitido');
  }

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: {
      imagemData: base64Payload,
      imagemMime: mime,
      presetId: null,
    },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function getMapaImagem(
  mesaId: string,
  userId: string,
  mapaId: string,
): Promise<{ buffer: Buffer; mime: string }> {
  await assertMesaParticipant(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({
    where: { id: mapaId, mesaId },
    select: { imagemData: true, imagemMime: true },
  });
  if (!mapa || !mapa.imagemData || !mapa.imagemMime) {
    throw new AppError(404, 'Imagem do mapa não encontrada');
  }
  return {
    buffer: Buffer.from(mapa.imagemData, 'base64'),
    mime: mapa.imagemMime,
  };
}

export async function ativarMapa(
  mesaId: string,
  userId: string,
  mapaId: string,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  await prisma.$transaction([
    prisma.mesaMapa.updateMany({ where: { mesaId, ativo: true }, data: { ativo: false } }),
    prisma.mesaMapa.update({ where: { id: mapa.id }, data: { ativo: true } }),
  ]);

  await autoPosicionarAliadosNoMapa(mesaId, mapa.id, mapa.larguraCols, mapa.alturaRows);
  await addEvento(mesaId, 'sistema', `🗺️ Mapa ativo: ${mapa.nome}`);
  return getMesaAoVivo(mesaId, userId);
}

export async function deleteMapa(
  mesaId: string,
  userId: string,
  mapaId: string,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  await prisma.mesaMapa.delete({ where: { id: mapa.id } });

  if (mapa.ativo) {
    const proximo = await prisma.mesaMapa.findFirst({
      where: { mesaId },
      orderBy: { updatedAt: 'desc' },
    });
    if (proximo) {
      await prisma.mesaMapa.update({ where: { id: proximo.id }, data: { ativo: true } });
      await autoPosicionarAliadosNoMapa(mesaId, proximo.id, proximo.larguraCols, proximo.alturaRows);
    }
  }

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function upsertMapaPosicao(
  mesaId: string,
  userId: string,
  mapaId: string,
  combatenteId: string,
  input: UpsertMapaPosicaoInput,
): Promise<MesaAoVivoDto> {
  const mesa = await findMesaOrThrow(mesaId);
  const isOwner = mesa.ownerId === userId;
  const membroJogador = isOwner
    ? null
    : await prisma.membro.findUnique({ where: { mesaId_userId: { mesaId, userId } } });

  if (!isOwner && !membroJogador) {
    throw new AppError(404, 'Mesa não encontrada');
  }

  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  const combatente = await prisma.combatente.findFirst({ where: { id: combatenteId, mesaId } });
  if (!combatente) {
    throw new AppError(404, 'Combatente não encontrado');
  }

  const existing = await prisma.mesaMapaPosicao.findUnique({
    where: { mapaId_combatenteId: { mapaId: mapa.id, combatenteId: combatente.id } },
  });

  if (!isOwner) {
    if (!mapa.ativo) {
      throw new AppError(403, 'Apenas o mapa ativo pode ser movimentado');
    }
    const pertenceAoJogador =
      combatente.membroId === membroJogador!.id &&
      (combatente.tipo === 'MEMBRO' || combatente.tipo === 'FAMILIAR');
    if (!pertenceAoJogador) {
      throw new AppError(403, 'Você só pode mover seu próprio personagem ou familiar');
    }
    if (input.tamanho !== undefined || input.visivel !== undefined) {
      throw new AppError(403, 'Apenas o mestre pode alterar tamanho ou visibilidade no mapa');
    }
    if (existing && !existing.visivel) {
      throw new AppError(403, 'Combatente oculto no mapa');
    }
  }

  const tamanho = isOwner ? (input.tamanho ?? existing?.tamanho ?? 1) : (existing?.tamanho ?? 1);
  const visivel = isOwner ? (input.visivel ?? existing?.visivel ?? true) : (existing?.visivel ?? true);

  const maxCol = Math.max(0, mapa.larguraCols - tamanho);
  const maxRow = Math.max(0, mapa.alturaRows - tamanho);
  if (input.col > maxCol || input.row > maxRow) {
    throw new AppError(400, 'Posição fora dos limites do mapa');
  }

  await prisma.mesaMapaPosicao.upsert({
    where: { mapaId_combatenteId: { mapaId: mapa.id, combatenteId: combatente.id } },
    create: {
      mapaId: mapa.id,
      combatenteId: combatente.id,
      col: input.col,
      row: input.row,
      tamanho,
      visivel,
    },
    update: {
      col: input.col,
      row: input.row,
      tamanho,
      visivel,
    },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function removeMapaPosicao(
  mesaId: string,
  userId: string,
  mapaId: string,
  combatenteId: string,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  await prisma.mesaMapaPosicao.deleteMany({
    where: { mapaId: mapa.id, combatenteId },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function updateMembroPixelAvatar(
  mesaId: string,
  userId: string,
  membroId: string,
  input: UpdateMembroPixelAvatarInput,
): Promise<MesaAoVivoDto> {
  const { membro } = await requireOwnerOrSelfMember(mesaId, userId, membroId);

  let currentValues: Record<string, unknown> = {};
  try {
    currentValues = JSON.parse(membro.sheet.values) as Record<string, unknown>;
  } catch {
    currentValues = {};
  }

  const nextValues = {
    ...currentValues,
    pixelAvatar: input.pixelAvatar,
  };

  await prisma.sheet.update({
    where: { id: membro.sheetId },
    data: { values: JSON.stringify(nextValues) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

function parseFogOcultas(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

function parseUltimoPing(raw?: string | null): MapaPingDto | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<MapaPingDto>;
    if (
      typeof parsed.col === 'number' &&
      typeof parsed.row === 'number' &&
      typeof parsed.autorNome === 'string' &&
      typeof parsed.cor === 'string' &&
      typeof parsed.timestamp === 'number'
    ) {
      return parsed as MapaPingDto;
    }
    return null;
  } catch {
    return null;
  }
}

function parseMarcadoresArea(raw?: string | null): MapaAreaDto[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MapaAreaDto[]) : [];
  } catch {
    return [];
  }
}

function isPosicaoTotalmenteNaNevoa(
  col: number,
  row: number,
  tamanho: number,
  fogSet: Set<string>,
): boolean {
  for (let dx = 0; dx < tamanho; dx++) {
    for (let dy = 0; dy < tamanho; dy++) {
      if (!fogSet.has(`${col + dx},${row + dy}`)) {
        return false;
      }
    }
  }
  return true;
}

export async function updateMapaFog(
  mesaId: string,
  userId: string,
  mapaId: string,
  input: UpdateMapaFogInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  let nextAtivo = input.ativo ?? mapa.fogAtivo;
  const fogSet = new Set(parseFogOcultas(mapa.fogOcultas));

  if (input.modo === 'cobrir_tudo') {
    nextAtivo = true;
    fogSet.clear();
    for (let r = 0; r < mapa.alturaRows; r++) {
      for (let c = 0; c < mapa.larguraCols; c++) {
        fogSet.add(`${c},${r}`);
      }
    }
  } else if (input.modo === 'revelar_tudo') {
    fogSet.clear();
  } else if (input.modo === 'ocultar' && input.celulas) {
    nextAtivo = true;
    for (const { col, row } of input.celulas) {
      if (col < mapa.larguraCols && row < mapa.alturaRows) {
        fogSet.add(`${col},${row}`);
      }
    }
  } else if (input.modo === 'revelar' && input.celulas) {
    for (const { col, row } of input.celulas) {
      fogSet.delete(`${col},${row}`);
    }
  }

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: {
      fogAtivo: nextAtivo,
      fogOcultas: JSON.stringify(Array.from(fogSet)),
    },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

async function resolveParticipantDisplay(
  mesaId: string,
  userId: string,
): Promise<{ isOwner: boolean; autorNome: string }> {
  const mesa = await findMesaOrThrow(mesaId);
  if (mesa.ownerId === userId) {
    return { isOwner: true, autorNome: 'Mestre' };
  }
  const membro = await prisma.membro.findUnique({
    where: { mesaId_userId: { mesaId, userId } },
    include: { sheet: { select: { name: true } } },
  });
  if (!membro) {
    throw new AppError(404, 'Mesa não encontrada');
  }
  return { isOwner: false, autorNome: membro.sheet.name };
}

export async function createMapaPing(
  mesaId: string,
  userId: string,
  mapaId: string,
  input: CreateMapaPingInput,
): Promise<MesaAoVivoDto> {
  const { isOwner, autorNome } = await resolveParticipantDisplay(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }
  if (input.col >= mapa.larguraCols || input.row >= mapa.alturaRows) {
    throw new AppError(400, 'Ping fora dos limites do mapa');
  }

  const ping: MapaPingDto = {
    col: input.col,
    row: input.row,
    autorNome,
    cor: input.cor ?? (isOwner ? '#f59e0b' : '#38bdf8'),
    timestamp: Date.now(),
  };

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: { ultimoPing: JSON.stringify(ping) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function createMapaArea(
  mesaId: string,
  userId: string,
  mapaId: string,
  input: CreateMapaAreaInput,
): Promise<MesaAoVivoDto> {
  const { isOwner, autorNome } = await resolveParticipantDisplay(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }
  if (
    input.origemCol >= mapa.larguraCols ||
    input.origemRow >= mapa.alturaRows ||
    input.alvoCol >= mapa.larguraCols ||
    input.alvoRow >= mapa.alturaRows
  ) {
    throw new AppError(400, 'Área fora dos limites do mapa');
  }

  const atuais = parseMarcadoresArea(mapa.marcadoresArea);
  const novaArea: MapaAreaDto = {
    id: `area_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    tipo: input.tipo,
    origemCol: input.origemCol,
    origemRow: input.origemRow,
    alvoCol: input.alvoCol,
    alvoRow: input.alvoRow,
    cor: input.cor ?? (isOwner ? '#f97316' : '#a855f7'),
    ...(input.label ? { label: input.label } : {}),
    autorId: userId,
    autorNome,
  };

  const atualizadas = [...atuais.slice(-11), novaArea];

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: { marcadoresArea: JSON.stringify(atualizadas) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function deleteMapaArea(
  mesaId: string,
  userId: string,
  mapaId: string,
  areaId: string,
): Promise<MesaAoVivoDto> {
  const { isOwner } = await resolveParticipantDisplay(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  const atuais = parseMarcadoresArea(mapa.marcadoresArea);
  let proximas: MapaAreaDto[];

  if (areaId === 'all') {
    proximas = isOwner ? [] : atuais.filter((a) => a.autorId !== userId);
  } else {
    const alvo = atuais.find((a) => a.id === areaId);
    if (!alvo) {
      return getMesaAoVivo(mesaId, userId);
    }
    if (!isOwner && alvo.autorId !== userId) {
      throw new AppError(403, 'Você só pode remover seus próprios marcadores de área');
    }
    proximas = atuais.filter((a) => a.id !== areaId);
  }

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: { marcadoresArea: JSON.stringify(proximas) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

function parseObjetosMapa(raw?: string | null): MapaObjetoDto[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MapaObjetoDto[]) : [];
  } catch {
    return [];
  }
}

const DEFAULT_OBJETO_NOMES: Record<MapaObjetoDto['tipo'], string> = {
  porta: 'Porta',
  bau: 'Baú',
  armadilha: 'Armadilha',
  tocha: 'Tocha',
  nota: 'Pista',
  portal: 'Portal',
};

const DEFAULT_OBJETO_LUZ: Record<MapaObjetoDto['tipo'], number> = {
  porta: 0,
  bau: 0,
  armadilha: 0,
  tocha: 4,
  nota: 0,
  portal: 3,
};

export async function createMapaObjeto(
  mesaId: string,
  userId: string,
  mapaId: string,
  input: CreateMapaObjetoInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }
  if (input.col >= mapa.larguraCols || input.row >= mapa.alturaRows) {
    throw new AppError(400, 'Objeto fora dos limites do mapa');
  }

  const atuais = parseObjetosMapa(mapa.objetos);
  const novo: MapaObjetoDto = {
    id: `obj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    tipo: input.tipo,
    col: input.col,
    row: input.row,
    nome: input.nome ?? DEFAULT_OBJETO_NOMES[input.tipo],
    visivel: input.visivel,
    aberto: input.aberto,
    ...(input.nota ? { nota: input.nota } : {}),
    raioLuz: input.raioLuz ?? DEFAULT_OBJETO_LUZ[input.tipo],
  };

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: { objetos: JSON.stringify([...atuais, novo]) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function updateMapaObjeto(
  mesaId: string,
  userId: string,
  mapaId: string,
  objetoId: string,
  input: PatchMapaObjetoInput,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  const atuais = parseObjetosMapa(mapa.objetos);
  const existe = atuais.find((o) => o.id === objetoId);
  if (!existe) {
    throw new AppError(404, 'Objeto não encontrado no mapa');
  }

  const nextCol = input.col ?? existe.col;
  const nextRow = input.row ?? existe.row;
  if (nextCol >= mapa.larguraCols || nextRow >= mapa.alturaRows) {
    throw new AppError(400, 'Objeto fora dos limites do mapa');
  }

  const atualizados = atuais.map((o) =>
    o.id === objetoId
      ? {
          ...o,
          col: nextCol,
          row: nextRow,
          ...(input.nome !== undefined ? { nome: input.nome } : {}),
          ...(input.visivel !== undefined ? { visivel: input.visivel } : {}),
          ...(input.aberto !== undefined ? { aberto: input.aberto } : {}),
          ...(input.nota !== undefined ? { nota: input.nota } : {}),
          ...(input.raioLuz !== undefined ? { raioLuz: input.raioLuz } : {}),
        }
      : o,
  );

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: { objetos: JSON.stringify(atualizados) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}

export async function deleteMapaObjeto(
  mesaId: string,
  userId: string,
  mapaId: string,
  objetoId: string,
): Promise<MesaAoVivoDto> {
  await requireMesaOwner(mesaId, userId);
  const mapa = await prisma.mesaMapa.findFirst({ where: { id: mapaId, mesaId } });
  if (!mapa) {
    throw new AppError(404, 'Mapa não encontrado');
  }

  const atuais = parseObjetosMapa(mapa.objetos);
  const proximos = atuais.filter((o) => o.id !== objetoId);

  await prisma.mesaMapa.update({
    where: { id: mapa.id },
    data: { objetos: JSON.stringify(proximos) },
  });

  emitMesaUpdate(mesaId);
  return getMesaAoVivo(mesaId, userId);
}
