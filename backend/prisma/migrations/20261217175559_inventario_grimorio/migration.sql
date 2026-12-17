-- CreateTable
CREATE TABLE "MembroItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mesaId" TEXT NOT NULL,
    "membroId" TEXT NOT NULL,
    "sheetId" TEXT,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'Item',
    "quantidade" INTEGER NOT NULL DEFAULT 1,
    "equipado" BOOLEAN NOT NULL DEFAULT false,
    "sintonizado" BOOLEAN NOT NULL DEFAULT false,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MembroItem_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MembroItem_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MembroMagia" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mesaId" TEXT NOT NULL,
    "membroId" TEXT NOT NULL,
    "sheetId" TEXT,
    "nome" TEXT NOT NULL,
    "nivel" INTEGER NOT NULL DEFAULT 0,
    "escola" TEXT NOT NULL DEFAULT 'Evocação',
    "preparada" BOOLEAN NOT NULL DEFAULT true,
    "alcance" TEXT,
    "descricao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MembroMagia_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MembroMagia_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
