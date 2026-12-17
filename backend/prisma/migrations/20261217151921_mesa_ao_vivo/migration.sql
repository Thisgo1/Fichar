-- CreateTable
CREATE TABLE "Combatente" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mesaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "membroId" TEXT,
    "sheetId" TEXT,
    "nome" TEXT NOT NULL,
    "iniciativa" INTEGER NOT NULL DEFAULT 0,
    "hpMax" INTEGER NOT NULL,
    "hpAtual" INTEGER NOT NULL,
    "hpTemp" INTEGER NOT NULL DEFAULT 0,
    "ca" INTEGER,
    "dex" INTEGER NOT NULL DEFAULT 10,
    "condicoes" TEXT NOT NULL DEFAULT '[]',
    "posicionado" BOOLEAN NOT NULL DEFAULT true,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Combatente_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Combatente_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Combatente_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "Sheet" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MesaEvento" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mesaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MesaEvento_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Membro" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mesaId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sheetId" TEXT NOT NULL,
    "hpAtual" INTEGER,
    "hpTemp" INTEGER NOT NULL DEFAULT 0,
    "condicoes" TEXT NOT NULL DEFAULT '[]',
    "deathSavesSucessos" INTEGER NOT NULL DEFAULT 0,
    "deathSavesFalhas" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Membro_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Membro_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Membro_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "Sheet" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Membro" ("createdAt", "id", "mesaId", "sheetId", "userId") SELECT "createdAt", "id", "mesaId", "sheetId", "userId" FROM "Membro";
DROP TABLE "Membro";
ALTER TABLE "new_Membro" RENAME TO "Membro";
CREATE UNIQUE INDEX "Membro_mesaId_userId_key" ON "Membro"("mesaId", "userId");
CREATE TABLE "new_Mesa" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "inviteCode" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "combateAtivo" BOOLEAN NOT NULL DEFAULT false,
    "rodada" INTEGER NOT NULL DEFAULT 1,
    "turnoAtual" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Mesa_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Mesa" ("createdAt", "id", "inviteCode", "name", "ownerId", "updatedAt") SELECT "createdAt", "id", "inviteCode", "name", "ownerId", "updatedAt" FROM "Mesa";
DROP TABLE "Mesa";
ALTER TABLE "new_Mesa" RENAME TO "Mesa";
CREATE UNIQUE INDEX "Mesa_inviteCode_key" ON "Mesa"("inviteCode");
CREATE TABLE "new_Sheet" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL DEFAULT 'PERSONAGEM',
    "name" TEXT NOT NULL,
    "values" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Sheet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Sheet_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "SheetTemplate" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Sheet_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Sheet" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Sheet" ("createdAt", "id", "kind", "name", "parentId", "templateId", "updatedAt", "userId", "values") SELECT "createdAt", "id", "kind", "name", "parentId", "templateId", "updatedAt", "userId", "values" FROM "Sheet";
DROP TABLE "Sheet";
ALTER TABLE "new_Sheet" RENAME TO "Sheet";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
