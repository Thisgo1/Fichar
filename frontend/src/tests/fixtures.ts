import type { SheetTemplateDto, SheetDto } from '../sheets/types'

export const dnd5eTemplate: SheetTemplateDto = {
  id: 'tpl-1',
  name: 'Ficha D&D 5e',
  system: 'D&D 5e',
  fields: {
    sections: [
      {
        key: 'identity',
        label: 'Identidade',
        fields: [
          { key: 'race', label: 'Raça', type: 'text', required: true },
          { key: 'class', label: 'Classe', type: 'text', required: true },
          { key: 'level', label: 'Nível', type: 'number', required: true, min: 1, max: 20 },
          { key: 'background', label: 'Antecedente', type: 'text' },
        ],
      },
      {
        key: 'abilities',
        label: 'Atributos',
        fields: [
          { key: 'strength', label: 'Força', type: 'number', required: true, min: 3, max: 30 },
          { key: 'dexterity', label: 'Destreza', type: 'number', required: true, min: 3, max: 30 },
        ],
      },
    ],
  },
}

export const sampleSheet: SheetDto = {
  id: 'sheet-1',
  name: 'Gandalf',
  templateId: 'tpl-1',
  values: {
    race: 'Maio',
    class: 'Mago',
    level: 5,
    strength: 8,
    dexterity: 14,
  },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}
