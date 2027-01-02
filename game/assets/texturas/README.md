# Texturas do Arkon

## Pack atual (v0.12): texturas enviadas pelo Adão, já aplicadas

O Adão mandou 6 packs no chat (areia, couro, folhas, grama, parede/chão de
madeira e terra; cor + normal + rugosidade em 1024, sem arquivo de licença
dentro dos zips — **crédito: texturas enviadas pelo Adão**, fonte/licença não
informadas por ele) e avisou pra iniciar. Aplicado na v0.12:

| Arquivo | Onde aparece |
|---|---|
| `areia.png` | praia e margem do lago |
| `grama.png` | chão da ilha |
| `terra.png` | caminho de terra até o castelo e terra alta |
| `folha.png` | copa das árvores, pinheiros, palmeiras e arbustos |
| `couro.png` | Armadura de Couro vestida |
| `tabua.png` | fundação, parede, porta e baú da base (parede/chão de madeira dele) |

Cor 512×512, normal e rugosidade 256×256 (originais 1024, reduzidos pra
proteger o FPS). Como o upload pro GitHub por aqui não aceita binário, o pack
também vai embutido em `game/js/texturas-adao.js` (é de lá que o `.exe`
carrega, offline). Pedra, castelo e casca (`pedra.png`, `castelo.png`,
`madeira.png`) continuam do pack CC0 da v0.8 abaixo, porque ele não mandou
equivalentes. Prioridade: arquivo nesta pasta > pack do Adão embutido > CC0 >
procedural.

## Pack atual (v0.8): CC0 do ambientCG, já aplicado

Como o Adão está viajando sem PC, a Muse baixou um pack de texturas reais
**CC0** do [ambientCG](https://ambientcg.com) (licença
[CC0 1.0 Universal](https://ambientcg.com/license) — uso livre) e já deixou
aplicado. Ele não precisa baixar nada agora:

| Arquivo | Textura ambientCG | Onde aparece |
|---|---|---|
| `grama.png` | [Grass004](https://ambientcg.com/view?id=Grass004) | chão da ilha (tingida pela cor de praia, floresta, neve e pedra) |
| `terra.png` | [Ground103](https://ambientcg.com/view?id=Ground103) | caminho de terra até o castelo e terra alta |
| `areia.png` | [Ground093C](https://ambientcg.com/view?id=Ground093C) | praia e margem do lago |
| `pedra.png` | [Rock030](https://ambientcg.com/view?id=Rock030) | pedras coletáveis e pedrinhas |
| `madeira.png` | [Bark012](https://ambientcg.com/view?id=Bark012) | tronco das árvores, parede e fundação da base |
| `folha.png` | [Moss002](https://ambientcg.com/view?id=Moss002) | copa das árvores, pinheiros, palmeiras e arbustos |
| `castelo.png` | [Bricks089](https://ambientcg.com/view?id=Bricks089) | pedra medieval do castelo em ruínas |

Todas 512x512 e seamless (repetem sem emenda). Como o upload pro GitHub por
aqui não aceita arquivo binário, o pack também vai embutido em
`game/js/texturas-cc0.js` (é de lá que o `.exe` carrega). Os PNGs desta pasta
são os mesmos arquivos, pra referência e troca fácil.

**Escamas, cristal, água e metal continuam com a textura procedural** gerada
por código: não achamos opção CC0 boa pra eles (o couro real é liso demais e
apagaria o padrão de escamas dos dinossauros).

## O pack do Adão substitui este (quando ele mandar)

Prioridade do jogo, nesta ordem:

1. **Arquivo nesta pasta** (`game/assets/texturas/<nome>.png`) — o pack do
   Adão, com os mesmos nomes, **substitui o pack CC0 automaticamente**.
2. Pack CC0 embutido (v0.8).
3. Textura procedural gerada por código (se nada existir, nada quebra).

Nomes esperados: `grama.png`, `terra.png`, `pedra.png`, `areia.png`,
`madeira.png`, `folha.png`, `castelo.png`, `cristal.png`, `escamas.png` e
opcionais `agua.png`/`metal.png`. No `.exe` também aceita `.jpg`, `.jpeg` e
`.webp` com o mesmo nome.

## Dicas para baixar (pack do Adão)

- Prefira **PNG**, tamanho **512x512** (ou 256x256 para pesar menos).
- Textura **seamless/tileable** (que repete sem emenda) fica muito melhor no
  chão, madeira e castelo.
- Textura clara/neutra funciona melhor em `grama.png`, `cristal.png` e
  `escamas.png`, porque o jogo tinge com a cor do lugar/bicho.
- Baixe só de sites com licença livre para uso em jogo (ex.: ambientCG,
  Poly Haven, OpenGameArt) e **anote a fonte/licença** — a gente credita no
  README principal do jogo.

Depois de colocar os arquivos aqui e subir no GitHub, o próximo `.exe` já sai
com as texturas do Adão dentro, no lugar das CC0.
