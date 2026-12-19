// Gerado a partir de Chamado de Cthulhu 7ª Edição Revisada - Livro do Investigador

export interface CocOcupacaoPreset {
  nome: string
  pontos: string
  credito: string
  pericias: string
}

export interface CocPericiaPreset {
  nome: string
  base: number
  baseLabel: string
  incomum?: boolean
  moderna?: boolean
}

export interface CocArmaPreset {
  nome: string
  pericia: string
  dano: string
  alcance: string
  usos: string
  municao: string
  defeito: string
  era: string
}

export const COC_OCUPACOES_PRESETS: CocOcupacaoPreset[] = [
  {
    "nome": "Acrobata",
    "pontos": "EDU × 2 + DES × 2",
    "credito": "9–20",
    "pericias": "Arremessar, Encontrar, Esca- lar, Esquivar, Natação, Saltar, quaisquer outras duas perícias como especialida- des pessoais ou da era."
  },
  {
    "nome": "Agente Federal",
    "pontos": "EDU × 4",
    "credito": "20–40",
    "pericias": "Armas de Fogo, Direito, Dirigir Automóveis, Encontrar, Furtividade, Lutar (Briga), Persuasão, qualquer outra perícia como especialidade pessoal ou da era."
  },
  {
    "nome": "Agente Funerário",
    "pontos": "EDU × 4",
    "credito": "20–40",
    "pericias": "Ciência (Biologia) e (Química), Contabilidade, Dirigir Automóveis, História, uma perícia interpes- soal (Charme, Intimidação, Lábia, ou Persuasão), Ocultismo, Psicologia."
  },
  {
    "nome": "Agricultor",
    "pontos": "EDU × 2 + (DES × 2 ou FOR × 2)",
    "credito": "9–30",
    "pericias": "Arte/Ofício (Agricultura), Consertos Mecâ- nicos, Dirigir Automóveis (ou Carroça), uma perí- cia interpessoal (Charme, Intimidação, Lábia, ou Persuasão), Mundo Natural, Operar Maquinário Pesado, Rastrear, qualquer outra perícia como espe- cialidade pessoal ou da era."
  },
  {
    "nome": "Alienista",
    "pontos": "EDU × 4",
    "credito": "10–60",
    "pericias": "Ciência (Biologia) e (Química), Direito, Escu- tar, Medicina, Outra Língua, Psicanálise, Psicologia."
  },
  {
    "nome": "Alpinista",
    "pontos": "EDU × 2 + (DES × 2 ou FOR × 2)",
    "credito": "30–60",
    "pericias": "Escalar, Escutar, Navegação, Outra Língua, Primeiros Socorros, Rastrear, Saltar, Sobrevivência (Alpes ou conforme apropriado)."
  },
  {
    "nome": "Andarilho",
    "pontos": "EDU × 2 + (APA × 2 ou DES × 2 ou FOR × 2)",
    "credito": "0–5",
    "pericias": "Escalar, Escutar, Furtividade, uma perícia inter- pessoal (Charme, Intimidação, Lábia, ou Persuasão), Navegação, Saltar, quaisquer outras duas perícias como especialidades pessoais ou da era."
  },
  {
    "nome": "Animador",
    "pontos": "EDU × 2 + APA × 2",
    "credito": "9–70",
    "pericias": "Arte/Ofício (por exemplo, Atuação, Canto, Comediante, etc.), Disfarce, Escutar, duas perícias interpessoais (Charme, Intimidação, Lábia, ou Per- suasão), Psicologia, quaisquer outras duas perícias como especialidades pessoais ou da era."
  },
  {
    "nome": "Antiquário",
    "pontos": "EDU × 4",
    "credito": "30–70",
    "pericias": "Arte/Ofício (qualquer), Avaliação, Encontrar, História, uma perícia interpessoal (Charme, Inti- midação, Lábia, ou Persuasão), Outra Língua, Usar Bibliotecas, qualquer outra perícia como especiali- dade pessoal ou da era."
  },
  {
    "nome": "Apostador",
    "pontos": "EDU × 2 + (APA × 2 ou DES × 2)",
    "credito": "8–50",
    "pericias": "Arte/Ofício (Atuação), Contabilidade, Encon- trar, Escutar, duas perícias interpessoais (Charme, Intimidação, Lábia, ou Persuasão), Prestidigitação, Psicologia."
  },
  {
    "nome": "Arqueólogo",
    "pontos": "EDU × 2 + (DES × 2 ou FOR × 2)",
    "credito": "9–70",
    "pericias": "Arremessar, Cavalgar, Escalar, uma perícia interpessoal (Charme, Intimidação, Lábia, ou Per- suasão), Lutar (Briga), Natação, Saltar, qualquer outra perícia como especialidade pessoal ou da era."
  },
  {
    "nome": "Arquiteto",
    "pontos": "EDU × 4",
    "credito": "30–70",
    "pericias": "Arte/Ofício (Desenho Técnico), Ciência (Mate- mática), Contabilidade, Direito, Língua Nativa, Per- suasão, Psicologia, Usar Computadores ou Usar Bibliotecas."
  },
  {
    "nome": "Artesão",
    "pontos": "EDU × 2 + DES × 2",
    "credito": "10–40",
    "pericias": "Arte/Ofício (duas quaisquer), Consertos Mecâni- cos, Contabilidade, Encontrar, Mundo Natural, quais- quer outras duas perícias como especialidades pessoais."
  },
  {
    "nome": "Artista",
    "pontos": "EDU × 2 + (DES × 2 ou POD × 2)",
    "credito": "9–50",
    "pericias": "Arte/Ofício (qualquer), Encontrar, uma perí- cia interpessoal (Charme, Intimidação, Lábia, ou Persuasão), Outra Língua, Psicologia, História ou Mundo Natural, quaisquer outras duas perícias como especialidades pessoais ou da era."
  },
  {
    "nome": "Assistente de Sanatório",
    "pontos": "EDU × 2 + (FOR × 2 ou DES × 2)",
    "credito": "8–20",
    "pericias": "Escutar, Esquivar, Furtividade, duas perícias interpessoais (Charme, Intimidação, Lábia, ou Per- suasão), Lutar (Briga), Primeiros Socorros, Psicologia."
  },
  {
    "nome": "Ator",
    "pontos": "EDU × 2 + APA × 2",
    "credito": "9–40",
    "pericias": "Arte/Ofício (Atuação), Disfarce, Lutar, His- tória, duas perícias interpessoais (Charme, Intimi- dação, Lábia, ou Persuasão), Psicologia, qualquer outra perícia como especialidade pessoal ou da era."
  },
  {
    "nome": "Auxiliar de Laboratório",
    "pontos": "EDU × 4",
    "credito": "10–30",
    "pericias": "Ciência (Química e duas outras), Consertos Elétricos, Encontrar, Outra Língua, Usar Compu- tadores ou Usar Bibliotecas, qualquer outra perícia como uma especialidade pessoal."
  },
  {
    "nome": "Bartender",
    "pontos": "EDU × 2 + APA × 2",
    "credito": "8–25",
    "pericias": "Contabilidade, Encontrar, Escutar, duas perí- cias interpessoais (Charme, Intimidação, Lábia, ou Persuasão), Lutar (Briga), Psicologia, qualquer outra perícia como especialidade pessoal ou da era."
  },
  {
    "nome": "Bibliotecário",
    "pontos": "EDU × 4",
    "credito": "9–35",
    "pericias": "Contabilidade, Língua Nativa, Outra Língua, Usar Bibliotecas, quaisquer outras quatro perícias como especialidades pessoais ou tópicos de leitura especializados."
  },
  {
    "nome": "Bombeiro",
    "pontos": "EDU × 2 + (DES × 2 ou FOR × 2)",
    "credito": "9–30",
    "pericias": "Arremessar, Consertos Mecânicos, Dirigir Automóveis, Escalar, Esquivar, Operar Maquinário Pesado, Primeiros Socorros, Saltar."
  },
  {
    "nome": "Cavalheiro/Dama",
    "pontos": "EDU × 2 + APA × 2",
    "credito": "40–90",
    "pericias": "Armas de Fogo (Rifles/Espingardas), Arte/ Ofício (qualquer), Cavalgar, História, duas perícias interpessoais (Charme, Intimidação, Lábia, ou Per- suasão), Navegação."
  },
  {
    "nome": "Caçador de Grandes Presas",
    "pontos": "EDU × 2 + (DES × 2 ou FOR × 2)",
    "credito": "20–50",
    "pericias": "Armas de Fogo, Ciência (Biologia ou Botânica ou Zoologia), Furtividade, Mundo Natural, Navega- ção, Rastrear, Outra Língua ou Sobrevivência (qual- quer), Escutar ou Encontrar."
  },
  {
    "nome": "Caçador de Recompensas",
    "pontos": "EDU × 2 + (DES × 2 ou FOR × 2)",
    "credito": "9–30",
    "pericias": "Direito, Dirigir Automóveis, Furtividade, uma perícia interpessoal (Lábia, Charme, Intimidação, ou Persuasão), Psicologia, Rastrear, Lutar ou Armas de Fogo, Eletrônica ou Consertos Elétricos."
  },
  {
    "nome": "Cientista",
    "pontos": "EDU × 4",
    "credito": "9–50",
    "pericias": "Três perícias Ciência como especialidades, Encontrar, uma perícia interpessoal (Charme, Inti- midação, Lábia, ou Persuasão), Língua Nativa, Outra Língua, Usar Computadores ou Usar Bibliotecas."
  }
]

export const COC_PERICIAS_PRESETS: CocPericiaPreset[] = [
  {
    "nome": "Antropologia",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Arcos",
    "base": 15,
    "baseLabel": "15%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Armas Pesadas",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Armas de Fogo",
    "base": 1,
    "baseLabel": "varia",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Arqueologia",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Arremessar",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Arte e Ofício",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Artilharia",
    "base": 1,
    "baseLabel": "01%",
    "incomum": true,
    "moderna": false
  },
  {
    "nome": "Avaliação",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Cavalgar",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Charme",
    "base": 15,
    "baseLabel": "15%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Chaveiro",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Ciência",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Conhecimento",
    "base": 1,
    "baseLabel": "01%",
    "incomum": true,
    "moderna": false
  },
  {
    "nome": "Consertos Elétricos",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Consertos Mecânicos",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Contabilidade",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Demolições",
    "base": 1,
    "baseLabel": "01%",
    "incomum": true,
    "moderna": false
  },
  {
    "nome": "Direito",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Dirigir Automóveis",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Disfarce",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Eletrônica",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": true
  },
  {
    "nome": "Encontrar",
    "base": 25,
    "baseLabel": "25%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Escalar",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Escutar",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Esquivar",
    "base": 0,
    "baseLabel": "metade da DES",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Furtividade",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Hipnose",
    "base": 1,
    "baseLabel": "01%",
    "incomum": true,
    "moderna": false
  },
  {
    "nome": "História",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Intimidação",
    "base": 15,
    "baseLabel": "15%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Lança-chamas",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Leitura Labial",
    "base": 1,
    "baseLabel": "01%",
    "incomum": true,
    "moderna": false
  },
  {
    "nome": "Lutar",
    "base": 1,
    "baseLabel": "varia",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Lábia",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Medicina",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Mergulho",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Metralhadoras",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Mundo Natural",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Mythos de Cthulhu",
    "base": 0,
    "baseLabel": "00%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Natação",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Navegação",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Nível de Crédito",
    "base": 0,
    "baseLabel": "00%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Ocultismo",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Operar Maquinário Pesado",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Persuasão",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Pilotar",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Pistolas",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Prestidigitação",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Primeiros Socorros",
    "base": 30,
    "baseLabel": "30%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Psicanálise",
    "base": 1,
    "baseLabel": "01%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Psicologia",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Rastrear",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Rifles/Espingardas",
    "base": 25,
    "baseLabel": "25%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Saltar",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Sobrevivência",
    "base": 10,
    "baseLabel": "10%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Submetralhadoras",
    "base": 15,
    "baseLabel": "15%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Treinar Animais",
    "base": 5,
    "baseLabel": "05%",
    "incomum": true,
    "moderna": false
  },
  {
    "nome": "Usar Bibliotecas",
    "base": 20,
    "baseLabel": "20%",
    "incomum": false,
    "moderna": false
  },
  {
    "nome": "Usar Computadores",
    "base": 5,
    "baseLabel": "05%",
    "incomum": false,
    "moderna": true
  }
]

export const COC_ARMAS_PRESETS: CocArmaPreset[] = [
  {
    "nome": "Desarmado / Briga",
    "pericia": "Lutar (Briga)",
    "dano": "1D3 + DE",
    "alcance": "Toque",
    "usos": "1",
    "municao": "-",
    "defeito": "-",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Soqueira",
    "pericia": "Lutar (Briga)",
    "dano": "1D3+1 + DE",
    "alcance": "Toque",
    "usos": "1",
    "municao": "-",
    "defeito": "-",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Faca Pequena / Canivete",
    "pericia": "Lutar (Briga)",
    "dano": "1D4 + DE",
    "alcance": "Toque",
    "usos": "1",
    "municao": "-",
    "defeito": "-",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Faca Grande / Facão",
    "pericia": "Lutar (Briga)",
    "dano": "1D8 + DE",
    "alcance": "Toque",
    "usos": "1",
    "municao": "-",
    "defeito": "-",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Porrete / Cassetete",
    "pericia": "Lutar (Briga)",
    "dano": "1D8 + DE",
    "alcance": "Toque",
    "usos": "1",
    "municao": "-",
    "defeito": "-",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Pistola .22 Automática",
    "pericia": "Armas de Fogo (Pistolas)",
    "dano": "1D6",
    "alcance": "10m",
    "usos": "1 (3)",
    "municao": "6",
    "defeito": "100",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Revólver .38",
    "pericia": "Armas de Fogo (Pistolas)",
    "dano": "1D10",
    "alcance": "15m",
    "usos": "1 (3)",
    "municao": "6",
    "defeito": "100",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Pistola .45 Automática",
    "pericia": "Armas de Fogo (Pistolas)",
    "dano": "1D10+2",
    "alcance": "15m",
    "usos": "1 (3)",
    "municao": "7",
    "defeito": "100",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Pistola 9mm Luger / Glock",
    "pericia": "Armas de Fogo (Pistolas)",
    "dano": "1D10",
    "alcance": "15m",
    "usos": "1 (3)",
    "municao": "8–17",
    "defeito": "98–100",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Rifle .30-06 (Ferrolho)",
    "pericia": "Armas de Fogo (Rifles/Espingardas)",
    "dano": "2D6+4",
    "alcance": "110m",
    "usos": "1",
    "municao": "5",
    "defeito": "100",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Espingarda Calibre 12 (2 canos)",
    "pericia": "Armas de Fogo (Rifles/Espingardas)",
    "dano": "4D6/2D6/1D6",
    "alcance": "10/20/50m",
    "usos": "1 ou 2",
    "municao": "2",
    "defeito": "100",
    "era": "1920s / Moderna"
  },
  {
    "nome": "Submetralhadora Thompson (.45)",
    "pericia": "Armas de Fogo (Submetralhadoras)",
    "dano": "1D10+2",
    "alcance": "20m",
    "usos": "1 ou Rajada",
    "municao": "20/30/50",
    "defeito": "96",
    "era": "1920s"
  }
]
