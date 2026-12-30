import type { Membro, Mesa, User, Sheet } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../errors/app-error';
import { generateInviteCode, normalizeInviteCode } from '../../lib/invite-code';
import type { CreateMesaInput, JoinMesaInput, RenameMesaInput } from './mesas.schemas';
import { cleanupMemberFromCombat, extractSheetStats } from './mesa-ao-vivo.service';

export type PapelMembro = 'MESTRE' | 'JOGADOR';

export interface FichaResumo {
  id: string;
  name: string;
  race?: string;
  class?: string;
  level?: number;
}

export interface MembroDto {
  id: string;
  userId: string;
  userName: string;
  role: PapelMembro;
  sheet: FichaResumo;
}

export interface MesaDto {
  id: string;
  name: string;
  nivel: number | null;
  ownerId: string;
  inviteCode?: string;
  role: PapelMembro;
  members: MembroDto[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MesaSummaryDto {
  id: string;
  name: string;
  nivel: number | null;
  role: PapelMembro;
  memberCount: number;
  updatedAt: Date;
}

export interface ConvitePreviewDto {
  mesaId: string;
  name: string;
  ownerName: string;
  memberCount: number;
  role: 'MESTRE' | 'JOGADOR' | 'VISITANTE';
}

type MembroCompleto = Membro & { user: User; sheet: Sheet };

function sheetResumo(sheet: Sheet): FichaResumo {
  const resumo: FichaResumo = { id: sheet.id, name: sheet.name };
  try {
    const values = JSON.parse(sheet.values) as Record<string, unknown>;
    if (typeof values.race === 'string') resumo.race = values.race;
    if (typeof values.class === 'string') resumo.class = values.class;
    if (typeof values.level === 'number') resumo.level = values.level;
  } catch {
    // valores malformados: resumo apenas com nome
  }
  return resumo;
}

function toMembroDto(membro: MembroCompleto, ownerId: string): MembroDto {
  return {
    id: membro.id,
    userId: membro.userId,
    userName: membro.user.name,
    role: membro.userId === ownerId ? 'MESTRE' : 'JOGADOR',
    sheet: sheetResumo(membro.sheet),
  };
}

async function findMesa(id: string): Promise<Mesa> {
  const mesa = await prisma.mesa.findUnique({ where: { id } });
  if (!mesa) {
    throw new AppError(404, 'Mesa não encontrada');
  }
  return mesa;
}

function requireOwner(mesa: Mesa, userId: string): void {
  if (mesa.ownerId !== userId) {
    throw new AppError(403, 'Apenas o mestre pode fazer isso');
  }
}

async function generateUniqueInviteCode(): Promise<string> {
  for (let tentativa = 0; tentativa < 10; tentativa++) {
    const code = generateInviteCode();
    const exists = await prisma.mesa.findUnique({ where: { inviteCode: code } });
    if (!exists) {
      return code;
    }
  }
  throw new AppError(500, 'Não foi possível gerar um código de convite');
}

export async function createMesa(userId: string, input: CreateMesaInput): Promise<MesaDto> {
  const inviteCode = await generateUniqueInviteCode();
  const mesa = await prisma.mesa.create({
    data: { name: input.name, nivel: input.nivel ?? null, ownerId: userId, inviteCode },
  });

  return {
    id: mesa.id,
    name: mesa.name,
    nivel: mesa.nivel ?? null,
    ownerId: mesa.ownerId,
    inviteCode: mesa.inviteCode,
    role: 'MESTRE',
    members: [],
    createdAt: mesa.createdAt,
    updatedAt: mesa.updatedAt,
  };
}

async function syncSheetLevel(sheetId: string, nivel: number): Promise<void> {
  const sheet = await prisma.sheet.findUnique({
    where: { id: sheetId },
    include: { template: { select: { system: true } } },
  });
  if (!sheet || sheet.template.system === 'Chamado de Cthulhu 7e') return;
  try {
    const parsed = JSON.parse(sheet.values) as Record<string, unknown>;
    const updated = {
      ...parsed,
      level: nivel,
      proficiencyBonus: Math.ceil(nivel / 4) + 1,
    };
    await prisma.sheet.update({
      where: { id: sheetId },
      data: { values: JSON.stringify(updated) },
    });
  } catch {
    // ignora valores malformados
  }
}

async function syncMesaMembersLevel(mesaId: string, nivel: number): Promise<void> {
  const members = await prisma.membro.findMany({
    where: { mesaId },
    select: { sheetId: true },
  });
  for (const m of members) {
    await syncSheetLevel(m.sheetId, nivel);
  }
}

export async function listMyMesas(userId: string): Promise<MesaSummaryDto[]> {
  const mesas = await prisma.mesa.findMany({
    where: { OR: [{ ownerId: userId }, { members: { some: { userId } } }] },
    include: { _count: { select: { members: true } } },
    orderBy: { updatedAt: 'desc' },
  });

  return mesas.map((mesa) => ({
    id: mesa.id,
    name: mesa.name,
    nivel: mesa.nivel ?? null,
    role: mesa.ownerId === userId ? ('MESTRE' as const) : ('JOGADOR' as const),
    memberCount: mesa._count.members,
    updatedAt: mesa.updatedAt,
  }));
}

export async function getConvitePreview(code: string, userId: string): Promise<ConvitePreviewDto> {
  const mesa = await prisma.mesa.findUnique({
    where: { inviteCode: normalizeInviteCode(code) },
    include: {
      owner: true,
      _count: { select: { members: true } },
      members: { where: { userId } },
    },
  });
  if (!mesa) {
    throw new AppError(404, 'Convite inválido');
  }
  const role: ConvitePreviewDto['role'] =
    mesa.ownerId === userId ? 'MESTRE' : mesa.members.length > 0 ? 'JOGADOR' : 'VISITANTE';
  return {
    mesaId: mesa.id,
    name: mesa.name,
    ownerName: mesa.owner.name,
    memberCount: mesa._count.members,
    role,
  };
}

export async function getMesaLobby(mesaId: string, userId: string): Promise<MesaDto> {
  const mesa = await prisma.mesa.findUnique({
    where: { id: mesaId },
    include: {
      members: {
        include: { user: true, sheet: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!mesa) {
    throw new AppError(404, 'Mesa não encontrada');
  }

  const isOwner = mesa.ownerId === userId;
  const isMember = mesa.members.some((m) => m.userId === userId);
  if (!isOwner && !isMember) {
    throw new AppError(404, 'Mesa não encontrada');
  }

  return {
    id: mesa.id,
    name: mesa.name,
    nivel: mesa.nivel ?? null,
    ownerId: mesa.ownerId,
    inviteCode: isOwner ? mesa.inviteCode : undefined,
    role: isOwner ? 'MESTRE' : 'JOGADOR',
    members: mesa.members.map((m) => toMembroDto(m, mesa.ownerId)),
    createdAt: mesa.createdAt,
    updatedAt: mesa.updatedAt,
  };
}

export async function joinMesa(mesaId: string, userId: string, input: JoinMesaInput): Promise<MembroDto> {
  const mesa = await findMesa(mesaId);
  const isOwner = mesa.ownerId === userId;

  if (!isOwner && normalizeInviteCode(input.code ?? '') !== mesa.inviteCode) {
    throw new AppError(403, 'Código de convite inválido');
  }

  const sheet = await prisma.sheet.findUnique({
    where: { id: input.sheetId },
    include: { shares: { where: { userId }, select: { id: true } } },
  });
  if (!sheet || (sheet.userId !== userId && sheet.shares.length === 0)) {
    throw new AppError(404, 'Ficha não encontrada');
  }

  if (sheet.kind === 'NPC' && !isOwner) {
    throw new AppError(400, 'Apenas o mestre pode entrar na mesa com um NPC');
  }
  if (sheet.kind !== 'PERSONAGEM' && sheet.kind !== 'NPC') {
    throw new AppError(400, 'Esta ficha não pode entrar em uma mesa como membro');
  }

  const stats = extractSheetStats(sheet);

  try {
    if (mesa.nivel !== null) {
      await syncSheetLevel(sheet.id, mesa.nivel);
    }
    const membro = await prisma.membro.create({
      data: { mesaId: mesa.id, userId, sheetId: sheet.id, hpAtual: stats.hpMax },
      include: { user: true, sheet: true },
    });
    return toMembroDto(membro, mesa.ownerId);
  } catch (err) {
    if ((err as { code?: string }).code === 'P2002') {
      throw new AppError(409, 'Você já participa desta mesa');
    }
    throw err;
  }
}

export async function removeMember(mesaId: string, targetUserId: string, actorId: string): Promise<void> {
  const mesa = await findMesa(mesaId);

  const membro = await prisma.membro.findUnique({
    where: { mesaId_userId: { mesaId, userId: targetUserId } },
  });
  if (!membro) {
    throw new AppError(404, 'Membro não encontrado');
  }

  if (targetUserId === actorId) {
    if (mesa.ownerId === actorId) {
      throw new AppError(400, 'O mestre não pode sair da própria mesa');
    }
  } else {
    requireOwner(mesa, actorId);
  }

  await cleanupMemberFromCombat(mesaId, membro.id);
  await prisma.membro.delete({ where: { id: membro.id } });
}

export async function regenerateInviteCode(mesaId: string, userId: string): Promise<MesaDto> {
  const mesa = await findMesa(mesaId);
  requireOwner(mesa, userId);

  const inviteCode = await generateUniqueInviteCode();
  await prisma.mesa.update({ where: { id: mesaId }, data: { inviteCode } });

  return getMesaLobby(mesaId, userId);
}

export async function renameMesa(mesaId: string, userId: string, input: RenameMesaInput): Promise<MesaDto> {
  const mesa = await findMesa(mesaId);
  requireOwner(mesa, userId);

  const data: { name?: string; nivel?: number | null } = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.nivel !== undefined) data.nivel = input.nivel;

  await prisma.mesa.update({ where: { id: mesaId }, data });
  if (input.nivel !== undefined && input.nivel !== null) {
    await syncMesaMembersLevel(mesaId, input.nivel);
  }
  return getMesaLobby(mesaId, userId);
}

export async function deleteMesa(mesaId: string, userId: string): Promise<void> {
  const mesa = await findMesa(mesaId);
  requireOwner(mesa, userId);

  await prisma.mesa.delete({ where: { id: mesaId } });
}
