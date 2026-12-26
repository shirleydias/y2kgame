# Relatório de testes

Data: 26/12/2026. Ambiente: Windows 11, Microsoft Edge em 1280x720, Node 26.

## Como repetir

```bash
npm test
npm run dev -- --port 5199
node tests/e2e.mjs inicio
```

Os grupos do teste de navegador são `inicio`, `loja`, `desafio`, `social`, `estudio`, `jogos`, `jogos2`, `jogos3`, `final`, `botoes1`, `botoes2`, `botoes3`, `empe` e `deitado`. Rode no máximo três ao mesmo tempo.

Para rodar um grupo em um celular simulado, acrescente o tamanho da tela: `node tests/e2e.mjs desafio --celular=390x760`.

## Resultados

| Teste | O que confere | Resultado |
|---|---|---|
| Regras (17 testes) | Catálogo, economia, nota, desafios, campanha, salvamento, progresso salvo antes da mudança para 2005 | Passou |
| Regras dos minijogos (6 testes) | Robôs jogam sem tela: corrida, dança, bolhas, cobrinha, campo minado, lanchonete | Passou |
| `inicio` | Seleção, closet, arrastar, desfazer, filtros, janelas, recarregar a página | Passou |
| `loja` | Seis lojas, desconto, saldo insuficiente, item repetido, móveis | Passou |
| `desafio` | Desafio completo, juradas, recompensa, 30 desafios, competição | Passou |
| `social` | Messenger, FashionSpace, conquistas, modo livre, exportar e importar | Passou |
| `estudio` | Salão, foto, adesivo, moldura, três exportações em PNG, revista | Passou |
| `jogos` a `jogos3` | Um robô joga cada um dos seis minijogos no navegador até vencer e receber as moedas, e completa o modo Estilista | Passou |
| `final` | Último capítulo e cena final | Passou |
| `botoes1` a `botoes3` | Clica nos botões de cada aplicativo e procura os que não fazem nada | 194 cliques, nenhum botão morto |
| `empe` e `deitado` | Celular simulado, só com toques: vestir, arrastar, rolar, girar a tela, teclado aberto, comprar, mover móvel, conversar, adesivos e os seis minijogos. Confere se algum botão fica fora da tela, coberto ou pequeno demais | Passou |
| `node tests/som.mjs` | Mede volume e duração dos 27 efeitos e confere, no jogo, se um clique produz sinal, se o motor da corrida se cala na pausa e se o volume zero silencia | 39 de 40; veja a rodada dos cabelos |
| `node tests/cabelos.mjs` | Desenha os 8 penteados nas 7 personagens para conferência a olho. Vistos em cor natural, loiro e lilás; azul em três personagens | Conferido |
| Memória | Abre e fecha 12 aplicativos 25 vezes e cada minijogo 15 vezes | Sem vazamento |
| Versão final (`dist/`) | `loja`, `social`, `estudio`, `jogos` e `jogos3` | Passou |

Nenhum erro apareceu no console nos testes aprovados. As telas principais, as 7 personagens com roupas variadas e três cores de cabelo também foram conferidas a olho, por capturas de tela.

## Queda da página: investigada, causa não provada

Durante os testes, a página caiu em 5 de 10 execuções do grupo `botoes3`, quase sempre no Salão de Beleza e com vários navegadores abertos.

- **O que foi medido:** não há vazamento. Porém o Salão levava a memória de vídeo de cerca de 500 para 950 MB.
- **O que mudou:** os desenhos passaram a usar memória comum em vez da placa de vídeo. O pico de vídeo caiu para cerca de 630 MB.
- **Depois da mudança:** 9 execuções seguidas sem queda, nas mesmas condições.

A melhora é clara, mas a queda era intermitente e a causa exata não foi confirmada. Se acontecer de novo, comece pelo Salão. O teste `node tests/estresse.mjs salao 40` mede a memória clicando sem parar.

## Rodada dos cabelos e rostos

Depois de refazer os cabelos, abrir os olhos da Cacau e tirar os óculos da Carol, foram repetidos os 23 testes de regras, os 12 grupos do navegador, a memória (Salão, closet, Messenger e minijogos) e, na versão final, `loja`, `estudio` e `jogos3`. Todos passaram.

- **Estresse do Salão:** 109 cliques em 39 segundos sem queda; o pico da memória de vídeo foi de 591 MB.
- **Falha aberta:** em `tests/som.mjs`, 39 de 40 verificações passaram. O efeito `hover` mede 0,03 de pico, no limite mínimo do teste. Ele foi suavizado em outra mudança, feita ao mesmo tempo que esta.

## Rodada do celular

O jogo ganhou um formato para celular e tablet, em pé e deitado. Tudo foi conferido no Edge simulando um aparelho de toque.

- **Tamanhos vistos em capturas de tela:** 320x568, 390x760, 844x340, 820x1180, 1024x768 e 1180x820.
- **Robôs em 390x760:** `desafio`, `social`, `final`, `jogos` a `jogos3` e `botoes1` a `botoes3` passaram. Em 844x340 passaram `desafio`, `social` e `botoes1` a `botoes3`.
- **Computador:** 19 telas comparadas ponto a ponto com a versão anterior. Só mudou o texto do aviso do quarto.
- **Versão final em uma subpasta, como no GitHub Pages:** `empe`, `deitado`, `inicio`, `loja`, `desafio`, `social`, `estudio` e `jogos` passaram.
- **Memória:** closet, quarto, Messenger, shopping, álbum e perfil abertos e fechados 25 vezes, sem vazamento.
- **Menores alvos de toque:** as casas do Campo Minado com o celular deitado, com cerca de 25 px.

## O que não foi testado

- Um celular ou tablet de verdade. A simulação não reproduz o Safari do iPhone, a velocidade do aparelho nem o teclado real.
- Firefox e Safari.
- O som ouvido por uma pessoa: os testes medem o sinal, mas não julgam se ele agrada. O mesmo vale para as músicas.
- Campanha inteira jogada na tela: o primeiro e o último capítulo foram jogados no navegador; os demais, só pelas regras.
- Dificuldade dos minijogos com pessoas. Os robôs vencem, mas têm reflexo perfeito: na corrida, o robô que dirige bem chegou sempre em primeiro e o que só acelera, sempre em último.
- Dance Star e Lanchonete na versão final (`dist/`): foram jogados só no servidor de desenvolvimento.
- Todas as combinações de roupas: a conferência visual foi por amostra.
- Partes de cada botão repetido: o robô clica em um exemplar de cada tipo de cartão.
