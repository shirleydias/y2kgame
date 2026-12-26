// DADOS DO MUNDO: lojas, níveis, juradas, cenários, conquistas, móveis, mensagens e comunidades.
export const SHOPS = [
  { id: 'pink', nome: 'Pink Princess', estilos: ['barbiecore', 'mcbling'], cor: '#ff4fa8', cor2: '#ffd6ec', fala: 'Bem-vinda, princesa! Tudo aqui brilha, inclusive o caixa.', vend: 'Lola' },
  { id: 'dark', nome: 'Dark Angel', estilos: ['lolita', 'emo', 'rock'], cor: '#8b1e3f', cor2: '#3a2440', fala: 'Entre. As rosas não mordem. As correntes, talvez.', vend: 'Morgana' },
  { id: 'cyber', nome: 'Cyber Girl', estilos: ['y2k', 'aero'], cor: '#22a8e0', cor2: '#d3f4ff', fala: 'Conexão estabelecida. O futuro está em promoção.', vend: 'Pixel' },
  { id: 'berry', nome: 'Strawberry Kiss', estilos: ['kawaii', 'fairy'], cor: '#f0567f', cor2: '#ffe6d9', fala: 'Oi, oi! Hoje a loja está com cheirinho de geleia.', vend: 'Mimi' },
  { id: 'star', nome: 'Star Avenue', estilos: ['street', 'preppy'], cor: '#3f63b8', cor2: '#ffe9a8', fala: 'E aí! Fica à vontade para experimentar tudo.', vend: 'Kika' },
  { id: 'moon', nome: 'Moonlight Boutique', estilos: ['magical'], cor: '#7a5cf0', cor2: '#e6dcff', fala: 'A Lua me contou que você viria.', vend: 'Selene' },
];
/** Cada peça mora na loja do seu estilo principal. */
export const shopOf = item => SHOPS.find(s => s.estilos.includes(item.estilos[0]));

export const LEVELS = [['Fashion Beginner', 0], ['Closet Lover', 100], ['Shopping Girl', 260], ['Trend Hunter', 480], ['Fashionista', 780], ['Style Expert', 1160], ['Fashion Influencer', 1620], ['Runway Star', 2160], ['Style Queen', 2800], ['Fashion Legend', 3600]].map(([nome, xp], i) => ({ n: i + 1, nome, xp }));
export const LEVEL_PERKS = { 2: 'Novos desafios e Strawberry Garden', 3: 'Peças épicas nas lojas e Gothic Cathedral', 4: '5% de desconto em todas as lojas', 5: 'Peças lendárias e capa de revista', 6: 'Moonlight Palace em festa: desafios de gala', 7: '10% de desconto e convite da Fashion Week', 8: 'O prêmio de garota mais estilosa', 9: '15% de desconto', 10: 'Título máximo e aplausos eternos' };

export const JUDGES = [
  { id: 'tiffany', nome: 'Tiffany', bio: 'Glamour, luxo e elegância', cor: '#e8a92e', pesos: { tema: 1.1, cores: .9, compat: 1, criatividade: .7, acessorios: 1.3, orcamento: .8 }, estilos: ['mcbling', 'barbiecore'], attrs: ['glamour', 'elegancia'] },
  { id: 'raven', nome: 'Raven', bio: 'Originalidade e moda alternativa', cor: '#8b1e3f', pesos: { tema: .9, cores: .8, compat: .8, criatividade: 1.9, acessorios: .9, orcamento: .8 }, estilos: ['lolita', 'emo', 'rock'], attrs: ['originalidade', 'criatividade'] },
  { id: 'yumi', nome: 'Yumi', bio: 'Harmonia de cores e tendências', cor: '#e0589a', pesos: { tema: .9, cores: 1.5, compat: 1, criatividade: 1, acessorios: 1.2, orcamento: .7 }, estilos: ['kawaii', 'y2k', 'aero'], attrs: ['conforto', 'criatividade'] },
];
export const STAGES = { pink: 'Pink Runway', strawberry: 'Strawberry Garden', moonlight: 'Moonlight Palace', gothic: 'Gothic Cathedral', cyber: 'Cyber Paradise', malibu: 'Malibu Beach' };

// Conquistas: teste(s, d) recebe o estado e dados derivados.
const own = (s, d, f) => s.inv.map(i => d.byId.get(i)).filter(f).length;
export const ACHIEVEMENTS = [
  ['primeiro-look', 'Primeiro Look', 'Salve seu primeiro look no closet.', 'star', '#ff69b4', 30, s => s.looks.length >= 1],
  ['primeira-compra', 'Minha Primeira Compra', 'Compre uma peça no shopping.', 'heart', '#ff4fa8', 30, s => (s.stats.compras || 0) >= 1],
  ['rainha-rosa', 'Rainha do Rosa', 'Use 4 peças cor-de-rosa ao mesmo tempo.', 'crown', '#ff3d9a', 60, (s, d) => d.outfit.filter(i => i.cor === 'rosa').length >= 4],
  ['sapatos', 'Colecionadora de Sapatos', 'Tenha 8 pares de calçados.', 'star4', '#5ab8ff', 100, (s, d) => own(s, d, i => i.categoria === 'calcados') >= 8],
  ['garota-y2k', 'Garota Y2K', 'Use 4 peças Y2K no mesmo look.', 'butterfly', '#8f5fe0', 60, (s, d) => d.outfit.filter(i => i.estilos.includes('y2k')).length >= 4],
  ['princesa-trevas', 'Princesa das Trevas', 'Use 4 peças Gothic Lolita no mesmo look.', 'rose', '#a81f3c', 80, (s, d) => d.outfit.filter(i => i.estilos.includes('lolita')).length >= 4],
  ['garota-magica', 'Garota Mágica', 'Use 4 peças Magical Girl no mesmo look.', 'moon', '#7a5cf0', 80, (s, d) => d.outfit.filter(i => i.estilos.includes('magical')).length >= 4],
  ['fashion-icon', 'Fashion Icon', 'Tire 75 ou mais em um desafio.', 'star', '#ffb52e', 60, s => (s.stats.melhor || 0) >= 75],
  ['primeira-competicao', 'Primeira Competição', 'Participe de uma competição.', 'bolt', '#22b8d8', 40, s => (s.stats.competicoes || 0) >= 1],
  ['nota-100', 'Nota 100', 'Alcance a nota máxima.', 'crown', '#ffce3a', 300, s => (s.stats.melhor || 0) >= 100],
  ['economica', 'Estilista Econômica', 'Tire 75+ usando peças que somam até 300 Glam Coins.', 'flower', '#5cb86a', 80, s => !!s.stats.economica],
  ['bolsas', 'Colecionadora de Bolsas', 'Tenha 5 bolsas.', 'heart', '#d8263f', 100, (s, d) => own(s, d, i => i.categoria === 'bolsas') >= 5],
  ['passarela', 'Estrela da Passarela', 'Vença 3 competições.', 'star4', '#ff8a3d', 150, s => (s.stats.vitorias || 0) >= 3],
  ['capa', 'Capa de Revista', 'Crie sua capa na Fashion Girl Magazine.', 'bow', '#ff69b4', 100, s => (s.stats.capas || 0) >= 1],
  ['shopping-queen', 'Shopping Queen', 'Gaste 3.000 Glam Coins no shopping.', 'heart', '#e0348b', 150, s => (s.stats.gasto || 0) >= 3000],
  ['fashion-legend', 'Fashion Legend', 'Chegue ao nível 10.', 'crown', '#a55bff', 500, (s, d) => d.nivel >= 10],
  ['garota-2006', 'Garota de 2005', 'Conclua a campanha principal.', 'cherry', '#d8263f', 400, s => !!s.campanhaFim],
  ['cyber-angel', 'Cyber Angel', 'Use 4 peças Frutiger Aero no mesmo look.', 'bubble', '#22b8d8', 80, (s, d) => d.outfit.filter(i => i.estilos.includes('aero')).length >= 4],
  ['combinacoes', 'Mestre das Combinações', 'Tire nota máxima em harmonia de cores em 5 desafios.', 'butterfly', '#ff8cc6', 120, s => (s.stats.harmonia || 0) >= 5],
  ['guarda-roupa', 'Guarda-Roupa dos Sonhos', 'Tenha 60 peças no closet.', 'star', '#c8a2ff', 400, s => s.inv.length >= 60],
].map(([id, nome, desc, icone, cor, premio, teste]) => ({ id, nome, desc, icone, cor, premio, teste }));

// Móveis: [id, nome, desenho, largura, altura (células), preço, zona, cor]. zona p = parede, c = chão, t = tapete (fica por baixo)
export const FURNITURE = [
  ['cama-princesa', 'Cama de princesa', 'cama', 5, 3, 0, 'c', '#ff9fcf'], ['cama-gotica', 'Cama gótica', 'cama', 5, 3, 260, 'c', '#4a2f5a'], ['pc-rosa', 'Computador rosa', 'pc', 3, 3, 0, 'c', '#ff8cc6'],
  ['tapete-rosa', 'Tapete felpudo rosa', 'tapete', 5, 2, 0, 't', '#ffb6d9'], ['tapete-zebra', 'Tapete de zebra', 'tapeteZ', 5, 2, 120, 't', '#ffffff'], ['tapete-lilas', 'Tapete lilás', 'tapete', 4, 2, 70, 't', '#c8a2ff'],
  ['tv', 'Televisão de tubo', 'tv', 2, 2, 140, 'c', '#8a7fa6'], ['dvd', 'Aparelho de DVD', 'dvd', 2, 1, 80, 'c', '#c3c6d4'], ['som', 'Aparelho de som', 'som', 2, 1, 110, 'c', '#c3c6d4'], ['cds', 'Torre de CDs', 'cds', 1, 2, 60, 'c', '#76e4ff'],
  ['espelho', 'Espelho de corpo inteiro', 'espelho', 2, 3, 150, 'c', '#ff69b4'], ['penteadeira', 'Penteadeira', 'penteadeira', 3, 3, 220, 'c', '#ffd3e8'], ['cadeira', 'Cadeira inflável', 'cadeira', 2, 2, 90, 'c', '#c8a2ff'], ['cadeira-aqua', 'Cadeira inflável aqua', 'cadeira', 2, 2, 90, 'c', '#7fdcf5'],
  ['ursao', 'Ursão de pelúcia', 'urso', 2, 2, 100, 'c', '#c99a68'], ['coelhao', 'Coelhão de pelúcia', 'urso', 2, 2, 100, 'c', '#fff0f7'], ['almofada', 'Almofada de coração', 'almofada', 1, 1, 30, 'c', '#ff3d9a'], ['almofada-lilas', 'Almofada lilás', 'almofada', 1, 1, 30, 'c', '#a877ec'],
  ['planta', 'Planta no vaso', 'planta', 1, 2, 45, 'c', '#5cb86a'], ['luminaria', 'Luminária de lava', 'lava', 1, 2, 85, 'c', '#ff69b4'], ['luminaria-azul', 'Luminária de lava azul', 'lava', 1, 2, 85, 'c', '#4fc8f0'], ['celular', 'Celular na base', 'celular', 1, 1, 50, 'c', '#ff62b0'],
  ['cortina', 'Janela com cortinas', 'janela', 4, 3, 0, 'p', '#ffb6d9'], ['cortina-roxa', 'Janela cortina roxa', 'janela', 4, 3, 130, 'p', '#8f5fe0'], ['poster-banda', 'Pôster Glitter Death', 'poster', 2, 2, 40, 'p', '#2b2233', 'skull', '#ff3d9a'], ['poster-lua', 'Pôster Lua', 'poster', 2, 2, 40, 'p', '#3a2f8f', 'moon', '#ffd84a'], ['poster-borboleta', 'Pôster Borboleta', 'poster', 2, 2, 40, 'p', '#c9f3ff', 'butterfly', '#8f5fe0'],
  ['fotos', 'Varal de fotografias', 'fotos', 4, 1, 55, 'p', '#ffffff'], ['globo', 'Globo espelhado', 'globo', 1, 2, 160, 'p', '#cfd4e4'], ['prateleira', 'Prateleira de perfumes', 'prateleira', 3, 1, 75, 'p', '#ffd3e8'], ['relogio', 'Relógio coração', 'relogio', 1, 1, 35, 'p', '#ff69b4'],
].map(([id, nome, des, w, h, preco, zona, cor, motivo, cor2]) => ({ id, nome, des, w, h, preco, zona, cor, motivo, cor2 }));
export const ROOM = { cols: 20, rows: 11, wall: 5, cell: 32 };
export const WALLS = { rosa: ['#ffd3e8', '#ffbfdd'], lilas: ['#e3d2ff', '#d3bcff'], aqua: ['#cdf3fb', '#b3e8f5'], menta: ['#d6f7e4', '#bfeed3'], noite: ['#4a3a6a', '#40315e'] };
export const DEFAULT_ROOM = [['cortina', 8, 0, 0], ['cama-princesa', 1, 6, 0], ['pc-rosa', 16, 5, 0], ['tapete-rosa', 8, 8, 0]].map(([id, x, y, r]) => ({ id, x, y, r }));

export const COMMUNITIES = ['Eu amo rosa', 'Garotas do MSN', 'Viciadas em moda', 'Princesas das trevas', 'Eu amo glitter', 'Emo desde 2005', 'Meu sonho é morar em Malibu', 'Eu coleciono borboletas', 'Fashion Girls', 'Garotas da informática'].map((nome, i) => ({ nome, membros: [48213, 90122, 33870, 12004, 27650, 41999, 73311, 8420, 55012, 6404][i], icone: ['heart', 'butterfly', 'bow', 'rose', 'star4', 'skull', 'flower', 'butterfly', 'crown', 'bolt'][i], cor: ['#ff69b4', '#4fbf6a', '#e0348b', '#8b1e3f', '#ffb52e', '#3a2440', '#f28a3a', '#8f5fe0', '#d9a441', '#22b8d8'][i], topico: ['Qual o tom de rosa que te define?', 'Seu nick mais dramático de todos os tempos', 'Quantas bolsas é bolsa demais?', 'Chá das cinco: o que servir?', 'Como tirar glitter do teclado?', 'Franja: esquerda ou direita?', 'Roteiro: 7 dias de praia', 'Mostre sua presilha preferida', 'Look do dia: poste o seu', 'Layout novo: me ajudem com o HTML'][i] }));

// MENSAGENS: de '*' = amiga aleatória. Efeitos: am(amizade) coins cupom convite trabalho contato
export const MESSAGES = [
  { id: 'm1', nv: 1, de: 0, txt: ['migaaa, vc ligou o pc novo!!', 'preciso de ajuda pra escolher meu look de aula :D'], r: [['me conta tudo!! eu te ajudo', { am: 2, convite: 'volta-as-aulas' }, 'vc é a melhor!! te mandei o convite <3'], ['vai de jeans que nunca erra', { am: 1 }, 'boa, valeu!']] },
  { id: 'm2', nv: 1, de: 1, txt: ['vc viu a coleção nova do shopping??', 'achei um cupom na revista, quer?'], r: [['QUERO!! brigada', { am: 2, cupom: 15 }, 'é seu! 15% na próxima compra :)'], ['guarda pra vc, amiga', { am: 3 }, 'aiin que fofa']] },
  { id: 'm3', nv: 1, de: 2, txt: ['migaaa, vai ter festa hj!!', 'é do pijama, leva pipoca'], r: [['tô dentro!', { am: 2, convite: 'festa-pijama' }, 'uhuuuul'], ['hj não consigo :(', { am: 0 }, 'poxa, fica pra próxima']] },
  { id: 'm4', nv: 1, de: 3, txt: ['oi! a Kika tá procurando alguém pra lanchonete da praça', 'paga direitinho, falei de vc'], r: [['aceito o trampo!', { am: 1, trabalho: 'caixa', contato: 'kika' }, 'arrasou! é só abrir o aplicativo Minijogos'], ['agora não dá', { am: 0 }, 'tranquilo!']] },
  { id: 'm5', nv: 2, de: 4, txt: ['achei um acessório PERFEITO pra vc <3', 'posso te dar de presente?'], r: [['claro!! não acredito', { am: 2, item: 'presilha-borboleta' }, 'olha no seu closet ;)'], ['só se eu te der um tbm', { am: 4, item: 'presilha-borboleta', coins: -20 }, 'fechado! melhor amiga do mundo']] },
  { id: 'm6', nv: 2, de: 5, txt: ['amanhã tem um desfile, vamos???', 'tem prêmio em Glam Coins'], r: [['bora competir!', { am: 2, competir: 1 }, 'te vejo no backstage!!'], ['vou torcer por vc', { am: 2 }, 'ownt <3']] },
  { id: 'm7', nv: 2, de: 'raven', txt: ['Vi seu look no show.', 'Não era previsível. Isso é um elogio.'], r: [['obrigada, Raven!', { am: 2 }, 'Não se acostume.'], ['prever o quê? eu me visto pra mim', { am: 4, coins: 60 }, 'Boa resposta. Paguei seu refrigerante.']] },
  { id: 'm8', nv: 3, de: 0, txt: ['SOCORRO', 'tenho um encontro e nada combina com nada'], r: [['respira, vou montar seu look', { am: 3, trabalho: 'estilista' }, 'corre pro Stylist Emergency!!'], ['usa o vestido florido', { am: 1 }, 'hmm pode ser!']] },
  { id: 'm9', nv: 3, de: 'tiffany', txt: ['Querida, minha festa precisa de brilho.', 'Conto com você?'], r: [['com certeza!', { am: 3, convite: 'quinze-anos' }, 'Maravilhosa. O convite está a caminho.'], ['vou ver minha agenda', { am: 1 }, 'Agenda! Adorei. Muito profissional.']] },
  { id: 'm10', nv: 3, de: 2, txt: ['fizeram uma comunidade só de borboleta kkkk', 'entra láaa'], r: [['entrando agora', { am: 1, coins: 30 }, 'te mandei uma moedinha da sorte'], ['eu que criei hahaha', { am: 2 }, 'MENTIRAAA']] },
  { id: 'm11', nv: 4, de: 'yumi', txt: ['oii! estou estudando paletas de cor', 'rosa + azul-piscina: sim ou não?'], r: [['sim, com prata no meio', { am: 4, cupom: 20 }, 'exatamente!! toma um cupom de 20%'], ['prefiro rosa com preto', { am: 2, coins: 40 }, 'clássico, gostei']] },
  { id: 'm12', nv: 4, de: 1, txt: ['a gente podia ir pra praia nas férias', 'imagina as fotos!!'], r: [['Malibu, lá vamos nós', { am: 2, convite: 'malibu' }, 'já tô fazendo a mala'], ['com protetor 50', { am: 2 }, 'KKKKK sim mãe']] },
  { id: 'm13', nv: 5, de: 3, txt: ['vc tá na boca do povo, sabia?', 'até a banca da esquina perguntou de vc'], r: [['então capricha na legenda', { am: 2, coins: 80 }, 'te passei a comissão dos autógrafos haha'], ['que vergonhaaa', { am: 2 }, 'vergonha nada, orgulho!']] },
  { id: 'm14', nv: 6, de: 'tiffany', txt: ['Haverá um baile de gala.', 'Fotógrafos na calçada. Entendeu a gravidade?'], r: [['nasci pronta', { am: 3, convite: 'gala' }, 'É disso que eu gosto.'], ['posso levar uma amiga?', { am: 3 }, 'Pode levar duas.']] },
  { id: 'm15', nv: 7, de: 4, txt: ['é HOJE que a lista da Fashion Week sai', 'tô atualizando a página sem parar F5 F5 F5'], r: [['qualquer resultado, já valeu', { am: 4, convite: 'fashion-week' }, 'VOCÊ TÁ NA LISTAAAA'], ['F5 F5 F5', { am: 3, convite: 'fashion-week' }, 'SAIU!!! seu nome tá láaa']] },
];
// conversas do dia a dia, repetíveis
export const SMALLTALK = [
  [['oiii tudo bem?', { am: 1 }], ['tudoo e vc? tô ouvindo CD novo', 'melhor agora :D', 'tudo, só com sono da aula']],
  [['qual sua cor preferida essa semana?', { am: 1 }], ['muda todo dia haha hoje é lilás', 'rosa. sempre rosa.', 'azul-piscina, tô sonhando com férias']],
  [['me dá uma dica de look?', { am: 0 }], ['confere as cores recomendadas no convite!', 'três acessórios já fazem muita diferença', 'misturar dois estilos que combinam dá pontos de criatividade', 'peça cara não garante nota: o tema vale mais']],
  [['vamos no shopping sábado?', { am: 1 }], ['SIM! te encontro na fonte', 'só se tiver batata frita', 'levo a câmera digital!!']],
];
export const TESTIMONIALS = ['Miga, vc é luz! Obrigada por sempre salvar meus looks. Amo vc!', 'Pessoa mais estilosa do colégio e nem é metida. Te adoro!', 'Deixando meu depoimento pq vc merece o mundo (e uma bolsa nova).', 'Lembra do dia da fonte do shopping? Melhor dia. Nunca muda!', 'Sem palavras pra vc... mentira, tenho várias: linda, criativa, amiga!', 'Aceita meu depô? Vc é a irmã que eu escolhi.'];
