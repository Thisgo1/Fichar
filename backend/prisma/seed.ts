import { PrismaClient } from '@prisma/client';
import { dnd5eTemplateSections } from '../src/modules/templates/template-5e';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const existing = await prisma.sheetTemplate.findFirst({ where: { system: 'D&D 5e' } });
  if (existing) {
    console.log('Template D&D 5e já existe, seed ignorado.');
    return;
  }

  await prisma.sheetTemplate.create({
    data: {
      name: 'Ficha D&D 5e',
      system: 'D&D 5e',
      fields: JSON.stringify({ sections: dnd5eTemplateSections }),
    },
  });
  console.log('Template D&D 5e criado.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
