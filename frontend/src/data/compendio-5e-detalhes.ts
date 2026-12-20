import monstrosDetalhesJson from './compendio-monstros-detalhes.json'
import magiasDetalhesJson from './compendio-magias-detalhes.json'

export interface MonstroAcao {
  nome: string
  descricao: string
}

export interface MonstroDetalhes {
  tamanho?: string
  deslocamento: string
  atributos: {
    for: number
    des: number
    con: number
    int: number
    sab: number
    car: number
  }
  salvaguardas?: string
  pericias?: string
  vulnerabilidades?: string
  resistencias?: string
  imunidades?: string
  sentidos: string
  idiomas: string
  tracos?: MonstroAcao[]
  acoes: MonstroAcao[]
  acoesBonus?: MonstroAcao[]
  reacoes?: MonstroAcao[]
  acoesLendarias?: MonstroAcao[]
  descricao?: string
}

export interface MagiaDetalhes {
  descricao: string
  emNiveisSuperiores?: string
  danoOuCura?: string
  salvaguarda?: string
}

export interface CondicaoDetalhes {
  resumo: string
  efeitos: string[]
}

export interface RecursoDetalhes {
  descricao: string
}

export const ND_META_MAP: Record<string, { xp: number; prof: number }> = {
  '0': { xp: 10, prof: 2 },
  '1/8': { xp: 25, prof: 2 },
  '1/4': { xp: 50, prof: 2 },
  '1/2': { xp: 100, prof: 2 },
  '1': { xp: 200, prof: 2 },
  '2': { xp: 450, prof: 2 },
  '3': { xp: 700, prof: 2 },
  '4': { xp: 1100, prof: 2 },
  '5': { xp: 1800, prof: 3 },
  '6': { xp: 2300, prof: 3 },
  '7': { xp: 2900, prof: 3 },
  '8': { xp: 3900, prof: 3 },
  '9': { xp: 5000, prof: 4 },
  '10': { xp: 5900, prof: 4 },
  '11': { xp: 7200, prof: 4 },
  '12': { xp: 8400, prof: 4 },
  '13': { xp: 10000, prof: 5 },
  '14': { xp: 11500, prof: 5 },
  '15': { xp: 13000, prof: 5 },
  '16': { xp: 15000, prof: 5 },
  '17': { xp: 18000, prof: 6 },
  '18': { xp: 20000, prof: 6 },
  '19': { xp: 22000, prof: 6 },
  '20': { xp: 25000, prof: 6 },
  '21': { xp: 33000, prof: 7 },
  '22': { xp: 41000, prof: 7 },
  '23': { xp: 50000, prof: 7 },
  '24': { xp: 62000, prof: 7 },
  '25': { xp: 75000, prof: 8 },
  '26': { xp: 90000, prof: 8 },
  '27': { xp: 105000, prof: 8 },
  '28': { xp: 120000, prof: 8 },
  '29': { xp: 135000, prof: 9 },
  '30': { xp: 155000, prof: 9 },
}

export function getNdMeta(nd: string): { xp: number; prof: number } {
  return ND_META_MAP[nd.trim()] ?? { xp: 0, prof: 2 }
}

export function formatModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : String(mod)
}

export const CONDICOES_5E_DETALHES: Record<string, CondicaoDetalhes> = {
  Concentrando: {
    resumo: 'Mantendo uma magia ou habilidade ativa que exige foco contínuo.',
    efeitos: [
      'Termina se você conjurar outra magia que exija concentração.',
      'Ao sofrer dano, faça uma salvaguarda de Constituição (CD 10 ou metade do dano, o que for maior) para não perder a concentração.',
      'Termina imediatamente se você ficar Incapacitado ou morrer.',
    ],
  },
  Agarrado: {
    resumo: 'Uma criatura ou efeito está segurando você no lugar.',
    efeitos: [
      'Seu deslocamento torna-se 0 e não pode se beneficiar de bônus de deslocamento.',
      'Em D&D 2024, você tem Desvantagem em jogadas de ataque contra qualquer alvo que não seja quem o agarrou.',
      'A condição termina se quem o agarrou ficar Incapacitado ou se um efeito remover você do alcance.',
    ],
  },
  Amedrontado: {
    resumo: 'Tomado pelo medo de uma fonte visível.',
    efeitos: [
      'Você tem Desvantagem em testes de habilidade e jogadas de ataque enquanto a fonte do medo estiver na sua linha de visão.',
      'Você não pode se mover voluntariamente para mais perto da fonte do medo.',
    ],
  },
  Atordoado: {
    resumo: 'Totalmente desorientado e incapaz de reagir.',
    efeitos: [
      'Você fica Incapacitado e não consegue se mover.',
      'Falha automaticamente em salvaguardas de Força e Destreza.',
      'Jogadas de ataque contra você têm Vantagem.',
    ],
  },
  Caído: {
    resumo: 'Prostrado no chão.',
    efeitos: [
      'Sua única opção de movimento é rastejar (custa o dobro) até se levantar (custa metade do deslocamento).',
      'Você tem Desvantagem em jogadas de ataque.',
      'Ataques contra você têm Vantagem se o atacante estiver a até 1,5 m; caso contrário, têm Desvantagem.',
    ],
  },
  Cego: {
    resumo: 'Incapaz de enxergar.',
    efeitos: [
      'Você falha automaticamente em qualquer teste que exija visão.',
      'Suas jogadas de ataque têm Desvantagem.',
      'Jogadas de ataque contra você têm Vantagem.',
    ],
  },
  Enfeitiçado: {
    resumo: 'Encantado e influenciado por outra criatura.',
    efeitos: [
      'Você não pode atacar quem o enfeitiçou nem tê-lo como alvo de habilidades ou efeitos nocivos.',
      'Quem o enfeitiçou tem Vantagem em testes de Carisma para interagir socialmente com você.',
    ],
  },
  Envenenado: {
    resumo: 'Debilitado por veneno ou toxina.',
    efeitos: [
      'Você tem Desvantagem em jogadas de ataque e testes de habilidade.',
    ],
  },
  Exaustão: {
    resumo: 'Fadiga extrema acumulada em níveis (1 a 6).',
    efeitos: [
      'Em D&D 2024: cada nível aplica -2 cumulativo em Testes d20 e reduz o deslocamento em 1,5 m por nível.',
      'Em D&D 5e (2014): 1 = Desvantagem em testes de habilidade; 2 = Deslocamento pela metade; 3 = Desvantagem em ataques e salvaguardas; 4 = PV máx. pela metade; 5 = Deslocamento 0.',
      'No nível 6 de Exaustão, a criatura morre. Descanso Longo reduz 1 nível (com água e comida).',
    ],
  },
  Impedido: {
    resumo: 'Preso por redes, correntes, magia ou restrição física.',
    efeitos: [
      'Seu deslocamento torna-se 0 e não pode se beneficiar de bônus de deslocamento.',
      'Jogadas de ataque contra você têm Vantagem, e suas jogadas de ataque têm Desvantagem.',
      'Você tem Desvantagem em salvaguardas de Destreza.',
    ],
  },
  Incapacitado: {
    resumo: 'Impedido de agir ou reagir.',
    efeitos: [
      'Você não pode realizar ações, ações bônus ou reações.',
      'Sua concentração é quebrada imediatamente e você não pode falar.',
    ],
  },
  Inconsciente: {
    resumo: 'Desacordado e indefeso.',
    efeitos: [
      'Você fica Incapacitado, não pode se mover nem falar, e não percebe o ambiente.',
      'Solta tudo o que estiver segurando e cai Caído.',
      'Falha automaticamente em salvaguardas de Força e Destreza; ataques contra você têm Vantagem e acertos a até 1,5 m são Críticos.',
    ],
  },
  Invisível: {
    resumo: 'Impossível de ser visto sem magia ou sentidos especiais.',
    efeitos: [
      'Você é considerado fortemente obscurecido para fins de se esconder (ainda faz barulho e deixa rastros).',
      'Suas jogadas de ataque têm Vantagem e ataques contra você têm Desvantagem.',
      'Em D&D 2024, concede Vantagem na Iniciativa.',
    ],
  },
  Paralisado: {
    resumo: 'Corpo congelado e incapaz de qualquer movimento.',
    efeitos: [
      'Você fica Incapacitado e não pode se mover nem falar.',
      'Falha automaticamente em salvaguardas de Força e Destreza.',
      'Ataques contra você têm Vantagem, e qualquer acerto de um atacante a até 1,5 m é um Acerto Crítico.',
    ],
  },
  Petrificado: {
    resumo: 'Transformado em substância sólida inanimada (como pedra).',
    efeitos: [
      'Seu peso aumenta 10x e você para de envelhecer. Fica Incapacitado e sem consciência.',
      'Ataques contra você têm Vantagem e você falha em salvaguardas de FOR e DES.',
      'Você tem Resistência a todos os danos e Imunidade a veneno e doenças.',
    ],
  },
  Surdo: {
    resumo: 'Incapaz de ouvir.',
    efeitos: [
      'Você falha automaticamente em qualquer teste de habilidade que exija audição.',
    ],
  },
}

export const RECURSOS_DETALHES: Record<string, RecursoDetalhes> = {
  'Espaços 1º Círculo': {
    descricao: 'Espaços de magia de 1º círculo para conjurar magias preparadas ou conhecidas. Recuperados em Descanso Longo (ou Curto para Bruxo).',
  },
  'Espaços 2º Círculo': {
    descricao: 'Espaços de magia de 2º círculo para conjurar magias de 1º ou 2º círculo. Recuperados em Descanso Longo.',
  },
  'Espaços 3º Círculo': {
    descricao: 'Espaços de magia de 3º círculo (ex.: Bola de Fogo, Contramágica, Revivificar). Recuperados em Descanso Longo.',
  },
  'Espaços 4º Círculo': {
    descricao: 'Espaços de magia de 4º círculo (ex.: Metamorfose, Porta Dimensional). Recuperados em Descanso Longo.',
  },
  'Espaços 5º Círculo': {
    descricao: 'Espaços de magia de 5º círculo. Recuperados em Descanso Longo.',
  },
  'Fúria (Bárbaro)': {
    descricao: 'Ação Bônus: concede resistência a dano contundente, cortante e perfurante, bônus de dano corpo a corpo baseado em Força e Vantagem em testes e salvaguardas de Força. Em D&D 2024, recupera 1 uso em Descanso Curto.',
  },
  'Inspiração Bárdica': {
    descricao: 'Ação Bônus: concede a um aliado a até 18 m um dado de Inspiração (d6 a d12) para somar a um Teste d20 que falhou (em D&D 2024, dura 1 hora).',
  },
  'Magia de Pacto (Bruxo)': {
    descricao: 'Espaços de magia do Bruxo sempre conjurados no maior círculo disponível pela classe. Todos os espaços são recuperados em Descanso Curto.',
  },
  'Canalizar Divindade (Clérigo)': {
    descricao: 'Energia divina usada para Expulsar Mortos-Vivos, Centelha Divina (cura ou dano radiante) ou habilidades de Domínio. Recupera 1 uso em Descanso Curto.',
  },
  'Forma Selvagem (Druida)': {
    descricao: 'Ação Bônus (D&D 2024): transforma-se em uma Besta conhecida mantendo sua mente, ganhando Pontos de Vida Temporários iguais ao nível de Druida.',
  },
  'Pontos de Feitiçaria': {
    descricao: 'Reserva arcana do Feiticeiro usada para aplicar Metamagia às magias ou converter entre Pontos de Feitiçaria e Espaços de Magia.',
  },
  'Marca do Caçador (Guardião)': {
    descricao: 'Usos gratuitos da magia Marca do Caçador sem gastar espaço de magia (característica de Inimigo Favorito em D&D 2024).',
  },
  'Retomar o Fôlego (Guerreiro)': {
    descricao: 'Ação Bônus: recupera 1d10 + nível de Guerreiro em Pontos de Vida. Em D&D 2024, também pode ser usado em testes de habilidade fracassados (Mente Tática).',
  },
  'Surto de Ação (Action Surge)': {
    descricao: 'No seu turno, realiza uma Ação adicional (em D&D 2024, não pode ser usada para a ação Magia). Recupera em Descanso Curto ou Longo.',
  },
  'Recuperação Arcana (Mago)': {
    descricao: 'Uma vez por dia ao terminar um Descanso Curto, recupera espaços de magia gastos cuja soma dos círculos seja igual ou inferior à metade do nível de Mago (arredondado para cima).',
  },
  'Pontos de Foco / Ki (Monge)': {
    descricao: 'Energia marcial do Monge (igual ao nível de Monge) para Rajada de Golpes, Defesa Paciente e Passo do Vento. Recupera em Descanso Curto.',
  },
  'Cura pelas Mãos (Paladino)': {
    descricao: 'Reserva de cura igual a 5 × nível de Paladino. Como Ação Bônus (D&D 2024), toca uma criatura para restaurar PV ou gastar 5 pontos para encerrar a condição Envenenado.',
  },
  'Canalizar Divindade (Paladino)': {
    descricao: 'Usado para Sentido Divino ou poderes sagrados do Juramento. Recupera 1 uso em Descanso Curto e todos em Descanso Longo.',
  },
  'Pontos de Foco / Grit (Gunner)': {
    descricao: 'Recurso do Gunner (Zaman\'s Guide) usado para manobras de tiro, recarga rápida e disparos especiais com armas de fogo.',
  },
  'Cargas Timestopper': {
    descricao: 'Cargas temporais da arma Timestopper (Zaman\'s Guide) para ativar efeitos cronomânticos e dano adicional Future Problem.',
  },
}

export const MAESTRIAS_DETALHES: Record<string, string> = {
  Drenar: 'Se você acertar a criatura com esta arma, ela tem Desvantagem na próxima jogada de ataque que fizer antes do início do seu próximo turno.',
  Garantido: 'Se você errar a jogada de ataque contra uma criatura, ainda causa dano igual ao modificador de habilidade usado para atacar.',
  Trespassar: 'Ao acertar uma criatura corpo a corpo, você pode fazer um ataque adicional contra uma segunda criatura a até 1,5 m da primeira (sem somar o modificador ao dano).',
  Afligir: 'Se você acertar uma criatura e causar dano, terá Vantagem na próxima jogada de ataque contra ela antes do fim do seu próximo turno.',
  Ágil: 'Ao atacar com uma arma Leve, você pode fazer o ataque adicional da propriedade Leve como parte da mesma ação Ataque em vez de gastar sua Ação Bônus.',
  Lentidão: 'Se você acertar uma criatura e causar dano, o deslocamento dela é reduzido em 3 metros até o início do seu próximo turno.',
  Empurrar: 'Se você acertar uma criatura Grande ou menor, pode empurrá-la até 3 metros em linha reta para longe de você.',
  Derrubar: 'Se você acertar uma criatura, pode forçá-la a fazer uma salvaguarda de Constituição (CD 8 + bônus de proficiência + modificador do ataque) ou cair Caída.',
  Magia: 'Ataque mágico à distância (truque). O dano escala nos níveis 5, 11 e 17 do conjurador.',
  'Reload (1)': 'A arma dispara 1 munição antes de precisar de uma ação ou ataque substituído para recarregar.',
  'Reload (2)': 'A arma dispara 2 munições antes de precisar ser recarregada.',
  'Reload (4)': 'A arma comporta 4 munições antes de precisar ser recarregada.',
  'Reload (6)': 'Tambor de 6 munições antes de precisar ser recarregado.',
  'Future Problem (+3d6)': 'Propriedade especial da Timestopper (Zaman\'s Guide): aplica +3d6 de dano temporal atrasado ao alvo.',
}

export const MONSTROS_DETALHES = monstrosDetalhesJson as Record<string, MonstroDetalhes>
export const MAGIAS_DETALHES = magiasDetalhesJson as Record<string, MagiaDetalhes>
