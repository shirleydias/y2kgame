# FASHION.EXE: Dress Your World

Jogo de moda e de vestir personagens que se passa em 2005, dentro de um computador cor-de-rosa. Roda no navegador do computador, do celular e do tablet, em português, para uma pessoa e sem internet.

Você escolhe uma das 7 personagens, monta looks com 211 peças, faz compras em 6 lojas, conversa com amigas no Fashion Messenger, decora o quarto, joga minijogos e disputa a Fashion Week 2005.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`).

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o jogo em modo de desenvolvimento |
| `npm run build` | Gera a versão final na pasta `dist/` |
| `npm run preview` | Abre a versão final para conferir |
| `npm test` | Roda os testes das regras do jogo |
| `npm run docs` | Atualiza o catálogo e a lista de desafios |

Abrir o `index.html` com dois cliques **não funciona**: o navegador bloqueia módulos de arquivos locais.

## Como jogar

1. Escolha **Novo jogo** (história) ou **Modo livre** (todas as peças liberadas).
2. Em **Meu Closet**, clique ou toque em uma peça, ou arraste até a personagem. Escolha de novo para tirar.
3. Em **Desafios**, leia o convite: estilos, cores, orçamento e exigências valem pontos.
4. Desfile, veja a nota e as dicas das juradas e tente de novo se quiser.
5. Sem moedas? O aplicativo **Minijogos** paga Glam Coins.

| Minijogo | No computador | No celular |
|---|---|---|
| Pink Racer, corrida de carro | Setas dirigem e aceleram; espaço solta o turbo | Botões na tela |
| Dance Star, máquina de dança | Setas no ritmo | Botões coloridos na tela |
| Lanchonete da Praça | Mouse | Toque |
| Bubble Gum, atirador de bolhas | Mouse, ou setas e espaço | Arraste para mirar e solte para atirar |
| Cobrinha | Setas | Deslize o dedo ou use os botões |
| Campo Minado Rosa | Clique abre; botão direito marca | Toque abre; o botão "Marcar com flor" marca |
| Stylist Emergency, vista uma cliente | Mouse | Toque |

### No celular e no tablet

O jogo funciona com o aparelho em pé ou deitado, e as janelas ocupam a tela toda. No closet, deslize para cima e para baixo para ver as peças; para arrastar uma peça, comece puxando para o lado. No quarto, deslize o piso para ver o resto do cômodo. O botão **Tela cheia** não aparece no iPhone, porque o Safari não oferece esse recurso.

### Como o look é avaliado

| Critério da nota | Pontos |
|---|---:|
| Adequação ao tema | 30 |
| Harmonia de cores | 20 |
| Compatibilidade das peças | 15 |
| Criatividade | 15 |
| Uso de acessórios | 10 |
| Respeito ao orçamento | 10 |

O progresso é salvo sozinho no navegador. Em **Configurações** dá para exportar um arquivo de segurança e importar em outro aparelho.

## Adicionar músicas e sons

A Web Audio API gera músicas e efeitos originais após a primeira interação. Ajuste os dois volumes em **Configurações**. Para substituir uma trilha ou efeito por um arquivo próprio, siga estes passos.

1. Coloque os arquivos (`.mp3` ou `.ogg`) em `public/assets/audio/`.
2. Escreva o nome de cada um em `public/assets/audio/manifest.json`, por exemplo `"musica-menu": "menu.mp3"`. A corrida usa `musica-corrida` e a dança, `musica-danca`. A trilha sintetizada da dança segue o ritmo das setas em cada dificuldade.
3. Para trocar um efeito, faça o mesmo com o nome dele, por exemplo `"sfx-clique": "clique.mp3"`. Os nomes estão em `src/systems/Efeitos.js`.

Com o Vite em execução, rode `node tests/audio.mjs http://localhost:5173/` para verificar as trilhas, os efeitos e os controles de volume no Edge.

Use apenas músicas suas ou com licença que permita o uso.

## Publicar no GitHub Pages

Cada envio para o branch `main` gera a versão final e publica o jogo sozinho, pelo arquivo `.github/workflows/deploy.yml`. Em *Settings > Pages*, a opção *Source* precisa estar em *GitHub Actions*.

Para publicar em outro lugar, rode `npm run build` e envie o conteúdo de `dist/`. O projeto usa caminhos relativos, então funciona em qualquer subpasta.

Antes de publicar, confira se você tem autorização das pessoas que inspiraram as personagens.

## Documentação

- [Arquitetura, e como criar roupas e personagens](docs/ARCHITECTURE.md)
- [Algoritmos explicados para quem está começando](docs/ALGORITHMS.md)
- [Catálogo de roupas](docs/CATALOGO_ROUPAS.md)
- [Lista de desafios](docs/DESAFIOS.md)
- [Relatório de testes](docs/TEST_REPORT.md)
- [Diário de desenvolvimento, limitações e próximas ideias](DEVELOPMENT_LOG.md)

## Créditos

Fontes Lilita One, Baloo 2 e VT323, distribuídas pelo Fontsource com licença aberta (OFL). Lojas, bandas, revista e comunidades são fictícias.
