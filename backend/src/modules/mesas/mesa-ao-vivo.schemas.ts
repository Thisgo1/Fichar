import { z } from 'zod';

export const danoCuraSchema = z.object({
  alvoTipo: z.enum(['MEMBRO', 'COMBATENTE']),
  alvoId: z.string().min(1),
  tipo: z.enum(['dano', 'cura', 'hpTemp']),
  valor: z.number().int().min(1).max(10000),
  ator: z.string().trim().min(1).max(80).optional(),
  motivo: z.string().trim().max(120).optional().nullable(),
});

export const toggleCondicaoSchema = z.object({
  alvoTipo: z.enum(['MEMBRO', 'COMBATENTE']),
  alvoId: z.string().min(1),
  condicao: z.string().trim().min(1).max(40),
});

export const deathSaveSchema = z.object({
  membroId: z.string().min(1),
  campo: z.enum(['sucessos', 'falhas']),
});

export const addMonstroSchema = z.union([
  z.object({
    sheetId: z.string().min(1),
  }),
  z.object({
    nome: z.string().trim().min(1).max(80),
    hpMax: z.number().int().min(1).max(5000),
    ca: z.number().int().min(1).max(40).optional(),
    dex: z.number().int().min(1).max(30).optional(),
  }),
]);

export const patchMonstroSchema = z.object({
  posicionado: z.boolean(),
});

export const editIniciativaSchema = z.object({
  iniciativa: z.number().int().min(-20).max(100),
});

export const descansoSchema = z.object({
  tipo: z.enum(['CURTO', 'LONGO']),
});

export const createRecursoSchema = z.object({
  membroId: z.string().min(1),
  nome: z.string().trim().min(1).max(60),
  max: z.number().int().min(1).max(99),
  descanso: z.enum(['CURTO', 'LONGO']).default('LONGO'),
});

export const patchRecursoSchema = z.object({
  delta: z.number().int().min(-99).max(99).optional(),
  atual: z.number().int().min(0).max(99).optional(),
});

export const atacarSchema = z.object({
  atorNome: z.string().trim().min(1).max(80),
  alvoTipo: z.enum(['MEMBRO', 'COMBATENTE']),
  alvoId: z.string().min(1),
  nomeAtaque: z.string().trim().min(1).max(80),
  bonusAtaque: z.number().int().min(-10).max(30),
  formulaDano: z.string().trim().min(1).max(30),
  aplicarDano: z.boolean().default(true),
});

export const createItemSchema = z.object({
  membroId: z.string().min(1),
  sheetId: z.string().min(1).optional(),
  nome: z.string().trim().min(1).max(80).optional(),
  tipo: z.string().trim().min(1).max(40).optional(),
  quantidade: z.number().int().min(1).max(999).optional(),
  equipado: z.boolean().optional(),
  sintonizado: z.boolean().optional(),
  notas: z.string().trim().max(300).optional().nullable(),
});

export const patchItemSchema = z.object({
  delta: z.number().int().min(-999).max(999).optional(),
  quantidade: z.number().int().min(0).max(999).optional(),
  equipado: z.boolean().optional(),
  sintonizado: z.boolean().optional(),
  notas: z.string().trim().max(300).optional().nullable(),
});

export const createMagiaSchema = z.object({
  membroId: z.string().min(1),
  sheetId: z.string().min(1).optional(),
  nome: z.string().trim().min(1).max(80).optional(),
  nivel: z.number().int().min(0).max(9).optional(),
  escola: z.string().trim().min(1).max(40).optional(),
  preparada: z.boolean().optional(),
  alcance: z.string().trim().max(60).optional().nullable(),
  descricao: z.string().trim().max(500).optional().nullable(),
});

export const patchMagiaSchema = z.object({
  preparada: z.boolean().optional(),
  lancar: z.boolean().optional(),
});

export type DanoCuraInput = z.infer<typeof danoCuraSchema>;
export type ToggleCondicaoInput = z.infer<typeof toggleCondicaoSchema>;
export type DeathSaveInput = z.infer<typeof deathSaveSchema>;
export type AddMonstroInput = z.infer<typeof addMonstroSchema>;
export type PatchMonstroInput = z.infer<typeof patchMonstroSchema>;
export type EditIniciativaInput = z.infer<typeof editIniciativaSchema>;
export type DescansoInput = z.infer<typeof descansoSchema>;
export type CreateRecursoInput = z.infer<typeof createRecursoSchema>;
export type PatchRecursoInput = z.infer<typeof patchRecursoSchema>;
export type AtacarInput = z.infer<typeof atacarSchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type PatchItemInput = z.infer<typeof patchItemSchema>;
export type CreateMagiaInput = z.infer<typeof createMagiaSchema>;
export type PatchMagiaInput = z.infer<typeof patchMagiaSchema>;
