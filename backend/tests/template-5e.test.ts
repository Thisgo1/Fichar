import { describe, expect, it } from 'vitest';
import { dnd5eValuesSchema } from '../src/modules/sheets/sheet-values-5e';
import { dnd5eTemplateSections } from '../src/modules/templates/template-5e';

function collectFieldKeys(): string[] {
  return dnd5eTemplateSections.flatMap((section) => section.fields.map((field) => field.key));
}

describe('template D&D 5e', () => {
  it('declara exatamente os campos validados pelo schema de valores', () => {
    const schemaKeys = Object.keys(dnd5eValuesSchema.shape).sort();
    const templateKeys = [...collectFieldKeys()].sort();

    expect(templateKeys).toEqual(schemaKeys);
  });

  it('não duplica chaves de campos', () => {
    const keys = collectFieldKeys();
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('usa apenas tipos de campo suportados pelo frontend', () => {
    const tiposValidos = new Set(['text', 'number', 'textarea', 'select']);
    for (const section of dnd5eTemplateSections) {
      for (const field of section.fields) {
        expect(tiposValidos.has(field.type)).toBe(true);
      }
    }
  });
});
