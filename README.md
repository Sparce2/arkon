# Arkon 🦖✨👽

Jogo tipo Ark, **medieval, com dinossauros, magia e alienígenas**, feito para PC (Windows, `.exe`).

Você acorda numa ilha com praia, floresta, montanha com ruína de castelo, vulcão e um cristal alienígena gigante caído do céu. Colete recursos, fabrique ferramentas, dome dinossauros e monte neles, colete cristais de poder, construa sua base e enfrente monstros, aliens e o Rei Esqueleto.

> **Estado atual (v0.1):** protótipo **single-player** jogável do começo ao fim, com aventureiros NPC simulando outros jogadores. O modo online/MMORPG de verdade fica para depois, porque precisa de servidor — a estrutura do jogo já foi feita pensando nisso, sem bloquear o futuro online.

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
| Espaço | Pular / subir voando montado |
| Mouse (arrastar) | Girar a câmera |
| Rodinha | Zoom da câmera |
| Clique | Bater / atirar / coletar |
| 1–5 | Machado, picareta, espada, arco, cajado |
| E | Coletar, alimentar bicho desmaiado, baú |
| Q | Trocar flecha: normal → fogo → tranquilizante |
| Z / X / B / V / G | Bola de fogo, congelar, raio em cadeia, cura, escudo |
| R | Dash |
| U | Usar poção / comida / fruta |
| Tab ou I | Inventário e fabricação |
| H | Construir (fundação, parede, porta, fogueira, baú) |
| F | Montar / desmontar bicho domado |
| T | Bicho domado seguir / ficar parado |
| C | Primeira / terceira pessoa |
| Esc | Pausa (qualidade, FOV, salvar) |

## O que já tem na v0.1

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

## Como gerar o Arkon.exe

O jogo roda dentro de um app desktop leve (Electron). O `.exe` é gerado pelo GitHub Actions:

1. No repositório, crie o arquivo `.github/workflows/exe.yml` com o conteúdo de [`docs/workflow-exe.yml`](docs/workflow-exe.yml) (esse arquivo precisa ser criado pelo dono do repositório).
2. Faça um push na `main` ou rode o workflow manualmente na aba **Actions**.
3. Quando terminar verde, baixe o artefato **Arkon-windows** — dentro do zip está o `Arkon.exe`.

Para rodar em modo de desenvolvimento: `npm install` e depois `npm start`. Para gerar o `.exe` localmente num Windows: `npm run dist`.

## Estrutura

```
game/          o jogo (HTML + CSS + JS + Three.js local)
data/          listas de conteúdo (50 por categoria)
main.js        app desktop (Electron)
package.json   configuração do app e do gerador de .exe
docs/          workflow do GitHub Actions pronto para copiar
```

## Limites honestos

- **Online ainda não**: é single-player com NPCs; MMORPG de verdade precisa de servidor e vem depois.
- Modelos low-poly feitos por código (caixas e primitivas), sem assets externos — leve para rodar bem em PC comum.
- Nem todos os 250 itens das listas entraram ainda; a v0.1 é o núcleo jogável completo, e o resto entra em lotes.
