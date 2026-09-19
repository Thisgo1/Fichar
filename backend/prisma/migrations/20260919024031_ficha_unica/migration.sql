-- Consolidation of CharacterSheet into Sheet with kind (ADR-0003), preserving data.

-- AlterTable: new columns on SheetTemplate
ALTER TABLE "SheetTemplate" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'PERSONAGEM';

-- RenameTable: CharacterSheet -> Sheet (references from Membro follow automatically)
ALTER TABLE "CharacterSheet" RENAME TO "Sheet";

-- AlterTable: new columns on Sheet
ALTER TABLE "Sheet" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'PERSONAGEM';
ALTER TABLE "Sheet" ADD COLUMN "parentId" TEXT;
