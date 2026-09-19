# Estado de jogo vive na Mesa, não na Ficha

O HP Atual de um personagem muda durante a partida, mas a Ficha pertence ao acervo privado do jogador e pode ser usada em várias mesas — cada uma com estado próprio. Decidimos que todo estado de jogo (HP Atual, posição na Iniciativa) mora no Membro (vínculo ficha↔mesa) e nunca na Ficha: a Ficha guarda apenas valores de referência (ex.: PV máximos). Consequência desejada: o jogador sai da mesa e volta com o HP como estava, e a mesma ficha em mesas diferentes tem estados independentes.
