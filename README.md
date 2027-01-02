# Arkon 🦖✨👽

Jogo tipo Ark, **medieval, com dinossauros, magia e alienígenas**, feito para PC (Windows, `.exe`).

> 🔞 **Jogo para maiores de 18 anos.** Contém nudez simples: o personagem acorda **sem nenhuma vestimenta** na praia, estilo Ark, com corpo nu adulto low-poly. Dá pra fabricar roupa/armadura e se vestir, e quem preferir pode ligar a **censura** nas configurações (cobre com folha/pano). O menu inicial pede confirmação de idade.

Você acorda numa ilha com praia, floresta, montanha com ruína de castelo, vulcão e um cristal alienígena gigante caído do céu. Colete recursos, fabrique ferramentas, dome dinossauros e monte neles, colete cristais de poder, construa sua base e enfrente monstros, aliens e o Rei Esqueleto.

> **Estado atual (v0.12):** protótipo **single-player** jogável do começo ao fim, com aventureiros NPC simulando outros jogadores. O modo online/MMORPG de verdade fica para depois, porque precisa de servidor — a estrutura do jogo já foi feita pensando nisso, sem bloquear o futuro online.

## Como jogar

### Pelo .exe (Windows)
Baixe o `Arkon.exe` nos artefatos do GitHub Actions (veja abaixo) e abra. Não precisa instalar nada.

### Pelo navegador (para testar)
Sirva a pasta do projeto com um servidor local e abra `game/index.html`, por exemplo:

```bash
npx serve .
# depois abra http://localhost:3000/game/
```

Abrir o arquivo direto com dois cliques pode bloquear o carregamento dos scripts em alguns navegadores.

## Controles

| Tecla | Ação |
|---|---|
| WASD | Andar |
| Shift | Correr (gasta stamina) |
| Espaço | Pular / subir voando montado / escalar encostado em árvore, pedra ou parede |
| Ctrl | Agachar e rastejar (na água: mergulhar) |
| Alt ou toque duplo no WASD | Esquiva rolando |
| Botão direito do mouse | Levantar o escudo e bloquear (precisa do Escudo de Ferro) |
| Mouse (arrastar) | Girar a câmera |
| Rodinha | Zoom da câmera |
| Clique | Bater (cliques seguidos = combo de espada) / atirar / coletar |
| 1–7 | Machado, picareta, espada, arco, cajado, espada de aço, besta |
| E | Coletar, alimentar bicho desmaiado, baú |
| Q | Trocar flecha: normal → fogo → tranquilizante → veneno |
| Z / X / B / V / G | Bola de fogo, congelar, raio em cadeia, cura, escudo |
| N / M / J / K / L | Teleporte, invisível, invocar aliado, chuva de meteoros, virar lobisomem |
| R | Dash com rastro fantasma |
| U | Usar poção / comida / fruta |
| Tab ou I | Inventário e fabricação |
| H | Construir (fundação, parede, porta, fogueira, baú) |
| F | Montar / desmontar bicho domado |
| T | Bicho domado seguir / ficar parado |
| C | Primeira / terceira pessoa |
| Esc | Pausa (qualidade, FOV, limite de FPS, salvar) |
| F3 | Desempenho: FPS, draw calls, qualidade, resolução |

## Novidades da v0.12 — o pack de texturas do Adão aplicado

O Adão mandou 6 packs de textura no chat (areia, couro, folhas, grama, parede/chão de madeira e terra) e avisou pra iniciar. Cada pack trazia mapa de cor, normal e rugosidade em 1024×1024 (sem arquivo de licença dentro dos zips; **crédito: texturas enviadas pelo Adão**, fonte/licença não informadas por ele). Aplicado assim, substituindo as texturas anteriores onde ele mandou:

| Textura dele | Onde entrou |
|---|---|
| Areia | praia e margem do lago (mistura no terreno) |
| Grama | chão da ilha (tingida pela cor de praia, floresta, neve e pedra) |
| Terra | caminho de terra até o castelo e terra alta |
| Folhas | copa das árvores, pinheiros, palmeiras e arbustos |
| Couro | Armadura de Couro vestida no personagem |
| Parede/chão de madeira (tábua) | fundação, parede, porta e baú da base do jogador (tronco de árvore continua casca) |

- **Normal e rugosidade de verdade** dos packs dele entram junto (antes a normal era gerada da cor). Otimização pra proteger o FPS: cor reduzida pra **512×512**, normal e rugosidade pra **256×256** (originais 1024).
- Como o upload pro GitHub por aqui não aceita binário, o pack vai **embutido em `game/js/texturas-adao.js`** (~0,73 MB, base64) e funciona **offline no `.exe`**; os PNGs 512 ficam em `game/assets/texturas/` (`areia.png`, `couro.png`, `folha.png`, `grama.png`, `tabua.png`, `terra.png`).
- **Prioridade continua:** arquivo em `game/assets/texturas/` > pack do Adão embutido > pack CC0 da v0.8 (pedra, castelo e casca, que ele não mandou, continuam CC0) > procedural.
- Contagem das listas segue **106 de 250** (v0.12 foi textura).

## Novidades da v0.11 — as 12 técnicas gráficas da lista do Adão

O Adão mandou uma foto com 12 técnicas e pediu pra adicionar todas. Auditoria honesta: **1, 2, 3, 6 e 12 já existiam** da v0.7–v0.10 (ruído procedural nas texturas e manchas de bioma, normal map com ondinha na água, rugosidade PBR, sombra suave PCF e correção de cor ACES). O que **entrou agora**:

- **4. Oclusão de ambiente:** sombra de contato escura debaixo de árvores, pedras, arbustos, castelo e das suas construções (instanciada, 1 draw call; qualidade baixa desliga).
- **5. Céu HDRI:** ambiente de iluminação gerado do céu procedural por hora do dia (PMREM), então o fim de tarde dourado reflete nos materiais; regenera quando a hora muda.
- **7. Reflexo planar:** lago e mar refletem céu e margem de verdade (cena espelhada renderizada), distorcido pela ondinha pra não virar espelho de borracha. Qualidade alta 1024 todo frame, média 512 em frames alternados, baixa desliga. Liga/desliga nas configurações (**Reflexo na água**).
- **8. Luz atravessando a folha:** a copa acende contra o sol, mais forte e dourada no fim de tarde.
- **9. Partículas:** folhas caindo na floresta, vaga-lumes à noite, faísca nos cristais, esteira/respingo ao nadar e com montaria na água (poeira e respingo nos passos já existiam).
- **10. Luz volumétrica:** raios de sol (god rays) na mata de manhã e no fim de tarde, planos aditivos baratos orientados pelo sol.
- **11. Borrão de movimento:** bordas da tela borram ao correr, montar rápido e dar dash, com FOV abrindo junto. Liga/desliga nas configurações (**Borrão de movimento**, padrão ligado leve).
- **12. Correção de cor de cinema:** além do ACES, grade quente em cima/fria embaixo que intensifica no pôr do sol, com exposição por hora do dia.

Limite honesto: reflexo planar e HDRI custam desempenho (por isso são por qualidade), god ray e folha translúcida são truques baratos (fake), não simulação física. Continua low-poly por código + o giganotossauro real. Contagem das listas segue **106 de 250** (v0.11 foi visual).

## Novidades da v0.10 — realismo visual

O Adão pediu "vamos colocar realismo nisso tudo". O que entrou, sem mudar a jogabilidade:

- **Luz de verdade:** sol com sombra suave seguindo o jogador (qualidade média 1024, alta 2048; baixa desliga pra ficar leve), sombras longas no pôr do sol dourado, luar azulado fraco à noite, disco e halo do sol no céu, névoa que fecha na chuva e exposição calibrada.
- **Materiais PBR:** tudo virou `MeshStandardMaterial` com rugosidade/metalidade coerentes (armadura de ferro reflete como metal, pele com leve brilho, cristal e escama brilhando) e **normal map gerado das texturas** (grama, terra, areia, pedra, casca, folha, castelo, escamas), então a luz pega o relevo da textura.
- **Terreno:** mistura suave de grama/areia/terra/**pedra nas encostas**, normais suaves (sem faceta de bloco), e **chão molhado** que escurece e brilha quando chove, secando devagar depois.
- **Água viva:** brilho especular do sol, textura e normal deslizando (correnteza), cor mudando com a hora — azul de dia, dourada no pôr do sol, escura à noite.
- **Passos com rastro:** pegadas no chão, poeira correndo e respingo ao andar na beira da água. Câmera com balanço leve ao andar e FOV abrindo ao correr.

Limite honesto: continua sendo low-poly modelado por código + o giganotossauro real do Adão. Realismo de jogo AAA pede mais modelos e texturas dele (pasta `modelos/` e pack em `game/assets/texturas/`, que substituem os atuais automaticamente). Contagem das listas segue **106 de 250** (v0.10 foi visual).

## Novidades da v0.9 — Giganotossauro (modelo enviado pelo Adão) + texturas reais

- **Giganotossauro novo na ilha**, item da lista de dinossauros do Adão: ele mandou o modelo `giganotosaurus.glb` e a gente colocou no jogo. É o **predador gigante** da ilha, maior que o T-Rex (1450 de vida, mordida de 58), mora longe da praia inicial, ruge ao perceber você, persegue e morde, e solta muita carne, couro e osso. Não é domável por enquanto, igual ao T-Rex.
- O arquivo é uma **malha única texturizada** (15 mil vértices, texturas diffuse/ORM/normal embutidas), **sem animações nem ossos** — então a animação é por código: balanço do corpo ao andar, respiração, cabeça levantando no rugido e avanço na mordida. Se o modelo falhar ao carregar, o jogo usa o modelo por código e não quebra.
- Pra funcionar **offline no .exe**, o modelo vai embutido em `game/js/giganotosaurus.js` (base64) e o original fica em `modelos/giganotosaurus.glb`. Crédito: **modelo enviado pelo Adão** (fonte/licença não informadas por ele).
- Junto vai a **v0.8 de texturas reais CC0** do ambientCG (seção abaixo), que estava pronta esperando publicação.
- Contagem das listas: **106 de 250** (75 de conteúdo + 31 de técnica).

## Novidades da v0.8 — pack de texturas reais CC0 (ambientCG)

O Adão está viajando sem PC e o pack dele ainda não chegou, então a Muse baixou e aplicou um pack de texturas reais **CC0** do [ambientCG](https://ambientcg.com) (licença CC0 1.0 Universal — uso livre, crédito não obrigatório, mas creditamos mesmo assim), pra ele não precisar baixar nada agora:

| Arquivo | Textura ambientCG | Onde aparece |
|---|---|---|
| `grama.png` | [Grass004](https://ambientcg.com/view?id=Grass004) | chão da ilha (tingida pela cor de cada bioma) |
| `terra.png` | [Ground103](https://ambientcg.com/view?id=Ground103) | caminho de terra até o castelo e terra alta |
| `areia.png` | [Ground093C](https://ambientcg.com/view?id=Ground093C) | praia e margem do lago |
| `pedra.png` | [Rock030](https://ambientcg.com/view?id=Rock030) | pedras coletáveis e pedrinhas |
| `madeira.png` | [Bark012](https://ambientcg.com/view?id=Bark012) (casca de carvalho) | tronco das árvores, parede e fundação da base |
| `folha.png` | [Moss002](https://ambientcg.com/view?id=Moss002) (musgo denso) | copa das árvores, pinheiros, palmeiras e arbustos |
| `castelo.png` | [Bricks089](https://ambientcg.com/view?id=Bricks089) (pedra medieval) | castelo em ruínas |

- Todas 512x512, seamless (repetem sem emenda), clareadas/ajustadas onde o jogo tinge pela cor do lugar. Areia e terra agora **misturam no terreno** (praia com areia de verdade, caminho com terra de verdade), não é só cor.
- **Escamas, cristal, água e metal continuam procedurais** por enquanto: não achamos opção CC0 boa pra eles (couro real é liso demais e apagaria o padrão de escamas dos dinossauros; cristal/água do ambientCG não combinavam). Os cristais de poder agora aceitam `cristal.png` quando existir.
- Como o upload pro GitHub por aqui não aceita arquivo binário, o pack vai **embutido em `game/js/texturas-cc0.js`** (base64, ~0,65 MB) e os PNGs ficam em `game/assets/texturas/`. **O pack do Adão continua valendo**: quando ele mandar as texturas dele com os mesmos nomes naquela pasta, **os arquivos dele têm prioridade** e substituem estas CC0 automaticamente.
- Save antigo, doma, poderes, +18 e censura sem mudança. Contagem das listas segue **105 de 250** (rodada visual).
- Limite honesto: os modelos continuam low-poly por código. Textura real ajuda, mas o salto de verdade vem dos modelos do Blender do Adão (pasta `modelos/`) e do pack dele.

## Novidades da v0.7 — salto visual: texturas, detalhes e luz

O Adão achou a v0.6 ainda feia/simples e pediu pra melhorar mais o visual por aqui mesmo, enquanto ele não volta pro PC pra modelar no Blender e mandar o pack de texturas.

- **Texturas procedurais geradas por código** (canvas, sem arquivo): grama com manchinhas e fiozinhos, terra, areia, pedra com rachadura, casca de árvore listrada, folha, **pedra do castelo com blocos e junta**, escamas nos dinossauros, água, metal com veio e cristal facetado. Nada de cor chapada. Se o Adão colocar arquivo em `game/assets/texturas/`, **o arquivo dele tem prioridade** e substitui a procedural.
- **Terreno mais rico**: manchas grandes de bioma misturadas (capim seco, mata escura) sem faixa dura, areia molhada na beira da água e um **caminho de terra da praia até o castelo**.
- **Detalhes no chão** (instanciados, poucos draw calls): **grama 3D balançando no vento** perto do jogador (qualidade média/alta; na baixa desliga pra ficar leve), flores coloridas, cogumelos, pedrinhas, troncos caídos, arbustos com tom de verde variado e **espuma branca onde a água encontra a areia**.
- **T-Rex novo, do código que o Adão mandou**: modelo procedural dele incorporado e adaptado às animações do jogo — torso/peito/barriga/quadril em elipsoides, cabeça com focinho, mandíbula que abre, olhos com pupila, dentes em cones, cauda em 7 segmentos, bracinhos de dois dedos, pés de 3 dedos com garras e espinhos nas costas. Referência em `modelos/t-rex-codigo.html`.
- **Criaturas com padrão**: escamas texturizadas, listra nas costas, manchas nas laterais, garras nos carnívoros, brilho no olho e cada indivíduo com tamanho levemente diferente. NPCs com cabelo de cores variadas (alguns compridos) e bochecha.
- **Luz e atmosfera**: sol que fica **laranja no pôr do sol**, luz do céu e nuvens que mudam de cor com a hora, noite azulada sem ficar preta, água com mais brilho do sol, nuvens mais fofas e **pássaros voando ao longe**. Cor da imagem menos lavada (tone mapping ACES com exposição ajustada).
- **Performance mantida**: instancing, LOD e resolução dinâmica continuam; qualidade baixa sem grama 3D nem sombra real.
- Save antigo continua valendo; doma, montaria, poderes, +18 e censura sem mudança. Contagem das listas segue **105 de 250** (a v0.7 foi visual, sem item novo de conteúdo).
- Limite honesto: ainda é low-poly modelado por código. Os modelos do Blender do Adão (pasta `modelos/`) e o pack de texturas dele elevam o visual mais um nível quando chegarem.

## Novidades da v0.6 — visual 3D modelado e relevo de verdade

O Adão viu as fotos da v0.5 e pediu: nada de visual simples tipo Minecraft — **tudo modelado em 3D, com relevo, montanha, lugares altos e baixos**.

- **Terreno com relevo de verdade** (heightmap contínuo, sem blocos): praia baixa do spawn, vales, morros, **montanha do castelo** com platô no topo, **pico nevado** bem alto, **vulcão com cratera**, lago em depressão e encostas suaves. Cor do chão por altura, inclinação e bioma: areia na praia, grama nos vales, pedra nas encostas íngremes, neve nos picos, encosta escura no vulcão.
- **Andar no relevo**: jogador, criaturas, NPCs, estruturas e árvores acompanham a altura do terreno; encosta muito íngreme não sobe andando — você desliza pela lateral e procura caminho (ou escala/pula). Minimapa agora mostra o relevo sombreado, com água, neve e vulcão.
- **Bichos modelados, sem caixa**: corpo arredondado com peito, garupa e barriga clara, pescoço, focinho afunilando com nariz, olhos dos dois lados, mandíbula com presas nos carnívoros, cauda afunilando em segmentos, pernas com coxa/canela/pata. Detalhes por espécie: folho e chifres do triceratops, placas do estegossauro, clava do anquilossauro, casco em domo da tartaruga, crina do cavalo, asas com membrana e dedos nos voadores e no dragão.
- **Personagem e NPCs modelados**: tronco afunilando, ombros, cabeça redonda com nariz/orelhas, braços e pernas com articulação, mãos e pés. Continua nascendo sem roupa (+18, censura opcional) e a roupa/armadura veste por cima.
- **Natureza modelada**: árvores com tronco afunilando, galhos e copa de esferas; **palmeiras com coco na praia**; pinheiros no alto da montanha; pedras irregulares deformadas; arbustos em esferas; cristais facetados brilhando com lascas na base; castelo com torres cilíndricas, telhado cônico, ameias, portão em arco e janelas acesas.
- **Luz e materiais**: materiais com sombreamento facetado e brilho suave, água translúcida brilhando, neblina de distância, céu em gradiente com sol/lua/estrelas e **sombras reais suaves na qualidade alta** (nas outras continua a sombra falsa, pra não pesar).
- **Performance mantida**: instancing, LOD, resolução dinâmica e geometrias compartilhadas da v0.3 continuam; qualidade baixa segue jogável.
- Save antigo continua valendo; doma, montaria e poderes sem mudança. Contagem das listas segue **105 de 250** (a v0.6 foi visual/relevo, sem item novo de conteúdo).
- As texturas do pack do Adão ainda vêm depois: a pasta `game/assets/texturas/` continua funcionando por cima deste visual.

## Novidades da v0.5 — início sem roupa (+18) e roupa de palha

- **Nasce sem vestimenta, estilo Ark**: corpo nu adulto simples (low-poly, partes íntimas sem detalhe pornográfico), sem chapéu nem roupa inicial. NPCs continuam vestidos.
- **Vestir e tirar de verdade**: roupa/armadura equipada cobre o corpo (peitoral, calça, mangas e capacete no ferro); clique nela no inventário pra vestir ou tirar — tirando, volta ao corpo nu. A defesa vale só com a peça vestida. Fabricar já veste automaticamente.
- **Roupa de Palha** nova (8 fibras, -10% de dano): primeira roupa rápida, item 29 da lista de itens/armaduras do Adão.
- **Aviso +18** no menu inicial (selo, texto e confirmação "Tenho 18 anos ou mais") e neste README.
- **Censura opcional** nas configurações do menu e da pausa (padrão: desligada): ligada, cobre a frente com folha e atrás com pano quando estiver sem roupa — útil pra gravar/compartilhar.
- Save antigo continua valendo (veste a melhor armadura que já tinha); save novo guarda o que estava vestindo.
- Contagem honesta das listas: **106 de 250** itens marcados em `data/listas.json` (75 de conteúdo + 31 de técnica).

## Novidades da v0.4 — animação viva

Da lista de **50 melhorias de animação** do Adão ([`data/animacoes.json`](data/animacoes.json), com status por item): **44 feitas e 6 parciais** nesta versão, sem perder o FPS da v0.3 (animação longe roda a ~10x/s).

- **Jogador vivo**: correr inclina o corpo e balança mais o braço; parado ele respira, olha pros lados e pisca; pulo em 3 partes (agacha, sobe com perna dobrada, pousa com joelho dobrando e poeira); **Ctrl agacha/rasteja**; **nadar** com braçada e pernada (Ctrl mergulha); **escalar** árvore/pedra/parede segurando Espaço encostado; coletar com machado/picareta visíveis na mão e abaixando pra pegar; comer levando a mão na boca com som de mastigar; treme e pisca vermelho ao apanhar; morre caindo no chão antes da tela.
- **Combate com peso**: **combo de espada** de 3 golpes (direita, esquerda, de cima — o último é mais forte), arco **puxando a corda tremendo** antes de soltar, **escudo no botão direito** (faísca, empurrão pra trás, menos dano), cajado girando com cristal brilhando, dash com **rastro fantasma**, **esquiva rolando** (Alt ou toque duplo no WASD), knockback maior no golpe forte, **hitstop** de 0,05s no impacto, partículas combinando com a arma/poder e ultimate (meteoros) com câmera tremendo. Andar e atacar ao mesmo tempo funciona (blend).
- **Dinossauros vivos**: cauda sempre balançando, cabeça olhando pra presa, raptor de cabeça baixa caçando, **T-Rex pesado** levantando poeira e tremendo a tela de leve, **rugido** com boca aberta que espanta os animais perto, mordida avançando a cabeça com mandíbula, herbívoros pastando/bebendo de pescoço abaixado, **dormir à noite** com respiração lenta e Zzz, domesticado feliz balançando a cauda e pulando perto do dono, voador batendo asa pra subir e planando/mergulhando, **bebês** seguindo a mãe tropeçando, machucado mancando, montaria balançando junto com o passo e morte caindo de lado com a perna mexendo antes do drop.
- **Monstros com personalidade**: zumbi de braço pra frente arrastando a perna, esqueleto balançando os ossos, goblin pulando que **rouba item e foge rindo**, dragão com pescoço pra trás antes do sopro de fogo e cauda batendo no chão, alien agachado que **desvanece invisível**, robô duro de cabeça girando escaneando, e **entrada do boss** com nome grande na tela, rugido e tremida. Novos bichos: **Golem de Pedra** (passo racha o chão), **Slime** gelatina no lago e **Vampiro** que vira morcego com fumaça preta perto do castelo.
- **Parciais honestos** (marcados na lista): escalar sem cipó/escada própria, nadador só na tartaruga (sem tubarão/mosassauro ainda), bebê sem reprodução, vampiro com modelo simples, IK de pé simplificado (corpo acompanha o morro) e ragdoll simples (cai mole e rola morro abaixo, sem física completa).

## Novidades da v0.3 — performance, gráfico e interface

- **Performance de verdade**: árvores, pedras, arbustos e grama agora são **instanciados** (centenas de objetos viram poucos draw calls; objetos na cena caíram de ~2.233 para ~1.410 na medição interna), materiais e geometrias são reaproveitados em cache, partículas têm **pool** com limite por qualidade, criaturas longe somem e param de animar (**LOD** — na praia são ~40 de 105 visíveis na qualidade média, ~29 na baixa), minimapa e HUD atualizam com menos frequência e o menu não desenha a cena duas vezes.
- **Resolução dinâmica**: se o FPS cair, a resolução baixa sozinha em degraus e volta quando sobrar desempenho. Qualidade baixa/média/alta muda de verdade distância de visão, névoa, grama, partículas, chuva e nuvens. Novo **limite de FPS 30/60** nas configurações e **F3** mostrando FPS, draw calls, triângulos e resolução.
- **Gráfico mais bonito**: céu com gradiente, sol e lua de verdade no céu, estrelas à noite, nuvens andando, água com onda simples, cores com tone mapping e **vinheta leve** opcional.
- **Menu inicial novo**: versão v0.3 visível, identidade medieval/alienígena, classes com ícone, vida, mana e poder inicial, e configurações completas (qualidade, FOV, limite de FPS, mostrar FPS, vinheta) que ficam salvas.
- **Inventário novo**: categorias (recursos, armas, armaduras, comida, cristais, base), busca de item e receita, descrição em cada item, defesa atual da armadura visível, clique em comida/poção pra usar e clique na arma pra equipar. Saves antigos continuam valendo.
- **HUD mais limpa**: números em todas as barras, hotbar clicável, poderes com barra de cooldown, prompt e avisos mais legíveis.
- Contagem honesta das listas: **104 de 250** itens marcados em `data/listas.json` (73 de conteúdo + 31 de técnica de performance/gráfico).

## Novidades da v0.2

- **Novos dinossauros e animais**: estegossauro, anquilossauro, dilofossauro que cospe veneno, argentavis (voador maior, montável), tartaruga gigante (montável) e urso.
- **Novos monstros**: orc, troll, robô sentinela e **dragão de fogo** voando perto do vulcão.
- **Itens e armaduras**: espada de aço, besta, flecha de veneno, **armadura de couro e de ferro** (reduzem dano de verdade), escudo de ferro e **ração de doma** (alimentar com ela enche a barra de doma bem mais rápido).
- **Poderes novos**: teleporte (N), invisível (M), invocar aliado (J — lobo, ou esqueleto se for necromante, e ele luta com você), chuva de meteoros (K) e virar lobisomem (L, mais dano e velocidade por 20s). Cristais de veneno e terra novos no mundo.
- **Performance e clima**: chuva com poucas partículas de tempos em tempos, grama só aparece perto do jogador, sombra falsa embaixo dos bichos, IA longe lenta (bicho muito longe não gasta processamento) e limite de partículas.
- Contagem honesta das listas: **97 de 250** itens marcados em `data/listas.json` (73 de conteúdo + 24 de técnica de performance/gráfico).

## O que já tinha na v0.1

- **Ilha aberta** com praia, floresta, lago, montanha com castelo em ruínas, vulcão e cristal alienígena, ciclo dia/noite, névoa, minimapa, FPS na tela, qualidade baixa/média/alta e FOV ajustável.
- **5 classes**: Guerreiro, Arqueiro, Mago, Domador e Necromante, cada uma com vida, mana e poder inicial diferentes.
- **Coleta e fabricação estilo Ark**: madeira, pedra, fibra, fruta, carne, couro, metal e cristais; machado, picareta, espada, arco, cajado, flechas (normal, fogo e tranquilizante), poção, sela e peças de base.
- **Dinossauros e animais**: dodô, parassaurolofo, velociraptor, triceratops, pteranodonte voando, T-Rex, lobo e cavalo, com IA de vagar, fugir e atacar.
- **Doma e montaria**: derrube com flecha tranquilizante, alimente com carne ou fruta até a barra de doma encher, coloque a sela e monte no raptor, no cavalo ou no pteranodonte (esse voa!).
- **Monstros medievais e alienígenas**: goblin, esqueleto arqueiro, zumbi, bruxa, alien caçador, drone alien e o **boss Rei Esqueleto** nas ruínas, com barra de vida e drop bom.
- **Magia e cristais**: cristais de fogo, gelo, raio, natureza, cura e sombra; poderes de bola de fogo, congelar, raio em cadeia, cura, escudo e roubar vida, com mana e cooldown.
- **Base simples**: fundação, parede, porta, fogueira com luz e baú.
- **Salvamento automático** no navegador/app (posição, inventário, nível, estruturas e bichos domados), com botão "Continuar mundo salvo".

As listas completas de 50 itens por categoria que o Adão passou estão em [`data/listas.json`](data/listas.json), marcando o que já entrou. As próximas atualizações saem dessa lista, um lote por vez.

## Texturas (opcional, você pode baixar)

O jogo já está preparado para receber texturas: basta colocar os arquivos em
[`game/assets/texturas/`](game/assets/texturas/README.md) com os nomes esperados
(`grama.png`, `terra.png`, `pedra.png`, `areia.png`, `madeira.png`, `folha.png`,
`castelo.png`, `cristal.png`, `escamas.png`, e opcionais `agua.png`/`metal.png`).
Se o arquivo existir, o jogo usa a textura; se não existir, fica a cor atual —
nada quebra. Detalhes e dicas de onde baixar estão no README da pasta.

**Créditos das texturas:** desde a v0.12, areia, couro, folhas, grama, tábua
(parede/chão de madeira) e terra são **texturas enviadas pelo Adão** (fonte/
licença não informadas por ele; seção da v0.12 acima). Pedra, castelo e casca
continuam do pack CC0 do [ambientCG](https://ambientcg.com) (licença
[CC0 1.0 Universal](https://ambientcg.com/license)): Rock030, Bricks089 e
Bark012. Escamas/cristal/água/metal seguem procedurais por código.

## Modelos do Blender (você pode modelar)

O Blender não "conecta" direto no GitHub, mas o fluxo é simples: modele no
Blender, exporte em `.glb` (**File → Export → glTF 2.0**, formato GLB, com
**Apply Transforms** e **+Y Up** ligados), suba o arquivo na pasta
[`modelos/`](modelos/README.md) pelo site do GitHub (**Add file → Upload
files**) e avise a Muse no chat para colocar no jogo. O `.blend` pode subir
junto como backup, mas quem entra no jogo é o `.glb`. O passo a passo completo,
com dicas de tamanho e peso do modelo, está no
[README da pasta modelos](modelos/README.md).

## Como gerar o Arkon.exe

O jogo roda dentro de um app desktop leve (Electron). O `.exe` é gerado pelo GitHub Actions:

O workflow já existe no repositório (`.github/workflows/main.yml`, criado pelo Adão) e o build da v0.1 passou. A cada push na `main`, o GitHub Actions gera o `.exe` de novo:

1. Abra a aba **Actions** do repositório e o run mais recente de "Gerar Arkon.exe".
2. Quando terminar verde, baixe o artefato **Arkon-windows** — dentro do zip está o `Arkon.exe`.

Para rodar em modo de desenvolvimento: `npm install` e depois `npm start`. Para gerar o `.exe` localmente num Windows: `npm run dist`.

## Estrutura

```
game/          o jogo (HTML + CSS + JS + Three.js local)
modelos/       modelos 3D do Blender (.glb) para entrar no jogo
data/          listas de conteúdo (50 por categoria) e de animações (50)
main.js        app desktop (Electron)
package.json   configuração do app e do gerador de .exe
docs/          workflow do GitHub Actions pronto para copiar
```

## Limites honestos

- **Online ainda não**: é single-player com NPCs; MMORPG de verdade precisa de servidor e vem depois.
- Modelos low-poly feitos por código (caixas e primitivas), sem assets externos — leve para rodar bem em PC comum.
- Nem todos os 250 itens das listas entraram ainda (106 marcados, contando técnica); o resto entra em lotes. Das 50 animações, 44 estão feitas e 6 parciais (ver `data/animacoes.json`).
