import { z } from 'zod';

export const createSheetSchema = z.object({
  name: z.string().min(1),
  templateId: z.string().min(1),
  values: z.record(z.string(), z.unknown()),
  parentId: z.string().min(1).optional(),
});

export const updateSheetSchema = z.object({
  name: z.string().min(1).optional(),
  values: z.record(z.string(), z.unknown()).optional(),
  parentId: z.string().min(1).nullable().optional(),
});

export type CreateSheetInput = z.infer<typeof createSheetSchema>;
export type UpdateSheetInput = z.infer<typeof updateSheetSchema>;
