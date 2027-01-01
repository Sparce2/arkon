# Modelos do Blender 🦖🏰

Esta pasta é o lugar dos modelos 3D que o Adão faz no **Blender** para entrar no Arkon.

## Antes de tudo: o Blender não "conecta" no GitHub

Não existe um botão dentro do Blender que liga ele no GitHub. O jeito é simples assim:

**modelar no Blender → exportar o arquivo → subir aqui no GitHub → avisar a Muse no chat.**

A Muse já tem acesso a este repositório, então assim que o arquivo estiver aqui, ela pega o modelo, coloca no jogo e manda a versão nova.

## Passo a passo

### 1. Modele no Blender

Faça o dinossauro, castelo, árvore, arma ou o que você quiser.

### 2. Exporte em .glb

No Blender, clique em:

**File → Export → glTF 2.0 (.glb/.gltf)**

Na janelinha que abre, confira:

- **Format:** `glTF Binary (.glb)`
- **Apply Transforms:** ligado (marcado)
- **+Y Up:** ligado (marcado)

Salve com um **nome simples**, tudo minúsculo e sem espaço, por exemplo:

- `t-rex.glb`
- `castelo.glb`
- `arvore.glb`
- `espada.glb`

### 3. Suba o arquivo aqui no GitHub

**Pelo site (mais fácil):**

1. Abra o repositório **Arkon** no GitHub e entre na pasta `modelos/`.
2. Clique em **Add file → Upload files**.
3. Arraste o arquivo `.glb` para a página.
4. Clique no botão verde **Commit changes**.

**Pelo GitHub Desktop (se você tiver):**

1. Coloque o arquivo `.glb` dentro da pasta `modelos/` do repositório no seu PC.
2. Abra o GitHub Desktop, escreva uma mensagenzinha (ex.: "modelo do t-rex") e clique em **Commit**.
3. Clique em **Push origin** para enviar.

### 4. Avise a Muse no chat

Manda uma mensagem tipo: *"subi o t-rex.glb na pasta modelos, coloca no jogo"*. A Muse coloca o modelo no Arkon, ajusta tamanho/posição se precisar e te manda a versão nova para testar.

## E o arquivo .blend?

Pode subir o `.blend` junto, na mesma pasta e com o mesmo nome (ex.: `t-rex.blend` e `t-rex.glb`). Ele serve de **backup do seu trabalho**, para você continuar editando depois.

Mas atenção: **quem entra no jogo é o `.glb`**. Se subir só o `.blend`, a Muse vai te pedir para exportar o `.glb` também.

## Dicas para o modelo entrar bonito e leve

- **Tamanho em metros:** pense no tamanho real. Uma pessoa tem uns 1,8 m, um T-Rex uns 4 m de altura e 12 m de comprimento, uma árvore uns 6–10 m. Se errar o tamanho, a Muse ajusta no jogo, mas acertar no Blender ajuda.
- **Modelo no centro (origem):** deixe o modelo no meio da cena, com os pés no chão (altura zero). Assim ele não nasce enterrado nem flutuando no jogo.
- **Aplique escala e rotação:** antes de exportar, selecione o modelo e aperte **Ctrl+A → All Transforms**. Isso evita o modelo entrar torto ou esticado.
- **Poucos polígonos:** o jogo precisa rodar leve. Para um bicho ou objeto, tente ficar abaixo de uns **20 mil triângulos** (o Blender mostra a contagem no canto da tela). Modelo muito pesado deixa o jogo lento.
- **Textura dentro do .glb:** se você pintou ou colocou textura no modelo, o formato `.glb` já leva a textura embutida dentro do arquivo. É só exportar que ela vai junto.
- **Um modelo por arquivo:** um arquivo para o T-Rex, outro para o castelo. Não junte tudo num arquivo só.

## Tamanho máximo do arquivo

- Pelo **site do GitHub**, cada arquivo pode ter até **25 MB**. Um modelo leve em `.glb` costuma ter bem menos que isso, então normalmente não é problema.
- Se o modelo passar disso (textura muito grande, por exemplo), vale diminuir a textura ou avisar a Muse no chat antes, que a gente vê o melhor jeito.
- Existe um negócio chamado **Git LFS**, que serve para guardar arquivos grandes no GitHub. Para os nossos modelos **não precisa** por enquanto: só vale a pena se um dia os arquivos ficarem grandes demais e forem muitos.

## Resumo rapidinho

1. Modela no Blender.
2. Exporta **File → Export → glTF 2.0**, formato **GLB**, com **Apply Transforms** e **+Y Up** ligados.
3. Sobe o `.glb` nesta pasta `modelos/` pelo site do GitHub (**Add file → Upload files**).
4. Avisa a Muse no chat para colocar no jogo. 🦖
