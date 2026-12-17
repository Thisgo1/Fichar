import { PrismaClient } from '@prisma/client';
import {
  dnd5eTemplateSections,
  dnd5eEstatBlockSections,
  dnd5eItemSections,
  dnd5eMagiaSections,
} from '../src/modules/templates/template-5e';
import type { TemplateSection } from '../src/modules/templates/template-5e';

const prisma = new PrismaClient();

const SYSTEM = 'D&D 5e';

const templates: Array<{ kind: string; name: string; sections: TemplateSection[] }> = [
  { kind: 'PERSONAGEM', name: 'Ficha D&D 5e', sections: dnd5eTemplateSections },
  { kind: 'MONSTRO', name: 'Monstro D&D 5e', sections: dnd5eEstatBlockSections },
  { kind: 'NPC', name: 'NPC D&D 5e', sections: dnd5eEstatBlockSections },
  { kind: 'FAMILIAR', name: 'Familiar D&D 5e', sections: dnd5eEstatBlockSections },
  { kind: 'ITEM', name: 'Item D&D 5e', sections: dnd5eItemSections },
  { kind: 'MAGIA', name: 'Magia D&D 5e', sections: dnd5eMagiaSections },
];

async function main(): Promise<void> {
  for (const template of templates) {
    const existing = await prisma.sheetTemplate.findFirst({
      where: { system: SYSTEM, kind: template.kind },
    });
    if (existing) {
      console.log(`Template ${template.kind} já existe, pulando.`);
      continue;
    }
    await prisma.sheetTemplate.create({
      data: {
        name: template.name,
        system: SYSTEM,
        kind: template.kind,
        fields: JSON.stringify({ sections: template.sections }),
      },
    });
    console.log(`Template ${template.kind} criado.`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
