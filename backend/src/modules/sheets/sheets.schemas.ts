import { z } from 'zod';

export const createSheetSchema = z.object({
  name: z.string().min(1),
  templateId: z.string().min(1),
  values: z.record(z.string(), z.unknown()),
});

export const updateSheetSchema = z.object({
  name: z.string().min(1).optional(),
  values: z.record(z.string(), z.unknown()).optional(),
});

export type CreateSheetInput = z.infer<typeof createSheetSchema>;
export type UpdateSheetInput = z.infer<typeof updateSheetSchema>;
