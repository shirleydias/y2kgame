// MINIJOGOS: o fliperama do Pink OS. Os jogos ficam em src/minigames; aqui é só o menu.
import { h, clear } from '../core/dom.js'; import { GAMES, playGame } from '../minigames/index.js';
export function gamesApp(root, args) {
  let kill; const voltar = () => { kill?.(); kill = null; menu(); }, abrir = g => { kill = playGame(root, g, voltar); };
  const cartao = g => h('button.mgcard' + (g.modo ? '.largo' : ''), { type: 'button', style: { '--c': g.cor }, onclick: () => abrir(g) }, g.arte(), h('b', g.nome), h('small', g.desc));
  const menu = () => clear(root, h('div.pad.scroll', h('p.lead', 'Ganhe Glam Coins sem gastar nada. Jogue quantas vezes quiser!'), h('div.mggrid', GAMES.map(cartao))));
  menu(); const g = GAMES.find(x => x.id === args.game); if (g) abrir(g); return () => kill?.();
}
