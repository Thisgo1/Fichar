export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'textarea' | 'select';
  required?: boolean;
  min?: number;
  max?: number;
  options?: string[];
}

export interface TemplateSection {
  key: string;
  label: string;
  fields: TemplateField[];
}

const alignamentos = [
  'Legal Bom',
  'Neutro Bom',
  'Caótico Bom',
  'Legal Neutro',
  'Neutro',
  'Caótico Neutro',
  'Legal Mau',
  'Neutro Mau',
  'Caótico Mau',
];

export const dnd5eTemplateSections: TemplateSection[] = [
  {
    key: 'identity',
    label: 'Identidade',
    fields: [
      { key: 'race', label: 'Raça', type: 'text', required: true },
      { key: 'class', label: 'Classe', type: 'text', required: true },
      { key: 'level', label: 'Nível', type: 'number', required: true, min: 1, max: 20 },
      { key: 'background', label: 'Antecedente', type: 'text' },
      { key: 'alignment', label: 'Alinhamento', type: 'select', options: alignamentos },
      { key: 'experiencePoints', label: 'Pontos de Experiência', type: 'number', min: 0 },
    ],
  },
  {
    key: 'abilities',
    label: 'Atributos',
    fields: [
      { key: 'strength', label: 'Força', type: 'number', required: true, min: 3, max: 30 },
      { key: 'dexterity', label: 'Destreza', type: 'number', required: true, min: 3, max: 30 },
      { key: 'constitution', label: 'Constituição', type: 'number', required: true, min: 3, max: 30 },
      { key: 'intelligence', label: 'Inteligência', type: 'number', required: true, min: 3, max: 30 },
      { key: 'wisdom', label: 'Sabedoria', type: 'number', required: true, min: 3, max: 30 },
      { key: 'charisma', label: 'Carisma', type: 'number', required: true, min: 3, max: 30 },
    ],
  },
  {
    key: 'defense',
    label: 'Defesa',
    fields: [
      { key: 'hitPointsMax', label: 'Pontos de Vida Máximos', type: 'number', required: true, min: 1, max: 500 },
      { key: 'armorClass', label: 'Classe de Armadura', type: 'number', min: 1, max: 40 },
      { key: 'speed', label: 'Deslocamento', type: 'number', min: 0, max: 100 },
      { key: 'proficiencyBonus', label: 'Bônus de Proficiência', type: 'number', min: 0, max: 12 },
    ],
  },
  {
    key: 'gear',
    label: 'Equipamento e Idiomas',
    fields: [
      { key: 'equipment', label: 'Equipamento', type: 'textarea' },
      { key: 'languages', label: 'Idiomas', type: 'textarea' },
    ],
  },
  {
    key: 'roleplay',
    label: 'Interpretação',
    fields: [
      { key: 'personalityTraits', label: 'Traços de Personalidade', type: 'textarea' },
      { key: 'ideals', label: 'Ideais', type: 'textarea' },
      { key: 'bonds', label: 'Vínculos', type: 'textarea' },
      { key: 'flaws', label: 'Defeitos', type: 'textarea' },
      { key: 'backstory', label: 'História', type: 'textarea' },
    ],
  },
];
