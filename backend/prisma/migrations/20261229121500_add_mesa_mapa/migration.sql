-- CreateTable
CREATE TABLE "MesaMapa" (
    "id" TEXT NOT NULL,
    "mesaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "presetId" TEXT,
    "imagemData" TEXT,
    "imagemMime" TEXT,
    "larguraCols" INTEGER NOT NULL DEFAULT 20,
    "alturaRows" INTEGER NOT NULL DEFAULT 15,
    "escalaMetros" DOUBLE PRECISION NOT NULL DEFAULT 1.5,
    "gridVisivel" BOOLEAN NOT NULL DEFAULT true,
    "gridOpacidade" DOUBLE PRECISION NOT NULL DEFAULT 0.35,
    "ativo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MesaMapa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesaMapaPosicao" (
    "id" TEXT NOT NULL,
    "mapaId" TEXT NOT NULL,
    "combatenteId" TEXT NOT NULL,
    "col" INTEGER NOT NULL,
    "row" INTEGER NOT NULL,
    "tamanho" INTEGER NOT NULL DEFAULT 1,
    "visivel" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MesaMapaPosicao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MesaMapa_mesaId_idx" ON "MesaMapa"("mesaId");

-- CreateIndex
CREATE UNIQUE INDEX "MesaMapaPosicao_mapaId_combatenteId_key" ON "MesaMapaPosicao"("mapaId", "combatenteId");

-- AddForeignKey
ALTER TABLE "MesaMapa" ADD CONSTRAINT "MesaMapa_mesaId_fkey" FOREIGN KEY ("mesaId") REFERENCES "Mesa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MesaMapaPosicao" ADD CONSTRAINT "MesaMapaPosicao_mapaId_fkey" FOREIGN KEY ("mapaId") REFERENCES "MesaMapa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MesaMapaPosicao" ADD CONSTRAINT "MesaMapaPosicao_combatenteId_fkey" FOREIGN KEY ("combatenteId") REFERENCES "Combatente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
