// QUARTO: matriz 20x11. Linhas 0-4 = parede, 5-10 = chão. Cada móvel ocupa um retângulo de células.
import { h, btn, coin, clear, doll, items } from '../core/dom.js'; import { G, toast, stageXY, ask } from '../core/Game.js'; import { FURNITURE, ROOM, WALLS } from '../data/world.js'; import { furniture } from '../render/scenes.js'; import { tabs } from './common.js'; import * as WM from './Windows.js';
const F = id => FURNITURE.find(f => f.id === id);
const camada = f => f.zona === 't' ? 0 : 1;
/** Monta a matriz de ocupação e diz se o móvel cabe em (x,y) sem sobrepor outro da mesma camada. */
export function cabe(moveis, f, x, y, ignora) {
  if (x < 0 || y < 0 || x + f.w > ROOM.cols || y + f.h > ROOM.rows) return false; if (f.zona === 'p' && y + f.h > ROOM.wall) return false; if (f.zona !== 'p' && y + f.h <= ROOM.wall) return false;
  const M = Array.from({ length: ROOM.rows }, () => Array(ROOM.cols).fill(0));
  for (const m of moveis) { if (m === ignora) continue; const o = F(m.id); if (camada(o) !== camada(f)) continue; for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) M[m.y + j][m.x + i] = 1; }
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (M[y + j][x + i]) return false; return true;
}
export function bedroomApp(root, args, win) {
  const s = G.s, q = s.quarto; let C = 48, sel = null, aba = 'meus'; const room = h('div.room'), side = h('div.rside'), sprite = f => furniture(f);
  const img = (f, r, k = C / 16) => { const c = furniture(f, r); c.className = 'px'; c.style.width = c.width * k + 'px'; return c; };
  function draw() {
    C = G.compacto ? 32 : 48; room.style.setProperty('--cel', C + 'px'); const [a, b] = WALLS[q.parede]; clear(room, h('div.wall', { style: { '--a': a, '--b': b } }), h('div.floor'), sel && h('div.gridl')); room.style.height = ROOM.rows * C + 'px';
    for (const m of q.moveis.slice().sort((x, y) => camada(F(x.id)) - camada(F(y.id)) || x.y + F(x.id).h - y.y - F(y.id).h)) {
      const f = F(m.id), e = h('div.movel' + (m === sel ? '.sel' : '') + (camada(f) ? '' : '.tap'), { role: 'button', tabIndex: 0, 'aria-label': f.nome, style: { left: m.x * C - C / 8 + 'px', top: m.y * C - C / 8 + 'px' }, ondblclick: () => m.id === 'pc-rosa' && WM.close('quarto'), onkeydown: v => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[v.key]; if (d) { v.preventDefault(); sel = m; if (cabe(q.moveis, f, m.x + d[0], m.y + d[1], m)) { m.x += d[0]; m.y += d[1]; G.change('quarto'); } draw(); room.querySelector('.sel')?.focus(); } else if (v.key === 'Delete') tirar(m); else if (v.key === 'Enter') { sel = m; draw(); } } }, img(f, m.r));
      e.addEventListener('pointerdown', v => { v.preventDefault(); sel = m; const [x0, y0] = stageXY(v), ox = m.x, oy = m.y; let nx = ox, ny = oy, moved = false; e.setPointerCapture(v.pointerId); room.querySelectorAll('.sel').forEach(z => z.classList.remove('sel')); e.classList.add('sel');
        const mv = w => { const [x, y] = stageXY(w); if (Math.hypot(x - x0, y - y0) > 5) moved = true; nx = Math.round(ox + (x - x0) / C); ny = Math.round(oy + (y - y0) / C); e.style.left = nx * C - C / 8 + 'px'; e.style.top = ny * C - C / 8 + 'px'; e.classList.toggle('bad', !cabe(q.moveis, f, nx, ny, m)); }, up = () => { e.removeEventListener('pointermove', mv); e.removeEventListener('pointerup', up); if (moved) { if (cabe(q.moveis, f, nx, ny, m)) { m.x = nx; m.y = ny; G.change('quarto'); } else toast('Aqui não cabe: espaço ocupado ou lugar errado.', 'bolt', '#ffb52e'); } draw(); drawS(); }; e.addEventListener('pointermove', mv); e.addEventListener('pointerup', up); }); room.append(e);
    }
    room.append(h('div.eu', doll({ char: s.char, look: s.look, items: items(s.modo === 'livre' ? s.livre : s.outfit), pose: s.pose }, 250)));
  }
  const tirar = m => { q.moveis = q.moveis.filter(x => x !== m); sel = null; G.change('quarto'); draw(); drawS(); };
  const por = f => { for (let y = f.zona === 'p' ? 0 : ROOM.wall - 1; y < ROOM.rows; y++) for (let x = 0; x < ROOM.cols; x++) if (cabe(q.moveis, f, x, y)) { sel = { id: f.id, x, y, r: 0 }; q.moveis.push(sel); G.change('quarto'); draw(); drawS(); return; } toast('Não há espaço livre. Guarde algum móvel antes.'); };
  function drawS() {
    const livre = s.modo === 'livre', dono = f => livre || q.donos.includes(f.id), posto = f => q.moveis.some(m => m.id === f.id), l = FURNITURE.filter(f => aba === 'meus' ? dono(f) : !dono(f));
    clear(side, sel ? h('div.selbox', h('b', F(sel.id).nome), h('div.row', btn('Girar', () => { sel.r = sel.r ? 0 : 1; G.change('quarto'); draw(); }, 'small'), btn('Guardar', () => tirar(sel), 'small'), btn('OK', () => { sel = null; draw(); drawS(); }, 'small pink')), sel.id === 'pc-rosa' && btn('Usar o computador (Pink OS)', () => WM.close('quarto'), 'small aqua')) : h('p.note', 'Escolha um móvel para mover, girar ou guardar.', h('span.so-empe', ' Deslize o piso para ver o resto do quarto.')), h('div.row', Object.entries(WALLS).map(([k, [a]]) => h('button.swb' + (q.parede === k ? '.on' : ''), { type: 'button', 'aria-label': 'Parede ' + k, style: { background: a }, onclick: () => { q.parede = k; G.change('quarto'); draw(); drawS(); } }))), tabs([['meus', 'Meus móveis'], ['loja', 'Loja']], aba, k => { aba = k; drawS(); }),
      h('div.flist', l.length ? l.map(f => h('div.furn', h('span.fi', img(f, 0, Math.min(2, 60 / (f.h * 16)))), h('b', f.nome), dono(f) ? posto(f) ? h('span.have', 'No quarto') : btn('Colocar', () => por(f), 'small') : btn(coin(f.preco), async () => { if (s.coins < f.preco) return toast(`Faltam ${f.preco - s.coins} Glam Coins.`, 'bolt', '#ffb52e'); if (!await ask('Comprar móvel?', `${f.nome} por ${f.preco} Glam Coins.`, 'Comprar')) return; s.coins -= f.preco; q.donos.push(f.id); G.change('compra'); por(f); }, 'small pink'))) : h('p.empty', 'Você já tem todos os móveis!')));
  }
  clear(root, h('div.bed', h('div.vista', room), side)); draw(); drawS(); win.on(t => t === 'tela' && draw());
}
