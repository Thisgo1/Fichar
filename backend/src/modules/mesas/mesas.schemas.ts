import { z } from 'zod';

export const createMesaSchema = z.object({
  name: z.string().min(1).max(80),
});

export const renameMesaSchema = z.object({
  name: z.string().min(1).max(80),
});

export const joinMesaSchema = z.object({
  sheetId: z.string().min(1),
  code: z.string().min(1).optional(),
});

export type CreateMesaInput = z.infer<typeof createMesaSchema>;
export type RenameMesaInput = z.infer<typeof renameMesaSchema>;
export type JoinMesaInput = z.infer<typeof joinMesaSchema>;
