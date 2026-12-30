import type { Sheet, SheetTemplate } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../errors/app-error';
import { dnd5eValuesSchema, dnd55ValuesSchema } from './sheet-values-5e';
import { coc7eValuesSchema } from './sheet-values-coc7e';
import { dnd5eEstatBlockSchema, dnd5eItemSchema, dnd5eMagiaSchema } from './sheet-values-5e-arsenal';
import type { SheetKind } from './sheet-kind';
import type { CreateSheetInput, ShareSheetInput, UpdateSheetInput } from './sheets.schemas';

const validators: Record<string, z.ZodType> = {
  'D&D 5e:PERSONAGEM': dnd5eValuesSchema,
  'D&D 5e:MONSTRO': dnd5eEstatBlockSchema,
  'D&D 5e:NPC': dnd5eEstatBlockSchema,
  'D&D 5e:FAMILIAR': dnd5eEstatBlockSchema,
  'D&D 5e:ITEM': dnd5eItemSchema,
  'D&D 5e:MAGIA': dnd5eMagiaSchema,
  'D&D 5.5 (2024):PERSONAGEM': dnd55ValuesSchema,
  'D&D 5.5 (2024):MONSTRO': dnd5eEstatBlockSchema,
  'D&D 5.5 (2024):NPC': dnd5eEstatBlockSchema,
  'D&D 5.5 (2024):FAMILIAR': dnd5eEstatBlockSchema,
  'D&D 5.5 (2024):ITEM': dnd5eItemSchema,
  'D&D 5.5 (2024):MAGIA': dnd5eMagiaSchema,
  'Chamado de Cthulhu 7e:PERSONAGEM': coc7eValuesSchema,
  'Chamado de Cthulhu 7e:MONSTRO': dnd5eEstatBlockSchema,
  'Chamado de Cthulhu 7e:NPC': dnd5eEstatBlockSchema,
  'Chamado de Cthulhu 7e:ITEM': dnd5eItemSchema,
  'Chamado de Cthulhu 7e:MAGIA': dnd5eMagiaSchema,
};

export interface SheetMesaNivelDto {
  mesaId: string;
  mesaName: string;
  nivel: number;
}

export interface SheetDto {
  id: string;
  kind: SheetKind;
  name: string;
  templateId: string;
  parentId: string | null;
  values: Record<string, unknown>;
  owner: boolean;
  canEdit: boolean;
  sharedByName: string | null;
  mesaNivel?: SheetMesaNivelDto | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SheetShareDto {
  id: string;
  sheetId: string;
  userId: string;
  userName: string;
  userEmail: string;
  canEdit: boolean;
  createdAt: Date;
}

function validateValues(system: string, kind: string, values: unknown): void {
  const validator = validators[`${system}:${kind}`];
  if (!validator) {
    return;
  }
  if (!validator.safeParse(values).success) {
    throw new AppError(400, 'Valores da ficha inválidos para o template');
  }
}

function toSheetDto(
  sheet: Pick<
    Sheet,
    'id' | 'kind' | 'name' | 'templateId' | 'parentId' | 'values' | 'createdAt' | 'updatedAt'
  >,
  owner = true,
  canEdit = owner,
  sharedByName: string | null = null,
  mesaNivel: SheetMesaNivelDto | null = null,
): SheetDto {
  return {
    id: sheet.id,
    kind: sheet.kind as SheetKind,
    name: sheet.name,
    templateId: sheet.templateId,
    parentId: sheet.parentId,
    values: JSON.parse(sheet.values) as Record<string, unknown>,
    owner,
    canEdit,
    sharedByName,
    ...(mesaNivel ? { mesaNivel } : {}),
    createdAt: sheet.createdAt,
    updatedAt: sheet.updatedAt,
  };
}

async function validateParent(
  userId: string,
  parentId: string | null | undefined,
): Promise<string | null> {
  if (parentId === undefined || parentId === null) {
    return null;
  }
  const parent = await prisma.sheet.findUnique({ where: { id: parentId } });
  if (!parent || parent.userId !== userId) {
    throw new AppError(404, 'Ficha pai não encontrada');
  }
  if (parent.kind !== 'PERSONAGEM') {
    throw new AppError(400, 'O pai de um familiar deve ser um Personagem');
  }
  return parent.id;
}

export async function createSheet(userId: string, input: CreateSheetInput): Promise<SheetDto> {
  const template: SheetTemplate | null = await prisma.sheetTemplate.findUnique({
    where: { id: input.templateId },
  });
  if (!template) {
    throw new AppError(400, 'Template não encontrado');
  }

  const kind = template.kind as SheetKind;
  if (kind === 'FAMILIAR') {
    if (!input.parentId) {
      throw new AppError(400, 'Familiar precisa apontar para um Personagem (parentId)');
    }
  } else if (input.parentId) {
    throw new AppError(400, 'Apenas familiares têm ficha pai');
  }

  validateValues(template.system, kind, input.values);
  const parentId = await validateParent(userId, input.parentId);

  const sheet = await prisma.sheet.create({
    data: {
      kind,
      name: input.name,
      values: JSON.stringify(input.values),
      userId,
      templateId: template.id,
      parentId,
    },
  });

  return toSheetDto(sheet);
}

export async function listSheets(userId: string, kind?: SheetKind): Promise<SheetDto[]> {
  const sheets = await prisma.sheet.findMany({
    where: {
      ...(kind ? { kind } : {}),
      OR: [{ userId }, { shares: { some: { userId } } }],
    },
    include: {
      user: { select: { name: true } },
      shares: { where: { userId }, select: { canEdit: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return sheets.map((sheet) => {
    const isOwner = sheet.userId === userId;
    const share = sheet.shares[0];
    return toSheetDto(
      sheet,
      isOwner,
      isOwner || Boolean(share?.canEdit),
      isOwner ? null : sheet.user.name,
    );
  });
}

async function findOwnedSheet(userId: string, id: string): Promise<Sheet & { template: SheetTemplate }> {
  const sheet = await prisma.sheet.findUnique({
    where: { id },
    include: { template: true },
  });
  if (!sheet || sheet.userId !== userId) {
    throw new AppError(404, 'Ficha não encontrada');
  }
  return sheet;
}

async function sharesMesaWithSheet(sheetId: string, userId: string): Promise<boolean> {
  const membro = await prisma.membro.findFirst({
    where: {
      sheetId,
      mesa: {
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
    },
  });
  return membro !== null;
}

export async function getSheet(userId: string, id: string): Promise<SheetDto> {
  const sheet = await prisma.sheet.findUnique({
    where: { id },
    include: {
      user: { select: { name: true } },
      shares: { where: { userId }, select: { canEdit: true } },
      memberships: {
        where: { mesa: { nivel: { not: null } } },
        include: { mesa: { select: { id: true, name: true, nivel: true } } },
        take: 1,
      },
    },
  });
  if (!sheet) {
    throw new AppError(404, 'Ficha não encontrada');
  }

  const isOwner = sheet.userId === userId;
  const share = sheet.shares[0];
  if (!isOwner && !share && !(await sharesMesaWithSheet(sheet.id, userId))) {
    throw new AppError(404, 'Ficha não encontrada');
  }

  const membershipWithLevel = sheet.memberships[0];
  const mesaNivel: SheetMesaNivelDto | null =
    membershipWithLevel && membershipWithLevel.mesa.nivel !== null
      ? {
          mesaId: membershipWithLevel.mesa.id,
          mesaName: membershipWithLevel.mesa.name,
          nivel: membershipWithLevel.mesa.nivel,
        }
      : null;

  return toSheetDto(
    sheet,
    isOwner,
    isOwner || Boolean(share?.canEdit),
    isOwner ? null : sheet.user.name,
    mesaNivel,
  );
}

export async function updateSheet(
  userId: string,
  id: string,
  input: UpdateSheetInput,
): Promise<SheetDto> {
  const sheet = await prisma.sheet.findUnique({
    where: { id },
    include: {
      template: true,
      user: { select: { name: true } },
      shares: { where: { userId }, select: { canEdit: true } },
    },
  });
  const isOwner = sheet?.userId === userId;
  const share = sheet?.shares[0];
  if (!sheet || (!isOwner && !share?.canEdit)) {
    throw new AppError(404, 'Ficha não encontrada');
  }

  const data: { name?: string; values?: string; parentId?: string | null } = {};
  if (input.name !== undefined) {
    data.name = input.name;
  }
  if (input.values !== undefined) {
    validateValues(sheet.template.system, sheet.kind, input.values);
    data.values = JSON.stringify(input.values);
  }
  if (input.parentId !== undefined) {
    if (sheet.kind !== 'FAMILIAR') {
      throw new AppError(400, 'Apenas familiares têm ficha pai');
    }
    data.parentId = await validateParent(sheet.userId, input.parentId);
  }

  const updated = await prisma.sheet.update({ where: { id }, data });
  return toSheetDto(
    updated,
    isOwner,
    true,
    isOwner ? null : sheet.user.name,
  );
}

export async function deleteSheet(userId: string, id: string): Promise<void> {
  await findOwnedSheet(userId, id);
  await prisma.sheet.delete({ where: { id } });
}

export async function listSheetShares(userId: string, sheetId: string): Promise<SheetShareDto[]> {
  await findOwnedSheet(userId, sheetId);
  const shares = await prisma.sheetShare.findMany({
    where: { sheetId },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'asc' },
  });
  return shares.map((s) => ({
    id: s.id,
    sheetId: s.sheetId,
    userId: s.userId,
    userName: s.user.name,
    userEmail: s.user.email,
    canEdit: s.canEdit,
    createdAt: s.createdAt,
  }));
}

export async function shareSheet(
  userId: string,
  sheetId: string,
  input: ShareSheetInput,
): Promise<SheetShareDto> {
  await findOwnedSheet(userId, sheetId);
  const targetUser = await prisma.user.findUnique({
    where: { email: input.email.trim().toLowerCase() },
    select: { id: true, name: true, email: true },
  });
  if (!targetUser) {
    throw new AppError(404, 'Usuário com este e-mail não encontrado');
  }
  if (targetUser.id === userId) {
    throw new AppError(400, 'Você já é o dono desta ficha');
  }

  const share = await prisma.sheetShare.upsert({
    where: { sheetId_userId: { sheetId, userId: targetUser.id } },
    create: { sheetId, userId: targetUser.id, canEdit: input.canEdit },
    update: { canEdit: input.canEdit },
  });

  return {
    id: share.id,
    sheetId: share.sheetId,
    userId: targetUser.id,
    userName: targetUser.name,
    userEmail: targetUser.email,
    canEdit: share.canEdit,
    createdAt: share.createdAt,
  };
}

export async function removeSheetShare(
  userId: string,
  sheetId: string,
  targetUserId: string,
): Promise<void> {
  const sheet = await prisma.sheet.findUnique({ where: { id: sheetId } });
  if (!sheet || (sheet.userId !== userId && targetUserId !== userId)) {
    throw new AppError(404, 'Ficha não encontrada');
  }

  const deleted = await prisma.sheetShare.deleteMany({
    where: { sheetId, userId: targetUserId },
  });
  if (deleted.count === 0) {
    throw new AppError(404, 'Compartilhamento não encontrado');
  }
}
