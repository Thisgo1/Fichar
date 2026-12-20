import type { MesaDto, MesaSummaryDto } from '../mesas/types'
import type { SheetTemplateDto, SheetDto } from '../sheets/types'

export const dnd5eTemplate: SheetTemplateDto = {
  id: 'tpl-1',
  name: 'Ficha D&D 5e',
  system: 'D&D 5e',
  kind: 'PERSONAGEM',
  fields: {
    sections: [
      {
        key: 'identity',
        label: 'Identidade',
        fields: [
          { key: 'race', label: 'Raça', type: 'select', required: true, options: ['Anão', 'Elfo', 'Humano'] },
          { key: 'class', label: 'Classe', type: 'select', required: true, options: ['Guerreiro', 'Mago', 'Ladino'] },
          { key: 'subclass', label: 'Subclasse', type: 'text' },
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
  kind: 'PERSONAGEM',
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

export const estBlockTemplate: SheetTemplateDto = {
  id: 'tpl-monstro',
  name: 'Monstro D&D 5e',
  system: 'D&D 5e',
  kind: 'MONSTRO',
  fields: {
    sections: [
      {
        key: 'identity',
        label: 'Identidade',
        fields: [
          { key: 'size', label: 'Tamanho', type: 'select', options: ['Pequeno', 'Médio'] },
          { key: 'type', label: 'Tipo', type: 'text' },
        ],
      },
      {
        key: 'defense',
        label: 'Defesa',
        fields: [{ key: 'armorClass', label: 'Classe de Armadura', type: 'number' }],
      },
    ],
  },
}

export const mesaResumo: MesaSummaryDto = {
  id: 'mesa-1',
  name: 'Ruínas de Undermountain',
  role: 'MESTRE',
  memberCount: 2,
  updatedAt: '2026-02-01T00:00:00.000Z',
}

export const mesaLobby: MesaDto = {
  id: 'mesa-1',
  name: 'Ruínas de Undermountain',
  ownerId: 'user-mestre',
  inviteCode: 'K7X2MQ',
  role: 'MESTRE',
  members: [
    {
      id: 'membro-1',
      userId: 'user-mestre',
      userName: 'Thisgrão',
      role: 'MESTRE',
      sheet: { id: 'sheet-mestre', name: 'Tharivol' },
    },
    {
      id: 'membro-2',
      userId: 'user-jogador',
      userName: 'Alice',
      role: 'JOGADOR',
      sheet: { id: 'sheet-1', name: 'Gandalf', race: 'Maio', class: 'Mago', level: 5 },
    },
  ],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-02-01T00:00:00.000Z',
}
