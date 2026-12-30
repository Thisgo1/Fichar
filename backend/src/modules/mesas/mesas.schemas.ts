import { z } from 'zod';

export const createMesaSchema = z.object({
  name: z.string().min(1).max(80),
  nivel: z.number().int().min(1).max(20).nullable().optional(),
});

export const renameMesaSchema = z
  .object({
    name: z.string().min(1).max(80).optional(),
    nivel: z.number().int().min(1).max(20).nullable().optional(),
  })
  .refine((data) => data.name !== undefined || data.nivel !== undefined, {
    message: 'Informe ao menos nome ou nível da mesa',
  });

export const joinMesaSchema = z.object({
  sheetId: z.string().min(1),
  code: z.string().min(1).optional(),
});

export type CreateMesaInput = z.infer<typeof createMesaSchema>;
export type RenameMesaInput = z.infer<typeof renameMesaSchema>;
export type JoinMesaInput = z.infer<typeof joinMesaSchema>;
