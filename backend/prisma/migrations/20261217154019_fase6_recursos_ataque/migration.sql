-- CreateTable
CREATE TABLE "MesaRecurso" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mesaId" TEXT NOT NULL,
    "membroId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "atual" INTEGER NOT NULL,
    "max" INTEGER NOT NULL,
    "descanso" TEXT NOT NULL DEFAULT 'LONGO',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MesaRecurso_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MesaRecurso_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
