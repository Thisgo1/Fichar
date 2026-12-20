import { dnd5eTemplateSections, type TemplateSection } from './template-5e';

export const classes2024 = [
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

export const especies2024 = [
  'Aasimar',
  'Anão',
  'Draconato',
  'Elfo',
  'Gnomo',
  'Golias',
  'Halfling',
  'Humano',
  'Orc',
  'Tiefling',
] as const;

export const antecedentes2024 = [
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

export const talentosOrigem2024 = [
  'Alerta',
  'Artifista',
  'Atacante Selvagem',
  'Curandeiro',
  'Habilidoso',
  'Iniciado em Magia (Clérigo)',
  'Iniciado em Magia (Druida)',
  'Iniciado em Magia (Mago)',
  'Músico',
  'Sortudo',
  'Valentão de Taverna',
  'Vigoroso',
] as const;

export const dnd55TemplateSections: TemplateSection[] = dnd5eTemplateSections.map((section) => {
  if (section.key === 'identity') {
    return {
      ...section,
      fields: [
        { key: 'species', label: 'Espécie', type: 'select', required: true, options: [...especies2024] },
        { key: 'class', label: 'Classe', type: 'select', required: true, options: [...classes2024] },
        { key: 'subclass', label: 'Subclasse', type: 'text' },
        { key: 'level', label: 'Nível', type: 'number', required: true, min: 1, max: 20 },
        { key: 'multiclass', label: 'Multiclasse', type: 'text' },
        { key: 'background', label: 'Origem / Antecedente', type: 'select', options: [...antecedentes2024] },
        { key: 'originFeat', label: 'Talento de Origem', type: 'select', options: [...talentosOrigem2024] },
        ...section.fields.filter((f) => f.key === 'alignment' || f.key === 'experiencePoints'),
      ],
    };
  }
  if (section.key === 'defense') {
    return {
      ...section,
      fields: [
        ...section.fields,
        { key: 'heroicInspiration', label: 'Inspiração Heroica', type: 'checkbox' },
      ],
    };
  }
  if (section.key === 'gear') {
    return {
      ...section,
      fields: [
        { key: 'weaponMastery', label: 'Maestrias de Arma', type: 'textarea' },
        ...section.fields,
      ],
    };
  }
  return section;
});
