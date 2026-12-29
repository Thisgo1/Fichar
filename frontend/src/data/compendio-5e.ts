// Gerado a partir dos livros D&D 5e (Manual dos Monstros, Guia do Mestre), D&D 5.5 (PHB 2024) e Zaman's Guide

export interface MonstroPreset {
  nome: string
  tipo?: string
  hpMax: number
  ca: number
  dex: number
  nd: string
}

export interface ItemPreset {
  nome: string
  tipo: 'Arma' | 'Armadura' | 'Poção' | 'Item'
  quantidade: number
  raridade?: string
  sintonizacao?: boolean
  detalhes?: string
  fonte?: string
}

export interface MagiaPreset {
  nome: string
  nivel: number
  escola: string
  classes?: string
  tempo?: string
  alcance?: string
  componentes?: string
  duracao?: string
  concentracao?: boolean
  ritual?: boolean
  fonte?: string
}

export interface RecursoPreset {
  nome: string
  max: number
  descanso: 'CURTO' | 'LONGO'
  classe?: string
  fonte?: string
}

export interface AtaquePreset {
  nome: string
  bonus: number
  formula: string
  maestria?: string
  fonte?: string
}

export const MONSTROS_PRESETS: MonstroPreset[] = [
  {
    "nome": "Aarakocra",
    "tipo": "Humanoide Médio (aarakocra), neutro e bom",
    "hpMax": 13,
    "ca": 12,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Abocanhador Matraqueante",
    "tipo": "Aberração Média, neutro",
    "hpMax": 67,
    "ca": 9,
    "dex": 8,
    "nd": "2"
  },
  {
    "nome": "Abutre",
    "tipo": "Besta Média, imparcial",
    "hpMax": 5,
    "ca": 10,
    "dex": 10,
    "nd": "0"
  },
  {
    "nome": "Abutre Gigante",
    "tipo": "Besta Grande, neutro e mau",
    "hpMax": 22,
    "ca": 10,
    "dex": 10,
    "nd": "1"
  },
  {
    "nome": "Acólito",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 9,
    "ca": 10,
    "dex": 10,
    "nd": "1/4"
  },
  {
    "nome": "Alce",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 13,
    "ca": 10,
    "dex": 10,
    "nd": "1/4"
  },
  {
    "nome": "Alce Gigante",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 42,
    "ca": 14,
    "dex": 16,
    "nd": "2"
  },
  {
    "nome": "Alossauro",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 51,
    "ca": 13,
    "dex": 13,
    "nd": "2"
  },
  {
    "nome": "Ankheg",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 39,
    "ca": 14,
    "dex": 11,
    "nd": "2"
  },
  {
    "nome": "Anomalia da Água",
    "tipo": "Elemental Grande, neutro",
    "hpMax": 58,
    "ca": 13,
    "dex": 16,
    "nd": "3"
  },
  {
    "nome": "Anquilossauro",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 68,
    "ca": 15,
    "dex": 11,
    "nd": "3"
  },
  {
    "nome": "Aparição",
    "tipo": "Morto-vivo Médio, neutro e mau",
    "hpMax": 67,
    "ca": 13,
    "dex": 16,
    "nd": "5"
  },
  {
    "nome": "Aranha",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 12,
    "dex": 14,
    "nd": "0"
  },
  {
    "nome": "Aranha Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 26,
    "ca": 14,
    "dex": 16,
    "nd": "1"
  },
  {
    "nome": "Aranha Interplanar",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 32,
    "ca": 13,
    "dex": 15,
    "nd": "3"
  },
  {
    "nome": "Aranha-lobo Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 11,
    "ca": 13,
    "dex": 16,
    "nd": "1/4"
  },
  {
    "nome": "Arbusto Desperto",
    "tipo": "Planta Pequena, imparcial",
    "hpMax": 10,
    "ca": 9,
    "dex": 8,
    "nd": "0"
  },
  {
    "nome": "Arbusto Errante",
    "tipo": "Planta Grande, imparcial",
    "hpMax": 136,
    "ca": 15,
    "dex": 8,
    "nd": "5"
  },
  {
    "nome": "Arcanaloth",
    "tipo": "Corruptor Médio (yugoloth), neutro e mau",
    "hpMax": 104,
    "ca": 17,
    "dex": 12,
    "nd": "12"
  },
  {
    "nome": "Arcano",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 40,
    "ca": 12,
    "dex": 14,
    "nd": "6"
  },
  {
    "nome": "Arcebispo Kuo-toa",
    "tipo": "Humanoide Médio (kuo-toa), neutro e mau",
    "hpMax": 97,
    "ca": 13,
    "dex": 14,
    "nd": "6"
  },
  {
    "nome": "Armadura Animada",
    "tipo": "Constructo Médio, imparcial",
    "hpMax": 33,
    "ca": 18,
    "dex": 11,
    "nd": "1"
  },
  {
    "nome": "Arminho",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 13,
    "dex": 16,
    "nd": "0"
  },
  {
    "nome": "Arminho Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 9,
    "ca": 13,
    "dex": 16,
    "nd": "1/8"
  },
  {
    "nome": "Arquimago",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 99,
    "ca": 12,
    "dex": 14,
    "nd": "12"
  },
  {
    "nome": "Assassino",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência não-boa",
    "hpMax": 78,
    "ca": 15,
    "dex": 16,
    "nd": "8"
  },
  {
    "nome": "Azer",
    "tipo": "Elemental Médio, leal e neutro",
    "hpMax": 39,
    "ca": 17,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Açoitador Kuo-toa",
    "tipo": "Humanoide Médio (kuo-toa), neutro e mau",
    "hpMax": 65,
    "ca": 11,
    "dex": 10,
    "nd": "1"
  },
  {
    "nome": "Babuíno",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 3,
    "ca": 12,
    "dex": 14,
    "nd": "0"
  },
  {
    "nome": "Baleia Assassina",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 90,
    "ca": 12,
    "dex": 10,
    "nd": "3"
  },
  {
    "nome": "Bandido",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência não-leal",
    "hpMax": 11,
    "ca": 12,
    "dex": 12,
    "nd": "1/8"
  },
  {
    "nome": "Barão Sahuagin",
    "tipo": "Humanoide Grande (sahuagin), leal e mau",
    "hpMax": 76,
    "ca": 16,
    "dex": 15,
    "nd": "5"
  },
  {
    "nome": "Basilisco",
    "tipo": "Monstruosidade Média, imparcial",
    "hpMax": 52,
    "ca": 15,
    "dex": 8,
    "nd": "3"
  },
  {
    "nome": "Batedor",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 16,
    "ca": 13,
    "dex": 14,
    "nd": "1/2"
  },
  {
    "nome": "Behir",
    "tipo": "Monstruosidade Enorme, neutro e mau",
    "hpMax": 168,
    "ca": 17,
    "dex": 16,
    "nd": "11"
  },
  {
    "nome": "Besouro de Fogo Gigante",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 4,
    "ca": 13,
    "dex": 10,
    "nd": "0"
  },
  {
    "nome": "Bico de Machado",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 11,
    "dex": 12,
    "nd": "1/4"
  },
  {
    "nome": "Bidrone",
    "tipo": "Constructo Médio, leal e neutro",
    "hpMax": 11,
    "ca": 15,
    "dex": 13,
    "nd": "1/4"
  },
  {
    "nome": "Bode",
    "tipo": "Besta Média, imparcial",
    "hpMax": 4,
    "ca": 10,
    "dex": 10,
    "nd": "0"
  },
  {
    "nome": "Bode Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 11,
    "dex": 11,
    "nd": "1/2"
  },
  {
    "nome": "Bugbear",
    "tipo": "Humanoide Médio (goblinoide), caótico e mau",
    "hpMax": 27,
    "ca": 16,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Bugbear Comandante",
    "tipo": "Humanoide Médio (goblinoide), caótico e mau",
    "hpMax": 65,
    "ca": 17,
    "dex": 14,
    "nd": "3"
  },
  {
    "nome": "Bulette",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 94,
    "ca": 17,
    "dex": 11,
    "nd": "5"
  },
  {
    "nome": "Bullywug",
    "tipo": "Humanoide Médio (bullywug), neutro e mau",
    "hpMax": 11,
    "ca": 15,
    "dex": 12,
    "nd": "1/4"
  },
  {
    "nome": "Camelo",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 15,
    "ca": 9,
    "dex": 8,
    "nd": "1/8"
  },
  {
    "nome": "Capitão dos Bandidos",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência não-leal",
    "hpMax": 65,
    "ca": 15,
    "dex": 16,
    "nd": "2"
  },
  {
    "nome": "Caranguejo",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 2,
    "ca": 11,
    "dex": 11,
    "nd": "0"
  },
  {
    "nome": "Caranguejo Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 13,
    "ca": 15,
    "dex": 15,
    "nd": "1/8"
  },
  {
    "nome": "Carniçal",
    "tipo": "Morto-vivo Médio, caótico e mau",
    "hpMax": 22,
    "ca": 12,
    "dex": 15,
    "nd": "1"
  },
  {
    "nome": "Cavaleiro",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 52,
    "ca": 18,
    "dex": 11,
    "nd": "3"
  },
  {
    "nome": "Cavaleiro Githyanki",
    "tipo": "Humanoide Médio (gith), leal e mau",
    "hpMax": 91,
    "ca": 18,
    "dex": 14,
    "nd": "8"
  },
  {
    "nome": "Cavalo Marinho",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 11,
    "dex": 12,
    "nd": "0"
  },
  {
    "nome": "Cavalo Marinho Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 16,
    "ca": 13,
    "dex": 15,
    "nd": "1/2"
  },
  {
    "nome": "Cavalo de Carga",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 10,
    "dex": 10,
    "nd": "1/4"
  },
  {
    "nome": "Cavalo de Guerra",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 11,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Cavalo de Montaria",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 13,
    "ca": 10,
    "dex": 10,
    "nd": "1/4"
  },
  {
    "nome": "Caçador Invisível",
    "tipo": "Elemental Médio, neutro",
    "hpMax": 104,
    "ca": 14,
    "dex": 19,
    "nd": "6"
  },
  {
    "nome": "Centauro",
    "tipo": "Monstruosidade Grande, neutro e bom",
    "hpMax": 45,
    "ca": 12,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Centopeia Gigante",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 4,
    "ca": 13,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Chacal",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 3,
    "ca": 12,
    "dex": 15,
    "nd": "0"
  },
  {
    "nome": "Chasme",
    "tipo": "Corruptor Grande (demônio), caótico e mau",
    "hpMax": 84,
    "ca": 15,
    "dex": 15,
    "nd": "6"
  },
  {
    "nome": "Chefe Goblin",
    "tipo": "Humanoide Pequeno (goblinoide), neutro e mau",
    "hpMax": 21,
    "ca": 17,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Chuul",
    "tipo": "Aberração Grande, caótico e mau",
    "hpMax": 93,
    "ca": 16,
    "dex": 10,
    "nd": "4"
  },
  {
    "nome": "Ciclope",
    "tipo": "Gigante Enorme, caótico e neutro",
    "hpMax": 138,
    "ca": 14,
    "dex": 11,
    "nd": "6"
  },
  {
    "nome": "Cobra Constritora",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 13,
    "ca": 12,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Cobra Constritora Gigante",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 60,
    "ca": 12,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Cobra Voadora",
    "tipo": "Besta miúda, imparcial",
    "hpMax": 5,
    "ca": 14,
    "dex": 18,
    "nd": "1/8"
  },
  {
    "nome": "Cocatriz",
    "tipo": "Monstruosidade Pequena, imparcial",
    "hpMax": 27,
    "ca": 11,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Comandante de Guerra Orc",
    "tipo": "Humanoide Médio (orc), caótico e mau",
    "hpMax": 93,
    "ca": 16,
    "dex": 12,
    "nd": "4"
  },
  {
    "nome": "Coruja",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 11,
    "dex": 13,
    "nd": "0"
  },
  {
    "nome": "Coruja Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 12,
    "dex": 15,
    "nd": "1/4"
  },
  {
    "nome": "Corvo",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 12,
    "dex": 14,
    "nd": "0"
  },
  {
    "nome": "Couatl",
    "tipo": "Celestial Médio, leal e bom",
    "hpMax": 97,
    "ca": 19,
    "dex": 20,
    "nd": "4"
  },
  {
    "nome": "Crocodilo",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 12,
    "dex": 10,
    "nd": "1/2"
  },
  {
    "nome": "Crocodilo Gigante",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 85,
    "ca": 14,
    "dex": 9,
    "nd": "5"
  },
  {
    "nome": "Cultista",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência não-boa",
    "hpMax": 9,
    "ca": 12,
    "dex": 12,
    "nd": "1/8"
  },
  {
    "nome": "Cão Infernal",
    "tipo": "Corruptor Médio, leal e mau",
    "hpMax": 45,
    "ca": 15,
    "dex": 12,
    "nd": "3"
  },
  {
    "nome": "Cão Teleportador",
    "tipo": "Fada Média, leal e bom",
    "hpMax": 22,
    "ca": 13,
    "dex": 17,
    "nd": "1/4"
  },
  {
    "nome": "Cão da Morte",
    "tipo": "Monstruosidade Média, neutro e mau",
    "hpMax": 39,
    "ca": 12,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Demônio das Sombras",
    "tipo": "Corruptor Médio (demônio), caótico e mau",
    "hpMax": 66,
    "ca": 13,
    "dex": 17,
    "nd": "4"
  },
  {
    "nome": "Deva",
    "tipo": "Celestial Médio, leal e bom",
    "hpMax": 136,
    "ca": 17,
    "dex": 18,
    "nd": "10"
  },
  {
    "nome": "Devorador de Mentes",
    "tipo": "Aberração Média, leal e mau",
    "hpMax": 71,
    "ca": 15,
    "dex": 12,
    "nd": "7"
  },
  {
    "nome": "Diabo Barbado",
    "tipo": "Corruptor Médio (diabo), leal e mau",
    "hpMax": 52,
    "ca": 13,
    "dex": 15,
    "nd": "3"
  },
  {
    "nome": "Diabo Farpado",
    "tipo": "Corruptor Médio (diabo), leal e mau",
    "hpMax": 110,
    "ca": 15,
    "dex": 17,
    "nd": "5"
  },
  {
    "nome": "Diabo dos Espinhos",
    "tipo": "Corruptor Pequeno (diabo), leal e mau",
    "hpMax": 22,
    "ca": 13,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Diabo dos Ossos",
    "tipo": "Corruptor Grande (diabo), leal e mau",
    "hpMax": 142,
    "ca": 19,
    "dex": 16,
    "nd": "9"
  },
  {
    "nome": "Diabrete",
    "tipo": "Corruptor Miúdo (diabo, metamorfo), leal e mau",
    "hpMax": 10,
    "ca": 13,
    "dex": 17,
    "nd": "1"
  },
  {
    "nome": "Djinni",
    "tipo": "Elemental Grande, caótico e bom",
    "hpMax": 161,
    "ca": 17,
    "dex": 15,
    "nd": "11"
  },
  {
    "nome": "Dragão Azul Adulto",
    "tipo": "Dragão Enorme, leal e mau",
    "hpMax": 225,
    "ca": 19,
    "dex": 10,
    "nd": "16"
  },
  {
    "nome": "Dragão Azul Filhote",
    "tipo": "Dragão Médio, leal e mau",
    "hpMax": 52,
    "ca": 17,
    "dex": 10,
    "nd": "3"
  },
  {
    "nome": "Dragão Azul Jovem",
    "tipo": "Dragão Grande, leal e mau",
    "hpMax": 152,
    "ca": 18,
    "dex": 10,
    "nd": "9"
  },
  {
    "nome": "Dragão Branco Adulto",
    "tipo": "Dragão Enorme, caótico e mau",
    "hpMax": 200,
    "ca": 18,
    "dex": 10,
    "nd": "13"
  },
  {
    "nome": "Dragão Branco Filhote",
    "tipo": "Dragão Médio, caótico e mau",
    "hpMax": 32,
    "ca": 16,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Dragão Branco Jovem",
    "tipo": "Dragão Grande, caótico e mau",
    "hpMax": 133,
    "ca": 17,
    "dex": 10,
    "nd": "6"
  },
  {
    "nome": "Dragão Negro Ancião",
    "tipo": "Dragão Imenso, caótico e mau",
    "hpMax": 367,
    "ca": 22,
    "dex": 14,
    "nd": "21"
  },
  {
    "nome": "Dragão Negro Filhote",
    "tipo": "Dragão Médio, caótico e mau",
    "hpMax": 33,
    "ca": 17,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Dragão Negro Jovem",
    "tipo": "Dragão Grande, caótico e mau",
    "hpMax": 127,
    "ca": 18,
    "dex": 14,
    "nd": "7"
  },
  {
    "nome": "Dragão Verde Ancião",
    "tipo": "Dragão Imenso, leal e mau",
    "hpMax": 385,
    "ca": 21,
    "dex": 12,
    "nd": "22"
  },
  {
    "nome": "Dragão Verde Filhote",
    "tipo": "Dragão Médio, leal e mau",
    "hpMax": 38,
    "ca": 17,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Dragão Verde Jovem",
    "tipo": "Dragão Grande, leal e mau",
    "hpMax": 136,
    "ca": 18,
    "dex": 12,
    "nd": "8"
  },
  {
    "nome": "Dragão Vermelho Adulto",
    "tipo": "Dragão Enorme, caótico e mau",
    "hpMax": 256,
    "ca": 19,
    "dex": 10,
    "nd": "17"
  },
  {
    "nome": "Dragão Vermelho Filhote",
    "tipo": "Dragão Médio, caótico e mau",
    "hpMax": 75,
    "ca": 17,
    "dex": 10,
    "nd": "4"
  },
  {
    "nome": "Dragão Vermelho Jovem",
    "tipo": "Dragão Grande, caótico e mau",
    "hpMax": 178,
    "ca": 18,
    "dex": 10,
    "nd": "10"
  },
  {
    "nome": "Dragão Vermelho das Sombras Jovem",
    "tipo": "Dragão Grande, caótico e mau",
    "hpMax": 178,
    "ca": 18,
    "dex": 10,
    "nd": "13"
  },
  {
    "nome": "Dragão de Bronze Filhote",
    "tipo": "Dragão Médio, leal e bom",
    "hpMax": 32,
    "ca": 17,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Dragão de Cobre Ancião",
    "tipo": "Dragão Imenso, caótico e bom",
    "hpMax": 350,
    "ca": 21,
    "dex": 12,
    "nd": "21"
  },
  {
    "nome": "Dragão de Cobre Filhote",
    "tipo": "Dragão Médio, caótico e bom",
    "hpMax": 22,
    "ca": 16,
    "dex": 12,
    "nd": "1"
  },
  {
    "nome": "Dragão de Latão Filhote",
    "tipo": "Dragão Médio, caótico e bom",
    "hpMax": 16,
    "ca": 16,
    "dex": 10,
    "nd": "1"
  },
  {
    "nome": "Dragão de Ouro Ancião",
    "tipo": "Dragão Imenso, leal e bom",
    "hpMax": 546,
    "ca": 22,
    "dex": 14,
    "nd": "24"
  },
  {
    "nome": "Dragão de Ouro Filhote",
    "tipo": "Dragão Médio, leal e bom",
    "hpMax": 60,
    "ca": 17,
    "dex": 14,
    "nd": "3"
  },
  {
    "nome": "Dragão de Prata Ancião",
    "tipo": "Dragão Imenso, leal e bom",
    "hpMax": 487,
    "ca": 22,
    "dex": 10,
    "nd": "23"
  },
  {
    "nome": "Dragão de Prata Filhote",
    "tipo": "Dragão Médio, leal e bom",
    "hpMax": 45,
    "ca": 17,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Dragão de Prata Jovem",
    "tipo": "Dragão Grande, leal e bom",
    "hpMax": 168,
    "ca": 18,
    "dex": 10,
    "nd": "9"
  },
  {
    "nome": "Dretch",
    "tipo": "Corruptor Pequeno (demônio), caótico e mau",
    "hpMax": 18,
    "ca": 11,
    "dex": 11,
    "nd": "1/4"
  },
  {
    "nome": "Drider",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 123,
    "ca": 19,
    "dex": 16,
    "nd": "6"
  },
  {
    "nome": "Drow",
    "tipo": "Humanoide Médio (elfo), neutro e mau",
    "hpMax": 13,
    "ca": 15,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Drow Arcano",
    "tipo": "Humanoide Médio (elfo), neutro e mau",
    "hpMax": 45,
    "ca": 12,
    "dex": 14,
    "nd": "7"
  },
  {
    "nome": "Drow Guerreiro de Elite",
    "tipo": "Humanoide Médio (elfo), neutro e mau",
    "hpMax": 71,
    "ca": 18,
    "dex": 18,
    "nd": "5"
  },
  {
    "nome": "Drow Sacerdotisa de Lolth",
    "tipo": "Humanoide Médio (elfo), neutro e mau",
    "hpMax": 71,
    "ca": 16,
    "dex": 14,
    "nd": "8"
  },
  {
    "nome": "Druida",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 27,
    "ca": 11,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Duergar",
    "tipo": "Humanoide Médio (anão), leal e mau",
    "hpMax": 26,
    "ca": 16,
    "dex": 11,
    "nd": "1"
  },
  {
    "nome": "Elefante",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 76,
    "ca": 12,
    "dex": 9,
    "nd": "4"
  },
  {
    "nome": "Elemental da Terra",
    "tipo": "Elemental Grande, neutro",
    "hpMax": 126,
    "ca": 17,
    "dex": 8,
    "nd": "5"
  },
  {
    "nome": "Elemental da Água",
    "tipo": "Elemental Grande, neutro",
    "hpMax": 114,
    "ca": 14,
    "dex": 14,
    "nd": "5"
  },
  {
    "nome": "Elemental do Ar",
    "tipo": "Elemental Grande, neutro",
    "hpMax": 90,
    "ca": 15,
    "dex": 20,
    "nd": "5"
  },
  {
    "nome": "Elemental do Fogo",
    "tipo": "Elemental Grande, neutro",
    "hpMax": 102,
    "ca": 13,
    "dex": 17,
    "nd": "5"
  },
  {
    "nome": "Ente",
    "tipo": "Planta Enorme, caótico e bom",
    "hpMax": 138,
    "ca": 16,
    "dex": 8,
    "nd": "9"
  },
  {
    "nome": "Escorpião",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 11,
    "dex": 11,
    "nd": "0"
  },
  {
    "nome": "Escorpião Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 52,
    "ca": 15,
    "dex": 13,
    "nd": "3"
  },
  {
    "nome": "Espada Voadora",
    "tipo": "Constructo Pequeno, imparcial",
    "hpMax": 17,
    "ca": 17,
    "dex": 15,
    "nd": "1/4"
  },
  {
    "nome": "Espantalho",
    "tipo": "Constructo Médio, caótico e mau",
    "hpMax": 36,
    "ca": 11,
    "dex": 13,
    "nd": "1"
  },
  {
    "nome": "Espectro",
    "tipo": "Morto-vivo Médio, caótico e mau",
    "hpMax": 22,
    "ca": 12,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Espeto Infectado",
    "tipo": "Planta Média, neutro e mau",
    "hpMax": 11,
    "ca": 12,
    "dex": 12,
    "nd": "1/4"
  },
  {
    "nome": "Espião",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 27,
    "ca": 12,
    "dex": 15,
    "nd": "1"
  },
  {
    "nome": "Esporo de Gás",
    "tipo": "Planta Grande, imparcial",
    "hpMax": 1,
    "ca": 5,
    "dex": 1,
    "nd": "1/2"
  },
  {
    "nome": "Esqueleto",
    "tipo": "Morto-vivo Médio, leal e mau",
    "hpMax": 13,
    "ca": 13,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Esqueleto de Cavalo de Guerra",
    "tipo": "Morto-vivo Grande, leal e mau",
    "hpMax": 22,
    "ca": 13,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Esqueleto de Minotauro",
    "tipo": "Morto-vivo Grande, leal e mau",
    "hpMax": 67,
    "ca": 12,
    "dex": 11,
    "nd": "2"
  },
  {
    "nome": "Ettercap",
    "tipo": "Monstruosidade Média, neutro e mau",
    "hpMax": 44,
    "ca": 13,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Ettin",
    "tipo": "Gigante Grande, caótico e mau",
    "hpMax": 85,
    "ca": 12,
    "dex": 8,
    "nd": "4"
  },
  {
    "nome": "Falcão",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 13,
    "dex": 16,
    "nd": "0"
  },
  {
    "nome": "Falcão de Sangue",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 7,
    "ca": 12,
    "dex": 14,
    "nd": "1/8"
  },
  {
    "nome": "Fanático do Culto",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência não-boa",
    "hpMax": 33,
    "ca": 13,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Flumph",
    "tipo": "Aberração Pequena, leal e bom",
    "hpMax": 7,
    "ca": 12,
    "dex": 15,
    "nd": "1/8"
  },
  {
    "nome": "Fogo-fátuo",
    "tipo": "Morto-vivo Miúdo, caótico e mau",
    "hpMax": 22,
    "ca": 19,
    "dex": 28,
    "nd": "2"
  },
  {
    "nome": "Fomori",
    "tipo": "Gigante Enorme, caótico e mau",
    "hpMax": 149,
    "ca": 14,
    "dex": 10,
    "nd": "8"
  },
  {
    "nome": "Fungo Violeta",
    "tipo": "Planta Média, imparcial",
    "hpMax": 18,
    "ca": 5,
    "dex": 1,
    "nd": "1/4"
  },
  {
    "nome": "Furioso",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência caótica",
    "hpMax": 67,
    "ca": 13,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Galeb Duhr",
    "tipo": "Elemental Médio, neutro",
    "hpMax": 85,
    "ca": 16,
    "dex": 14,
    "nd": "6"
  },
  {
    "nome": "Galho Infectado",
    "tipo": "Planta Pequena, neutro e mau",
    "hpMax": 4,
    "ca": 13,
    "dex": 13,
    "nd": "1/8"
  },
  {
    "nome": "Garra Rastejante",
    "tipo": "Morto-vivo Miúdo, neutro e mau",
    "hpMax": 2,
    "ca": 12,
    "dex": 14,
    "nd": "0"
  },
  {
    "nome": "Gato",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 2,
    "ca": 12,
    "dex": 15,
    "nd": "0"
  },
  {
    "nome": "Gigante da Colina",
    "tipo": "Gigante Enorme, caótico e mau",
    "hpMax": 105,
    "ca": 13,
    "dex": 8,
    "nd": "5"
  },
  {
    "nome": "Gigante da Tempestade",
    "tipo": "Gigante Enorme, caótico e bom",
    "hpMax": 230,
    "ca": 16,
    "dex": 14,
    "nd": "13"
  },
  {
    "nome": "Gigante das Nuvens",
    "tipo": "Gigante Enorme, neutro e bom (50%) ou neutro e mau (50%)",
    "hpMax": 200,
    "ca": 14,
    "dex": 10,
    "nd": "9"
  },
  {
    "nome": "Gigante de Pedra",
    "tipo": "Gigante Enorme, neutro",
    "hpMax": 126,
    "ca": 17,
    "dex": 15,
    "nd": "7"
  },
  {
    "nome": "Gigante do Fogo",
    "tipo": "Gigante Enorme, leal e mau",
    "hpMax": 162,
    "ca": 18,
    "dex": 9,
    "nd": "9"
  },
  {
    "nome": "Gigante do Gelo",
    "tipo": "Gigante Enorme, neutro e mau",
    "hpMax": 138,
    "ca": 15,
    "dex": 9,
    "nd": "8"
  },
  {
    "nome": "Gladiador",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 112,
    "ca": 16,
    "dex": 15,
    "nd": "5"
  },
  {
    "nome": "Gnoll",
    "tipo": "Humanoide Médio (gnoll), caótico e mau",
    "hpMax": 22,
    "ca": 15,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Gnoll Líder de Matilha",
    "tipo": "Humanoide Médio (gnoll), caótico e mau",
    "hpMax": 49,
    "ca": 15,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Gnoll Presa de Yeenoghu",
    "tipo": "Humanoide Médio (gnoll), caótico e mau",
    "hpMax": 65,
    "ca": 14,
    "dex": 15,
    "nd": "4"
  },
  {
    "nome": "Gnomo das Profundezas (svirfneblin)",
    "tipo": "Humanoide Pequeno (gnomo), neutro e bom",
    "hpMax": 16,
    "ca": 15,
    "dex": 14,
    "nd": "1/2"
  },
  {
    "nome": "Goblin",
    "tipo": "Humanoide Pequeno (goblinoide), neutro e mau",
    "hpMax": 7,
    "ca": 15,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Golem de Carne",
    "tipo": "Constructo Médio, neutro",
    "hpMax": 93,
    "ca": 9,
    "dex": 9,
    "nd": "5"
  },
  {
    "nome": "Golem de Ferro",
    "tipo": "Constructo Grande, imparcial",
    "hpMax": 210,
    "ca": 20,
    "dex": 9,
    "nd": "16"
  },
  {
    "nome": "Golem de Pedra",
    "tipo": "Constructo Grande, imparcial",
    "hpMax": 178,
    "ca": 17,
    "dex": 9,
    "nd": "10"
  },
  {
    "nome": "Gorgon",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 114,
    "ca": 19,
    "dex": 11,
    "nd": "5"
  },
  {
    "nome": "Gorila",
    "tipo": "Besta Média, imparcial",
    "hpMax": 19,
    "ca": 12,
    "dex": 14,
    "nd": "1/2"
  },
  {
    "nome": "Gorila Gigante",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 157,
    "ca": 12,
    "dex": 14,
    "nd": "7"
  },
  {
    "nome": "Gosma Ocre",
    "tipo": "Limo Grande, imparcial",
    "hpMax": 45,
    "ca": 8,
    "dex": 6,
    "nd": "2"
  },
  {
    "nome": "Grell",
    "tipo": "Aberração Média, neutro e mau",
    "hpMax": 55,
    "ca": 12,
    "dex": 14,
    "nd": "3"
  },
  {
    "nome": "Grick",
    "tipo": "Monstruosidade Média, neutro",
    "hpMax": 27,
    "ca": 14,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Grick Alfa",
    "tipo": "Monstruosidade Grande, neutro",
    "hpMax": 75,
    "ca": 18,
    "dex": 16,
    "nd": "7"
  },
  {
    "nome": "Grifo",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 59,
    "ca": 12,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Grimlock",
    "tipo": "Humanoide Médio (grimlock), neutro e mau",
    "hpMax": 11,
    "ca": 11,
    "dex": 12,
    "nd": "1/4"
  },
  {
    "nome": "Guarda",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 11,
    "ca": 16,
    "dex": 12,
    "nd": "1/8"
  },
  {
    "nome": "Guerreiro Githyanki",
    "tipo": "Humanoide Médio (gith), leal e mau",
    "hpMax": 49,
    "ca": 17,
    "dex": 14,
    "nd": "3"
  },
  {
    "nome": "Guerreiro Tribal",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 11,
    "ca": 12,
    "dex": 11,
    "nd": "1/8"
  },
  {
    "nome": "Guinchador",
    "tipo": "Planta Média, imparcial",
    "hpMax": 13,
    "ca": 5,
    "dex": 1,
    "nd": "0"
  },
  {
    "nome": "Gárgula",
    "tipo": "Elemental Médio, caótico e mau",
    "hpMax": 52,
    "ca": 15,
    "dex": 11,
    "nd": "2"
  },
  {
    "nome": "Harpia",
    "tipo": "Monstruosidade Média, caótico e mau",
    "hpMax": 38,
    "ca": 11,
    "dex": 13,
    "nd": "1"
  },
  {
    "nome": "Hezrou",
    "tipo": "Corruptor Grande (demônio), caótico e mau",
    "hpMax": 136,
    "ca": 16,
    "dex": 17,
    "nd": "8"
  },
  {
    "nome": "Hidra",
    "tipo": "Monstruosidade Enorme, imparcial",
    "hpMax": 172,
    "ca": 15,
    "dex": 12,
    "nd": "8"
  },
  {
    "nome": "Hiena",
    "tipo": "Besta Média, imparcial",
    "hpMax": 5,
    "ca": 11,
    "dex": 13,
    "nd": "1/8"
  },
  {
    "nome": "Hiena Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 45,
    "ca": 12,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Hipogrifo",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 19,
    "ca": 11,
    "dex": 13,
    "nd": "1"
  },
  {
    "nome": "Hobgoblin",
    "tipo": "Humanoide Médio (goblinoide), leal e mau",
    "hpMax": 11,
    "ca": 18,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Hobgoblin Capitão",
    "tipo": "Humanoide Médio (goblinoide), leal e mau",
    "hpMax": 39,
    "ca": 17,
    "dex": 14,
    "nd": "6"
  },
  {
    "nome": "Homem-rato",
    "tipo": "Humanoide Médio (humano, metamorfo), leal e mau",
    "hpMax": 33,
    "ca": 12,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Homúnculo",
    "tipo": "Constructo Miúdo, neutro",
    "hpMax": 5,
    "ca": 13,
    "dex": 15,
    "nd": "0"
  },
  {
    "nome": "Horror de Elmo",
    "tipo": "Constructo Médio, neutro",
    "hpMax": 60,
    "ca": 20,
    "dex": 13,
    "nd": "4"
  },
  {
    "nome": "Horror de Gancho",
    "tipo": "Monstruosidade Grande, neutro",
    "hpMax": 75,
    "ca": 15,
    "dex": 10,
    "nd": "3"
  },
  {
    "nome": "Inumano",
    "tipo": "Morto-vivo Médio, neutro e mau",
    "hpMax": 45,
    "ca": 14,
    "dex": 14,
    "nd": "3"
  },
  {
    "nome": "Javali",
    "tipo": "Besta Média, imparcial",
    "hpMax": 11,
    "ca": 11,
    "dex": 11,
    "nd": "1/4"
  },
  {
    "nome": "Javali Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 42,
    "ca": 12,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Kobold",
    "tipo": "Humanoide Pequeno (kobolds), leal e mau",
    "hpMax": 5,
    "ca": 12,
    "dex": 15,
    "nd": "1/8"
  },
  {
    "nome": "Kobold Alado",
    "tipo": "Humanoide Pequeno (kobolds), leal e mau",
    "hpMax": 7,
    "ca": 13,
    "dex": 16,
    "nd": "1/4"
  },
  {
    "nome": "Lagarto",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 2,
    "ca": 10,
    "dex": 11,
    "nd": "0"
  },
  {
    "nome": "Lagarto Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 19,
    "ca": 12,
    "dex": 12,
    "nd": "1/4"
  },
  {
    "nome": "Larva Slaad",
    "tipo": "Aberração Miúda, caótico e neutro",
    "hpMax": 10,
    "ca": 12,
    "dex": 15,
    "nd": "1/8"
  },
  {
    "nome": "Leão",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 26,
    "ca": 12,
    "dex": 15,
    "nd": "1"
  },
  {
    "nome": "Lich",
    "tipo": "Morto-vivo Médio, qualquer tendência maligna",
    "hpMax": 135,
    "ca": 17,
    "dex": 16,
    "nd": "21"
  },
  {
    "nome": "Limo Cinzento",
    "tipo": "Limo Médio, imparcial",
    "hpMax": 22,
    "ca": 8,
    "dex": 6,
    "nd": "1/2"
  },
  {
    "nome": "Lobo",
    "tipo": "Besta Média, imparcial",
    "hpMax": 11,
    "ca": 13,
    "dex": 15,
    "nd": "1/4"
  },
  {
    "nome": "Lobo Atroz",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 37,
    "ca": 14,
    "dex": 15,
    "nd": "1"
  },
  {
    "nome": "Lobo Invernal",
    "tipo": "Monstruosidade Grande, neutro e mau",
    "hpMax": 75,
    "ca": 13,
    "dex": 13,
    "nd": "3"
  },
  {
    "nome": "Lâmia",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 97,
    "ca": 13,
    "dex": 13,
    "nd": "4"
  },
  {
    "nome": "Lêmure",
    "tipo": "Corruptor Médio (diabo), leal e mau",
    "hpMax": 13,
    "ca": 7,
    "dex": 5,
    "nd": "0"
  },
  {
    "nome": "Lívido",
    "tipo": "Morto-vivo Médio, caótico e mau",
    "hpMax": 36,
    "ca": 13,
    "dex": 17,
    "nd": "2"
  },
  {
    "nome": "Magmin",
    "tipo": "Elemental Pequeno, caótico e neutro",
    "hpMax": 9,
    "ca": 14,
    "dex": 15,
    "nd": "1/2"
  },
  {
    "nome": "Mamute",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 126,
    "ca": 13,
    "dex": 9,
    "nd": "6"
  },
  {
    "nome": "Manes",
    "tipo": "Corruptor Pequeno (demônio), caótico e mau",
    "hpMax": 9,
    "ca": 9,
    "dex": 9,
    "nd": "1/8"
  },
  {
    "nome": "Manticora",
    "tipo": "Monstruosidade Grande, leal e mau",
    "hpMax": 68,
    "ca": 14,
    "dex": 16,
    "nd": "3"
  },
  {
    "nome": "Mantor",
    "tipo": "Aberração Grande, caótico e neutro",
    "hpMax": 78,
    "ca": 14,
    "dex": 15,
    "nd": "8"
  },
  {
    "nome": "Mastim",
    "tipo": "Besta Média, imparcial",
    "hpMax": 5,
    "ca": 12,
    "dex": 14,
    "nd": "1/8"
  },
  {
    "nome": "Medusa",
    "tipo": "Monstruosidade Média, leal e mau",
    "hpMax": 127,
    "ca": 15,
    "dex": 15,
    "nd": "6"
  },
  {
    "nome": "Meio-dragão Vermelho Veterano",
    "tipo": "Humanoide Médio (humano), qualquer tendência",
    "hpMax": 65,
    "ca": 18,
    "dex": 13,
    "nd": "5"
  },
  {
    "nome": "Meio-ogro",
    "tipo": "Gigante Grande, qualquer tendência caótica",
    "hpMax": 30,
    "ca": 12,
    "dex": 10,
    "nd": "1"
  },
  {
    "nome": "Mephit da Fumaça",
    "tipo": "Elemental Pequeno, neutro e mau",
    "hpMax": 22,
    "ca": 12,
    "dex": 14,
    "nd": "1/4"
  },
  {
    "nome": "Mephit da Lama",
    "tipo": "Elemental Pequeno, neutro e mau",
    "hpMax": 27,
    "ca": 11,
    "dex": 12,
    "nd": "1/4"
  },
  {
    "nome": "Mephit da Poeira",
    "tipo": "Elemental Pequeno, neutro e mau",
    "hpMax": 17,
    "ca": 12,
    "dex": 14,
    "nd": "1/2"
  },
  {
    "nome": "Mephit do Gelo",
    "tipo": "Elemental Pequeno, neutro e mau",
    "hpMax": 21,
    "ca": 11,
    "dex": 13,
    "nd": "1/2"
  },
  {
    "nome": "Mephit do Magma",
    "tipo": "Elemental Pequeno, neutro e mau",
    "hpMax": 22,
    "ca": 11,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Mephit do Vapor",
    "tipo": "Elemental Pequeno, neutro e mau",
    "hpMax": 21,
    "ca": 10,
    "dex": 11,
    "nd": "1/4"
  },
  {
    "nome": "Mezzoloth",
    "tipo": "Corruptor Médio (yugoloth), neutro e mau",
    "hpMax": 75,
    "ca": 18,
    "dex": 11,
    "nd": "5"
  },
  {
    "nome": "Miconide Adulto",
    "tipo": "Planta Média, leal e neutro",
    "hpMax": 22,
    "ca": 12,
    "dex": 10,
    "nd": "1/2"
  },
  {
    "nome": "Miconide Broto",
    "tipo": "Planta Pequena, leal e neutro",
    "hpMax": 7,
    "ca": 10,
    "dex": 10,
    "nd": "0"
  },
  {
    "nome": "Miconide Soberano",
    "tipo": "Planta Grande, leal e neutro",
    "hpMax": 60,
    "ca": 13,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Minotauro",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 76,
    "ca": 14,
    "dex": 11,
    "nd": "3"
  },
  {
    "nome": "Monge Githzerai",
    "tipo": "Humanoide Médio (gith), leal e neutro",
    "hpMax": 38,
    "ca": 14,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Monodrone",
    "tipo": "Constructo Médio, leal e neutro",
    "hpMax": 5,
    "ca": 15,
    "dex": 13,
    "nd": "1/8"
  },
  {
    "nome": "Monstro da Ferrugem",
    "tipo": "Monstruosidade Média, imparcial",
    "hpMax": 27,
    "ca": 14,
    "dex": 12,
    "nd": "1/2"
  },
  {
    "nome": "Morcego",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 12,
    "dex": 15,
    "nd": "0"
  },
  {
    "nome": "Morcego Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 22,
    "ca": 13,
    "dex": 16,
    "nd": "1/4"
  },
  {
    "nome": "Mula",
    "tipo": "Besta Média, imparcial",
    "hpMax": 11,
    "ca": 10,
    "dex": 10,
    "nd": "1/8"
  },
  {
    "nome": "Mímico",
    "tipo": "Monstruosidade Média (metamorfo), neutro",
    "hpMax": 58,
    "ca": 12,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Múmia",
    "tipo": "Morto-vivo Médio, leal e mau",
    "hpMax": 58,
    "ca": 11,
    "dex": 8,
    "nd": "3"
  },
  {
    "nome": "Naga Espiritual",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 75,
    "ca": 15,
    "dex": 17,
    "nd": "8"
  },
  {
    "nome": "Naga Guardiã",
    "tipo": "Monstruosidade Grande, leal e bom",
    "hpMax": 127,
    "ca": 18,
    "dex": 18,
    "nd": "10"
  },
  {
    "nome": "Naga dos Ossos",
    "tipo": "Morto-vivo Grande, leal e mau",
    "hpMax": 58,
    "ca": 15,
    "dex": 16,
    "nd": "4"
  },
  {
    "nome": "Nobre",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 9,
    "ca": 15,
    "dex": 12,
    "nd": "1/8"
  },
  {
    "nome": "Nycaloth",
    "tipo": "Corruptor Grande (yugoloth), neutro e mau",
    "hpMax": 123,
    "ca": 18,
    "dex": 11,
    "nd": "9"
  },
  {
    "nome": "Nótico",
    "tipo": "Aberração Média, neutro e mau",
    "hpMax": 45,
    "ca": 15,
    "dex": 16,
    "nd": "2"
  },
  {
    "nome": "Observador",
    "tipo": "Aberração Grande, leal e mau",
    "hpMax": 180,
    "ca": 18,
    "dex": 14,
    "nd": "13"
  },
  {
    "nome": "Observador Zumbi",
    "tipo": "Morto-vivo Grande, neutro e mau",
    "hpMax": 93,
    "ca": 15,
    "dex": 8,
    "nd": "5"
  },
  {
    "nome": "Ogro",
    "tipo": "Gigante Grande, caótico e mau",
    "hpMax": 59,
    "ca": 11,
    "dex": 8,
    "nd": "2"
  },
  {
    "nome": "Ogro Zumbi",
    "tipo": "Morto-vivo Grande, neutro e mau",
    "hpMax": 85,
    "ca": 8,
    "dex": 6,
    "nd": "2"
  },
  {
    "nome": "Oni",
    "tipo": "Gigante Grande, leal e mau",
    "hpMax": 110,
    "ca": 16,
    "dex": 11,
    "nd": "7"
  },
  {
    "nome": "Orc Olho de Gruumsh",
    "tipo": "Humanoide Médio (orc), caótico e mau",
    "hpMax": 45,
    "ca": 16,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Otyugh",
    "tipo": "Aberração Grande, neutro",
    "hpMax": 114,
    "ca": 14,
    "dex": 11,
    "nd": "5"
  },
  {
    "nome": "Pantera",
    "tipo": "Besta Média, imparcial",
    "hpMax": 13,
    "ca": 12,
    "dex": 15,
    "nd": "1/4"
  },
  {
    "nome": "Pantera Deslocadora",
    "tipo": "Monstruosidade Grande, leal e mau",
    "hpMax": 85,
    "ca": 13,
    "dex": 15,
    "nd": "3"
  },
  {
    "nome": "Pentadrone",
    "tipo": "Constructo Grande, leal e neutro",
    "hpMax": 32,
    "ca": 16,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Perfurador",
    "tipo": "Monstruosidade Média, imparcial",
    "hpMax": 22,
    "ca": 15,
    "dex": 13,
    "nd": "1/2"
  },
  {
    "nome": "Peryton",
    "tipo": "Monstruosidade Média, caótico e mau",
    "hpMax": 33,
    "ca": 13,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Pesadelo",
    "tipo": "Corruptor Grande, neutro e mau",
    "hpMax": 68,
    "ca": 13,
    "dex": 15,
    "nd": "3"
  },
  {
    "nome": "Piranha",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 13,
    "dex": 16,
    "nd": "0"
  },
  {
    "nome": "Pixie",
    "tipo": "Fada Miúda, neutro e bom",
    "hpMax": 1,
    "ca": 15,
    "dex": 20,
    "nd": "1/4"
  },
  {
    "nome": "Plebeu",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 4,
    "ca": 10,
    "dex": 10,
    "nd": "0"
  },
  {
    "nome": "Plesiossauro",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 68,
    "ca": 13,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Polvo",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 3,
    "ca": 12,
    "dex": 15,
    "nd": "0"
  },
  {
    "nome": "Polvo Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 52,
    "ca": 11,
    "dex": 13,
    "nd": "1"
  },
  {
    "nome": "Povo Lagarto",
    "tipo": "Humanoide Médio (povo lagarto), neutro",
    "hpMax": 22,
    "ca": 15,
    "dex": 10,
    "nd": "1/2"
  },
  {
    "nome": "Povo do Mar",
    "tipo": "Humanoide Médio (povo do mar), neutro",
    "hpMax": 11,
    "ca": 11,
    "dex": 13,
    "nd": "1/8"
  },
  {
    "nome": "Pseudodragão",
    "tipo": "Dragão Miúdo, neutro e bom",
    "hpMax": 7,
    "ca": 13,
    "dex": 15,
    "nd": "1/4"
  },
  {
    "nome": "Pteranodonte",
    "tipo": "Besta Média, imparcial",
    "hpMax": 13,
    "ca": 13,
    "dex": 15,
    "nd": "1/4"
  },
  {
    "nome": "Pégaso",
    "tipo": "Celestial Grande, caótico e bom",
    "hpMax": 59,
    "ca": 12,
    "dex": 15,
    "nd": "2"
  },
  {
    "nome": "Pônei",
    "tipo": "Besta Média, imparcial",
    "hpMax": 11,
    "ca": 10,
    "dex": 10,
    "nd": "1/8"
  },
  {
    "nome": "Quadrone",
    "tipo": "Constructo Médio, leal e neutro",
    "hpMax": 22,
    "ca": 15,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Quaggoth",
    "tipo": "Humanoide Médio (quaggoth), caótico e neutro",
    "hpMax": 45,
    "ca": 13,
    "dex": 12,
    "nd": "2"
  },
  {
    "nome": "Quasit",
    "tipo": "Corruptor Miúdo (demônio, metamorfo), caótico e mau",
    "hpMax": 7,
    "ca": 13,
    "dex": 17,
    "nd": "1"
  },
  {
    "nome": "Quimera",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 114,
    "ca": 14,
    "dex": 11,
    "nd": "6"
  },
  {
    "nome": "Rato",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 10,
    "dex": 11,
    "nd": "0"
  },
  {
    "nome": "Rato Gigante",
    "tipo": "Besta Pequena, imparcial",
    "hpMax": 7,
    "ca": 12,
    "dex": 15,
    "nd": "1/8"
  },
  {
    "nome": "Rei/rainha Povo Lagarto",
    "tipo": "Humanoide Médio (povo lagarto), caótico e mau",
    "hpMax": 78,
    "ca": 15,
    "dex": 12,
    "nd": "4"
  },
  {
    "nome": "Remorhaz",
    "tipo": "Monstruosidade Enorme, imparcial",
    "hpMax": 195,
    "ca": 17,
    "dex": 13,
    "nd": "11"
  },
  {
    "nome": "Remorhaz Jovem",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 93,
    "ca": 14,
    "dex": 13,
    "nd": "5"
  },
  {
    "nome": "Rinoceronte",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 45,
    "ca": 11,
    "dex": 8,
    "nd": "2"
  },
  {
    "nome": "Roca",
    "tipo": "Monstruosidade Imensa, imparcial",
    "hpMax": 248,
    "ca": 15,
    "dex": 10,
    "nd": "11"
  },
  {
    "nome": "Rufião",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência não-boa",
    "hpMax": 32,
    "ca": 11,
    "dex": 11,
    "nd": "1/2"
  },
  {
    "nome": "Rã Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 18,
    "ca": 11,
    "dex": 13,
    "nd": "1/4"
  },
  {
    "nome": "Sacerdote",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 27,
    "ca": 13,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Sacerdotisa Sahuagin",
    "tipo": "Humanoide Médio (sahuagin), leal e mau",
    "hpMax": 33,
    "ca": 12,
    "dex": 11,
    "nd": "3"
  },
  {
    "nome": "Sahuagin",
    "tipo": "Humanoide Médio (sahuagin), leal e mau",
    "hpMax": 22,
    "ca": 12,
    "dex": 11,
    "nd": "1/2"
  },
  {
    "nome": "Salamandra",
    "tipo": "Elemental Grande, neutro e mau",
    "hpMax": 90,
    "ca": 15,
    "dex": 14,
    "nd": "5"
  },
  {
    "nome": "Sapo",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 1,
    "ca": 11,
    "dex": 13,
    "nd": "0"
  },
  {
    "nome": "Sapo Gigante",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 39,
    "ca": 11,
    "dex": 13,
    "nd": "1"
  },
  {
    "nome": "Serpente Venenosa",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 2,
    "ca": 13,
    "dex": 16,
    "nd": "1/8"
  },
  {
    "nome": "Serpente Venenosa Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 11,
    "ca": 14,
    "dex": 18,
    "nd": "1/4"
  },
  {
    "nome": "Serpente de Fogo",
    "tipo": "Elemental Médio, neutro e mau",
    "hpMax": 22,
    "ca": 14,
    "dex": 14,
    "nd": "1"
  },
  {
    "nome": "Servo Esporo Quaggoth",
    "tipo": "Planta Média, imparcial",
    "hpMax": 45,
    "ca": 13,
    "dex": 12,
    "nd": "1"
  },
  {
    "nome": "Sirenídeo",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 45,
    "ca": 13,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Slaad Azul",
    "tipo": "Aberração Grande, caótico e neutro",
    "hpMax": 123,
    "ca": 15,
    "dex": 15,
    "nd": "7"
  },
  {
    "nome": "Slaad Cinza",
    "tipo": "Aberração Média (metamorfo), caótico e neutro",
    "hpMax": 127,
    "ca": 18,
    "dex": 17,
    "nd": "9"
  },
  {
    "nome": "Slaad Verde",
    "tipo": "Aberração Grande (metamorfo), caótico e neutro",
    "hpMax": 127,
    "ca": 16,
    "dex": 15,
    "nd": "8"
  },
  {
    "nome": "Slaad Vermelho",
    "tipo": "Aberração Grande, caótico e neutro",
    "hpMax": 93,
    "ca": 14,
    "dex": 12,
    "nd": "5"
  },
  {
    "nome": "Slaad da Morte",
    "tipo": "Aberração Média (metamorfo), caótico e mau",
    "hpMax": 170,
    "ca": 18,
    "dex": 15,
    "nd": "10"
  },
  {
    "nome": "Sombra",
    "tipo": "Morto-vivo Médio, caótico e mau",
    "hpMax": 16,
    "ca": 12,
    "dex": 14,
    "nd": "1/2"
  },
  {
    "nome": "Sprite",
    "tipo": "Fada Miúda, neutro e bom",
    "hpMax": 2,
    "ca": 15,
    "dex": 18,
    "nd": "1/4"
  },
  {
    "nome": "Stirge",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 2,
    "ca": 14,
    "dex": 16,
    "nd": "1/8"
  },
  {
    "nome": "Sátiro",
    "tipo": "Fada Média, caótico e neutro",
    "hpMax": 31,
    "ca": 14,
    "dex": 16,
    "nd": "1/2"
  },
  {
    "nome": "Tapete Sufocador",
    "tipo": "Constructo Grande, imparcial",
    "hpMax": 33,
    "ca": 12,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Tartaruga-dragão",
    "tipo": "Dragão Imenso, neutro",
    "hpMax": 341,
    "ca": 20,
    "dex": 10,
    "nd": "17"
  },
  {
    "nome": "Texugo",
    "tipo": "Besta Miúda, imparcial",
    "hpMax": 3,
    "ca": 10,
    "dex": 11,
    "nd": "0"
  },
  {
    "nome": "Texugo Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 13,
    "ca": 10,
    "dex": 10,
    "nd": "1/4"
  },
  {
    "nome": "Thri-kreen",
    "tipo": "Humanoide Médio (thri-kreen), caótico e neutro",
    "hpMax": 33,
    "ca": 15,
    "dex": 15,
    "nd": "1"
  },
  {
    "nome": "Tigre",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 37,
    "ca": 12,
    "dex": 15,
    "nd": "1"
  },
  {
    "nome": "Tigre Dentes-de-sabre",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 57,
    "ca": 12,
    "dex": 14,
    "nd": "2"
  },
  {
    "nome": "Tirano da Morte",
    "tipo": "Morto-vivo Grande, leal e mau",
    "hpMax": 187,
    "ca": 19,
    "dex": 14,
    "nd": "14"
  },
  {
    "nome": "Tiranossauro",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 136,
    "ca": 13,
    "dex": 10,
    "nd": "8"
  },
  {
    "nome": "Tricerátops",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 95,
    "ca": 13,
    "dex": 9,
    "nd": "5"
  },
  {
    "nome": "Tridrone",
    "tipo": "Constructo Médio, leal e neutro",
    "hpMax": 16,
    "ca": 15,
    "dex": 13,
    "nd": "1/2"
  },
  {
    "nome": "Troglodita",
    "tipo": "Humanoide Médio (troglodita), caótico e mau",
    "hpMax": 13,
    "ca": 11,
    "dex": 10,
    "nd": "1/4"
  },
  {
    "nome": "Troll",
    "tipo": "Gigante Grande, caótico e mau",
    "hpMax": 84,
    "ca": 15,
    "dex": 13,
    "nd": "5"
  },
  {
    "nome": "Tubarão Caçador",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 45,
    "ca": 12,
    "dex": 13,
    "nd": "2"
  },
  {
    "nome": "Tubarão Gigante",
    "tipo": "Besta Enorme, imparcial",
    "hpMax": 126,
    "ca": 13,
    "dex": 11,
    "nd": "5"
  },
  {
    "nome": "Tubarão dos Arrecifes",
    "tipo": "Besta Média, imparcial",
    "hpMax": 22,
    "ca": 12,
    "dex": 13,
    "nd": "1/2"
  },
  {
    "nome": "Ultroloth",
    "tipo": "Corruptor Médio (yugoloth), neutro e mau",
    "hpMax": 153,
    "ca": 19,
    "dex": 16,
    "nd": "13"
  },
  {
    "nome": "Urso Marrom",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 34,
    "ca": 11,
    "dex": 10,
    "nd": "1"
  },
  {
    "nome": "Urso Negro",
    "tipo": "Besta Média, imparcial",
    "hpMax": 19,
    "ca": 11,
    "dex": 10,
    "nd": "1/2"
  },
  {
    "nome": "Urso Polar",
    "tipo": "Besta Grande, imparcial",
    "hpMax": 42,
    "ca": 12,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Urso-coruja",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 59,
    "ca": 13,
    "dex": 12,
    "nd": "3"
  },
  {
    "nome": "Veado",
    "tipo": "Besta Média, imparcial",
    "hpMax": 4,
    "ca": 13,
    "dex": 16,
    "nd": "0"
  },
  {
    "nome": "Verme Púrpura",
    "tipo": "Monstruosidade Imensa, imparcial",
    "hpMax": 247,
    "ca": 18,
    "dex": 7,
    "nd": "15"
  },
  {
    "nome": "Verme da Carniça",
    "tipo": "Monstruosidade Grande, imparcial",
    "hpMax": 51,
    "ca": 13,
    "dex": 13,
    "nd": "2"
  },
  {
    "nome": "Vespa Gigante",
    "tipo": "Besta Média, imparcial",
    "hpMax": 13,
    "ca": 12,
    "dex": 14,
    "nd": "1/2"
  },
  {
    "nome": "Veterano",
    "tipo": "Humanoide Médio (qualquer raça), qualquer tendência",
    "hpMax": 58,
    "ca": 17,
    "dex": 13,
    "nd": "3"
  },
  {
    "nome": "Vinha Infectada",
    "tipo": "Planta Média, neutro e mau",
    "hpMax": 26,
    "ca": 12,
    "dex": 8,
    "nd": "1/2"
  },
  {
    "nome": "Vrock",
    "tipo": "Corruptor Grande (demônio), caótico e mau",
    "hpMax": 104,
    "ca": 15,
    "dex": 15,
    "nd": "6"
  },
  {
    "nome": "Worg",
    "tipo": "Monstruosidade Grande, neutro e mau",
    "hpMax": 26,
    "ca": 13,
    "dex": 13,
    "nd": "1/2"
  },
  {
    "nome": "Wyvern",
    "tipo": "Dragão Grande, imparcial",
    "hpMax": 110,
    "ca": 13,
    "dex": 10,
    "nd": "6"
  },
  {
    "nome": "Xamã Povo Lagarto",
    "tipo": "Humanoide Médio (povo lagarto), neutro",
    "hpMax": 27,
    "ca": 13,
    "dex": 10,
    "nd": "2"
  },
  {
    "nome": "Xorn",
    "tipo": "Elemental Médio, neutro",
    "hpMax": 73,
    "ca": 19,
    "dex": 10,
    "nd": "5"
  },
  {
    "nome": "Yeti",
    "tipo": "Monstruosidade Grande, caótico e mau",
    "hpMax": 51,
    "ca": 12,
    "dex": 13,
    "nd": "3"
  },
  {
    "nome": "Yeti Abominável",
    "tipo": "Monstruosidade Enorme, caótico e mau",
    "hpMax": 137,
    "ca": 15,
    "dex": 10,
    "nd": "9"
  },
  {
    "nome": "Yuan-ti Abominação",
    "tipo": "Monstruosidade Grande (metamorfo, yuan-ti), neutro e mau",
    "hpMax": 127,
    "ca": 15,
    "dex": 16,
    "nd": "7"
  },
  {
    "nome": "Yuan-ti Mestiço",
    "tipo": "Monstruosidade Média (metamorfo, yuan-ti), neutro e mau",
    "hpMax": 66,
    "ca": 12,
    "dex": 14,
    "nd": "3"
  },
  {
    "nome": "Yuan-ti Puro-sangue",
    "tipo": "Humanoide Médio (yuan-ti), neutro e mau",
    "hpMax": 40,
    "ca": 11,
    "dex": 12,
    "nd": "1"
  },
  {
    "nome": "Zerth Githzerai",
    "tipo": "Humanoide Médio (gith), leal e neutro",
    "hpMax": 84,
    "ca": 17,
    "dex": 18,
    "nd": "6"
  },
  {
    "nome": "Zumbi",
    "tipo": "Morto-vivo Médio, neutro e mau",
    "hpMax": 22,
    "ca": 8,
    "dex": 6,
    "nd": "1/4"
  },
  {
    "nome": "Águia",
    "tipo": "Besta pequena, imparcial",
    "hpMax": 3,
    "ca": 12,
    "dex": 15,
    "nd": "0"
  },
  {
    "nome": "Águia Gigante",
    "tipo": "Besta Grande, neutro e bom",
    "hpMax": 26,
    "ca": 13,
    "dex": 17,
    "nd": "1"
  },
  {
    "nome": "Árvore Desperta",
    "tipo": "Planta Enorme, imparcial",
    "hpMax": 59,
    "ca": 13,
    "dex": 6,
    "nd": "2"
  }
]

export const ITENS_PRESETS: ItemPreset[] = [
  {
    "nome": "Poção de Cura",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Recupera 2d4 + 2 PV (Ação Bônus em D&D 2024)",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Poção de Cura Maior",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Recupera 4d4 + 4 PV",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Poção de Cura Superior",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Recupera 8d4 + 8 PV",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Adaga",
    "tipo": "Arma",
    "quantidade": 2,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d4 Perfurante · Acuidade, Leve, Arremesso (6/18m) · Maestria: Ágil",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espada Curta",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d6 Perfurante · Acuidade, Leve · Maestria: Afligir",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espada Longa",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Cortante · Versátil (1d10) · Maestria: Drenar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espada Grande",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "2d6 Cortante · Pesada, Duas Mãos · Maestria: Garantido",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rapieira",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Perfurante · Acuidade · Maestria: Afligir",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cimitarra",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d6 Cortante · Acuidade, Leve · Maestria: Ágil",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Machado de Batalha",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Cortante · Versátil (1d10) · Maestria: Derrubar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Machado Grande",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d12 Cortante · Pesada, Duas Mãos · Maestria: Trespassar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Martelo de Guerra",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Contundente · Versátil (1d10) · Maestria: Empurrar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Malho",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "2d6 Contundente · Pesada, Duas Mãos · Maestria: Derrubar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Alabarda",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d10 Cortante · Pesada, Extensão, Duas Mãos · Maestria: Trespassar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Lança",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d6 Perfurante · Arremesso, Versátil (1d8) · Maestria: Drenar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arco Curto",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d6 Perfurante · Munição (24/96m), Duas Mãos · Maestria: Afligir",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arco Longo",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Perfurante · Munição (45/180m), Pesada, Duas Mãos · Maestria: Lentidão",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Besta Leve",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Perfurante · Munição (24/96m), Recarga · Maestria: Lentidão",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Besta Pesada",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d10 Perfurante · Munição (30/120m), Pesada, Recarga · Maestria: Empurrar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Besta de Mão",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d6 Perfurante · Munição (9/36m), Leve, Recarga · Maestria: Afligir",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pistola (PHB 2024)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d10 Perfurante · Munição (9/27m), Recarga · Maestria: Afligir",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mosquete (PHB 2024)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d12 Perfurante · Munição (12/36m), Recarga, Duas Mãos · Maestria: Lentidão",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Armadura de Couro",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Leve · CA 11 + mod. DES",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Couro Batido",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Leve · CA 12 + mod. DES",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Camisão de Malha",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Média · CA 13 + mod. DES (máx. 2)",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Brunea",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Média · CA 14 + mod. DES (máx. 2) · Desv. Furtividade",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Peitoral",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Média · CA 14 + mod. DES (máx. 2)",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Meia-Armadura",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Média · CA 15 + mod. DES (máx. 2) · Desv. Furtividade",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cota de Malha",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Pesada · CA 16 · FOR 13 · Desv. Furtividade",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Armadura de Talas",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Pesada · CA 17 · FOR 15 · Desv. Furtividade",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Armadura de Placas",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Armadura Pesada · CA 18 · FOR 15 · Desv. Furtividade",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Escudo",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "+2 na CA",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Corda de Cânhamo (15m)",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Equipamento de Aventura",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Tocha",
    "tipo": "Item",
    "quantidade": 5,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Ilumina 6m de luz plena e +6m penumbra por 1 hora",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rações de Viagem",
    "tipo": "Item",
    "quantidade": 5,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Alimento seco para 1 dia",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Kit de Primeiros Socorros",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "10 usos para estabilizar criatura com 0 PV",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Ferramentas de Ladrão",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Abrir fechaduras e desarmar armadilhas",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Blunderbuss (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "3d4 Perfurante · Munição (6/18m), Loud (300m), Reload (1), Duas Mãos",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Musket (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d12 Perfurante · Munição (24/72m), Leve, Loud (300m), Reload (1), Duas Mãos",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Pistol (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d6 Perfurante · Munição (12/36m), Leve, Loud (150m), Reload (2)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Revolver (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d8 Perfurante · Munição (18/72m), Loud (150m), Reload (6)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Rifle (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "1d10 Perfurante · Munição (36/144m), Loud (300m), Reload (4), Duas Mãos",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Piecemaker Mk.1 (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Arma de fogo mágica (+1) · Munição elemental (Ácido, Frio, Fogo, Relâmpago, Trovão)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Timestopper (Zaman)",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma de fogo mágica (+1) · Future Problem (+3d6 Energia) & Temporal Bifurcation",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Deceiver's Kiss (Munição)",
    "tipo": "Item",
    "quantidade": 10,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Munição mágica · CD 13 Sabedoria ou alvo ataca aliado escolhido",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Silencer Attachment (Zaman)",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Acessório de arma de fogo · Reduz propriedade Loud",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Telescopic Scope (Zaman)",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Acessório de arma de fogo · Aumenta alcance efetivo",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Adaga de Envenenamento",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Arma (adaga), rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Andar na Água",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Anel, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Armazenar Magia",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Ação Livre",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Calor",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Anel, incomum (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Cativar Animais",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Anel, raro",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Comandar Elementais",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Anel, lendário (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Escudo Mental",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Anel, incomum (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Estrelas Cadentes",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Anel, muito raro (requer sintonização ao ar livre durante a noite)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Evasão",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Invisibilidade",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Anel, lendário (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Invocação de Djinni",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Anel, lendário (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Natação",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Anel, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Proteção",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Queda Suave",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Refletir Magias",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Anel, lendário (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Regeneração",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Anel, muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Resistência",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Saltar",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Anel, incomum (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Telecinésia",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Anel, muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel de Visão de Raio-x",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel do Aríete",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Anel, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Anel dos Três Desejos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": false,
    "detalhes": "Anel, lendário",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Arco do Juramento",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Arma (arco longo), muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Arma +1, +2 ou +3",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer), incomum (+1), rara (+2) ou muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Arma Viciosa",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer), rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Arma de Alerta",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer), incomum (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura +1, +2 ou +3",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (leve, média ou pesada), rara (+1), muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura Anã",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (placas), muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura Demoníaca",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (placas), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura de Adamante",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Armadura (média ou pesada), incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura de Invulnerabilidade",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (leve, média ou pesada), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura de Mitral",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Armadura (média ou pesada), incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura de Placas da Forma Etérea",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Armadura (placas), lendária (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura de Resistência",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (leve, média ou pesada), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura de Vulnerabilidade",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (placas), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Armadura do Marinheiro",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Armadura (leve, média ou pesada), incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Arremessador Anão",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Arma (martelo de guerra), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Azagaia de Relâmpago",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Arma (azagaia), incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão Guardião de Pactos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Bastão, incomum (+1), raro (+2) ou muito raro (+3)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão Imóvel",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Bastão, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão de Absorção",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Bastão, muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão de Obediência",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Bastão, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão de Prontidão",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Bastão, muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão de Ressurreição",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Bastão, lendário (requer sintonização com um clérigo, druida ou paladino)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão de Segurança",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Bastão, muito raro",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão do Grande Poder",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Bastão, lendário (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Bastão do Tentáculo",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Bastão, raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Brunea de Escamas de Dragão",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (brunea), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado da Píton",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Cajado, incomum (requer sintonização com um bruxo, druida ou feiticeiro)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado da Víbora",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Cajado, incomum (requer sintonização com um bruxo, druida ou feiticeiro)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado das Florestas",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, raro (requer sintonização com um druida)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado de Ataque",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado de Cura",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, raro (requer sintonização com um bardo, clérigo ou druida)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado de Definhamento",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, raro (requer sintonização com um bruxo, clérigo, druida ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado de Enfeitiçar",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, raro (requer sintonização com um bardo, bruxo, druida, feiticeiro ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado de Enxame de Insetos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, raro (requer sintonização com um bardo, bruxo, druida, feiticeiro ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado de Trovão e Relâmpago",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado do Arcano",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Cajado, lendário (requer sintonização com um bruxo, feiticeiro ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado do Fogo",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, muito raro (requer sintonização com um bruxo, druida, feiticeiro ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado do Frio",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, muito raro (requer sintonização com um bruxo, druida, feiticeiro ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cajado do Poder",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Cajado, muito raro (requer sintonização com um bruxo, feiticeiro ou mago)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cetro de Orcus",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Artefato",
    "sintonizacao": true,
    "detalhes": "Varinha, artefato (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Cimitarra de Velocidade",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Arma (cimitarra), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Couro Batido Encantador",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (couro batido), rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Defensora",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), lendária (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Elixir de Saúde",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Escudo +1, +2 ou +3",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (escudo), incomum (+1), raro (+2) ou muito",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Escudo Animado",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (escudo), muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Escudo Apanhador de Flechas",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (escudo), raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Escudo Sentinela",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Armadura (escudo), incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Escudo de Atração de Projéteis",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (escudo), raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Escudo de Proteção Contra Magia",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Armadura (escudo), muito raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Esmagador",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (martelo de guerra), lendário (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada Dançarina",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada Decepadora",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer espada que cause dano cortante), muito",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada Vorpal",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer espada que cause dano cortante),",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada da Retaliação",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (espada longa), lendária (requer sintonização com uma criatura boa)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada da Vingança",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), incomum (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada de Kas",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Artefato",
    "sintonizacao": true,
    "detalhes": "Arma (espada longa), artefato (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada do Furto de Vidas",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada do Sangramento",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Filtro do Amor",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Flecha Assassina",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Arma (flecha), muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Ladra das Nove Vidas",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Lâmina da Lua",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (espada longa), lendária (requer sintonização com uma criatura boa)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Lâmina da Sorte",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), lendária (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Lâmina do Sol",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (espada longa), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Língua Flamejante",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Machado Furioso",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer machado), raro (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Malha do Efreeti",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Armadura (cota de malha), lendária (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Malha Élfica",
    "tipo": "Armadura",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Armadura (camisão de malha), rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Marca Congelante",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), muito rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Martelo dos Trovões",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": false,
    "detalhes": "Arma (malho), lendário",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Matador de Gigantes",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer machado ou espada), raro",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Matadora de Dragões",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer espada), rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Maça da Destruição",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Arma (maça), rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Maça do Rompimento",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (maça), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Maça do Terror",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Arma (maça), rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Munição +1, +2 ou +3",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Arma (qualquer munição), incomum (+1), rara (+2) ou",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Navalha Negra",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (espada grande), lendária (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Onda",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (tridente), lendário (requer sintonização com uma criatura de tendência não-boa)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Pergaminho de Magia",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Pergaminho, raridade variável",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Pergaminho de Proteção",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Pergaminho, raro",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Amizade Animal",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Aumentar",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Clarividência",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Encolher",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Envenenamento",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Escalar",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Poção, comum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Forma Gasosa",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Força do Gigante",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, raridade variável",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Heroísmo",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Invisibilidade",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, muito ara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Invulnerabilidade",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Ler Mentes",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Longevidade",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Poção, muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Resistência",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Respirar na Água",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Sopro de Fogo",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Velocidade",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Poção, muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Vitalidade",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Poção, muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Voo",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Poção, muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Tridente de Comandar Peixes",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Arma (tridente), incomum (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha das Maravillhas",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Bolas de Fogo",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Detectar Magia",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Varinha, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Detecção de Inimigos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Medo",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Metamorfose",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, muito rara (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Mísseis Mágicos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Varinha, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Obrigação",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Paralisia",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Relâmpagos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Varinha, rara (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Segredos",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Varinha, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Teia",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Varinha, incomum (requer sintonização com um conjurador)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha do Arcano de Guerra +1, +2 ou +3",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Varinha, incomum (+1), rara (+2) ou muito rara (+3)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Vingadora Sagrada",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "Arma (qualquer espada), lendária (requer sintonização com um paladino)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Óleo Escorregadio",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Poção, incomum",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Óleo de Forma Etérea",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Poção, rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Óleo de Precisão",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Poção, muito rara",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Poção de Cura Superior",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Restaura 8d4+8 Pontos de Vida (Ação Bônus)",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Poção de Cura Suprema",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Muito Raro",
    "sintonizacao": false,
    "detalhes": "Restaura 10d4+20 Pontos de Vida (Ação Bônus)",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Bolsa de Carga",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Espaço extradimensional que comporta até 225 kg (peso fixo 7,5 kg)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Botas Élficas",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "Passos silenciosos e Vantagem em testes de Furtividade",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Manto Élfico",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Camuflagem mágica: Vantagem em Furtividade e Desvantagem em Percepção para vê-lo",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Manoplas de Força do Ogro",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Define seu valor de Força para 19 enquanto equipadas",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Pérola do Poder",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": true,
    "detalhes": "Recupera 1 espaço de magia gasto de até 3º círculo (1/dia)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada Flamejante",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "Lâmina em chamas que causa +2d6 Ígneo adicional e ilumina 12m",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Machado de Guerra +1",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Incomum",
    "sintonizacao": false,
    "detalhes": "1d8+1 Cortante (1d10+1 Versátil) · +1 em ataques e dano",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Espada Vorpal",
    "tipo": "Arma",
    "quantidade": 1,
    "raridade": "Lendário",
    "sintonizacao": true,
    "detalhes": "+3 em ataques e dano · Decapita em 20 natural (+6d8 Cortante se imune)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Varinha de Bola de Fogo",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": true,
    "detalhes": "7 cargas · Conjura Bola de Fogo (8d6 Ígneo, CD 15 DES)",
    "fonte": "DMG 5e"
  },
  {
    "nome": "Pergaminho de Revivificar",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Raro",
    "sintonizacao": false,
    "detalhes": "Restaura a vida de uma criatura morta há até 1 minuto com 1 PV",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Kit de Alquimista",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Ferramentas para identificar substâncias e fabricar poções e ácidos",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Foco Arcano (Orbe)",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Substitui componentes materiais sem custo de magias arcanas",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Símbolo Sagrado",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Foco de conjuração para Clérigos e Paladinos",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Luneta",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Amplia objetos distantes em até 2x o tamanho aparente",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arpéu",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Gancho de ferro para escalar muros e ancorar cordas",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pé de Cabra",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Concede Vantagem em testes de Força para forçar portas e baús",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Antídoto (Frasco)",
    "tipo": "Poção",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Concede Vantagem em salvaguardas contra veneno por 1 hora",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fogo Alquímico (Frasco)",
    "tipo": "Item",
    "quantidade": 1,
    "raridade": "Comum",
    "sintonizacao": false,
    "detalhes": "Arremesso (6m) · Causa 1d4 Ígneo por turno até ser apagado (CD 10 DES)",
    "fonte": "PHB 2024"
  }
]

export const MAGIAS_PRESETS: MagiaPreset[] = [
  {
    "nome": "Acudir os Moribundos",
    "nivel": 0,
    "escola": "Necromancia",
    "classes": "Clérigo, Druida",
    "tempo": "Ação",
    "alcance": "4,5 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Amigos",
    "nivel": 0,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "3 metros",
    "componentes": "S, M (um pouco de maquiagem)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arte Druídica",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Badalar Fúnebre",
    "nivel": 0,
    "escola": "Necromancia",
    "classes": "Bruxo, Clérigo, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Bolha Ácida",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Bordão Místico",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Druida",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S, M (um ramo de visco)",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Chama Sagrada",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Chicote de Espinhos",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (o caule de uma planta espinhosa)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Criar Chamas",
    "nivel": 0,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "10 minutos",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Elementalismo",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fagulha Estelar",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Bardo, Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Ilusão Menor",
    "nivel": 0,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "S, M (um pouco de lã)",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Luz",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Bardo, Clérigo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, M (um vaga-lume ou musgo fosforescente)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Luzes Dançantes",
    "nivel": 0,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um pouco de fósforo)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mensagem",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Bardo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "S, M (um fio de cobre)",
    "duracao": "1 rodada",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mãos Mágicas",
    "nivel": 0,
    "escola": "Invocação",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Orientação",
    "nivel": 0,
    "escola": "Adivinhação",
    "classes": "Clérigo, Druida",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Palavra de Radiância",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, M (um símbolo com um raio de sol)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Prestidigitação Arcana",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "3 metros",
    "componentes": "V, S",
    "duracao": "Até 1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Proteção Contra Lâminas",
    "nivel": 0,
    "escola": "Abjuração",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio Místico",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Bruxo",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio de Fogo",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio de Gelo",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rajada de Veneno",
    "nivel": 0,
    "escola": "Necromancia",
    "classes": "Bruxo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Talho Mental",
    "nivel": 0,
    "escola": "Encantamento",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "1 rodada",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Taumaturgia",
    "nivel": 0,
    "escola": "Transmutação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V",
    "duracao": "Até 1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Toque Chocante",
    "nivel": 0,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Toque Necrótico",
    "nivel": 0,
    "escola": "Necromancia",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Zombaria Perversa",
    "nivel": 0,
    "escola": "Encantamento",
    "classes": "Bardo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Alarme",
    "nivel": 1,
    "escola": "Abjuração",
    "classes": "Guardião, Mago",
    "tempo": "1 minuto ou Ritual",
    "alcance": "9 metros",
    "componentes": "V, S, M (um sino e um fio de prata)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Amizade Animal",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo, Druida, Guardião",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (um bocado de comida)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Armadura Arcana",
    "nivel": 1,
    "escola": "Abjuração",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (um pedaço de couro curtido)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Armadura de Agathys",
    "nivel": 1,
    "escola": "Abjuração",
    "classes": "Bruxo",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S, M (um caco de vidro azul)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Bom Fruto",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (um ramo de visco)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Braços de Hadar",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Bruxo",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Comando",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo, Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Compreender Idiomas",
    "nivel": 1,
    "escola": "Adivinhação",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma pitada de fuligem e sal)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Criar ou Destruir Água",
    "nivel": 1,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma mistura de água e areia)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Danação",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bruxo",
    "tempo": "Ação Bônus",
    "alcance": "27 metros",
    "componentes": "V, S, M (o olho petrificado de uma salamandra)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Detectar o Bem e o Mal",
    "nivel": 1,
    "escola": "Adivinhação",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Disco Flutuante de Tenser",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Mago",
    "tempo": "Ação ou Ritual",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma gota de mercúrio)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Disfarçar-se",
    "nivel": 1,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Duelo Compelido",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Paladino",
    "tempo": "Ação Bônus",
    "alcance": "9 metros",
    "componentes": "V",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Emaranhar",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Escudo da Fé",
    "nivel": 1,
    "escola": "Abjuração",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação Bônus",
    "alcance": "18 metros",
    "componentes": "V, S, M (um pergaminho de oração)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Faca de Gelo",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "S, M (uma gota de água ou um pedaço de gelo)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Falar com Animais",
    "nivel": 1,
    "escola": "Adivinhação",
    "classes": "Bardo, Bruxo, Druida, Guardião",
    "tempo": "Ação ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "10 minutos",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Favor Divino",
    "nivel": 1,
    "escola": "Transmutação",
    "classes": "Paladino",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fogo das Fadas",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Bardo, Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Gargalhada Nefasta de Tasha",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma torta e uma pena)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Heroísmo",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo, Paladino",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Identificar",
    "nivel": 1,
    "escola": "Adivinhação",
    "classes": "Bardo, Mago",
    "tempo": "1 minuto ou Ritual",
    "alcance": "Toque",
    "componentes": "V, S, M (uma pérola no valor de 100 ou mais PO)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Imagem Silenciosa",
    "nivel": 1,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um pouco de lã)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Infligir Ferimentos",
    "nivel": 1,
    "escola": "Necromancia",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Leque Cromático",
    "nivel": 1,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma pitada de areia colorida)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Marca do Predador",
    "nivel": 1,
    "escola": "Adivinhação",
    "classes": "Guardião",
    "tempo": "Ação Bônus",
    "alcance": "27 metros",
    "componentes": "V",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mãos Flamejantes",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mísseis Mágicos",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Névoa Obscurecente",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Druida, Feiticeiro, Guardião, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Onda Trovejante",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Bardo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Orbe Cromático",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (um diamante no valor de 50 ou mais PO)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Palavra Curativa",
    "nivel": 1,
    "escola": "Abjuração",
    "classes": "Bardo, Clérigo, Druida",
    "tempo": "Ação Bônus",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Passos Largos",
    "nivel": 1,
    "escola": "Transmutação",
    "classes": "Bardo, Druida, Guardião, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (uma pitada de poeira)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Perdição",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Clérigo",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma gota de sangue)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Purificar Alimentos e Bebidas",
    "nivel": 1,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida, Paladino",
    "tempo": "Ação ou Ritual",
    "alcance": "3 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio Guia",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "1 rodada",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio Nauseante",
    "nivel": 1,
    "escola": "Necromancia",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio de Bruxa",
    "nivel": 1,
    "escola": "Evocação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um galho atingido por um raio)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Retirada Acelerada",
    "nivel": 1,
    "escola": "Transmutação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Santuário",
    "nivel": 1,
    "escola": "Abjuração",
    "classes": "Clérigo",
    "tempo": "Ação Bônus",
    "alcance": "9 metros",
    "componentes": "V, S, M (o caco de um espelho)",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Servo Invisível",
    "nivel": 1,
    "escola": "Invocação",
    "classes": "Bardo, Bruxo, Mago",
    "tempo": "Ação ou Ritual",
    "alcance": "18 metros",
    "componentes": "V, S, M (um pedaço de barbante e de madeira)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sono",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma pitada de areia ou pétalas de rosa)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sussurros Dissonantes",
    "nivel": 1,
    "escola": "Encantamento",
    "classes": "Bardo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Vitalidade Vazia",
    "nivel": 1,
    "escola": "Necromancia",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma gota de álcool)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Acalmar Emoções",
    "nivel": 2,
    "escola": "Encantamento",
    "classes": "Bardo, Clérigo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Alterar-se",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arma Espiritual",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação Bônus",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arrombar",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aumentar/Reduzir",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Bardo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma pitada de ferro em pó)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aura Mágica de Nystul",
    "nivel": 2,
    "escola": "Ilusão",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (um pequeno quadrado de seda)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cativar",
    "nivel": 2,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cegueira/Surdez",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Bardo, Clérigo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Convocar Montaria",
    "nivel": 2,
    "escola": "Invocação",
    "classes": "Paladino",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Corda Extradimensional",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (um pedaço de corda)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cordão de Flechas",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Guardião",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (uma trança ornamental)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Coroa da Loucura",
    "nivel": 2,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Crescer Espinhos",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (sete espinhos)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Despedaçar",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma lasca de mica)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Detectar Pensamentos",
    "nivel": 2,
    "escola": "Adivinhação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (1 Peça de Cobre)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Encontrar Armadilhas",
    "nivel": 2,
    "escola": "Adivinhação",
    "classes": "Clérigo, Druida, Guardião",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Escalada de Aranha",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (uma gota de betume e uma aranha)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Escuridão",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, M (pelo de morcego e um pedaço de carvão)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Esfera Flamejante",
    "nivel": 2,
    "escola": "Invocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma bola de cera)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espinho Mental",
    "nivel": 2,
    "escola": "Adivinhação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Esquentar Metal",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Bardo, Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um pedaço de ferro e uma chama)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Flecha Ácida de Melf",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (folha de ruibarbo em pó)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Força Espectral",
    "nivel": 2,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um pouco de lã)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invisibilidade",
    "nivel": 2,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (um cílio envolto em goma arábica)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Levitação",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma mola de metal)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Localizar Animais ou Plantas",
    "nivel": 2,
    "escola": "Adivinhação",
    "classes": "Bardo, Druida, Guardião",
    "tempo": "Ação ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V, S, M (pelo de um cão de caça)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Lufada de Vento",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Druida, Feiticeiro, Guardião, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (a semente de um legume)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Lâmina Flamejante",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Druida, Feiticeiro",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma folha de sumagre)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mensageiro Animal",
    "nivel": 2,
    "escola": "Encantamento",
    "classes": "Bardo, Druida, Guardião",
    "tempo": "Ação ou Ritual",
    "alcance": "9 metros",
    "componentes": "V, S, M (um bocado de comida)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Nuvem de Adagas",
    "nivel": 2,
    "escola": "Invocação",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um caco de vidro)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Oração de Cura",
    "nivel": 2,
    "escola": "Abjuração",
    "classes": "Clérigo, Paladino",
    "tempo": "10 minutos",
    "alcance": "9 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Passo Nebuloso",
    "nivel": 2,
    "escola": "Invocação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Passo Sem Rastro",
    "nivel": 2,
    "escola": "Abjuração",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (cinzas de ramo de visco queimado)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Proteção Contra Veneno",
    "nivel": 2,
    "escola": "Abjuração",
    "classes": "Clérigo, Druida, Guardião, Paladino",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio Ardente",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio Lunar",
    "nivel": 2,
    "escola": "Evocação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (uma folha de dama-da-noite)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio do Enfraquecimento",
    "nivel": 2,
    "escola": "Necromancia",
    "classes": "Bruxo, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Reflexos",
    "nivel": 2,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sentido Feral",
    "nivel": 2,
    "escola": "Adivinhação",
    "classes": "Druida, Guardião",
    "tempo": "Ação ou Ritual",
    "alcance": "Toque",
    "componentes": "S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Silêncio",
    "nivel": 2,
    "escola": "Ilusão",
    "classes": "Bardo, Clérigo, Guardião",
    "tempo": "Ação ou Ritual",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sopro de Dragão",
    "nivel": 2,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação Bônus",
    "alcance": "Toque",
    "componentes": "V, S, M (uma pimenta)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sugestão",
    "nivel": 2,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, M (uma gota de mel)",
    "duracao": "Concentração, até 8 horas",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Teia",
    "nivel": 2,
    "escola": "Invocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um pouco de teia de aranha)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Turvar",
    "nivel": 2,
    "escola": "Ilusão",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Ver o Invisível",
    "nivel": 2,
    "escola": "Adivinhação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma pitada de talco)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Zona da Verdade",
    "nivel": 2,
    "escola": "Encantamento",
    "classes": "Bardo, Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "10 minutos",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arma Elemental",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Druida, Guardião, Paladino",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aura de Vitalidade",
    "nivel": 3,
    "escola": "Abjuração",
    "classes": "Clérigo, Druida, Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Celeridade",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma lasca de raiz de alcaçuz)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Convocar Relâmpagos",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Criar Comida e Água",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Falar com Mortos",
    "nivel": 3,
    "escola": "Necromancia",
    "classes": "Bardo, Clérigo, Mago",
    "tempo": "Ação",
    "alcance": "3 metros",
    "componentes": "V, S, M (um incenso aceso)",
    "duracao": "10 minutos",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Falar com Plantas",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Bardo, Druida, Guardião",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "10 minutos",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fome de Hadar",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Bruxo",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (um tentáculo em conserva)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Forma Gasosa",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (um pouco de gaze)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Guardiões Espirituais",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (um pergaminho de oração)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Imagem Maior",
    "nivel": 3,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um pouco de lã)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Animais",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Lentidão",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (uma gota de melaço)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Manto do Cruzado",
    "nivel": 3,
    "escola": "Evocação",
    "classes": "Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Medo",
    "nivel": 3,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma pena branca)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mesclar-se às Rochas",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida, Guardião",
    "tempo": "Ação ou Ritual",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Montaria Fantasmagórica",
    "nivel": 3,
    "escola": "Ilusão",
    "classes": "Mago",
    "tempo": "1 minuto ou Ritual",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha de Vento",
    "nivel": 3,
    "escola": "Evocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um leque e uma pena)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Nevasca",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (um guarda-chuva em miniatura)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Nuvem Fétida",
    "nivel": 3,
    "escola": "Invocação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (um ovo podre)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Padrão Hipnótico",
    "nivel": 3,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "S, M (uma pitada de confete)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Palavra Curativa em Massa",
    "nivel": 3,
    "escola": "Abjuração",
    "classes": "Bardo, Clérigo",
    "tempo": "Ação Bônus",
    "alcance": "18 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pequeno Refúgio de Leomund",
    "nivel": 3,
    "escola": "Evocação",
    "classes": "Bardo, Mago",
    "tempo": "1 minuto ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma conta de cristal)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Piscar",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Remeter",
    "nivel": 3,
    "escola": "Adivinhação",
    "classes": "Bardo, Clérigo, Mago",
    "tempo": "Ação",
    "alcance": "Ilimitado",
    "componentes": "V, S, M (um fio de cobre)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Remover Maldição",
    "nivel": 3,
    "escola": "Abjuração",
    "classes": "Bruxo, Clérigo, Mago, Paladino",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rogar Maldição",
    "nivel": 3,
    "escola": "Necromancia",
    "classes": "Bardo, Clérigo, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Simular Morte",
    "nivel": 3,
    "escola": "Necromancia",
    "classes": "Bardo, Clérigo, Druida, Mago",
    "tempo": "Ação ou Ritual",
    "alcance": "Toque",
    "componentes": "V, S, M (uma pitada de terra de cemitério)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sinal de Esperança",
    "nivel": 3,
    "escola": "Abjuração",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Toque Vampírico",
    "nivel": 3,
    "escola": "Necromancia",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Voo",
    "nivel": 3,
    "escola": "Transmutação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (uma pena)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Assassino Fantasmagórico",
    "nivel": 4,
    "escola": "Ilusão",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aura de Pureza",
    "nivel": 4,
    "escola": "Abjuração",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aura de Vida",
    "nivel": 4,
    "escola": "Abjuração",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Compulsão",
    "nivel": 4,
    "escola": "Encantamento",
    "classes": "Bardo",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Confusão",
    "nivel": 4,
    "escola": "Encantamento",
    "classes": "Bardo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (três cascas de nozes)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Controlar Água",
    "nivel": 4,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida, Mago",
    "tempo": "Ação",
    "alcance": "90 metros",
    "componentes": "V, S, M (uma mistura de água e poeira)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cão Fiel de Mordenkainen",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (um apito de prata)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Defensor da Fé",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Dominar Fera",
    "nivel": 4,
    "escola": "Encantamento",
    "classes": "Druida, Feiticeiro, Guardião",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Esfera Resiliente de Otiluke",
    "nivel": 4,
    "escola": "Abjuração",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma esfera de vidro)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Esfera Vitriólica",
    "nivel": 4,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (uma gota de bile)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fabricar",
    "nivel": 4,
    "escola": "Transmutação",
    "classes": "Mago",
    "tempo": "10 minutos",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fonte do Luar",
    "nivel": 4,
    "escola": "Evocação",
    "classes": "Bardo, Druida",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Inseto Gigante",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invisibilidade Maior",
    "nivel": 4,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Constructo",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (um cofre no valor de 400 ou mais PO)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Elementais Menores",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Druida, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Seres da Floresta",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Malogro",
    "nivel": 4,
    "escola": "Necromancia",
    "classes": "Bruxo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Moldar Rochas",
    "nivel": 4,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (argila mole)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Movimentação Livre",
    "nivel": 4,
    "escola": "Abjuração",
    "classes": "Bardo, Clérigo, Druida, Guardião",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S, M (uma alça de couro)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha de Fogo",
    "nivel": 4,
    "escola": "Evocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um pedaço de carvão)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Olho Arcano",
    "nivel": 4,
    "escola": "Adivinhação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (um pouco de pele de morcego)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Polimorfia",
    "nivel": 4,
    "escola": "Transmutação",
    "classes": "Bardo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (um casulo de lagarta)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Porta Dimensional",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "150 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Proteção Contra a Morte",
    "nivel": 4,
    "escola": "Abjuração",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Santuário Particular de Mordenkainen",
    "nivel": 4,
    "escola": "Abjuração",
    "classes": "Mago",
    "tempo": "10 minutos",
    "alcance": "36 metros",
    "componentes": "V, S, M (uma folha fina de chumbo)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Tempestade Glacial",
    "nivel": 4,
    "escola": "Evocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "90 metros",
    "componentes": "V, S, M (uma luva)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Tentáculos Negros de Evard",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (um tentáculo)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Terreno Alucinatório",
    "nivel": 4,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Druida, Mago",
    "tempo": "10 minutos",
    "alcance": "90 metros",
    "componentes": "V, S, M (um cogumelo)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Vinha Agarradora",
    "nivel": 4,
    "escola": "Invocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação Bônus",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aljava Veloz",
    "nivel": 5,
    "escola": "Transmutação",
    "classes": "Guardião",
    "tempo": "Ação Bônus",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma Aljava no valor de 1 ou mais PO)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Animar Objetos",
    "nivel": 5,
    "escola": "Transmutação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Coluna de Chamas",
    "nivel": 5,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma pitada de enxofre)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Comunhão",
    "nivel": 5,
    "escola": "Adivinhação",
    "classes": "Clérigo",
    "tempo": "1 minuto ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V, S, M (incenso)",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Comunhão com a Natureza",
    "nivel": 5,
    "escola": "Adivinhação",
    "classes": "Druida, Guardião",
    "tempo": "1 minuto ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cone de Frio",
    "nivel": 5,
    "escola": "Evocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (um pequeno cone de cristal ou vidro)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Contato Extraplanar",
    "nivel": 5,
    "escola": "Adivinhação",
    "classes": "Bruxo, Mago",
    "tempo": "1 minuto ou Ritual",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Convocar Celestial",
    "nivel": 5,
    "escola": "Invocação",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (um relicário no valor de 500 ou mais PO)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Criar Passagem",
    "nivel": 5,
    "escola": "Transmutação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma pitada de sementes de gergelim)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Criação",
    "nivel": 5,
    "escola": "Ilusão",
    "classes": "Feiticeiro, Mago",
    "tempo": "1 minuto",
    "alcance": "9 metros",
    "componentes": "V, S, M (um pincel)",
    "duracao": "Especial",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Curar Ferimentos em Massa",
    "nivel": 5,
    "escola": "Abjuração",
    "classes": "Bardo, Clérigo, Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Círculo de Poder",
    "nivel": 5,
    "escola": "Abjuração",
    "classes": "Clérigo, Mago, Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cúpula Antivida",
    "nivel": 5,
    "escola": "Abjuração",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Despistar",
    "nivel": 5,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Dissipar o Bem e o Mal",
    "nivel": 5,
    "escola": "Abjuração",
    "classes": "Clérigo, Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (prata e ferro em pó)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Dominar Pessoa",
    "nivel": 5,
    "escola": "Encantamento",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Estática Sináptica",
    "nivel": 5,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Elemental",
    "nivel": 5,
    "escola": "Invocação",
    "classes": "Druida, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Ligação Telepática de Rary",
    "nivel": 5,
    "escola": "Adivinhação",
    "classes": "Bardo, Mago",
    "tempo": "Ação ou Ritual",
    "alcance": "9 metros",
    "componentes": "V, S, M (dois ovos)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Modificar Memória",
    "nivel": 5,
    "escola": "Encantamento",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha de Energia",
    "nivel": 5,
    "escola": "Evocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um caco de vidro)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha de Pedra",
    "nivel": 5,
    "escola": "Evocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um cubo de granito)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mão de Bigby",
    "nivel": 5,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (uma casca de ovo e uma luva)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Névoa Mortal",
    "nivel": 5,
    "escola": "Invocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Onda Destrutiva",
    "nivel": 5,
    "escola": "Evocação",
    "classes": "Paladino",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Paralisar Monstro",
    "nivel": 5,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S, M (um pedaço reto de ferro)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Passo Arbóreo",
    "nivel": 5,
    "escola": "Invocação",
    "classes": "Druida, Guardião",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Praga de Insetos",
    "nivel": 5,
    "escola": "Invocação",
    "classes": "Clérigo, Druida, Feiticeiro",
    "tempo": "Ação",
    "alcance": "90 metros",
    "componentes": "V, S, M (um gafanhoto)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Presença Régia de Yolande",
    "nivel": 5,
    "escola": "Encantamento",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma tiara em miniatura)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Similaridade",
    "nivel": 5,
    "escola": "Ilusão",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sonho",
    "nivel": 5,
    "escola": "Ilusão",
    "classes": "Bardo, Bruxo, Mago",
    "tempo": "1 minuto",
    "alcance": "Especial",
    "componentes": "V, S, M (um punhado de areia)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Telecinese",
    "nivel": 5,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Aliado Extraplanar",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Clérigo",
    "tempo": "10 minutos",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Barreira de Lâminas",
    "nivel": 6,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Caminhar no Vento",
    "nivel": 6,
    "escola": "Transmutação",
    "classes": "Druida",
    "tempo": "1 minuto",
    "alcance": "9 metros",
    "componentes": "V, S, M (uma vela)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Corrente de Relâmpagos",
    "nivel": 6,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (três alfinetes de prata)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cura Completa",
    "nivel": 6,
    "escola": "Abjuração",
    "classes": "Clérigo, Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Dança Irresistível de Otto",
    "nivel": 6,
    "escola": "Encantamento",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "De Carne para Pedra",
    "nivel": 6,
    "escola": "Transmutação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma pena de cocatriz)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Desintegrar",
    "nivel": 6,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma pedra-ímã e poeira)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Esfera Congelante de Otiluke",
    "nivel": 6,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "90 metros",
    "componentes": "V, S, M (uma esfera de cristal em miniatura)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Globo de Invulnerabilidade",
    "nivel": 6,
    "escola": "Abjuração",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma conta de vidro)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Ilusão Programada",
    "nivel": 6,
    "escola": "Ilusão",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (pó de jade no valor de 25 ou mais PO)",
    "duracao": "Até ser dissipada",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Feérico",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocação Instantânea de Drawmij",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Mago",
    "tempo": "1 minuto ou Ritual",
    "alcance": "Toque",
    "componentes": "V, S, M (uma safira no valor de 1.000 ou mais PO)",
    "duracao": "Até ser dissipada",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mau Olhado",
    "nivel": 6,
    "escola": "Necromancia",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Moléstia",
    "nivel": 6,
    "escola": "Necromancia",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Mover Terra",
    "nivel": 6,
    "escola": "Transmutação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (uma pá em miniatura)",
    "duracao": "Concentração, até 2 horas",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha de Espinhos",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Uma ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um punhado de espinhos)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha de Gelo",
    "nivel": 6,
    "escola": "Evocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S, M (um pedaço de quartzo)",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Palavra de Regresso",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "1,5 metro",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Portais Arcanos",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "150 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Proibição",
    "nivel": 6,
    "escola": "Abjuração",
    "classes": "Clérigo",
    "tempo": "10 minutos ou Ritual",
    "alcance": "Toque",
    "componentes": "V, S, M (rubi em pó no valor de 1.000 ou mais PO)",
    "duracao": "1 dia",
    "concentracao": false,
    "ritual": true,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio Solar",
    "nivel": 6,
    "escola": "Evocação",
    "classes": "Clérigo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (uma lupa)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sugestão em Massa",
    "nivel": 6,
    "escola": "Encantamento",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, M (a língua de uma cobra)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Transporte via Plantas",
    "nivel": 6,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "3 metros",
    "componentes": "V, S",
    "duracao": "1 minuto",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Dedo da Morte",
    "nivel": 7,
    "escola": "Necromancia",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Inverter a Gravidade",
    "nivel": 7,
    "escola": "Transmutação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "30 metros",
    "componentes": "V, S, M (uma pedra-ímã e raspas de ferro)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Invocar Celestial",
    "nivel": 7,
    "escola": "Invocação",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "27 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Miragem Arcana",
    "nivel": 7,
    "escola": "Ilusão",
    "classes": "Bardo, Druida, Mago",
    "tempo": "10 minutos",
    "alcance": "À sua vista",
    "componentes": "V, S",
    "duracao": "10 dias",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Palavra Sagrada",
    "nivel": 7,
    "escola": "Evocação",
    "classes": "Clérigo",
    "tempo": "Ação Bônus",
    "alcance": "9 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rajada Prismática",
    "nivel": 7,
    "escola": "Evocação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Regeneração",
    "nivel": 7,
    "escola": "Transmutação",
    "classes": "Bardo, Clérigo, Druida",
    "tempo": "1 minuto",
    "alcance": "Toque",
    "componentes": "V, S, M (uma conta de oração)",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Teleporte",
    "nivel": 7,
    "escola": "Invocação",
    "classes": "Bardo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "3 metros",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Tempestade de Fogo",
    "nivel": 7,
    "escola": "Evocação",
    "classes": "Clérigo, Druida, Feiticeiro",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Antipatia/Simpatia",
    "nivel": 8,
    "escola": "Encantamento",
    "classes": "Bardo, Druida, Mago",
    "tempo": "1 hora",
    "alcance": "18 metros",
    "componentes": "V, S, M (uma mistura de vinagre e mel)",
    "duracao": "10 dias",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Campo Antimagia",
    "nivel": 8,
    "escola": "Abjuração",
    "classes": "Clérigo, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V, S, M (raspas de ferro)",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Controlar o Clima",
    "nivel": 8,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida, Mago",
    "tempo": "10 minutos",
    "alcance": "Pessoal",
    "componentes": "V, S, M (um incenso aceso)",
    "duracao": "Concentração, até 8 horas",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Dominar Monstro",
    "nivel": 8,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 hora",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Explosão Solar",
    "nivel": 8,
    "escola": "Evocação",
    "classes": "Clérigo, Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (um pedaço de pedra solar)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Formas Animais",
    "nivel": 8,
    "escola": "Transmutação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "9 metros",
    "componentes": "V, S",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Labirinto",
    "nivel": 8,
    "escola": "Invocação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 10 minutos",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Limpar a Mente",
    "nivel": 8,
    "escola": "Abjuração",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "Toque",
    "componentes": "V, S",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Loquacidade",
    "nivel": 8,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Nuvem Incendiária",
    "nivel": 8,
    "escola": "Invocação",
    "classes": "Druida, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Semiplano",
    "nivel": 8,
    "escola": "Invocação",
    "classes": "Bruxo, Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "S",
    "duracao": "1 hora",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Suplício",
    "nivel": 8,
    "escola": "Encantamento",
    "classes": "Bardo, Bruxo, Druida, Mago",
    "tempo": "Ação",
    "alcance": "45 metros",
    "componentes": "V, S, M (um chaveiro sem chaves)",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Telepatia",
    "nivel": 8,
    "escola": "Adivinhação",
    "classes": "Mago",
    "tempo": "Ação",
    "alcance": "Ilimitado",
    "componentes": "V, S, M (um par de anéis de prata interligados)",
    "duracao": "24 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Terremoto",
    "nivel": 8,
    "escola": "Transmutação",
    "classes": "Clérigo, Druida, Feiticeiro",
    "tempo": "Ação",
    "alcance": "150 metros",
    "componentes": "V, S, M (uma rocha rachada)",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Tsunami",
    "nivel": 8,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "1 minuto",
    "alcance": "1,5 km",
    "componentes": "V, S",
    "duracao": "Concentração, até 6 rodadas",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Chuva de Meteoros",
    "nivel": 9,
    "escola": "Evocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "1,5 km",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cura Completa em Massa",
    "nivel": 9,
    "escola": "Abjuração",
    "classes": "Clérigo",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Desejo",
    "nivel": 9,
    "escola": "Invocação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Encarnação Fantasmagórica",
    "nivel": 9,
    "escola": "Ilusão",
    "classes": "Bruxo, Mago",
    "tempo": "Ação",
    "alcance": "36 metros",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Muralha Prismática",
    "nivel": 9,
    "escola": "Abjuração",
    "classes": "Bardo, Mago",
    "tempo": "Ação",
    "alcance": "18 metros",
    "componentes": "V, S",
    "duracao": "10 minutos",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Parar o Tempo",
    "nivel": 9,
    "escola": "Transmutação",
    "classes": "Feiticeiro, Mago",
    "tempo": "Ação",
    "alcance": "Pessoal",
    "componentes": "V",
    "duracao": "Instantânea",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Sexto Sentido",
    "nivel": 9,
    "escola": "Adivinhação",
    "classes": "Bardo, Bruxo, Druida, Mago",
    "tempo": "1 minuto",
    "alcance": "Toque",
    "componentes": "V, S, M (uma pena de beija-flor)",
    "duracao": "8 horas",
    "concentracao": false,
    "ritual": false,
    "fonte": "PHB 2024"
  },
  {
    "nome": "Tempestade da Vingança",
    "nivel": 9,
    "escola": "Invocação",
    "classes": "Druida",
    "tempo": "Ação",
    "alcance": "1,5 km",
    "componentes": "V, S",
    "duracao": "Concentração, até 1 minuto",
    "concentracao": true,
    "ritual": false,
    "fonte": "PHB 2024"
  }
]

export const RECURSOS_PRESETS: RecursoPreset[] = [
  {
    "nome": "Espaços 1º Círculo",
    "max": 4,
    "descanso": "LONGO",
    "classe": "Conjurador",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espaços 2º Círculo",
    "max": 3,
    "descanso": "LONGO",
    "classe": "Conjurador",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espaços 3º Círculo",
    "max": 2,
    "descanso": "LONGO",
    "classe": "Conjurador",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espaços 4º Círculo",
    "max": 1,
    "descanso": "LONGO",
    "classe": "Conjurador",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espaços 5º Círculo",
    "max": 1,
    "descanso": "LONGO",
    "classe": "Conjurador",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Fúria (Bárbaro)",
    "max": 2,
    "descanso": "LONGO",
    "classe": "Bárbaro",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Inspiração Bárdica",
    "max": 3,
    "descanso": "CURTO",
    "classe": "Bardo",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Magia de Pacto (Bruxo)",
    "max": 2,
    "descanso": "CURTO",
    "classe": "Bruxo",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Canalizar Divindade (Clérigo)",
    "max": 2,
    "descanso": "CURTO",
    "classe": "Clérigo",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Forma Selvagem (Druida)",
    "max": 2,
    "descanso": "CURTO",
    "classe": "Druida",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pontos de Feitiçaria",
    "max": 3,
    "descanso": "LONGO",
    "classe": "Feiticeiro",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Marca do Caçador (Guardião)",
    "max": 2,
    "descanso": "LONGO",
    "classe": "Guardião",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Retomar o Fôlego (Guerreiro)",
    "max": 2,
    "descanso": "CURTO",
    "classe": "Guerreiro",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Surto de Ação (Action Surge)",
    "max": 1,
    "descanso": "CURTO",
    "classe": "Guerreiro",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Recuperação Arcana (Mago)",
    "max": 1,
    "descanso": "LONGO",
    "classe": "Mago",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pontos de Foco / Ki (Monge)",
    "max": 3,
    "descanso": "CURTO",
    "classe": "Monge",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Cura pelas Mãos (Paladino)",
    "max": 15,
    "descanso": "LONGO",
    "classe": "Paladino",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Canalizar Divindade (Paladino)",
    "max": 2,
    "descanso": "CURTO",
    "classe": "Paladino",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pontos de Foco / Grit (Gunner)",
    "max": 3,
    "descanso": "CURTO",
    "classe": "Gunner",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Cargas Timestopper",
    "max": 3,
    "descanso": "LONGO",
    "classe": "Gunner",
    "fonte": "Zaman's Guide"
  }
]

export const ATAQUES_PRESETS: AtaquePreset[] = [
  {
    "nome": "Espada Longa",
    "bonus": 5,
    "formula": "1d8+3",
    "maestria": "Drenar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Espada Grande",
    "bonus": 6,
    "formula": "2d6+4",
    "maestria": "Garantido",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Machado Grande",
    "bonus": 6,
    "formula": "1d12+4",
    "maestria": "Trespassar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rapieira",
    "bonus": 5,
    "formula": "1d8+3",
    "maestria": "Afligir",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Adaga",
    "bonus": 5,
    "formula": "1d4+3",
    "maestria": "Ágil",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Arco Longo",
    "bonus": 5,
    "formula": "1d8+3",
    "maestria": "Lentidão",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Besta Pesada",
    "bonus": 5,
    "formula": "1d10+3",
    "maestria": "Empurrar",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Raio de Fogo (Truque)",
    "bonus": 5,
    "formula": "1d10",
    "maestria": "Magia",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Rajada Mística (Truque)",
    "bonus": 5,
    "formula": "1d10",
    "maestria": "Magia",
    "fonte": "PHB 2024"
  },
  {
    "nome": "Pistola (Zaman)",
    "bonus": 5,
    "formula": "1d6+3",
    "maestria": "Reload (2)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Revólver (Zaman)",
    "bonus": 5,
    "formula": "1d8+3",
    "maestria": "Reload (6)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Rifle (Zaman)",
    "bonus": 6,
    "formula": "1d10+4",
    "maestria": "Reload (4)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Mosquete (Zaman)",
    "bonus": 6,
    "formula": "1d12+4",
    "maestria": "Reload (1)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Bacamarte / Blunderbuss (Zaman)",
    "bonus": 5,
    "formula": "3d4+3",
    "maestria": "Reload (1)",
    "fonte": "Zaman's Guide"
  },
  {
    "nome": "Timestopper (+1)",
    "bonus": 7,
    "formula": "1d8+5",
    "maestria": "Future Problem (+3d6)",
    "fonte": "Zaman's Guide"
  }
]

export const CONDICOES_5E: string[] = [
  "Concentrando",
  "Agarrado",
  "Amedrontado",
  "Atordoado",
  "Caído",
  "Cego",
  "Enfeitiçado",
  "Envenenado",
  "Exaustão",
  "Impedido",
  "Incapacitado",
  "Inconsciente",
  "Invisível",
  "Paralisado",
  "Petrificado",
  "Surdo"
]

export const SUBCLASSES_2024: Record<string, string[]> = {
  'Bárbaro': [
    'Trilha da Árvore do Mundo',
    'Trilha do Berserker',
    'Trilha do Coração Selvagem',
    'Trilha do Fanático',
  ],
  'Bardo': [
    'Colégio da Bravura',
    'Colégio da Dança',
    'Colégio do Conhecimento',
    'Colégio do Glamour',
  ],
  'Bruxo': [
    'Patrono Arquifada',
    'Patrono Celestial',
    'Patrono O Grande Antigo',
    'Patrono Ínfero',
  ],
  'Clérigo': [
    'Domínio da Guerra',
    'Domínio da Luz',
    'Domínio da Trapaça',
    'Domínio da Vida',
  ],
  'Druida': [
    'Círculo da Lua',
    'Círculo da Terra',
    'Círculo das Estrelas',
    'Círculo do Mar',
  ],
  'Feiticeiro': [
    'Feitiçaria Aberrante',
    'Feitiçaria Dracônica',
    'Feitiçaria Mecânica',
    'Feitiçaria Selvagem',
  ],
  'Guardião': [
    'Andarilho Feérico',
    'Caçador',
    'Senhor das Feras',
    'Vigilante das Sombras',
  ],
  'Guerreiro': [
    'Campeão',
    'Cavaleiro Místico',
    'Combatente Psíquico',
    'Mestre da Batalha',
  ],
  'Ladino': [
    'Adaga Espiritual',
    'Assassino',
    'Ladrão',
    'Trapaceiro Arcano',
  ],
  'Mago': [
    'Abjurador',
    'Adivinhador',
    'Evocador',
    'Ilusionista',
  ],
  'Monge': [
    'Combatente da Mão Espalmada',
    'Combatente da Misericórdia',
    'Combatente das Sombras',
    'Combatente dos Elementos',
  ],
  'Paladino': [
    'Juramento da Devoção',
    'Juramento da Glória',
    'Juramento da Vingança',
    'Juramento dos Anciões',
  ],
  'Gunner (Zaman)': [
    "Deadeye's Creed",
    "Slugger's Creed",
  ],
}
