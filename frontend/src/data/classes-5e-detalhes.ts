import type { RpgIllustrationKey } from './rpg-card-illustrations'

export interface ClasseHabilidade {
  nivel: number
  nome: string
  descricao: string
}

export interface ClasseDetalhes {
  nome: string
  dadoVida: string
  atributoPrincipal: string
  salvaguardas: string
  armaduras: string
  armas: string
  resumo: string
  ilustracao: RpgIllustrationKey
  habilidades: ClasseHabilidade[]
}

export const CLASSES_5E_LISTA = [
  'Bárbaro',
  'Bardo',
  'Bruxo',
  'Clérigo',
  'Druida',
  'Feiticeiro',
  'Guardião',
  'Guerreiro',
  'Ladino',
  'Mago',
  'Monge',
  'Paladino',
  'Gunner (Zaman)',
] as const

export const CLASSES_DETALHES: Record<string, ClasseDetalhes> = {
  Bárbaro: {
    nome: 'Bárbaro',
    dadoVida: '1d12',
    atributoPrincipal: 'Força',
    salvaguardas: 'Força, Constituição',
    armaduras: 'Leves, Médias, Escudos',
    armas: 'Simples, Marciais',
    resumo: 'Guerreiro feroz da linha de frente que canaliza a Fúria primordial para resistir a golpes e esmagar inimigos.',
    ilustracao: 'machado',
    habilidades: [
      { nivel: 1, nome: 'Fúria', descricao: 'Como Ação Bônus, entra em Fúria: resistência a dano contundente, cortante e perfurante, bônus de dano em Força e vantagem em testes/salvaguardas de Força.' },
      { nivel: 1, nome: 'Defesa sem Armadura', descricao: 'Sem armadura, sua CA é 10 + modificador de Destreza + modificador de Constituição (pode usar escudo).' },
      { nivel: 1, nome: 'Maestria em Armas', descricao: 'Domina as propriedades de Maestria de duas armas corpo a corpo escolhidas.' },
      { nivel: 2, nome: 'Ataque Descuidado', descricao: 'Ganha Vantagem em ataques corpo a corpo com Força no turno, mas ataques contra você têm Vantagem até seu próximo turno.' },
      { nivel: 2, nome: 'Sentido de Perigo', descricao: 'Vantagem em salvaguardas de Destreza contra efeitos que possa ver.' },
      { nivel: 5, nome: 'Ataque Extra & Movimento Rápido', descricao: 'Realiza dois ataques por ação Atacar e ganha +3m de deslocamento sem armadura pesada.' },
    ],
  },
  Bardo: {
    nome: 'Bardo',
    dadoVida: '1d8',
    atributoPrincipal: 'Carisma',
    salvaguardas: 'Destreza, Carisma',
    armaduras: 'Leves',
    armas: 'Simples',
    resumo: 'Conjurador versátil e artista inspirador que tece magia através de música, palavras e conhecimento arcano.',
    ilustracao: 'varinha',
    habilidades: [
      { nivel: 1, nome: 'Inspiração Bárdica', descricao: 'Como Ação Bônus, concede um dado de Inspiração (d6 a d12) a um aliado a até 18m para somar em testes d20.' },
      { nivel: 1, nome: 'Conjuração', descricao: 'Conjura magias de Bardo usando Carisma como atributo de conjuração e instrumentos musicais como foco.' },
      { nivel: 2, nome: 'Versatilidade (Pau pra Toda Obra)', descricao: 'Adiciona metade do Bônus de Proficiência a testes de atributo nos quais não possui proficiência.' },
      { nivel: 5, nome: 'Fonte de Inspiração', descricao: 'Recupera seus usos de Inspiração Bárdica ao concluir um Descanso Curto ou Longo.' },
      { nivel: 10, nome: 'Segredos Mágicos', descricao: 'Aprende magias de qualquer lista (Clérigo, Druida ou Mago) ao escolher novas magias.' },
    ],
  },
  Bruxo: {
    nome: 'Bruxo',
    dadoVida: '1d8',
    atributoPrincipal: 'Carisma',
    salvaguardas: 'Sabedoria, Carisma',
    armaduras: 'Leves',
    armas: 'Simples',
    resumo: 'Ocultista ligado a um patrono extraplanar que domina Invocações Místicas e magias de pacto recarregáveis em descanso curto.',
    ilustracao: 'necromancia',
    habilidades: [
      { nivel: 1, nome: 'Invocações Místicas', descricao: 'Desbloqueia poderes arcanos permanentes concedidos pelo pacto (como Rajada Agonizante, Pacto da Lâmina ou Pacto do Tomo).' },
      { nivel: 1, nome: 'Magia de Pacto', descricao: 'Seus espaços de magia são sempre conjurados no maior círculo disponível e recuperam em Descanso Curto.' },
      { nivel: 2, nome: 'Astúcia Mágica', descricao: 'Uma vez por Descanso Longo, realiza um ritual de 1 minuto para recuperar metade dos espaços de Magia de Pacto.' },
      { nivel: 11, nome: 'Arcana Mística', descricao: 'Aprende uma magia poderosa de 6º a 9º círculo que pode conjurar 1 vez por Descanso Longo.' },
    ],
  },
  Clérigo: {
    nome: 'Clérigo',
    dadoVida: '1d8',
    atributoPrincipal: 'Sabedoria',
    salvaguardas: 'Sabedoria, Carisma',
    armaduras: 'Leves, Médias, Escudos',
    armas: 'Simples',
    resumo: 'Campeão divino que canaliza o poder de sua divindade para curar aliados, afastar mortos-vivos e proteger o grupo.',
    ilustracao: 'cura',
    habilidades: [
      { nivel: 1, nome: 'Conjuração & Ordem Divina', descricao: 'Conjura magias divinas com Sabedoria e escolhe entre Protetor (armaduras pesadas/armas marciais) ou Taumaturgo (+1 truque e bônus em Arcanismo/Religião).' },
      { nivel: 2, nome: 'Canalizar Divindade', descricao: 'Canaliza energia divina para Centelha Divina (cura ou dano radiante) ou Expulsar Mortos-Vivos.' },
      { nivel: 5, nome: 'Destruir Mortos-Vivos', descricao: 'Mortos-vivos que falharem contra Expulsar Mortos-Vivos sofrem dano radiante massivo.' },
      { nivel: 10, nome: 'Intervenção Divina', descricao: 'Conjura qualquer magia de Clérigo de até 5º círculo sem gastar espaço nem componentes materiais.' },
    ],
  },
  Druida: {
    nome: 'Druida',
    dadoVida: '1d8',
    atributoPrincipal: 'Sabedoria',
    salvaguardas: 'Inteligência, Sabedoria',
    armaduras: 'Leves, Escudos',
    armas: 'Simples',
    resumo: 'Guardião da natureza que invoca tempestades e se transforma em bestas selvagens com a Forma Selvagem.',
    ilustracao: 'gelo',
    habilidades: [
      { nivel: 1, nome: 'Druídico & Ordem Primitiva', descricao: 'Conhece o idioma secreto Druídico e escolhe entre Guardião (armas marciais/armaduras médias) ou Xamã (+1 truque e bônus em Natureza).' },
      { nivel: 2, nome: 'Forma Selvagem', descricao: 'Como Ação Bônus, transforma-se em uma Besta conhecida ganhando PV temporários iguais ao seu nível de Druida.' },
      { nivel: 2, nome: 'Companheiro Selvagem', descricao: 'Gasta um uso de Forma Selvagem para conjurar Convocar Familiar como um espírito feérico.' },
      { nivel: 18, nome: 'Magias Bestiais', descricao: 'Conjura a maioria de suas magias mesmo transformado em Forma Selvagem.' },
    ],
  },
  Feiticeiro: {
    nome: 'Feiticeiro',
    dadoVida: '1d6',
    atributoPrincipal: 'Carisma',
    salvaguardas: 'Constituição, Carisma',
    armaduras: 'Nenhuma',
    armas: 'Simples',
    resumo: 'Conjurador nato com magia correndo nas veias, capaz de moldar feitiços com Metamagia e Feitiçaria Inata.',
    ilustracao: 'fogo',
    habilidades: [
      { nivel: 1, nome: 'Feitiçaria Inata', descricao: 'Como Ação Bônus por 1 minuto, aumenta em +1 a CD de suas magias de Feiticeiro e ganha Vantagem em ataques mágicos.' },
      { nivel: 2, nome: 'Fonte de Magia', descricao: 'Reserva de Pontos de Feitiçaria para criar espaços de magia adicionais ou alimentar Metamagia.' },
      { nivel: 2, nome: 'Metamagia', descricao: 'Modifica magias em tempo real (Magia Acelerada, Magia Duplicada, Magia Sutil, Magia Distante, etc.).' },
      { nivel: 7, nome: 'Feitiçaria Encarnada', descricao: 'Pode aplicar duas opções de Metamagia na mesma magia enquanto Feitiçaria Inata estiver ativa.' },
    ],
  },
  Guardião: {
    nome: 'Guardião',
    dadoVida: '1d10',
    atributoPrincipal: 'Destreza e Sabedoria',
    salvaguardas: 'Força, Destreza',
    armaduras: 'Leves, Médias, Escudos',
    armas: 'Simples, Marciais',
    resumo: 'Rastreador mortal dos ermos que combina arquearia ou duas armas, Marca do Caçador e magia primal.',
    ilustracao: 'arco',
    habilidades: [
      { nivel: 1, nome: 'Inimigo Favorito & Maestria', descricao: 'Prepara Marca do Caçador sempre e conjura sem gastar espaço múltiplas vezes por Descanso Longo.' },
      { nivel: 2, nome: 'Explorador Hábil & Estilo de Luta', descricao: 'Ganha Especialização em uma perícia, dois idiomas extras e um Estilo de Luta (Arquearia, Combate com Duas Armas, etc.).' },
      { nivel: 5, nome: 'Ataque Extra', descricao: 'Realiza dois ataques sempre que executar a ação Atacar.' },
      { nivel: 14, nome: 'Véu da Natureza', descricao: 'Como Ação Bônus, fica Invisível até o final do seu próximo turno.' },
    ],
  },
  Guerreiro: {
    nome: 'Guerreiro',
    dadoVida: '1d10',
    atributoPrincipal: 'Força ou Destreza',
    salvaguardas: 'Força, Constituição',
    armaduras: 'Leves, Médias, Pesadas, Escudos',
    armas: 'Simples, Marciais',
    resumo: 'Mestre incomparável das armas e táticas de combate, com Surto de Ação, Retomar o Fôlego e múltiplos ataques.',
    ilustracao: 'espada',
    habilidades: [
      { nivel: 1, nome: 'Retomar o Fôlego', descricao: 'Como Ação Bônus, recupera 1d10 + nível de Guerreiro em Pontos de Vida.' },
      { nivel: 1, nome: 'Estilo de Luta & Maestria', descricao: 'Escolhe um Estilo de Luta e domina Maestrias em três armas à escolha.' },
      { nivel: 2, nome: 'Surto de Ação', descricao: 'Executa uma Ação adicional completa no seu turno (1 vez por Descanso Curto ou Longo).' },
      { nivel: 5, nome: 'Ataque Extra', descricao: 'Realiza dois ataques por ação Atacar (aumentando para 3 no nível 11 e 4 no nível 20).' },
      { nivel: 9, nome: 'Indomável', descricao: 'Rerrola uma salvaguarda falha adicionando seu nível de Guerreiro ao resultado.' },
    ],
  },
  Ladino: {
    nome: 'Ladino',
    dadoVida: '1d8',
    atributoPrincipal: 'Destreza',
    salvaguardas: 'Destreza, Inteligência',
    armaduras: 'Leves',
    armas: 'Simples, Marciais (Acuidade ou Leves)',
    resumo: 'Especialista furtivo e letal que explora brechas com Ataque Furtivo, Ação Ardilosa e Golpes Astutos.',
    ilustracao: 'adaga',
    habilidades: [
      { nivel: 1, nome: 'Ataque Furtivo', descricao: 'Causa 1d6 (até 10d6) de dano extra uma vez por turno ao ter Vantagem ou aliado adjacente ao alvo.' },
      { nivel: 1, nome: 'Especialização & Gíria de Ladrão', descricao: 'Dobra o Bônus de Proficiência em duas perícias e domina Maestria em duas armas.' },
      { nivel: 2, nome: 'Ação Ardilosa', descricao: 'Usa Ação Bônus para Disparada, Desengajar ou Esconder-se.' },
      { nivel: 5, nome: 'Esquiva Sobrenatural & Golpe Astuto', descricao: 'Reduz dano de ataque pela metade com Reação e sacrifica d6s de Ataque Furtivo para derrubar, envenenar ou recuar.' },
      { nivel: 7, nome: 'Evasão', descricao: 'Não sofre dano algum ao passar em salvaguardas de Destreza (e apenas metade se falhar).' },
    ],
  },
  Mago: {
    nome: 'Mago',
    dadoVida: '1d6',
    atributoPrincipal: 'Inteligência',
    salvaguardas: 'Inteligência, Sabedoria',
    armaduras: 'Nenhuma',
    armas: 'Simples',
    resumo: 'Erudito supremo das artes arcanas com o maior grimório de magias e Recuperação Arcana.',
    ilustracao: 'arcano',
    habilidades: [
      { nivel: 1, nome: 'Conjuração & Recuperação Arcana', descricao: 'Mantém um grimório com magias arcanas e recupera espaços gastos durante um Descanso Curto (1/dia).' },
      { nivel: 1, nome: 'Adepto de Rituais', descricao: 'Conjura magias com a etiqueta Ritual direto do grimório sem precisar prepará-las.' },
      { nivel: 2, nome: 'Erudito', descricao: 'Ganha Especialização em uma perícia acadêmica (Arcanismo, História, Investigação, Natureza ou Religião).' },
      { nivel: 5, nome: 'Memorizar Magia', descricao: 'Troca uma magia preparada em apenas 1 minuto durante um Descanso Curto.' },
      { nivel: 18, nome: 'Maestria em Magia', descricao: 'Conjura uma magia de 1º e uma de 2º círculo à vontade sem gastar espaços.' },
    ],
  },
  Monge: {
    nome: 'Monge',
    dadoVida: '1d8',
    atributoPrincipal: 'Destreza e Sabedoria',
    salvaguardas: 'Força, Destreza',
    armaduras: 'Nenhuma',
    armas: 'Simples, Marciais (Leves)',
    resumo: 'Artista marcial disciplinado que canaliza Pontos de Foco para Rajada de Golpes, Defletir Ataques e velocidade sobrenatural.',
    ilustracao: 'martelo',
    habilidades: [
      { nivel: 1, nome: 'Artes Marciais', descricao: 'Ataques desarmados usam Destreza e causam dado de Artes Marciais (1d6 a 1d12), além de 1 ataque desarmado como Ação Bônus.' },
      { nivel: 1, nome: 'Defesa sem Armadura', descricao: 'Sem armadura ou escudo, sua CA é 10 + modificador de Destreza + modificador de Sabedoria.' },
      { nivel: 2, nome: 'Foco do Monge', descricao: 'Reserva de Pontos de Foco (recupera em Descanso Curto) para Rajada de Golpes, Defesa Paciente e Passo do Vento.' },
      { nivel: 3, nome: 'Defletir Ataques', descricao: 'Usa Reação para reduzir dano de ataques físicos recebidos em 1d10 + DES + nível de Monge, podendo devolver o golpe.' },
      { nivel: 5, nome: 'Ataque Extra & Golpe Atordoante', descricao: 'Dois ataques por ação Atacar e pode gastar 1 Ponto de Foco para atordoar o alvo.' },
    ],
  },
  Paladino: {
    nome: 'Paladino',
    dadoVida: '1d10',
    atributoPrincipal: 'Força e Carisma',
    salvaguardas: 'Sabedoria, Carisma',
    armaduras: 'Leves, Médias, Pesadas, Escudos',
    armas: 'Simples, Marciais',
    resumo: 'Cavaleiro sagrado vinculado a um Juramento, famoso por Destruição Divina, Cura pelas Mãos e Aura de Proteção.',
    ilustracao: 'escudo',
    habilidades: [
      { nivel: 1, nome: 'Cura pelas Mãos', descricao: 'Reserva de cura igual a 5 × nível de Paladino para restaurar PV ou remover Veneno como Ação Bônus.' },
      { nivel: 1, nome: 'Maestria & Conjuração', descricao: 'Conjura magias divinas usando Carisma e domina Maestrias em duas armas.' },
      { nivel: 2, nome: 'Destruição Divina (Smite)', descricao: 'Ao acertar um ataque corpo a corpo, gasta espaço de magia para causar +2d8 de dano Radiante (+1d8 contra Ínferos/Mortos-vivos).' },
      { nivel: 5, nome: 'Ataque Extra & Corcel Fiel', descricao: 'Dois ataques por ação Atacar e prepara Convocar Montaria gratuitamente.' },
      { nivel: 6, nome: 'Aura de Proteção', descricao: 'Você e aliados a até 3m adicionam seu modificador de Carisma a todas as salvaguardas.' },
    ],
  },
  'Gunner (Zaman)': {
    nome: 'Gunner (Zaman)',
    dadoVida: '1d10',
    atributoPrincipal: 'Destreza',
    salvaguardas: 'Destreza, Inteligência',
    armaduras: 'Leves, Médias',
    armas: 'Simples, Armas de Fogo (Zaman)',
    resumo: 'Pistoleiro temporal de Zaman’s Guide que combina Pontos de Grit, recargas rápidas e tiros precisos à distância.',
    ilustracao: 'pistola',
    habilidades: [
      { nivel: 1, nome: 'Tiro Rápido & Maestria Balística', descricao: 'Proficiência em armas de fogo de Zaman e recarga ágil com Ação Bônus.' },
      { nivel: 2, nome: 'Pontos de Foco / Grit', descricao: 'Reserva de Grit (recupera em Descanso Curto) para manobras de tiro preciso, desarme e esquiva.' },
      { nivel: 5, nome: 'Ataque Extra', descricao: 'Realiza dois disparos por ação Atacar, ignorando a propriedade Recarga uma vez por turno.' },
      { nivel: 7, nome: 'Evasão & Reflexos de Pólvora', descricao: 'Vantagem na Iniciativa e redução de dano contra ataques em área.' },
    ],
  },
}
