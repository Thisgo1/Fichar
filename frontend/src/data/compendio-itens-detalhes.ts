import type { ItemPreset } from './compendio-5e'

export interface ItemDetalhes {
  resumo: string
  descricao: string
  danoOuCura?: string
  propriedades?: string
  cargas?: string
  peso?: string
  valor?: string
  sintonizacaoDetalhe?: string
}

export const ITENS_DETALHES: Record<string, ItemDetalhes> = {
  // === ANÉIS (DMG 5e) ===
  'Anel de Cativar Animais': {
    resumo: 'Permite conjurar Amizade Animal, Falar com Animais e Acalmar Emoções (Bestas) usando cargas.',
    descricao:
      'Este anel possui 3 cargas e recupera 1d3 cargas gastas diariamente ao amanhecer. Enquanto o usa, você pode gastar 1 carga com uma Ação para conjurar uma das seguintes magias (CD de salvaguarda 13): Amizade Animal, Falar com Animais ou Acalmar Emoções (afetando apenas Bestas).',
    cargas: '3 cargas (recupera 1d3 ao amanhecer)',
    valor: '1.500 PO',
  },
  'Anel de Comandar Elementais': {
    resumo: 'Concede resistência elemental, controle sobre elementais e magias do plano associado.',
    descricao:
      'Este anel está ligado a um dos quatro Planos Elementais (Água, Ar, Fogo ou Terra). Ele possui 5 cargas (recupera 1d4+1 ao amanhecer). Você pode gastar 2 cargas para conjurar Dominar Monstro (CD 17) em um elemental do tipo ligado, ou gastar cargas para lançar magias temáticas do elemento (como Bola de Fogo, Cone de Frio, Muralha de Pedra ou Andar na Água). Se derrotar um elemental do mesmo plano, o anel desperta poderes adicionais de voo, natação ou imunidade.',
    cargas: '5 cargas (recupera 1d4+1 ao amanhecer)',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '50.000+ PO',
  },
  'Anel de Escudo Mental': {
    resumo: 'Impede leitura de pensamentos, detecta mentiras mágicas e protege sua mente.',
    descricao:
      'Enquanto usar este anel, você fica imune a magias que permitem que outras criaturas leiam seus pensamentos, determinem se você está mentindo, saibam sua tendência ou conheçam seu tipo de criatura. Criaturas só podem se comunicar telepaticamente com você se você permitir. Você também pode tornar o anel invisível enquanto o usa.',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '500 PO',
  },
  'Anel de Estrelas Cadentes': {
    resumo: 'Dispara esferas luminosas explosivas (5d4 Elétrico), Globos de Luz e Faíscas Dançantes.',
    descricao:
      'Enquanto estiver em luz fraca ou escuridão, você pode usar uma Ação para lançar Globos de Luz ou Luzes Dançantes. O anel possui 6 cargas (recupera 1d6 ao anoitecer): você pode gastar 1 carga para conjurar Fogo das Fadas, 2 cargas para criar uma esfera relampejante que causa 5d4 de dano Elétrico em área (CD 15 DES para metade), ou 3 cargas para invocar 4 estrelas cadentes que causam 5d4 de dano Elétrico cada.',
    danoOuCura: '5d4',
    cargas: '6 cargas (recupera 1d6 ao anoitecer)',
    sintonizacaoDetalhe: 'Requer sintonização ao ar livre durante a noite',
    valor: '25.000 PO',
  },
  'Anel de Evasão': {
    resumo: 'Permite transformar uma falha em salvaguarda de Destreza em sucesso usando uma Reação.',
    descricao:
      'Este anel possui 3 cargas e recupera 1d3 cargas gastas diariamente ao amanhecer. Quando você falhar em uma salvaguarda de Destreza enquanto o estiver usando, pode usar sua Reação para gastar 1 carga do anel e obter sucesso automático na salvaguarda.',
    cargas: '3 cargas (recupera 1d3 ao amanhecer)',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '4.000 PO',
  },
  'Anel de Invisibilidade': {
    resumo: 'Torna você e tudo o que carrega invisíveis com uma Ação, pelo tempo que desejar.',
    descricao:
      'Enquanto usar este anel, você pode usar uma Ação para ficar Invisível. Tudo o que estiver vestindo ou carregando fica invisível com você. Você permanece invisível até que o anel seja removido, você ataque, conjure uma magia ou use uma Ação Bônus para encerrar o efeito.',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '50.000+ PO',
  },
  'Anel de Invocação de Djinni': {
    resumo: 'Invoca um Djinni aliado do Plano Elemental do Ar por até 1 hora.',
    descricao:
      'Enquanto usar este anel, você pode usar uma Ação para pronunciar sua palavra de comando e invocar um Djinni do Plano Elemental do Ar em um espaço desocupado a até 36 metros. O Djinni é amigável a você e seus aliados e obedece aos seus comandos por até 1 hora. Após o uso, o anel não pode ser reutilizado até o amanhecer seguinte.',
    cargas: '1 uso por dia',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '50.000+ PO',
  },
  'Anel de Natação': {
    resumo: 'Concede deslocamento de natação de 12 metros (40 pés) sem gastar cargas.',
    descricao:
      'Enquanto usar este anel, você recebe deslocamento de natação de 12 metros, permitindo mover-se sob a água com agilidade mesmo usando armadura.',
    valor: '400 PO',
  },
  'Anel de Proteção': {
    resumo: 'Concede +1 na Classe de Armadura e +1 em todas as salvaguardas.',
    descricao:
      'Você recebe um bônus de +1 na Classe de Armadura (CA) e um bônus de +1 em todas as jogadas de salvaguarda enquanto estiver usando este anel.',
    propriedades: '+1 CA · +1 Salvaguardas',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '3.500 PO',
  },
  'Anel de Queda Suave': {
    resumo: 'Desacelera quedas automaticamente (18 m/rodada) e evita todo dano de queda.',
    descricao:
      'Quando você cai enquanto usa este anel, você desce a 18 metros por rodada e não sofre qualquer dano de queda ao atingir o solo.',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '2.000 PO',
  },
  'Anel de Refletir Magias': {
    resumo: 'Concede Vantagem contra magias e pode devolver magias de alvo único ao conjurador.',
    descricao:
      'Enquanto usar este anel, você tem Vantagem em salvaguardas contra qualquer magia que tenha apenas você como alvo (não em área). Além disso, se rolar 20 natural na salvaguarda e a magia for de 7º círculo ou menor, ela não tem efeito em você e passa a ter o conjurador original como alvo.',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '50.000+ PO',
  },
  'Anel de Regeneração': {
    resumo: 'Recupera 1d6 Pontos de Vida a cada 10 minutos e regenera membros perdidos.',
    descricao:
      'Enquanto usar este anel, você recupera 1d6 Pontos de Vida a cada 10 minutos, desde que tenha pelo menos 1 PV. Se perder uma parte do corpo, o anel faz com que o membro cresça novamente em 1d6+1 dias se você mantiver pelo menos 1 PV durante esse período.',
    danoOuCura: '1d6',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '25.000 PO',
  },

  // === POÇÕES E CONSUMÍVEIS ===
  'Poção de Cura': {
    resumo: 'Restaura 2d4+2 Pontos de Vida ao ser bebida com uma Ação Bônus.',
    descricao:
      'Você recupera 2d4+2 Pontos de Vida quando bebe este frasco de líquido vermelho brilhante que cintila quando agitado. No PHB 2024, beber ou administrar uma poção requer uma Ação Bônus.',
    danoOuCura: '2d4+2',
    peso: '0,25 kg',
    valor: '50 PO',
  },
  'Poção de Cura Maior': {
    resumo: 'Restaura 4d4+4 Pontos de Vida instantaneamente.',
    descricao:
      'Você recupera 4d4+4 Pontos de Vida quando bebe esta poção. Beber ou administrar em um aliado requer uma Ação Bônus (PHB 2024).',
    danoOuCura: '4d4+4',
    peso: '0,25 kg',
    valor: '150 PO',
  },
  'Poção de Cura Superior': {
    resumo: 'Restaura 8d4+8 Pontos de Vida instantaneamente.',
    descricao:
      'Você recupera 8d4+8 Pontos de Vida quando bebe esta poção rubi concentrada.',
    danoOuCura: '8d4+8',
    peso: '0,25 kg',
    valor: '500 PO',
  },
  'Poção de Cura Suprema': {
    resumo: 'Restaura 10d4+20 Pontos de Vida instantaneamente.',
    descricao:
      'Você recupera 10d4+20 Pontos de Vida quando bebe esta poção raríssima.',
    danoOuCura: '10d4+20',
    peso: '0,25 kg',
    valor: '2.000 PO',
  },
  'Poção de Invisibilidade': {
    resumo: 'Deixa o usuário Invisível por até 1 hora (encerra ao atacar ou conjurar).',
    descricao:
      'O recipiente desta poção parece vazio, mas contém um líquido perfeitamente translúcido. Ao beber, você fica Invisível por 1 hora. Qualquer equipamento que esteja vestindo ou carregando fica invisível com você. O efeito termina cedo se você atacar ou conjurar uma magia.',
    peso: '0,25 kg',
    valor: '1.500 PO',
  },
  'Poção de Velocidade': {
    resumo: 'Concede os efeitos da magia Velocidade por 1 minuto sem precisar de Concentração.',
    descricao:
      'Quando você bebe esta poção, recebe o efeito da magia Velocidade por 1 minuto (dobra o deslocamento, +2 na CA, Vantagem em salvaguardas de DES e 1 ação adicional limitada por turno), sem exigir Concentração.',
    peso: '0,25 kg',
    valor: '2.500 PO',
  },
  'Poção de Voo': {
    resumo: 'Concede deslocamento de voo igual ao de caminhada por 1 hora.',
    descricao:
      'Ao beber esta poção azul-celeste, você ganha deslocamento de voo igual ao seu deslocamento de caminhada por 1 hora e pode pairar. Se o efeito terminar enquanto estiver no ar, você desce suavemente se usar uma magia ou cai normalmente.',
    peso: '0,25 kg',
    valor: '2.000 PO',
  },

  // === ARMAS & ITENS CLÁSSICOS ===
  'Espada Longa': {
    resumo: '1d8 Cortante (1d10 Versátil) · Maestria: Drenar.',
    descricao:
      'Arma marcial corpo a corpo clássica de cavaleiros e aventureiros. Causa 1d8 de dano Cortante com uma mão ou 1d10 usando as duas mãos (Versátil). No PHB 2024 possui a maestria Drenar (impondo Desvantagem no próximo ataque do alvo).',
    danoOuCura: '1d8',
    propriedades: 'Versátil (1d10) · Maestria: Drenar',
    peso: '1,5 kg',
    valor: '15 PO',
  },
  'Espada Curta': {
    resumo: '1d6 Perfurante · Acuidade, Leve · Maestria: Vexar.',
    descricao:
      'Lâmina ágil ideal para combate com duas armas ou usuários de Destreza. Causa 1d6 de dano Perfurante. No PHB 2024 possui a maestria Vexar (concede Vantagem no próximo ataque contra o mesmo alvo).',
    danoOuCura: '1d6',
    propriedades: 'Acuidade, Leve · Maestria: Vexar',
    peso: '1 kg',
    valor: '10 PO',
  },
  'Espada Grande': {
    resumo: '2d6 Cortante · Pesada, Duas Mãos · Maestria: Raspar.',
    descricao:
      'Lâmina maciça de duas mãos capaz de golpes devastadores. Causa 2d6 de dano Cortante. Com a maestria Raspar (PHB 2024), mesmo ao errar você causa dano igual ao seu modificador de atributo.',
    danoOuCura: '2d6',
    propriedades: 'Pesada, Duas Mãos · Maestria: Raspar',
    peso: '3 kg',
    valor: '50 PO',
  },
  'Machado Grande': {
    resumo: '1d12 Cortante · Pesada, Duas Mãos · Maestria: Trespassar.',
    descricao:
      'Machado colossal predileto de bárbaros e guerreiros. Causa 1d12 de dano Cortante. Com a maestria Trespassar (PHB 2024), ao atingir você pode realizar um ataque adicional contra outra criatura adjacente ao alvo.',
    danoOuCura: '1d12',
    propriedades: 'Pesada, Duas Mãos · Maestria: Trespassar',
    peso: '3,5 kg',
    valor: '30 PO',
  },
  'Machado de Guerra': {
    resumo: '1d8 Cortante (1d10 Versátil) · Maestria: Derrubar.',
    descricao:
      'Machado versátil balanceado para uso com uma ou duas mãos. Causa 1d8 de dano Cortante (1d10 Versátil) e possui a maestria Derrubar (pode derrubar o alvo no chão com salvaguarda de CON).',
    danoOuCura: '1d8',
    propriedades: 'Versátil (1d10) · Maestria: Derrubar',
    peso: '2 kg',
    valor: '10 PO',
  },
  'Adaga': {
    resumo: '1d4 Perfurante · Acuidade, Leve, Arremesso (6/18m).',
    descricao:
      'Lâmina curta fácil de ocultar e arremessar. Causa 1d4 de dano Perfurante. Com a maestria Ágil (PHB 2024), permite realizar o ataque extra de arma leve dentro da própria ação de Ataque.',
    danoOuCura: '1d4',
    propriedades: 'Acuidade, Leve, Arremesso (6/18m) · Maestria: Ágil',
    peso: '0,5 kg',
    valor: '2 PO',
  },
  'Arco Longo': {
    resumo: '1d8 Perfurante · Munição (45/180m), Pesada, Duas Mãos.',
    descricao:
      'Arco alto de longo alcance para arqueiros treinados. Causa 1d8 de dano Perfurante a até 180 metros. Maestria Desacelerar (PHB 2024): reduz o deslocamento do alvo em 3 metros até seu próximo turno.',
    danoOuCura: '1d8',
    propriedades: 'Munição (45/180m), Pesada, Duas Mãos · Maestria: Desacelerar',
    peso: '1 kg',
    valor: '50 PO',
  },
  'Rapieira': {
    resumo: '1d8 Perfurante · Acuidade · Maestria: Vexar.',
    descricao:
      'Espada fina de estocada muito usada por duelistas, bardos e ladinos. Causa 1d8 de dano Perfurante usando Força ou Destreza.',
    danoOuCura: '1d8',
    propriedades: 'Acuidade · Maestria: Vexar',
    peso: '1 kg',
    valor: '25 PO',
  },
  'Espada Flamejante': {
    resumo: 'Arma mágica que irradia luz e causa +2d6 de dano Ígneo adicional.',
    descricao:
      'Você pode usar uma Ação Bônus para pronunciar a palavra de comando desta espada mágica, fazendo chamas irromperem da lâmina. As chamas emitem luz plena em 12m e penumbra por mais 12m. Enquanto em chamas, a espada causa 2d6 de dano Ígneo adicional em qualquer alvo atingido.',
    danoOuCura: '2d6',
    propriedades: '+2d6 Ígneo · Luz plena 12m',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '4.000 PO',
  },
  'Vingadora Sagrada': {
    resumo: '+3 ataque/dano, +2d10 Radiante contra Ínferos/Mortos-vivos e aura de salvaguarda.',
    descricao:
      'Você recebe +3 nas jogadas de ataque e dano com esta espada mágica. Ao atingir um Ínfero ou Morto-vivo, causa 2d10 de dano Radiante adicional. Enquanto você a empunha, cria uma aura de 3 metros (9 metros no nível 17+ de Paladino) que concede Vantagem em salvaguardas contra magias e efeitos mágicos para você e aliados.',
    danoOuCura: '2d10',
    propriedades: '+3 Mágica · +2d10 Radiante vs. Ínferos/Mortos-vivos',
    sintonizacaoDetalhe: 'Requer sintonização com um Paladino',
    valor: '50.000+ PO',
  },
  'Varinha de Mísseis Mágicos': {
    resumo: '7 cargas · Conjura Mísseis Mágicos (1d4+1 por dardo) sem gastar espaço de magia.',
    descricao:
      'Esta varinha possui 7 cargas. Enquanto a empunha, você pode usar uma Ação para gastar 1 ou mais cargas e conjurar Mísseis Mágicos (1º círculo com 1 carga = 3 dardos de 1d4+1 Energético; +1 dardo por carga extra). Recupera 1d6+1 cargas ao amanhecer.',
    danoOuCura: '3d4+3',
    cargas: '7 cargas (recupera 1d6+1 ao amanhecer)',
    valor: '1.200 PO',
  },
  'Varinha de Bola de Fogo': {
    resumo: '7 cargas · Conjura Bola de Fogo (8d6 Ígneo, CD 15 DES) à distância.',
    descricao:
      'Esta varinha possui 7 cargas. Enquanto a empunha, você pode usar uma Ação para gastar 1 ou mais cargas e conjurar Bola de Fogo (CD 15 DES). Gastar 1 carga lança em 3º círculo (8d6 Ígneo); cada carga extra aumenta o círculo em 1 (+1d6). Recupera 1d6+1 cargas ao amanhecer.',
    danoOuCura: '8d6',
    cargas: '7 cargas (recupera 1d6+1 ao amanhecer)',
    sintonizacaoDetalhe: 'Requer sintonização com um conjurador',
    valor: '4.500 PO',
  },
  'Bolsa de Carga': {
    resumo: 'Espaço extradimensional com capacidade para até 225 kg (1,8 m³) pesando apenas 7,5 kg.',
    descricao:
      'Esta bolsa possui um espaço interno muito maior que suas dimensões externas (cerca de 60 cm de diâmetro por 1,2 m de profundidade). Ela comporta até 225 kg sem ultrapassar 1,8 m³ e sempre pesa 7,5 kg independentemente do conteúdo. Retirar um item requer uma Ação.',
    peso: '7,5 kg (fixo)',
    valor: '500 PO',
  },
  'Botas Élficas': {
    resumo: 'Passos silenciosos em qualquer superfície e Vantagem em Furtividade (mover-se em silêncio).',
    descricao:
      'Enquanto usar estas botas, seus passos não produzem som, independentemente da superfície que você atravessar. Você também tem Vantagem em testes de Destreza (Furtividade) que dependam de se mover silenciosamente.',
    valor: '450 PO',
  },
  'Manto Élfico': {
    resumo: 'Camuflagem mágica: Vantagem em Furtividade e Desvantagem em Percepção para vê-lo.',
    descricao:
      'Com o capuz erguido usando uma Ação, a cor do manto se adapta para camuflá-lo ao ambiente. Testes de Sabedoria (Percepção) para vê-lo têm Desvantagem e você tem Vantagem em testes de Destreza (Furtividade) para se esconder.',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '500 PO',
  },
  'Manoplas de Força do Ogro': {
    resumo: 'Define sua Força para 19 enquanto estiver usando as manoplas.',
    descricao:
      'Seu valor de Força se torna 19 enquanto você usar estas manoplas. Elas não têm efeito se sua Força já for 19 ou maior sem elas.',
    propriedades: 'FOR = 19',
    sintonizacaoDetalhe: 'Requer sintonização',
    valor: '500 PO',
  },
  'Pérola do Poder': {
    resumo: 'Recupera um espaço de magia gasto de até 3º círculo (1 vez por dia).',
    descricao:
      'Enquanto esta pérola estiver com você, pode usar uma Ação para pronunciar sua palavra de comando e recuperar um espaço de magia gasto de até 3º círculo. Se você não tiver espaços gastos de 3º círculo ou menor, recupera um de 3º. Só pode ser usada novamente ao amanhecer seguinte.',
    cargas: '1 uso por dia',
    sintonizacaoDetalhe: 'Requer sintonização com um conjurador',
    valor: '500 PO',
  },
  'Escudo': {
    resumo: '+2 na Classe de Armadura enquanto empunhado em uma mão.',
    descricao:
      'Um escudo de madeira ou metal carregado em uma mão aumenta sua Classe de Armadura (CA) em +2. Você só pode se beneficiar de um escudo por vez.',
    propriedades: '+2 na CA',
    peso: '3 kg',
    valor: '10 PO',
  },
  'Armadura de Placas': {
    resumo: 'Armadura Pesada · CA 18 · Requer FOR 15 · Desvantagem em Furtividade.',
    descricao:
      'Composta por placas metálicas moldadas e interligadas que cobrem todo o corpo, incluindo manoplas, botas pesadas e elmo com visor. Oferece a maior proteção mundana do jogo (CA 18).',
    propriedades: 'CA 18 · FOR 15 · Desv. Furtividade',
    peso: '32,5 kg',
    valor: '1.500 PO',
  },
}

export function inferItemPeso(item: ItemPreset): string | undefined {
  const exact = ITENS_DETALHES[item.nome]?.peso
  if (exact) return exact

  const nome = item.nome.toLowerCase()
  if (/\b(armadura de placas)\b/.test(nome)) return '32,5 kg'
  if (/\b(armadura de talas)\b/.test(nome)) return '30 kg'
  if (/\b(cota de malha)\b/.test(nome)) return '27,5 kg'
  if (/\b(meia-armadura|brunea)\b/.test(nome)) return '20 kg'
  if (/\b(camisão de malha|peitoral)\b/.test(nome)) return '10 kg'
  if (/\b(couro batido)\b/.test(nome)) return '6,5 kg'
  if (/\b(couro)\b/.test(nome)) return '5 kg'
  if (/\b(anel|amuleto|colar|broche|pergaminho|pedra|pérola)\b/.test(nome)) return '0,05 kg'
  if (/\b(escudo)\b/.test(nome)) return '3 kg'
  if (/\b(machado grande|espada grande|martelo de guerra|alabarda|glaive|pique)\b/.test(nome)) return '3 kg'
  if (/\b(espada longa|machado de guerra|mangual|tridente|besta pesada|mosquete|rifle)\b/.test(nome)) return '1,5 kg'
  if (/\b(espada curta|rapieira|cimitarra|arco longo|arco curto|lança|azagaia|maça|pistola|revólver)\b/.test(nome)) return '1 kg'
  if (/\b(adaga|dardo|funda)\b/.test(nome)) return '0,5 kg'
  if (/\b(cajado|bastão)\b/.test(nome)) return '2 kg'
  if (/\b(varinha)\b/.test(nome)) return '0,5 kg'
  if (/\b(manto|capa)\b/.test(nome)) return '0,5 kg'
  if (/\b(botas|manoplas|luvas|elmo|tiara|coroa)\b/.test(nome)) return '1 kg'
  if (/\b(corda)\b/.test(nome)) return '5 kg'
  if (/\b(tocha|rações)\b/.test(nome)) return '0,5 kg'

  if (item.tipo === 'Poção') return '0,25 kg'
  if (item.tipo === 'Arma') return '1,5 kg'
  if (item.tipo === 'Armadura') return '10 kg'
  return '0,5 kg'
}

export function getItemDetalhes(item: ItemPreset): ItemDetalhes {
  const exact = ITENS_DETALHES[item.nome]
  const peso = exact?.peso ?? inferItemPeso(item)
  if (exact) return { ...exact, peso }

  const desc = item.detalhes?.trim() || `${item.tipo} disponível no compêndio.`
  const parts: string[] = [desc]
  if (item.raridade && item.raridade !== 'Nenhum') {
    parts.push(`Classificação de raridade: ${item.raridade}.`)
  }
  if (item.sintonizacao) {
    parts.push('Exige sintonização com um personagem durante um descanso curto antes de liberar suas propriedades mágicas.')
  }
  if (item.fonte) {
    parts.push(`Referência: ${item.fonte}.`)
  }

  return {
    resumo: desc,
    descricao: parts.join(' '),
    peso,
    sintonizacaoDetalhe: item.sintonizacao ? 'Requer sintonização' : undefined,
  }
}
