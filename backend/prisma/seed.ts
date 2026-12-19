import { PrismaClient } from '@prisma/client';
import {
  dnd5eTemplateSections,
  dnd5eEstatBlockSections,
  dnd5eItemSections,
  dnd5eMagiaSections,
} from '../src/modules/templates/template-5e';
import { dnd55TemplateSections } from '../src/modules/templates/template-5e-2024';
import { coc7eTemplateSections } from '../src/modules/templates/template-coc7e';
import type { TemplateSection } from '../src/modules/templates/template-5e';

const prisma = new PrismaClient();

const templates: Array<{ system: string; kind: string; name: string; sections: TemplateSection[] }> = [
  { system: 'D&D 5e', kind: 'PERSONAGEM', name: 'Ficha D&D 5e', sections: dnd5eTemplateSections },
  { system: 'D&D 5e', kind: 'MONSTRO', name: 'Monstro D&D 5e', sections: dnd5eEstatBlockSections },
  { system: 'D&D 5e', kind: 'NPC', name: 'NPC D&D 5e', sections: dnd5eEstatBlockSections },
  { system: 'D&D 5e', kind: 'FAMILIAR', name: 'Familiar D&D 5e', sections: dnd5eEstatBlockSections },
  { system: 'D&D 5e', kind: 'ITEM', name: 'Item D&D 5e', sections: dnd5eItemSections },
  { system: 'D&D 5e', kind: 'MAGIA', name: 'Magia D&D 5e', sections: dnd5eMagiaSections },
  { system: 'D&D 5.5 (2024)', kind: 'PERSONAGEM', name: 'Ficha D&D 5.5 (2024)', sections: dnd55TemplateSections },
  { system: 'D&D 5.5 (2024)', kind: 'MONSTRO', name: 'Monstro D&D 5.5 (2024)', sections: dnd5eEstatBlockSections },
  { system: 'D&D 5.5 (2024)', kind: 'NPC', name: 'NPC D&D 5.5 (2024)', sections: dnd5eEstatBlockSections },
  { system: 'D&D 5.5 (2024)', kind: 'FAMILIAR', name: 'Familiar D&D 5.5 (2024)', sections: dnd5eEstatBlockSections },
  { system: 'D&D 5.5 (2024)', kind: 'ITEM', name: 'Item D&D 5.5 (2024)', sections: dnd5eItemSections },
  { system: 'D&D 5.5 (2024)', kind: 'MAGIA', name: 'Magia D&D 5.5 (2024)', sections: dnd5eMagiaSections },
  { system: 'Chamado de Cthulhu 7e', kind: 'PERSONAGEM', name: 'Investigador CoC 7e', sections: coc7eTemplateSections },
  { system: 'Chamado de Cthulhu 7e', kind: 'MONSTRO', name: 'Criatura dos Mitos CoC 7e', sections: dnd5eEstatBlockSections },
  { system: 'Chamado de Cthulhu 7e', kind: 'NPC', name: 'NPC CoC 7e', sections: dnd5eEstatBlockSections },
  { system: 'Chamado de Cthulhu 7e', kind: 'ITEM', name: 'Item / Tomo CoC 7e', sections: dnd5eItemSections },
  { system: 'Chamado de Cthulhu 7e', kind: 'MAGIA', name: 'Feitiço dos Mitos CoC 7e', sections: dnd5eMagiaSections },
];

async function main(): Promise<void> {
  for (const template of templates) {
    const existing = await prisma.sheetTemplate.findFirst({
      where: { system: template.system, kind: template.kind },
    });
    if (existing) {
      const nextFields = JSON.stringify({ sections: template.sections });
      if (existing.fields !== nextFields) {
        await prisma.sheetTemplate.update({
          where: { id: existing.id },
          data: { fields: nextFields },
        });
        console.log(`Template ${template.system} (${template.kind}) atualizado.`);
      } else {
        console.log(`Template ${template.system} (${template.kind}) já existe, pulando.`);
      }
      continue;
    }
    await prisma.sheetTemplate.create({
      data: {
        name: template.name,
        system: template.system,
        kind: template.kind,
        fields: JSON.stringify({ sections: template.sections }),
      },
    });
    console.log(`Template ${template.system} (${template.kind}) criado.`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
