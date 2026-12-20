# Blueprint — Montador Pixel Art do Fichar

Inspirado na arquitetura modular de **One More Multiverse (OMM)** e nos catálogos de **Universal LPC / CozyRic**, mantendo o estilo `128×128` próprio do Fichar.

## 1. Arquitetura de Camadas (ordem de renderização)

1. `background` — Cenário (D&D: Taverna, Floresta, Masmorra, Castelo; CoC 7e: Biblioteca Miskatonic, Beco Nebuloso, Mansão)
2. `back` — Capas, asas, mochilas e aljavas (atrás do corpo)
3. `base_body` + `bodyShape` — Corpo base com tom de pele e escala (`Padrão`, `Robusto`, `Alto / Colossal`, `Pequeno`)
4. `eyes` / `expression` — Expressões e olhos recoloríveis (Sério, Sorridente, Determinado, Assustado, Cicatriz/Tapa-olho)
5. `facial_hair` — Barbas e bigodes (Bigode 1920s, Cavanhaque Arcano, Barba Média, Barba Trançada de Anão)
6. `armor` — Roupas, armaduras e trajes por sistema (D&D vs Chamado de Cthulhu 7e)
7. `species` — Traços de espécie (Orelhas élficas, Chifres/cauda de Tiferino, Presas de Orc, Crista/cauda de Draconato, Auréola/asas de Aasimar)
8. `hair` — Cabelos recoloríveis (com `hairMask` automático para chapéus, capuzes e elmos)
9. `face_accessory` — Óculos, monóculo, máscara, bandagem
10. `hat` — Chapéus, elmos, capuzes e coroas
11. `weapon` — Armas e itens de mão (com `hideRightArm` quando a pose usa braço flexionado)

## 2. Integração estilo One More Multiverse no Fichar

- **Ficha → Avatar:** já salvo em `sheet.values.pixelAvatar` ao criar/editar Personagem ou NPC.
- **Token na Mesa ao Vivo:** usar o `pixelAvatar` (renderizado em mini-canvas ou dataURL) como avatar/token do Combatente na Iniciativa e nos cards da Mesa ao Vivo.
- **Separado por Sistema:**
  - **D&D 5e / 5.5 (2024):** 10 espécies oficiais, classes/armaduras de fantasia e armas do Compêndio + *Zaman's Guide*.
  - **Chamado de Cthulhu 7e:** trajes anos 1920, acessórios de investigação, armas de fogo da época e cenários Lovecraftianos.

## 3. Próximos Lotes de Arte (Nano Banana)

### Lote A — Expressões, Olhos & Acessórios Faciais (Universal)
- `eyes_smile`, `eyes_angry`, `eyes_scared` (CoC 7e!), `eyes_eyepatch`
- `acc_glasses`, `acc_monocle` (CoC 7e), `acc_scar`, `acc_mask`
- `facial_mustache` (1920s), `facial_goatee`

### Lote B — D&D 5.5 (2024) Classes & Armas
- **Roupas:** Paladino Dourado, Bárbaro (peles), Bardo (gibão), Druida (folhas/manto), Monge (quimono)
- **Armas:** Martelo de Guerra, Alabarda, Alaúde de Bardo, Besta, Mosquete (`Zaman's Guide`)
- **Costas:** Capa Vermelha, Manto Élfico, Mochila de Aventureiro

### Lote C — Chamado de Cthulhu 7e (Anos 1920)
- **Roupas:** Vestido/Traje Investigadora 1920s, Jaleco de Médico/Legista, Uniforme Policial/Marinheiro
- **Armas/Itens:** Câmera Vintage, Lupa, Espingarda Calibre 12, Adaga Ritualística
- **Fundos:** Beco Nebuloso de Arkham, Mansão Vitoriana

### Lote D — Roupas Comuns / Civis (D&D Antecedentes & CoC 7e)
- **Roupas:** Blusa/Camisa Simples + Calça, Camisa de Botão + Calça, Traje de Fazendeiro (camisa xadrez/rústica + macacão/calça), Colete Casual
