export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'textarea' | 'select' | 'checkbox' | 'checklist';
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

const tamanhos = ['Minúsculo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'];

const tiposDeCriatura = [
  'Aberração',
  'Besta',
  'Celestial',
  'Construto',
  'Dragão',
  'Elemental',
  'Fada',
  'Diabo',
  'Gigante',
  'Humanoide',
  'Monstruosidade',
  'Limo',
  'Planta',
  'Morto-vivo',
];

export const racas5e = [
  'Aasimar',
  'Anão',
  'Draconato',
  'Elfo',
  'Gnomo',
  'Golias',
  'Halfling',
  'Humano',
  'Meio-Elfo',
  'Meio-Orc',
  'Orc',
  'Tiefling',
] as const;

export const classes5e = [
  'Bárbaro',
  'Bardo',
  'Bruxo',
  'Clérigo',
  'Druida',
  'Feiticeiro',
  'Guardião',
  'Guerreiro',
  'Ladino',
  'Mago',
  'Monge',
  'Paladino',
  'Gunner (Zaman)',
] as const;

export const antecedentes5e = [
  'Acólito',
  'Andarilho',
  'Artesão',
  'Artista',
  'Charlatão',
  'Criminoso',
  'Eremita',
  'Escriba',
  'Fazendeiro',
  'Guarda',
  'Guia',
  'Marinheiro',
  'Mercador',
  'Nobre',
  'Sábio',
  'Soldado',
] as const;

export const dnd5eTemplateSections: TemplateSection[] = [
  {
    key: 'identity',
    label: 'Identidade',
    fields: [
      { key: 'race', label: 'Raça', type: 'select', required: true, options: [...racas5e] },
      { key: 'class', label: 'Classe', type: 'select', required: true, options: [...classes5e] },
      { key: 'subclass', label: 'Subclasse', type: 'text' },
      { key: 'level', label: 'Nível', type: 'number', required: true, min: 1, max: 20 },
      { key: 'multiclass', label: 'Multiclasse', type: 'text' },
      { key: 'background', label: 'Antecedente', type: 'select', options: [...antecedentes5e] },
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
    key: 'spells',
    label: 'Magias & Grimório',
    fields: [
      { key: 'spells', label: 'Magias Preparadas / Conhecidas', type: 'text' },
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

export const dnd5eEstatBlockSections: TemplateSection[] = [
  {
    key: 'identity',
    label: 'Identidade',
    fields: [
      { key: 'size', label: 'Tamanho', type: 'select', options: tamanhos },
      { key: 'type', label: 'Tipo', type: 'select', options: tiposDeCriatura },
      { key: 'alignment', label: 'Alinhamento', type: 'select', options: alignamentos },
    ],
  },
  {
    key: 'defense',
    label: 'Defesa',
    fields: [
      { key: 'armorClass', label: 'Classe de Armadura', type: 'number', min: 1, max: 40 },
      { key: 'hitPoints', label: 'Pontos de Vida', type: 'number', min: 1, max: 2000 },
      { key: 'speed', label: 'Deslocamento', type: 'text' },
    ],
  },
  {
    key: 'abilities',
    label: 'Atributos',
    fields: [
      { key: 'strength', label: 'Força', type: 'number', min: 1, max: 30 },
      { key: 'dexterity', label: 'Destreza', type: 'number', min: 1, max: 30 },
      { key: 'constitution', label: 'Constituição', type: 'number', min: 1, max: 30 },
      { key: 'intelligence', label: 'Inteligência', type: 'number', min: 1, max: 30 },
      { key: 'wisdom', label: 'Sabedoria', type: 'number', min: 1, max: 30 },
      { key: 'charisma', label: 'Carisma', type: 'number', min: 1, max: 30 },
    ],
  },
  {
    key: 'offense',
    label: 'Ofensiva e Estatísticas',
    fields: [
      { key: 'challengeRating', label: 'Nível de Desafio', type: 'text' },
      { key: 'experiencePoints', label: 'Pontos de Experiência', type: 'number', min: 0 },
      { key: 'senses', label: 'Sentidos', type: 'text' },
      { key: 'languages', label: 'Idiomas', type: 'text' },
    ],
  },
  {
    key: 'behavior',
    label: 'Comportamento',
    fields: [
      { key: 'description', label: 'Descrição', type: 'textarea' },
      { key: 'traits', label: 'Traços Raciais', type: 'textarea' },
      { key: 'actions', label: 'Ações', type: 'textarea' },
      { key: 'reactions', label: 'Reações', type: 'textarea' },
    ],
  },
];

export const ilustracoesCard = [
  'machado',
  'espada',
  'adaga',
  'arco',
  'martelo',
  'lanca',
  'pistola',
  'escudo',
  'armadura',
  'pocao',
  'pergaminho',
  'anel',
  'varinha',
  'mochila',
  'fogo',
  'raio',
  'gelo',
  'cura',
  'necromancia',
  'arcano',
] as const;

export const dnd5eItemSections: TemplateSection[] = [
  {
    key: 'details',
    label: 'Detalhes',
    fields: [
      {
        key: 'itemType',
        label: 'Tipo de Item',
        type: 'select',
        options: [
          'Arma',
          'Armadura',
          'Poção',
          'Pergaminho',
          'Varinha',
          'Bastão',
          'Anel',
          'Maravilha',
          'Ferramenta',
          'Munição',
          'Equipamento',
          'Outro',
        ],
      },
      {
        key: 'rarity',
        label: 'Raridade',
        type: 'select',
        options: ['Nenhum', 'Comum', 'Incomum', 'Raro', 'Muito Raro', 'Lendário', 'Artefato'],
      },
      { key: 'damage', label: 'Dano / Efeito (ex.: 1d8)', type: 'text' },
      { key: 'illustration', label: 'Ilustração do Card', type: 'select', options: [...ilustracoesCard] },
      { key: 'attunement', label: 'Requer Sintonização', type: 'checkbox' },
      { key: 'quantity', label: 'Quantidade', type: 'number', min: 0 },
      { key: 'value', label: 'Valor (PO)', type: 'number', min: 0 },
      { key: 'weight', label: 'Peso (lb)', type: 'number', min: 0 },
    ],
  },
  {
    key: 'description',
    label: 'Descrição',
    fields: [
      { key: 'properties', label: 'Propriedades', type: 'textarea' },
      { key: 'notes', label: 'Notas', type: 'textarea' },
    ],
  },
];

const escolas = [
  'Abjuração',
  'Adivinhação',
  'Conjuração',
  'Divinação',
  'Encantamento',
  'Evocação',
  'Ilusão',
  'Necromancia',
  'Transmutação',
];

export const dnd5eMagiaSections: TemplateSection[] = [
  {
    key: 'caster',
    label: 'Lançamento',
    fields: [
      { key: 'level', label: 'Nível', type: 'number', required: true, min: 0, max: 9 },
      { key: 'school', label: 'Escola', type: 'select', options: escolas, required: true },
      { key: 'damage', label: 'Dano / Cura (ex.: 8d6)', type: 'text' },
      { key: 'illustration', label: 'Ilustração do Card', type: 'select', options: [...ilustracoesCard] },
      { key: 'castingTime', label: 'Tempo de Lançamento', type: 'text' },
      { key: 'rangeArea', label: 'Alcance/Área', type: 'text' },
      { key: 'duration', label: 'Duração', type: 'text' },
      { key: 'components', label: 'Componentes', type: 'checklist', options: ['V', 'S', 'M'], required: true },
      { key: 'ritual', label: 'Pode ser Ritual', type: 'checkbox' },
    ],
  },
  {
    key: 'corpo',
    label: 'Corpo',
    fields: [
      { key: 'classes', label: 'Classes', type: 'text' },
      { key: 'description', label: 'Descrição', type: 'textarea' },
    ],
  },
];
