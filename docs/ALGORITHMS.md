# Algoritmos do FASHION.EXE

Guia para quem está no primeiro semestre: cada conceito da aula, com o lugar em que ele aparece no jogo.

## Variáveis e tipos

O jogo inteiro é um objeto com números (`coins`, `xp`), textos (`nome`), booleanos (`campanhaFim`) e listas (`inv`). Ele nasce em `newState`, em `src/core/GameState.js`.

## Condicionais

`checkout`, em `src/systems/EconomySystem.js`, só vende se todas as condições passarem:

```text
se não há peça nova        -> recusa
se a peça está bloqueada   -> recusa
se total > moedas          -> recusa e diz quanto falta
senão                      -> desconta e entrega
```

O desconto só acontece na última linha. Assim o saldo nunca fica negativo.

## Laços de repetição

- `cartTotal` soma os preços da sacola com um `for`.
- `levelOf` percorre os níveis **de trás para a frente** e para no primeiro que a experiência alcança.
- `livre`, em `Cobrinha.js`, repete com `do...while` até sortear uma casa que não esteja ocupada pela cobra.
- `laco`, em `arcade.js`, é o laço dos jogos de ação: cerca de 60 vezes por segundo, calcula o tempo que passou, atualiza as posições e redesenha a tela.

## Vetores

O inventário é um vetor de ids. `push` adiciona, `includes` verifica se existe e `filter` cria outro vetor só com o que interessa.

A cobrinha é um vetor de casas. Andar é colocar uma cabeça nova no começo (`unshift`) e tirar o rabo do fim (`pop`). Quando ela come, o rabo fica, e por isso ela cresce.

O desfazer/refazer do closet usa vetores como **pilhas**: o último look a entrar é o primeiro a sair.

## Matrizes

| Matriz | Onde | Para que serve |
|---|---|---|
| Estilos 12x12 | `STYLE_MATRIX`, `src/data/styles.js` | Quanto dois estilos combinam, de 0 a 1 |
| Cores 12x12 | `COLOR_MATRIX`, `src/data/styles.js` | Quanto duas cores combinam |
| Quarto 20x11 | `cabe`, `src/ui/Bedroom.js` | 0 = livre, 1 = ocupado |
| Bolhas 15x12 | `m`, `src/minigames/Bolhas.js` | Que cor está em cada casa; `null` = vazia |

Para saber se um móvel cabe, o jogo marca com 1 as casas ocupadas e depois percorre, com dois `for`, as casas do móvel novo. Se achar algum 1, não cabe.

## Funções

Cada função faz uma coisa só. `applyDiscount(valor, d)` recebe um valor e devolve outro, sem mexer em mais nada; é o tipo mais fácil de testar. Toda compra passa por ela, então a sacola e o recibo nunca discordam.

## Busca

- **Linear:** `filterItems` olha peça por peça e testa os filtros. São 211 peças, então é instantâneo.
- **Por chave:** `byId` é um `Map` que acha uma peça pelo id sem percorrer a lista.
- **Por sorteio:** `searchOutfit` cria muitos looks e fica com o de maior nota. É assim que as rivais se vestem.

## Ordenação

`mergeSort`, em `src/systems/InventorySystem.js`, ordena por nome, preço e raridade, e também a classificação das competições:

1. divide a lista ao meio;
2. ordena cada metade, chamando a si mesma (**recursão**);
3. intercala as duas metades, pegando sempre o menor.

Para `n` itens faz cerca de `n x log2(n)` comparações: 211 peças custam por volta de 1.600, contra uns 22.000 pares na bolha.

## Matemática

### Porcentagem

`preço - preço x desconto / 100`, arredondado para baixo. Uma blusa de 48 com 5% de desconto: `48 - 2,4 = 45,6`, então custa 45.

### Média ponderada

Um vestido aparece mais que um brinco, então pesa mais na nota:

```text
média = (valor1 x peso1 + valor2 x peso2 + ...) / (peso1 + peso2 + ...)
```

Veja `mediaP` e a tabela `PESO` em `src/systems/ScoringSystem.js`.

### Combinações

A harmonia compara todas as peças duas a duas, com dois `for` em que o segundo começa em `a + 1`, para não repetir pares. São `n x (n - 1) / 2` pares: um look de 6 peças tem 15.

### Probabilidade

- `rng() < 0.3` é verdadeiro em cerca de 30% das vezes. É assim que o look aleatório decide se põe casaco.
- `shuffle` (Fisher-Yates) embaralha as casas do Campo Minado, com todas as ordens igualmente prováveis. Os chicletes ficam nas primeiras 15.
- `seeded` é um sorteio com semente: a mesma semente repete a mesma sequência. Isso permite testar o que é "aleatório".

### Plano cartesiano

- `stageXY` converte a posição do mouse ou do dedo na tela em posição no palco.
- No quarto, dividir a posição pelo tamanho da célula (48 no computador, 32 no celular) e arredondar encontra a coluna e a linha.
- Em `Bolhas.js`, `cos` e `sin` transformam o ângulo da mira em passos na horizontal e na vertical. Ao bater na parede, o passo horizontal troca de sinal.
- A distância entre dois pontos, `raiz((x2-x1)² + (y2-y1)²)`, diz qual adesivo da foto foi clicado.

### Som

Em `src/systems/Efeitos.js`, uma nota é uma onda com uma frequência. Dobrar a frequência sobe uma oitava: 523 Hz é um dó, 1046 Hz é o dó seguinte. O chiado do turbo é uma lista de números sorteados entre -1 e 1.

## Para ir além

- **Ponto dentro de polígono:** `inside`, em `src/render/head.js`, conta quantos lados uma linha cruza. Ímpar é dentro; par é fora.
- **Busca em largura com fila:** no mesmo arquivo, encontra grupos de pixels vizinhos para limpar o recorte do cabelo.
- **A mesma busca nos jogos:** `grupo`, em `Bolhas.js`, junta as bolhas vizinhas da mesma cor e descobre quais ainda estão presas ao teto. `abrir`, em `CampoMinado.js`, abre a área vazia.
- **Falso 3D:** em `Corrida.js`, a pista é um vetor de trechos. Cada ponto é dividido pela distância até a câmera: quanto mais longe, menor e mais perto do horizonte.
- **Cache:** `memo`, em `src/render/doll.js`, guarda desenhos prontos e descarta o mais antigo.

## Exercícios

1. Mude o peso do sapato em `PESO`. O que acontece com a nota do mesmo look?
2. Crie um desconto de 20% para compras com 5 peças ou mais.
3. Troque `mergeSort` por uma ordenação bolha e conte as comparações.
4. Em `Cobrinha.js`, faça a cobra morrer ao bater na borda em vez de atravessar.
5. Em `CampoMinado.js`, mude `MINAS` e descubra a partir de quantas o jogo perde a graça.
