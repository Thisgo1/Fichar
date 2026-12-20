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

export const shareSheetSchema = z.object({
  email: z.string().trim().email(),
  canEdit: z.boolean().default(false),
});

export type CreateSheetInput = z.infer<typeof createSheetSchema>;
export type UpdateSheetInput = z.infer<typeof updateSheetSchema>;
export type ShareSheetInput = z.infer<typeof shareSheetSchema>;
