export interface AntecedenteDetalhes {
  nome: string
  atributos: [string, string, string]
  pericias: [string, string]
  ferramenta: string
  talentoOrigem: string
}

export interface TalentoOrigemDetalhes {
  nome: string
  resumo: string
  repetivel?: boolean
  beneficios: Array<{ titulo: string; descricao: string }>
}

export const TALENTOS_ORIGEM_2024_LISTA = [
  'Alerta',
  'Artifista',
  'Atacante Selvagem',
  'Curandeiro',
  'Habilidoso',
  'Iniciado em Magia (Clérigo)',
  'Iniciado em Magia (Druida)',
  'Iniciado em Magia (Mago)',
  'Músico',
  'Sortudo',
  'Valentão de Taverna',
  'Vigoroso',
] as const

export const ANTECEDENTES_2024_DETALHES: Record<string, AntecedenteDetalhes> = {
  Acólito: {
    nome: 'Acólito',
    atributos: ['Inteligência', 'Sabedoria', 'Carisma'],
    pericias: ['Intuição', 'Religião'],
    ferramenta: 'Suprimentos de Calígrafo',
    talentoOrigem: 'Iniciado em Magia (Clérigo)',
  },
  Andarilho: {
    nome: 'Andarilho',
    atributos: ['Destreza', 'Sabedoria', 'Carisma'],
    pericias: ['Furtividade', 'Intuição'],
    ferramenta: 'Ferramentas de Ladrão',
    talentoOrigem: 'Sortudo',
  },
  Artesão: {
    nome: 'Artesão',
    atributos: ['Força', 'Destreza', 'Inteligência'],
    pericias: ['Investigação', 'Persuasão'],
    ferramenta: 'Ferramentas de Artesão',
    talentoOrigem: 'Artifista',
  },
  Artista: {
    nome: 'Artista',
    atributos: ['Força', 'Destreza', 'Carisma'],
    pericias: ['Acrobacia', 'Atuação'],
    ferramenta: 'Instrumento Musical',
    talentoOrigem: 'Músico',
  },
  Charlatão: {
    nome: 'Charlatão',
    atributos: ['Destreza', 'Constituição', 'Carisma'],
    pericias: ['Enganação', 'Prestidigitação'],
    ferramenta: 'Kit de Falsificação',
    talentoOrigem: 'Habilidoso',
  },
  Criminoso: {
    nome: 'Criminoso',
    atributos: ['Destreza', 'Constituição', 'Inteligência'],
    pericias: ['Furtividade', 'Prestidigitação'],
    ferramenta: 'Ferramentas de Ladrão',
    talentoOrigem: 'Alerta',
  },
  Eremita: {
    nome: 'Eremita',
    atributos: ['Constituição', 'Sabedoria', 'Carisma'],
    pericias: ['Medicina', 'Religião'],
    ferramenta: 'Kit de Herbalismo',
    talentoOrigem: 'Curandeiro',
  },
  Escriba: {
    nome: 'Escriba',
    atributos: ['Destreza', 'Inteligência', 'Sabedoria'],
    pericias: ['Investigação', 'Percepção'],
    ferramenta: 'Suprimentos de Calígrafo',
    talentoOrigem: 'Habilidoso',
  },
  Fazendeiro: {
    nome: 'Fazendeiro',
    atributos: ['Força', 'Constituição', 'Sabedoria'],
    pericias: ['Lidar com Animais', 'Natureza'],
    ferramenta: 'Ferramentas de Carpinteiro',
    talentoOrigem: 'Vigoroso',
  },
  Guarda: {
    nome: 'Guarda',
    atributos: ['Força', 'Inteligência', 'Sabedoria'],
    pericias: ['Atletismo', 'Percepção'],
    ferramenta: 'Kit de Jogos',
    talentoOrigem: 'Alerta',
  },
  Guia: {
    nome: 'Guia',
    atributos: ['Destreza', 'Constituição', 'Sabedoria'],
    pericias: ['Furtividade', 'Sobrevivência'],
    ferramenta: 'Ferramentas de Cartógrafo',
    talentoOrigem: 'Iniciado em Magia (Druida)',
  },
  Marinheiro: {
    nome: 'Marinheiro',
    atributos: ['Força', 'Destreza', 'Sabedoria'],
    pericias: ['Acrobacia', 'Percepção'],
    ferramenta: 'Ferramentas de Navegador',
    talentoOrigem: 'Valentão de Taverna',
  },
  Mercador: {
    nome: 'Mercador',
    atributos: ['Constituição', 'Inteligência', 'Carisma'],
    pericias: ['Lidar com Animais', 'Persuasão'],
    ferramenta: 'Ferramentas de Navegador',
    talentoOrigem: 'Sortudo',
  },
  Nobre: {
    nome: 'Nobre',
    atributos: ['Força', 'Inteligência', 'Carisma'],
    pericias: ['História', 'Persuasão'],
    ferramenta: 'Kit de Jogos',
    talentoOrigem: 'Habilidoso',
  },
  Sábio: {
    nome: 'Sábio',
    atributos: ['Constituição', 'Inteligência', 'Sabedoria'],
    pericias: ['Arcanismo', 'História'],
    ferramenta: 'Suprimentos de Calígrafo',
    talentoOrigem: 'Iniciado em Magia (Mago)',
  },
  Soldado: {
    nome: 'Soldado',
    atributos: ['Força', 'Destreza', 'Constituição'],
    pericias: ['Atletismo', 'Intimidação'],
    ferramenta: 'Kit de Jogos',
    talentoOrigem: 'Atacante Selvagem',
  },
}

export const TALENTOS_ORIGEM_DETALHES: Record<string, TalentoOrigemDetalhes> = {
  Alerta: {
    nome: 'Alerta',
    resumo: 'Reflexos afiados para agir primeiro e coordenar a ordem de combate com aliados.',
    beneficios: [
      { titulo: 'Proficiência em Iniciativa', descricao: 'Adiciona seu Bônus de Proficiência às jogadas de Iniciativa.' },
      { titulo: 'Troca de Iniciativa', descricao: 'Logo após jogar Iniciativa, pode trocar sua posição com a de um aliado voluntário no combate.' },
    ],
  },
  Artifista: {
    nome: 'Artifista',
    resumo: 'Domínio de ofícios manuais, barganha comercial e fabricação rápida em acampamento.',
    beneficios: [
      { titulo: 'Proficiência com Ferramentas', descricao: 'Proficiência com três Ferramentas de Artesão da tabela Fabricação Rápida.' },
      { titulo: 'Desconto', descricao: '20% de desconto na compra de qualquer item não mágico.' },
      { titulo: 'Fabricação Rápida', descricao: 'Ao completar Descanso Longo, fabrica um equipamento temporário da tabela até o próximo Descanso Longo.' },
    ],
  },
  'Atacante Selvagem': {
    nome: 'Atacante Selvagem',
    resumo: 'Treinamento marcial para extrair o máximo de impacto em golpes com armas.',
    beneficios: [
      { titulo: 'Dano Amplificado', descricao: 'Uma vez por turno, ao atingir com uma arma, joga os dados de dano duas vezes e usa qualquer resultado.' },
    ],
  },
  Curandeiro: {
    nome: 'Curandeiro',
    resumo: 'Primeiros socorros eficientes em combate e restauração de vida mais confiável.',
    beneficios: [
      { titulo: 'Médico de Combate', descricao: 'Com Kit de Curandeiro (ação Usar Objeto), aliado a até 1,5m gasta 1 Dado de Vida e recupera jogada + Bônus de Proficiência.' },
      { titulo: 'Cura Garantida', descricao: 'Sempre que rolar 1 em dados de cura por magia ou Médico de Combate, pode jogar o dado novamente.' },
    ],
  },
  Habilidoso: {
    nome: 'Habilidoso',
    resumo: 'Versatilidade ampla em perícias e ferramentas para cobrir lacunas do grupo.',
    repetivel: true,
    beneficios: [
      { titulo: 'Treinamento Amplo', descricao: 'Adquire proficiência em qualquer combinação de três perícias ou ferramentas à sua escolha.' },
    ],
  },
  'Iniciado em Magia (Clérigo)': {
    nome: 'Iniciado em Magia (Clérigo)',
    resumo: 'Acesso inicial à magia divina da lista de Clérigo.',
    repetivel: true,
    beneficios: [
      { titulo: 'Dois Truques', descricao: 'Aprende dois truques da lista de Clérigo (conjuração com INT, SAB ou CAR).' },
      { titulo: 'Magia de 1º Círculo', descricao: 'Prepara 1 magia de 1º círculo de Clérigo; conjura 1× grátis por Descanso Longo e também com espaços de magia.' },
    ],
  },
  'Iniciado em Magia (Druida)': {
    nome: 'Iniciado em Magia (Druida)',
    resumo: 'Acesso inicial à magia primal da lista de Druida.',
    repetivel: true,
    beneficios: [
      { titulo: 'Dois Truques', descricao: 'Aprende dois truques da lista de Druida (conjuração com INT, SAB ou CAR).' },
      { titulo: 'Magia de 1º Círculo', descricao: 'Prepara 1 magia de 1º círculo de Druida; conjura 1× grátis por Descanso Longo e também com espaços de magia.' },
    ],
  },
  'Iniciado em Magia (Mago)': {
    nome: 'Iniciado em Magia (Mago)',
    resumo: 'Acesso inicial à magia arcana da lista de Mago.',
    repetivel: true,
    beneficios: [
      { titulo: 'Dois Truques', descricao: 'Aprende dois truques da lista de Mago (conjuração com INT, SAB ou CAR).' },
      { titulo: 'Magia de 1º Círculo', descricao: 'Prepara 1 magia de 1º círculo de Mago; conjura 1× grátis por Descanso Longo e também com espaços de magia.' },
    ],
  },
  Músico: {
    nome: 'Músico',
    resumo: 'Melodias inspiradoras que renovam a determinação dos aliados após cada descanso.',
    beneficios: [
      { titulo: 'Treinamento em Instrumentos', descricao: 'Adquire proficiência com três Instrumentos Musicais à sua escolha.' },
      { titulo: 'Canção Encorajadora', descricao: 'Após Descanso Curto ou Longo, toca para conceder Inspiração Heroica a um número de aliados igual ao seu Bônus de Proficiência.' },
    ],
  },
  Sortudo: {
    nome: 'Sortudo',
    resumo: 'Reserva de Pontos de Sorte para virar testes críticos e desviar ataques perigosos.',
    beneficios: [
      { titulo: 'Pontos de Sorte', descricao: 'Possui Pontos de Sorte iguais ao seu Bônus de Proficiência, recuperados em Descanso Longo.' },
      { titulo: 'Vantagem / Desvantagem', descricao: 'Gasta 1 Ponto de Sorte para ter Vantagem em um Teste d20 ou impor Desvantagem em um ataque contra você.' },
    ],
  },
  'Valentão de Taverna': {
    nome: 'Valentão de Taverna',
    resumo: 'Briga de rua brutal com ataques desarmados aprimorados, empurrão e armas improvisadas.',
    beneficios: [
      { titulo: 'Ataque Desarmado Aprimorado', descricao: 'Ataques desarmados causam 1d4 + FOR de dano Contundente (e rerrolam resultados 1 no dado).' },
      { titulo: 'Armamento Improvisado & Empurrar', descricao: 'Proficiência com armas improvisadas; 1× por turno, empurra o alvo 1,5m ao acertar Ataque Desarmado.' },
    ],
  },
  Vigoroso: {
    nome: 'Vigoroso',
    resumo: 'Vitalidade extraordinária que amplia permanentemente seus Pontos de Vida máximos.',
    beneficios: [
      { titulo: 'Reserva de Vida', descricao: 'Seus Pontos de Vida máximos aumentam em 2 × seu nível de personagem (+2 PV extras a cada novo nível).' },
    ],
  },
}
