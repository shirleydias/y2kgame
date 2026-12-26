# Diário de desenvolvimento

## Decisões

- **Sprites originais intactas.** O jogo usa cópias em `public/assets/characters/`. O recorte da cabeça acontece só na memória. As cópias da Cacau e da Carol foram retocadas a pedido; os arquivos em `sprites-v4/` continuam como eram.
- **Corpo modular.** As roupas originais estavam pintadas na sprite. Redesenhar o corpo permitiu que 211 peças servissem nas 7 personagens. O botão "Look original" mostra a sprite como ela é.
- **Roupas por código.** Cada peça é um molde com cor, tecido e estampa. Criar uma roupa custa uma linha.
- **Nota sem sorteio.** O mesmo look no mesmo desafio recebe sempre a mesma nota, e as rivais usam a mesma conta.
- **Modo livre separado.** Usa um look próprio e não paga nem gasta moedas.
- **Efeitos e músicas calculados.** Os sons curtos e as trilhas são sintetizados com a Web Audio API. Um arquivo próprio pode substituir qualquer um deles pelo `manifest.json`.

- **Celular sem outra versão do jogo.** O mesmo código serve para tudo. Em tela pequena, o palco deixa de ser fixo em 1280x720, assume o formato do aparelho e `src/celular.css` rearruma as janelas. O computador continua como era.

## Problemas encontrados e corrigidos

| Problema | Correção |
|---|---|
| Look aleatório tirava 76, fácil demais | Curvas de nota mais exigentes |
| Seleção de personagem quebrava | A Shirley apontava para um estilo que não existia |
| Fashion Messenger abria vazio | Os painéis não eram colocados na janela |
| Preço ilegível nos botões rosa | A moeda passou a herdar a cor do botão |
| Avisos cobriam "Finalizar compra" e o texto do final | Agora aparecem um por vez, na barra de tarefas |
| Página caía às vezes no Salão de Beleza | Desenhos fora da placa de vídeo; detalhes no relatório de testes |
| Mechas escuras não aceitavam tintura | A área do cabelo agora se espalha pelos cachos vizinhos |
| Maquiagem vazava para o nariz, o queixo e o pescoço | Sombra e batom seguem a linha dos cílios e o contorno da boca |
| Mãos sem forma | Redesenhadas com dedos e unhas; os dedos fecham sobre o objeto segurado |
| Textos e letreiros por cima da personagem | Cartões, legendas, letreiros e adesivos ganharam área própria |
| Bubble Gum não terminava se a jogadora continuasse atirando | O tiro trava quando a partida está decidida |
| Riscos verdes no asfalto da corrida | Os trechos da pista usam pixels inteiros |
| O volume ajustado não valia ao reabrir o jogo | Agora ele é aplicado ao entrar na área de trabalho |
| Carol e Dani não apareciam na tela inicial | As 7 personagens aparecem, em duas fileiras |
| Penteados com blocos escuros e cantos retos atrás da cabeça | O cabelo novo é pintado mecha por mecha e segue a silhueta de cada personagem |
| Tintura pintava brincos, orelhas e sobrancelhas, ou deixava cachos sem cor | Essas áreas são marcadas em `characters.js` |
| Cacau aparecia de olhos fechados | Olhos abertos na cópia do jogo, com a forma dos olhos da Dani e íris castanha |
| Carol estava sempre de óculos | Armação removida da cópia do jogo; os óculos do guarda-roupa servem nela |
| Trocar a cor no Salão demorava | As cores das mechas são calculadas uma vez só; montar uma cabeça ficou cerca de 2 vezes mais rápido |
| No celular em pé, metade da tela inicial ficava fora e o botão "Continuar" não respondia | O palco acompanha o formato da tela |
| No celular, a lista de roupas não rolava com o dedo | Deslizar na vertical rola; puxar para o lado leva a peça |
| A etiqueta invisível do refrigerante cobria a cabine de fotos no shopping | A etiqueta não recebe mais cliques |

## Mudança para 2005 e novos minijogos

- Os textos passaram de 2006 para 2005. Alguns ids internos, como `camiseta-2006`, ficaram iguais para não quebrar progressos salvos.
- Memória, organizar o closet, caixa, combinar cores e Glitter Crush saíram. Entraram corrida, dança, lanchonete, bolhas, cobrinha e campo minado.
- Os minijogos saíram de Desafios e viraram um aplicativo, junto com o Stylist Emergency.

## Limitações conhecidas

- Um contorno fino ao lado dos olhos da Carol mantém o tom avermelhado ao tingir.
- Os brincos desenhados nas sprites não saem.
- Nos penteados soltos, um pontilhado leve marca onde a mecha nova encontra o cabelo original.
- Em celulares de 320 px de largura, as legendas menores ficam com cerca de 10 px.
- No celular em pé, o quarto não cabe inteiro na tela: é preciso deslizar o piso.
- O progresso fica em um navegador só; use exportar/importar para levar a outro.
- Amigas, comentários e rivais são simulados. Não há rede.

## Ideias futuras

- Mais poses e uma segunda expressão por personagem.
- Editor de estampas.
- Eventos de datas especiais, como Dia das Bruxas e Natal.
