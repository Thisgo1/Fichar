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

export const createMapaSchema = z.object({
  nome: z.string().trim().min(1).max(80),
  presetId: z.string().trim().min(1).max(60).optional().nullable(),
  larguraCols: z.number().int().min(5).max(60).default(20),
  alturaRows: z.number().int().min(5).max(60).default(15),
  escalaMetros: z.number().min(0.5).max(100).default(1.5),
  gridVisivel: z.boolean().default(true),
  gridOpacidade: z.number().min(0).max(1).default(0.35),
  ativar: z.boolean().default(true),
});

export const patchMapaSchema = z.object({
  nome: z.string().trim().min(1).max(80).optional(),
  presetId: z.string().trim().min(1).max(60).optional().nullable(),
  larguraCols: z.number().int().min(5).max(60).optional(),
  alturaRows: z.number().int().min(5).max(60).optional(),
  escalaMetros: z.number().min(0.5).max(100).optional(),
  gridVisivel: z.boolean().optional(),
  gridOpacidade: z.number().min(0).max(1).optional(),
  escuroAtivo: z.boolean().optional(),
  imagemOffsetX: z.number().int().min(-1000).max(1000).optional(),
  imagemOffsetY: z.number().int().min(-1000).max(1000).optional(),
  imagemEscala: z.number().min(0.5).max(2.5).optional(),
});

export const uploadMapaImagemSchema = z.object({
  dataUrl: z
    .string()
    .min(30)
    .max(3_600_000)
    .regex(/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/, 'Formato de imagem inválido'),
});

export const upsertMapaPosicaoSchema = z.object({
  col: z.number().int().min(0).max(59),
  row: z.number().int().min(0).max(59),
  tamanho: z.number().int().min(1).max(4).optional(),
  visivel: z.boolean().optional(),
});

export const updateMembroPixelAvatarSchema = z.object({
  pixelAvatar: z.object({
    background: z.string().trim().min(1).max(60),
    species: z.string().trim().min(1).max(60),
    bodyShape: z.enum(['standard', 'slender', 'stout', 'muscular', 'tall', 'small', 'tiny']),
    skinColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    expression: z.string().trim().min(1).max(60),
    hair: z.string().trim().min(1).max(60),
    hairColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    faceAccessory: z.string().trim().min(1).max(60),
    facialHair: z.string().trim().min(1).max(60),
    armor: z.string().trim().min(1).max(60),
    hat: z.string().trim().min(1).max(60),
    back: z.string().trim().min(1).max(60),
    weapon: z.string().trim().min(1).max(60),
  }),
});

export const updateMapaFogSchema = z.object({
  ativo: z.boolean().optional(),
  modo: z.enum(['revelar', 'ocultar', 'cobrir_tudo', 'revelar_tudo']).optional(),
  celulas: z
    .array(
      z.object({
        col: z.number().int().min(0).max(59),
        row: z.number().int().min(0).max(59),
      }),
    )
    .max(3600)
    .optional(),
});

export const createMapaPingSchema = z.object({
  col: z.number().int().min(0).max(59),
  row: z.number().int().min(0).max(59),
  cor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const createMapaAreaSchema = z.object({
  tipo: z.enum(['circulo', 'cone', 'linha', 'cubo']),
  origemCol: z.number().int().min(0).max(59),
  origemRow: z.number().int().min(0).max(59),
  alvoCol: z.number().int().min(0).max(59),
  alvoRow: z.number().int().min(0).max(59),
  cor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  label: z.string().trim().max(40).optional(),
});

export const createMapaObjetoSchema = z.object({
  tipo: z.enum(['porta', 'bau', 'armadilha', 'tocha', 'nota', 'portal']),
  col: z.number().int().min(0).max(59),
  row: z.number().int().min(0).max(59),
  nome: z.string().trim().min(1).max(60).optional(),
  visivel: z.boolean().default(true),
  aberto: z.boolean().default(false),
  nota: z.string().trim().max(200).optional(),
  raioLuz: z.number().int().min(0).max(15).optional(),
});

export const patchMapaObjetoSchema = z.object({
  col: z.number().int().min(0).max(59).optional(),
  row: z.number().int().min(0).max(59).optional(),
  nome: z.string().trim().min(1).max(60).optional(),
  visivel: z.boolean().optional(),
  aberto: z.boolean().optional(),
  nota: z.string().trim().max(200).optional().nullable(),
  raioLuz: z.number().int().min(0).max(15).optional(),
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
export type CreateMapaInput = z.infer<typeof createMapaSchema>;
export type PatchMapaInput = z.infer<typeof patchMapaSchema>;
export type UploadMapaImagemInput = z.infer<typeof uploadMapaImagemSchema>;
export type UpsertMapaPosicaoInput = z.infer<typeof upsertMapaPosicaoSchema>;
export type UpdateMembroPixelAvatarInput = z.infer<typeof updateMembroPixelAvatarSchema>;
export type UpdateMapaFogInput = z.infer<typeof updateMapaFogSchema>;
export type CreateMapaPingInput = z.infer<typeof createMapaPingSchema>;
export type CreateMapaAreaInput = z.infer<typeof createMapaAreaSchema>;
export type CreateMapaObjetoInput = z.infer<typeof createMapaObjetoSchema>;
export type PatchMapaObjetoInput = z.infer<typeof patchMapaObjetoSchema>;
