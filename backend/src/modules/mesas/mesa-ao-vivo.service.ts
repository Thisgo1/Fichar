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
  CreateRecursoInput,
  DanoCuraInput,
  DeathSaveInput,
  DescansoInput,
  EditIniciativaInput,
  PatchItemInput,
  PatchMagiaInput,
  PatchMonstroInput,
  PatchRecursoInput,
  ToggleCondicaoInput,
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

export interface MesaAoVivoDto {
  id: string;
  name: string;
  role: PapelMembro;
  combateAtivo: boolean;
  rodada: number;
  turnoAtual: number;
  membros: MembroAoVivoDto[];
  monstros: CombatenteDto[];
  iniciativa: CombatenteDto[];
  eventos: MesaEventoDto[];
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

function extractPixelAvatar(rawValues?: string | null): Record<string, unknown> | null {
  if (!rawValues) return null;
  try {
    const parsed = JSON.parse(rawValues) as Record<string, unknown>;
    return parsed.pixelAvatar && typeof parsed.pixelAvatar === 'object' && !Array.isArray(parsed.pixelAvatar)
      ? (parsed.pixelAvatar as Record<string, unknown>)
      : null;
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
    pixelAvatar: extractPixelAvatar(c.sheet?.values),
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
    const pixelAvatar =
      values.pixelAvatar && typeof values.pixelAvatar === 'object' && !Array.isArray(values.pixelAvatar)
        ? (values.pixelAvatar as Record<string, unknown>)
        : null;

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

  return {
    id: mesa.id,
    name: mesa.name,
    role: isOwner ? 'MESTRE' : 'JOGADOR',
    combateAtivo: mesa.combateAtivo,
    rodada: mesa.rodada,
    turnoAtual: mesa.turnoAtual,
    membros: membrosDto,
    monstros,
    iniciativa,
    eventos: eventos.map((e) => ({ id: e.id, tipo: e.tipo, texto: e.texto, createdAt: e.createdAt })),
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
