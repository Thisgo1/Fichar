-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SheetTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "system" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'PERSONAGEM',
    "fields" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SheetTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sheet" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'PERSONAGEM',
    "name" TEXT NOT NULL,
    "values" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sheet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mesa" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "inviteCode" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "combateAtivo" BOOLEAN NOT NULL DEFAULT false,
    "rodada" INTEGER NOT NULL DEFAULT 1,
    "turnoAtual" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mesa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Membro" (
    "id" TEXT NOT NULL,
    "mesaId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sheetId" TEXT NOT NULL,
    "hpAtual" INTEGER,
    "hpTemp" INTEGER NOT NULL DEFAULT 0,
    "condicoes" TEXT NOT NULL DEFAULT '[]',
    "deathSavesSucessos" INTEGER NOT NULL DEFAULT 0,
    "deathSavesFalhas" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Membro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Combatente" (
    "id" TEXT NOT NULL,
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
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Combatente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesaEvento" (
    "id" TEXT NOT NULL,
    "mesaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MesaEvento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesaRecurso" (
    "id" TEXT NOT NULL,
    "mesaId" TEXT NOT NULL,
    "membroId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "atual" INTEGER NOT NULL,
    "max" INTEGER NOT NULL,
    "descanso" TEXT NOT NULL DEFAULT 'LONGO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MesaRecurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembroItem" (
    "id" TEXT NOT NULL,
    "mesaId" TEXT NOT NULL,
    "membroId" TEXT NOT NULL,
    "sheetId" TEXT,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'Item',
    "quantidade" INTEGER NOT NULL DEFAULT 1,
    "equipado" BOOLEAN NOT NULL DEFAULT false,
    "sintonizado" BOOLEAN NOT NULL DEFAULT false,
    "notas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MembroItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembroMagia" (
    "id" TEXT NOT NULL,
    "mesaId" TEXT NOT NULL,
    "membroId" TEXT NOT NULL,
    "sheetId" TEXT,
    "nome" TEXT NOT NULL,
    "nivel" INTEGER NOT NULL DEFAULT 0,
    "escola" TEXT NOT NULL DEFAULT 'Evocação',
    "preparada" BOOLEAN NOT NULL DEFAULT true,
    "alcance" TEXT,
    "descricao" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MembroMagia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Mesa_inviteCode_key" ON "Mesa"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX "Membro_mesaId_userId_key" ON "Membro"("mesaId", "userId");

-- AddForeignKey
ALTER TABLE "Sheet" ADD CONSTRAINT "Sheet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sheet" ADD CONSTRAINT "Sheet_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "SheetTemplate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sheet" ADD CONSTRAINT "Sheet_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Sheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mesa" ADD CONSTRAINT "Mesa_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Membro" ADD CONSTRAINT "Membro_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Membro" ADD CONSTRAINT "Membro_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Membro" ADD CONSTRAINT "Membro_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "Sheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Combatente" ADD CONSTRAINT "Combatente_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Combatente" ADD CONSTRAINT "Combatente_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Combatente" ADD CONSTRAINT "Combatente_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "Sheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MesaEvento" ADD CONSTRAINT "MesaEvento_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MesaRecurso" ADD CONSTRAINT "MesaRecurso_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MesaRecurso" ADD CONSTRAINT "MesaRecurso_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembroItem" ADD CONSTRAINT "MembroItem_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembroItem" ADD CONSTRAINT "MembroItem_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembroMagia" ADD CONSTRAINT "MembroMagia_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembroMagia" ADD CONSTRAINT "MembroMagia_membroId_fkey" FOREIGN KEY ("membroId") REFERENCES "Membro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

