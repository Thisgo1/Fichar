import { describe, expect, it } from 'vitest';
import { dnd5eValuesSchema } from '../src/modules/sheets/sheet-values-5e';
import {
  dnd5eEstatBlockSchema,
  dnd5eItemSchema,
  dnd5eMagiaSchema,
} from '../src/modules/sheets/sheet-values-5e-arsenal';
import {
  dnd5eTemplateSections,
  dnd5eEstatBlockSections,
  dnd5eItemSections,
  dnd5eMagiaSections,
} from '../src/modules/templates/template-5e';
import type { TemplateSection } from '../src/modules/templates/template-5e';

function keysOf(sections: TemplateSection[]): string[] {
  return sections.flatMap((section) => section.fields.map((field) => field.key)).sort();
}

const pares: Array<[string, TemplateSection[], { shape: Record<string, unknown> }]> = [
  ['PERSONAGEM', dnd5eTemplateSections, dnd5eValuesSchema],
  ['MONSTRO/NPC/FAMILIAR', dnd5eEstatBlockSections, dnd5eEstatBlockSchema],
  ['ITEM', dnd5eItemSections, dnd5eItemSchema],
  ['MAGIA', dnd5eMagiaSections, dnd5eMagiaSchema],
];

describe('templates D&D 5e ↔ schemas', () => {
  for (const [nome, sections, schema] of pares) {
    it(`${nome}: campos do template batem com o schema de valores`, () => {
      expect(keysOf(sections)).toEqual(Object.keys(schema.shape).sort());
    });

    it(`${nome}: não duplica chaves de campos`, () => {
      const keys = keysOf(sections);
      expect(new Set(keys).size).toBe(keys.length);
    });
  }

  it('usa apenas tipos de campo suportados pelo frontend', () => {
    const tiposValidos = new Set(['text', 'number', 'textarea', 'select', 'checkbox', 'checklist']);
    for (const [, sections] of pares) {
      for (const section of sections) {
        for (const field of section.fields) {
          expect(tiposValidos.has(field.type)).toBe(true);
        }
      }
    }
  });
});
