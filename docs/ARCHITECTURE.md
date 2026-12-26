# Arquitetura

JavaScript puro (módulos ES), Canvas 2D e CSS, sem framework. O Vite só serve e empacota os arquivos.

## Pastas

| Pasta | Responsabilidade |
|---|---|
| `src/core` | Estado do jogo, criação de elementos, palco (1280x720 no computador), avisos e caixas de diálogo |
| `src/data` | Dados sem lógica: personagens, roupas, estilos, desafios, lojas, móveis, mensagens |
| `src/fashion` | Transforma uma linha do catálogo em uma peça completa |
| `src/systems` | Regras: economia, nota, desafios, progressão, conquistas, mensagens, salvamento, áudio |
| `src/render` | Desenho em pixel art: corpo, cabeça, roupas, cenários e móveis |
| `src/scenes` | Telas cheias: carregamento, título, seleção, área de trabalho, desfile |
| `src/ui` | Janelas e aplicativos do Pink OS |
| `src/minigames` | Um arquivo por minijogo; `arcade.js` tem o laço, o teclado e a tela que eles dividem |

As regras em `systems` não mexem na tela. Por isso podem ser testadas no Node, sem navegador.

## Como os dados circulam

1. Um botão chama uma regra, por exemplo `checkout(G.s, carrinho)`.
2. A regra altera o estado `G.s`.
3. `G.change()` avisa as janelas abertas, confere conquistas e agenda o salvamento.
4. As janelas se redesenham.

O estado fica no `localStorage` (chave `fashion.exe/save`). As fotos ficam no IndexedDB, que aceita arquivos maiores.

## Computador e celular

`fit()`, em `src/core/Game.js`, decide o formato do palco sempre que a tela muda:

- **Computador:** palco de 1280x720, que só aumenta ou diminui.
- **Celular e tablet:** o palco ganha a classe `.cel`, mais `.empe` ou `.deitado`, e preenche a tela. Em pé ele tem pelo menos 420 px de largura; deitado, pelo menos 400 px de altura.

O visual do computador está em `src/style.css` e os ajustes de tela pequena, em `src/celular.css`. Ao criar uma janela, confira os três formatos. `G.compacto` diz ao código se o palco está no modo celular. Os textos `.so-mouse` e `.so-toque` aparecem conforme o aparelho.

## Como a personagem é desenhada

`src/render/doll.js` empilha camadas em ordem de profundidade (`z`), como uma boneca de papel: cabelo de trás, corpo com base vestida, meias, sapatos, roupas, braços, cabeça e acessórios.

A cabeça é recortada da sprite só na memória, em `src/render/head.js`, que separa cada pixel em rosto ou cabelo. As mechas novas dos penteados são pintadas por `src/render/hair.js`: cada mecha é um caminho com largura, luz e ondulação. O corpo é redesenhado em módulos para que a mesma roupa sirva em todas.

Os PNGs originais ficam em `sprites-v4/` e nunca mudam. O jogo usa as cópias de `public/assets/characters/`. As da Cacau (olhos abertos) e da Carol (sem óculos) foram retocadas por `node scripts/retocar-rostos.mjs`, que parte sempre dos originais.

## Criar uma roupa

Adicione uma linha em `ROWS`, em `src/data/clothing.js`:

```js
['tee-lua', 'Tee Lua Nova', 'blusa', { manga: 'curta', motivo: 'moon' }, ['#3a4f9a', '#ffe066'], 'street,y2k', 'comum', 'Para noites de céu limpo.', 44],
```

Ordem dos campos: id único, nome, molde, parâmetros do molde, materiais, estilos, raridade, descrição e preço.

- **Moldes:** `blusa calca saia vestido casaco meia sapato bolsa oculos colar pulseira cinto brinco cabeca mao asas efeito`
- **Material:** `"cor|acabamento|estampa|cor2|cor3"`, por exemplo `"#ffffff||listras|#ff3d9a"`
- **Preço por raridade:** a faixa permitida está em `RARITIES`, em `src/data/styles.js`

Miniatura, loja, filtros e nota são calculados sozinhos. Rode `npm test` (confere ids repetidos e preços) e `npm run docs`.

## Criar uma personagem

1. Coloque um PNG quadrado de fundo transparente em `public/assets/characters/`.
2. Copie um bloco de `src/data/characters.js` e troque o `id` pelo nome do arquivo.
3. Ajuste as coordenadas, sempre em **pixel da imagem de 512x512 dividido por 2**:
   - `neck`, `chin`: centro do pescoço e altura do queixo;
   - `eyes`, `mouth`, `ears`, `top`: onde encaixar óculos, batom, brincos e chapéus;
   - `body`: polígono em volta do corpo original, para separá-lo do cabelo;
   - `hair`, `hairLen`, `hairW`: tipo, comprimento e largura do cabelo;
   - opcionais, para a tintura não errar: `orelhas`, `joias` e `sobrancelhas` marcam retângulos que não são cabelo; `cacho` (retângulo) e `franja` (polígono) marcam cabelo que passa perto do rosto.
4. Com `npm run dev` ligado, abra `/inspect.html` para ver o encaixe e ajuste até ficar bom.
5. Confira os oito penteados com `node tests/cabelos.mjs saida.png azul` (o servidor precisa estar na porta 5199). Cores fortes mostram melhor os erros.

O `id` do estilo favorito precisa existir em `STYLES`.

## Criar um aplicativo ou minijogo

- **Aplicativo:** escreva `render(root, args, win)` e adicione em `src/ui/apps.js` e na lista de ícones de `src/scenes/DesktopScene.js`. Se usar cronômetro, devolva uma função que o desligue.
- **Minijogo:** escreva `jogo(root, api)` e adicione em `src/minigames/index.js`. Use `api.hud()` para o placar e `api.end()` para encerrar e pagar. Deixe as regras em funções sem desenho, como `passoCobra`: assim `tests/jogos.test.js` joga sem abrir a tela.
