import { z } from 'zod';
import { classes5e, racas5e } from '../templates/template-5e';
import { especies2024, talentosOrigem2024 } from '../templates/template-5e-2024';

const abilityScore = z.number().int().min(3).max(30);

export const dnd5eValuesSchema = z.object({
  race: z.enum(racas5e),
  class: z.enum(classes5e),
  subclass: z.string().optional(),
  level: z.number().int().min(1).max(20),
  multiclass: z.string().optional(),
  background: z.string().optional(),
  alignment: z.string().optional(),
  experiencePoints: z.number().int().min(0).optional(),
  strength: abilityScore,
  dexterity: abilityScore,
  constitution: abilityScore,
  intelligence: abilityScore,
  wisdom: abilityScore,
  charisma: abilityScore,
  hitPointsMax: z.number().int().min(1).max(500),
  armorClass: z.number().int().min(1).max(40).optional(),
  speed: z.number().int().min(0).max(100).optional(),
  proficiencyBonus: z.number().int().min(0).max(12).optional(),
  equipment: z.string().optional(),
  spells: z.string().optional(),
  languages: z.string().optional(),
  personalityTraits: z.string().optional(),
  ideals: z.string().optional(),
  bonds: z.string().optional(),
  flaws: z.string().optional(),
  backstory: z.string().optional(),
});

export const dnd55ValuesSchema = dnd5eValuesSchema.omit({ race: true }).extend({
  species: z.enum(especies2024),
  subclass: z.string().optional(),
  originFeat: z.enum(talentosOrigem2024).optional(),
  weaponMastery: z.string().optional(),
  heroicInspiration: z.boolean().optional(),
});

export type Dnd5eValues = z.infer<typeof dnd5eValuesSchema>;
export type Dnd55Values = z.infer<typeof dnd55ValuesSchema>;
