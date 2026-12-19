import { z } from 'zod';

const cocStat = z.number().int().min(5).max(100);

export const coc7eValuesSchema = z.object({
  occupation: z.string().min(1),
  era: z.string().optional(),
  age: z.number().int().min(15).max(90).optional(),
  birthplace: z.string().optional(),
  residence: z.string().optional(),
  strength: cocStat,
  constitution: cocStat,
  size: cocStat,
  dexterity: cocStat,
  appearance: cocStat,
  intelligence: cocStat,
  power: cocStat,
  education: cocStat,
  luck: z.number().int().min(1).max(99),
  hitPointsMax: z.number().int().min(1).max(100),
  sanity: z.number().int().min(0).max(99),
  magicPoints: z.number().int().min(0).max(50).optional(),
  moveRate: z.number().int().min(1).max(15).optional(),
  damageBonus: z.string().optional(),
  build: z.number().int().min(-2).max(5).optional(),
  skills: z.string().optional(),
  equipment: z.string().optional(),
  backstory: z.string().optional(),
  bonds: z.string().optional(),
  phobias: z.string().optional(),
});

export type Coc7eValues = z.infer<typeof coc7eValuesSchema>;
