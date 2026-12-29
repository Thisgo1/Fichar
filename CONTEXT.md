# Fichar

Gerenciamento online de mesas de RPG: fichas de personagem, mesas de jogo e o estado da partida ao vivo.

## Language

### Fichas

**Ficha**:
Documento preenchido a partir de um template, sempre de um tipo específico.
_Avoid_: planilha, formulário, sheet (usar o termo em inglês só no código)

**Personagem**:
Ficha do herói de um jogador; é a ficha principal de um Membro na Mesa.
_Avoid_: herói, PC

**Monstro**:
Ficha de criatura hostil, de uso do Mestre.
_Avoid_: inimigo, bestiário

**NPC**:
Ficha de personagem não-jogador, de uso do Mestre; pode servir de representante do Mestre na Mesa.
_Avoid_: coadjuvante

**Item**:
Ficha de objeto de jogo (arma, poção, relíquia).
_Avoid_: objeto, equipamento

**Familiar**:
Ficha de companheiro vinculada a um Personagem específico; na Mesa entra com o dono e tem HP Atual próprio.
_Avoid_: pet, mascote

**Template**:
Modelo pronto que define os campos de uma Ficha (ex.: Ficha D&D 5e).
_Avoid_: modelo

### Mesas e pessoas

**Mesa**:
Grupo de jogo contínuo, de duração longa, onde uma campanha acontece.
_Avoid_: sala, campanha, sessão

**Mestre**:
Usuário dono de uma Mesa; responde pelo jogo nela.
_Avoid_: GM, narrador (no domínio do app, o papel é de posse da mesa)

**Jogador**:
Usuário que participa de uma Mesa como Membro.
_Avoid_: participante

**Membro**:
A posição de uma pessoa na Mesa (Jogador ou o representante do Mestre), atrelada a uma ficha principal e detentora do estado de jogo.
_Avoid_: participante, slot

**Convite**:
Código curto que dá acesso a uma Mesa; regenerável pelo Mestre.
_Avoid_: link de ingresso

### Estado de jogo

**HP Atual**:
Pontos de vida de um Membro naquela Mesa; pertence à Mesa, não à Ficha.
_Avoid_: vida, hit points

**Iniciativa**:
Ordem de turno corrente da Mesa, com rodada e turno atual, administrada pelo Mestre e visível a todos.
_Avoid_: ordem de combate

**Combatente**:
O que ocupa uma linha na Iniciativa: um Membro, um Familiar ou um Monstro posicionado pelo Mestre.
_Avoid_: unidade, token, participante de combate

**Descanso**:
Ação na Mesa que restaura HP conforme as regras do sistema em uso (no D&D 5e, curto ou longo).
_Avoid_: descanso de sessão

**Mapa**:
Tabuleiro tático em grade pertencente à Mesa (com uma cena ativa por vez), onde os Combatentes ocupam células posicionadas pelo Mestre ou pelos próprios Jogadores.
_Avoid_: battlemap, cena de sessão
