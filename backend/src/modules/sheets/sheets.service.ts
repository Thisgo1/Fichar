import type { CharacterSheet, SheetTemplate } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../errors/app-error';
import { dnd5eValuesSchema } from './sheet-values-5e';
import type { CreateSheetInput, UpdateSheetInput } from './sheets.schemas';

const validators: Record<string, z.ZodType> = {
  'D&D 5e': dnd5eValuesSchema,
};

export interface SheetDto {
  id: string;
  name: string;
  templateId: string;
  values: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

function validateValues(system: string, values: unknown): void {
  const validator = validators[system];
  if (!validator) {
    return;
  }
  if (!validator.safeParse(values).success) {
    throw new AppError(400, 'Valores da ficha inválidos para o template');
  }
}

function toSheetDto(
  sheet: Pick<CharacterSheet, 'id' | 'name' | 'templateId' | 'values' | 'createdAt' | 'updatedAt'>,
): SheetDto {
  return {
    id: sheet.id,
    name: sheet.name,
    templateId: sheet.templateId,
    values: JSON.parse(sheet.values) as Record<string, unknown>,
    createdAt: sheet.createdAt,
    updatedAt: sheet.updatedAt,
  };
}

export async function createSheet(userId: string, input: CreateSheetInput): Promise<SheetDto> {
  const template: SheetTemplate | null = await prisma.sheetTemplate.findUnique({
    where: { id: input.templateId },
  });
  if (!template) {
    throw new AppError(400, 'Template não encontrado');
  }

  validateValues(template.system, input.values);

  const sheet = await prisma.characterSheet.create({
    data: {
      name: input.name,
      values: JSON.stringify(input.values),
      userId,
      templateId: template.id,
    },
  });

  return toSheetDto(sheet);
}

export async function listSheets(userId: string): Promise<SheetDto[]> {
  const sheets = await prisma.characterSheet.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return sheets.map(toSheetDto);
}

async function findOwnedSheet(userId: string, id: string): Promise<CharacterSheet & { template: SheetTemplate }> {
  const sheet = await prisma.characterSheet.findUnique({
    where: { id },
    include: { template: true },
  });
  if (!sheet || sheet.userId !== userId) {
    throw new AppError(404, 'Ficha não encontrada');
  }
  return sheet;
}

export async function getSheet(userId: string, id: string): Promise<SheetDto> {
  const sheet = await findOwnedSheet(userId, id);
  return toSheetDto(sheet);
}

export async function updateSheet(
  userId: string,
  id: string,
  input: UpdateSheetInput,
): Promise<SheetDto> {
  const sheet = await findOwnedSheet(userId, id);

  const data: { name?: string; values?: string } = {};
  if (input.name !== undefined) {
    data.name = input.name;
  }
  if (input.values !== undefined) {
    validateValues(sheet.template.system, input.values);
    data.values = JSON.stringify(input.values);
  }

  const updated = await prisma.characterSheet.update({ where: { id }, data });
  return toSheetDto(updated);
}

export async function deleteSheet(userId: string, id: string): Promise<void> {
  await findOwnedSheet(userId, id);
  await prisma.characterSheet.delete({ where: { id } });
}
