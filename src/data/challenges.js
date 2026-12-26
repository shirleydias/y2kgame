// DESAFIOS: [id, nome, história, local, cenário, orçamento, tempo(s; 0 = livre), estilos, cores, requisitos, prêmio, dificuldade 1-5, nível mínimo]
// Requisitos: 'slot:x' exige uma peça naquele encaixe, 'cat:x' uma categoria, 'cor:x' uma cor, 'estilo:x:n' n peças do estilo, 'raro:n' n peças raras+.
const R = [
  ['volta-as-aulas', 'Primeiro dia de aula em 2005', 'O sinal toca às 7h e o corredor inteiro vai reparar no seu look.', 'Colégio Estrela', 'pink', 400, 0, 'preppy,y2k,street', 'azul,branco,rosa', 'slot:sapato', 120, 1, 1],
  ['encontro-msn', 'Encontro marcado pelo Messenger', 'Vocês trocaram toques de atenção a semana toda. Hoje tem milk-shake!', 'Lanchonete Milky', 'strawberry', 420, 0, 'y2k,kawaii', 'rosa,azul,roxo', 'slot:colar', 130, 1, 1],
  ['shopping-amigas', 'Shopping com as amigas', 'Cinco lojas, uma fatia de pizza e nenhuma pressa.', 'Fashion Shopping', 'pink', 450, 0, 'street,y2k', 'azul,rosa,prata', 'slot:bolsa', 130, 1, 1],
  ['festa-pijama', 'Festa do pijama', 'Pipoca, máscara facial e segredos depois da meia-noite.', 'Quarto da Maisa', 'strawberry', 380, 0, 'kawaii', 'rosa,roxo,branco', '', 130, 1, 1],
  ['show-emo', 'Show de uma banda emo', 'A Glitter Death toca hoje e você conseguiu grade!', 'Clube Subsolo', 'gothic', 520, 180, 'emo,rock', 'preto,rosa,vermelho', 'cor:preto', 170, 2, 2],
  ['princesa-trevas', 'Princesa das trevas', 'Um baile à luz de velas pede renda, veludo e mistério.', 'Mansão Ravenwood', 'gothic', 950, 0, 'lolita', 'preto,vermelho', 'estilo:lolita:3', 240, 3, 3],
  ['mais-popular', 'Garota mais popular da escola', 'A eleição do anuário é hoje. Sorria para a foto.', 'Pátio do colégio', 'pink', 650, 0, 'barbiecore,preppy', 'rosa,branco', 'cor:rosa', 180, 2, 2],
  ['quinze-anos', 'Festa de aniversário de 15 anos', 'A valsa começa às 22h e a mesa de doces às 22h05.', 'Salão Cristal', 'moonlight', 1300, 0, 'barbiecore,magical', 'rosa,branco,prata', 'cat:vestidos', 280, 3, 3],
  ['balada-2000', 'Balada dos anos 2000', 'O DJ prometeu só hits e muita máquina de fumaça.', 'Clube Neon', 'cyber', 800, 0, 'y2k,mcbling', 'prata,rosa,azul', 'slot:brinco', 210, 2, 2],
  ['piquenique', 'Piquenique no jardim', 'Toalha xadrez, morangos e uma brisa gostosa.', 'Jardim das Flores', 'strawberry', 520, 0, 'fairy,kawaii', 'verde,rosa,branco', 'estilo:fairy:2', 170, 2, 2],
  ['formatura', 'Baile de formatura', 'A última dança do ensino médio merece entrada de cinema.', 'Ginásio decorado', 'moonlight', 1500, 0, 'magical,barbiecore', 'azul,prata,rosa', 'cat:vestidos', 320, 4, 5],
  ['garota-magica', 'Garota mágica', 'Um broche brilhou na sua mochila. Hora de se transformar!', 'Torre do Relógio', 'moonlight', 1300, 0, 'magical', 'branco,azul,amarelo', 'slot:mao;estilo:magical:3', 300, 4, 4],
  ['estrela-rock', 'Estrela do rock', 'A baixista faltou. Adivinha quem vai subir no palco?', 'Garagem Hall', 'gothic', 900, 180, 'rock,emo', 'preto,vermelho,amarelo', 'slot:casaco', 240, 3, 3],
  ['reino-encantado', 'Princesa de um reino encantado', 'Os pássaros já estão cantando sua música tema.', 'Castelo de Açúcar', 'moonlight', 1900, 0, 'magical,barbiecore,fairy', 'rosa,branco,amarelo', 'cat:vestidos;slot:cabeca', 380, 4, 6],
  ['festa-piscina', 'Festa na piscina', 'Boia de flamingo, suco de abacaxi e sol das 15h.', 'Casa da Dani', 'malibu', 480, 0, 'y2k,aero', 'ciano,amarelo,branco', 'slot:oculos', 170, 2, 2],
  ['fotos-revista', 'Sessão de fotos para uma revista', 'A Fashion Girl Magazine quer você na página dupla.', 'Estúdio 7', 'pink', 1000, 0, 'mcbling,barbiecore', 'rosa,amarelo,branco', 'raro:2', 270, 3, 4],
  ['primeiro-emprego', 'Entrevista para o primeiro emprego', 'A vaga é na loja dos seus sonhos. Respire fundo.', 'Star Avenue', 'pink', 480, 0, 'preppy', 'azul,branco,preto', 'slot:sapato', 170, 2, 2],
  ['patricinha', 'Patricinha de Beverly Hills', 'Tipo, xadrez amarelo. Tipo, óbvio.', 'Rodeo Drive', 'malibu', 750, 0, 'preppy,barbiecore', 'amarelo,rosa,branco', 'slot:bolsa', 210, 2, 3],
  ['primeiro-encontro', 'Primeiro encontro', 'Cinema às 19h. O filme é o de menos.', 'Cine Lua', 'strawberry', 520, 0, 'kawaii,y2k,barbiecore', 'rosa,vermelho,branco', '', 160, 2, 2],
  ['festival', 'Festival de música', 'Três palcos, dois dias e um copo de plástico colecionável.', 'Campo Aberto', 'malibu', 620, 0, 'fairy,rock,street', 'marrom,laranja,verde', 'slot:sapato', 200, 2, 3],
  ['halloween', 'Festa de Halloween', 'Doces, travessuras e um concurso de fantasias levado a sério.', 'Casa Assombrada', 'gothic', 900, 0, 'lolita,emo,magical', 'preto,laranja,roxo', 'slot:cabeca', 250, 3, 3],
  ['natal-ny', 'Natal em Nova York', 'Neve na Quinta Avenida e vitrines iluminadas.', 'Manhattan', 'moonlight', 1000, 0, 'mcbling,barbiecore,kawaii', 'vermelho,branco', 'cor:vermelho', 270, 3, 4],
  ['paris', 'Viagem para Paris', 'Croissant numa mão, câmera na outra.', 'Rive Gauche', 'pink', 1000, 0, 'preppy,mcbling', 'marrom,branco,preto', 'slot:casaco', 270, 3, 4],
  ['malibu', 'Férias em Malibu', 'Seu sonho das comunidades virou realidade por uma semana.', 'Praia de Malibu', 'malibu', 650, 0, 'barbiecore,y2k,aero', 'rosa,ciano,amarelo', 'slot:oculos', 220, 2, 4],
  ['cyber-girl', 'Cyber Girl', 'O bug do milênio passou. Agora o futuro é seu.', 'Cyber Café 3000', 'cyber', 1100, 180, 'y2k,aero', 'prata,azul,ciano', 'estilo:y2k:3', 290, 3, 4],
  ['rainha-aero', 'Rainha do Frutiger Aero', 'Vidro, água, grama perfeita e um brilho em cada canto.', 'Aqua Dome', 'cyber', 1000, 0, 'aero', 'ciano,azul,verde,branco', 'estilo:aero:3', 290, 3, 5],
  ['gala', 'Festa de gala', 'Leilão beneficente. Os flashes começam na calçada.', 'Teatro Imperial', 'moonlight', 1800, 0, 'mcbling,barbiecore', 'vermelho,amarelo,preto', 'cat:vestidos;slot:brinco', 380, 4, 6],
  ['videoclipe', 'Estrela de um videoclipe', 'Duas coreografias, uma chuva de papel picado e um ventilador enorme.', 'Set 12', 'cyber', 1300, 180, 'mcbling,rock,y2k', 'prata,preto,rosa', 'raro:2', 330, 4, 6],
  ['fashion-week', 'Fashion Week 2005', 'A passarela que você recortava das revistas agora tem o seu nome.', 'Fashion Week', 'pink', 2400, 0, 'barbiecore,mcbling,lolita', 'rosa,preto,prata', 'raro:3;slot:cabeca', 500, 5, 7],
  ['mais-estilosa-2006', 'A garota mais estilosa de 2005', 'O prêmio do ano. Uma vida inteira de recortes levou até aqui.', 'Palácio Fashion', 'moonlight', 2800, 0, 'y2k,barbiecore,magical', 'rosa,prata,roxo', 'raro:3;slot:colar;slot:sapato', 800, 5, 8],
];
const make = ([id, nome, historia, local, cenario, orcamento, tempo, estilos, cores, req, premio, dif, nivel]) => ({ id, nome, historia, local, cenario, orcamento, tempo, estilos: estilos.split(','), cores: cores.split(','), requisitos: req ? req.split(';') : [], premio, dif, nivel });
export const CHALLENGES = R.map(make);
export const challengeById = id => CHALLENGES.find(c => c.id === id);

// CAMPANHA: cada capítulo pede um desafio com nota mínima. O último é a grande Fashion Week.
export const CAMPAIGN = [
  { ch: 'volta-as-aulas', min: 50, titulo: 'Capítulo 1 · Corredor é passarela', intro: 'Agosto de 2005. Caderno novo, computador cor-de-rosa e um sonho: viver de moda. Tudo começa no corredor da escola.', fim: 'Alguém tirou uma foto sua e postou no FashionSpace. Os recados não param!' },
  { ch: 'shopping-amigas', min: 55, titulo: 'Capítulo 2 · Praça de alimentação', intro: 'As amigas te esperam ao lado da fonte. Uma gerente de loja está de olho em quem tem estilo.', fim: 'A gerente da Star Avenue anotou seu contato no verso de uma notinha.' },
  { ch: 'primeiro-emprego', min: 60, titulo: 'Capítulo 3 · Currículo impresso', intro: 'Uma entrevista de verdade! Mostre que você entende de moda antes mesmo de dizer oi.', fim: 'Contratada! Seu crachá tem um adesivo de borboleta.' },
  { ch: 'show-emo', min: 62, titulo: 'Capítulo 4 · Grade do show', intro: 'Raven, uma crítica de moda alternativa, vai estar na plateia. Ela não elogia ninguém.', fim: 'Raven escreveu no blog: "Finalmente alguém interessante".' },
  { ch: 'quinze-anos', min: 65, titulo: 'Capítulo 5 · A valsa', intro: 'Tiffany organiza a festa mais comentada do ano e precisa de alguém que saiba brilhar.', fim: 'Tiffany pediu o telefone da sua costureira. Você disse que é você mesma.' },
  { ch: 'fotos-revista', min: 68, titulo: 'Capítulo 6 · Página dupla', intro: 'A Fashion Girl Magazine ligou. Para o telefone fixo. Sua mãe atendeu.', fim: 'A edição esgotou na banca da esquina.' },
  { ch: 'cyber-girl', min: 70, titulo: 'Capítulo 7 · O futuro chegou', intro: 'Yumi, caçadora de tendências, quer ver o que vem depois de 2005.', fim: '"Isso é daqui a vinte anos", disse Yumi. Ela não errou por muito.' },
  { ch: 'gala', min: 74, titulo: 'Capítulo 8 · Tapete vermelho', intro: 'As três juradas da Fashion Week estarão no mesmo salão. É a sua chance.', fim: 'Um envelope perolado chegou: seu nome está na lista da Fashion Week.' },
  { ch: 'fashion-week', min: 78, titulo: 'Capítulo final · Fashion Week 2005', intro: 'Luzes apagadas, música começando. Do quarto cor-de-rosa para a maior passarela do ano.', fim: '' },
];

/** Gera um desafio aleatório válido. rng é uma função 0..1 (facilita testar). */
export function randomChallenge(level, rng, S, colorAffinity, styleAffinity) {
  const pick = a => a[Math.floor(rng() * a.length)], { STYLE_IDS, COLOR_IDS, STYLES } = S;
  const a = pick(STYLE_IDS), b = pick(STYLE_IDS.filter(s => s !== a && styleAffinity(a, s) >= .6)), c = pick(COLOR_IDS), d = pick(COLOR_IDS.filter(x => x !== c && colorAffinity(c, x) >= .8));
  const onde = pick([['Rooftop do Centro', 'cyber'], ['Praça das Cerejeiras', 'strawberry'], ['Castelo Velho', 'gothic'], ['Calçadão', 'malibu'], ['Salão Lua Cheia', 'moonlight'], ['Estúdio Pink', 'pink']]), dif = Math.min(5, 1 + Math.floor(rng() * (1 + level / 2)));
  const ev = pick(['Festa surpresa', 'Desfile relâmpago', 'Flash mob', 'Vernissage', 'Concurso da rádio', 'Gincana', 'Lançamento de CD', 'Chá da tarde']);
  return { id: 'aleatorio', aleatorio: true, nome: `${ev} ${STYLES[a].nome}`, historia: `O convite chegou em cima da hora: o tema é ${STYLES[a].nome} com um toque de ${STYLES[b].nome}.`, local: onde[0], cenario: onde[1], orcamento: 350 + dif * 200 + Math.floor(rng() * 5) * 50, tempo: rng() < .3 ? 180 : 0, estilos: [a, b], cores: [c, d, 'branco'], requisitos: rng() < .5 ? ['slot:' + pick(['bolsa', 'colar', 'cabeca', 'brinco'])] : [], premio: 90 + dif * 45, dif, nivel: 1 };
}
