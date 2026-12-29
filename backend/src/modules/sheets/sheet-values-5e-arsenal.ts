import { z } from 'zod';

const abilityScore = z.number().int().min(1).max(30).optional();

export const dnd5eEstatBlockSchema = z.object({
  size: z.string().optional(),
  type: z.string().optional(),
  alignment: z.string().optional(),
  armorClass: z.number().int().min(1).max(40).optional(),
  hitPoints: z.number().int().min(1).max(2000).optional(),
  speed: z.string().optional(),
  strength: abilityScore,
  dexterity: abilityScore,
  constitution: abilityScore,
  intelligence: abilityScore,
  wisdom: abilityScore,
  charisma: abilityScore,
  challengeRating: z.string().optional(),
  experiencePoints: z.number().int().min(0).optional(),
  senses: z.string().optional(),
  languages: z.string().optional(),
  description: z.string().optional(),
  traits: z.string().optional(),
  actions: z.string().optional(),
  reactions: z.string().optional(),
});

export const dnd5eItemSchema = z.object({
  itemType: z.string().optional(),
  rarity: z.string().optional(),
  damage: z.string().optional(),
  illustration: z.string().optional(),
  attunement: z.boolean().optional(),
  quantity: z.number().int().min(0).optional(),
  value: z.number().int().min(0).optional(),
  weight: z.number().int().min(0).optional(),
  properties: z.string().optional(),
  notes: z.string().optional(),
});

const COMPONENTES = ['V', 'S', 'M'] as const;

export const dnd5eMagiaSchema = z.object({
  level: z.number().int().min(0).max(9),
  school: z.string().min(1),
  damage: z.string().optional(),
  illustration: z.string().optional(),
  castingTime: z.string().optional(),
  rangeArea: z.string().optional(),
  duration: z.string().optional(),
  components: z.array(z.enum(COMPONENTES)).min(0),
  ritual: z.boolean().optional(),
  classes: z.string().optional(),
  description: z.string().optional(),
});

export type Dnd5eEstatBlock = z.infer<typeof dnd5eEstatBlockSchema>;
export type Dnd5eItem = z.infer<typeof dnd5eItemSchema>;
export type Dnd5eMagia = z.infer<typeof dnd5eMagiaSchema>;
