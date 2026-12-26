// PROVADOR: usado no closet, nos desafios, nas competições e pela cliente do Stylist Emergency.
import { h, btn, bmp, thumb, doll, coin, clear, select, rarityTag } from '../core/dom.js';
import { G, toast, modal, ask, stageXY, stage } from '../core/Game.js';
import { sceneView } from './SceneView.js'; import { byId } from '../data/clothing.js'; import { CATEGORIES, ATTRS } from '../fashion/ClothingItem.js'; import { STYLES, COLORS } from '../data/styles.js';
import { equip, unequip, toggle, filterItems, randomOutfit, itemsOf } from '../systems/InventorySystem.js'; import { POSE_NAMES } from '../render/body.js'; import { checkReq, describeReq, outfitPrice } from '../systems/ScoringSystem.js'; import { audio } from '../systems/AudioManager.js';

/** o = {char, look, list(), outfit, onChange(outfit), pose, onPose, inicial, desafio, onDone(outfit), extras[]} */
export function dressUp(root, o) {
  let outfit = { ...o.outfit }, past = [], future = [], original = false, pose = o.pose || 'charme', timer; const f = { cat: '', estilo: '', cor: '', texto: '', fav: false, ordem: 'nome' }, ch = o.desafio;
  const sv = sceneView('closet', 560, 594), hold = h('div.dhold'), worn = h('div.worn'), grid = h('div.cgrid'), info = h('div.cinfo'), count = h('small'), brief = h('div.brief'), relogio = h('b.timer');
  const commit = (novo, slot) => { past.push(outfit); if (past.length > 60) past.shift(); future = []; outfit = novo; original = false; audio.vestir(slot); upd(); };
  const step = (a, b) => { if (!a.length) return; b.push(outfit); outfit = a.pop(); upd(); };
  const upd = () => { o.onChange?.(outfit); draw(); marks(); };
  const state = () => ({ char: o.char, look: o.look, items: itemsOf(outfit), pose });
  function draw() {
    clear(hold, doll({ ...state(), original }, 510)); clear(worn, itemsOf(outfit).map(i => h('button.chip', { type: 'button', title: 'Remover ' + i.nome, 'aria-label': 'Remover ' + i.nome, onclick: () => commit(unequip(outfit, i.slot), i.slot) }, thumb(i, 40), h('i.rx'))));
    undo.disabled = !past.length; redo.disabled = !future.length; origB.textContent = original ? 'Ver look montado' : 'Look original'; if (ch) drawBrief();
  }
  function drawBrief() { const it = itemsOf(outfit), p = outfitPrice(it); clear(brief, h('div', h('b', ch.nome), h('span.styles', ch.estilos.map(e => h('span.tag', { style: { '--c': STYLES[e].cor } }, STYLES[e].nome)), ch.cores.map(c => h('i.sw', { title: c, style: { background: COLORS[c] } })))), h('div.reqs', ch.requisitos.map(r => h('span.req' + (checkReq(r, it) ? '.ok' : ''), describeReq(r))), h('span.req' + (p <= ch.orcamento ? '.ok' : '.bad'), `Orçamento ${p}/${ch.orcamento}`))); }
  // ---- cartões do catálogo (com clique e arrastar) ----
  const cards = new Map();
  function card(i) {
    const fav = h('button.fav', { type: 'button', 'aria-label': 'Favoritar ' + i.nome, onclick: e => { e.stopPropagation(); const k = G.s.fav.indexOf(i.id); k < 0 ? G.s.fav.push(i.id) : G.s.fav.splice(k, 1); G.change('fav'); marks(); } });
    const c = h('div.card.r-' + i.raridade, { role: 'button', tabIndex: 0, 'aria-label': i.nome, onkeydown: e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); commit(toggle(outfit, i.id), i.slot); } }, onmouseenter: () => showInfo(i), onfocus: () => showInfo(i) }, thumb(i, 78), h('span.cn', i.nome), h('span.cp', coin(i.preco)), fav);
    let g = null; c.addEventListener('touchmove', e => { if (g && e.cancelable) e.preventDefault(); }, { passive: false }); // com o dedo, puxar para o lado leva a peça; para cima ou para baixo, rola a lista
    c.addEventListener('pointerdown', e => {
      if (e.target === fav || e.button) return; const [x0, y0] = stageXY(e); let rola = false; g = null; c.setPointerCapture(e.pointerId);
      const mv = v => { const [x, y] = stageXY(v); if (!g && !rola && Math.hypot(x - x0, y - y0) > 8) { if (e.pointerType === 'touch' && Math.abs(y - y0) >= Math.abs(x - x0)) { rola = true; return; } g = thumb(i, 130); g.classList.add('ghost'); stage().append(g); hold.classList.add('drop'); } if (g) { g.style.left = x - 65 + 'px'; g.style.top = y - 65 + 'px'; } };
      const end = v => { c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', end); c.removeEventListener('pointercancel', end); hold.classList.remove('drop'); if (g) { g.remove(); g = null; const r = hold.getBoundingClientRect(); if (v.type === 'pointerup' && v.clientX > r.left && v.clientX < r.right && v.clientY > r.top && v.clientY < r.bottom) commit(equip(outfit, i.id), i.slot); } else if (v.type === 'pointerup' && !rola) commit(toggle(outfit, i.id), i.slot); };
      c.addEventListener('pointermove', mv); c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    }); return c;
  }
  const marks = () => { for (const [id, c] of cards) { c.classList.toggle('on', outfit[byId.get(id).slot] === id); c.classList.toggle('isfav', G.s.fav.includes(id)); } };
  function list() { const l = filterItems(o.list(), { ...f, favs: G.s.fav }); cards.clear(); count.textContent = l.length + ' peças'; clear(grid, l.length ? l.map(i => { const c = card(i); cards.set(i.id, c); return c; }) : h('p.empty', o.list().length ? 'Nenhuma peça com esses filtros. Tente limpar a busca ou visite o shopping!' : 'Nada por aqui ainda.')); grid.scrollTop = 0; marks(); }
  function showInfo(i) { clear(info, h('div', h('b', i.nome), rarityTag(i), i.estilos.map(e => h('span.tag', { style: { '--c': STYLES[e].cor } }, STYLES[e].nome))), h('p', i.descricao), h('div.attrs', ATTRS.map(a => h('span', { elegancia: 'Elegância', criatividade: 'Criatividade', glamour: 'Glamour', conforto: 'Conforto', originalidade: 'Originalidade' }[a], h('i', h('u', { style: { width: i[a] * 10 + '%' } })))))); }
  const undo = btn('Desfazer', () => step(past, future), 'small'), redo = btn('Refazer', () => step(future, past), 'small'), origB = btn('Look original', () => { original = !original; draw(); }, 'small');
  const full = () => { const m = h('div.fullview', { role: 'dialog', tabIndex: -1, onclick: () => m.remove(), onkeydown: e => e.key === 'Escape' && m.remove() }, sceneView('pink', 1280, 720).el, doll({ ...state(), original }, 710), h('p', 'Clique para fechar')); stage().append(m); m.focus(); };
  const tabs = h('div.ctabs', [['', 'Tudo'], ...Object.entries(CATEGORIES)].map(([k, t]) => h('button' + (k === '' ? '.on' : ''), { type: 'button', onclick: e => { f.cat = k; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); list(); } }, t)));
  const favB = btn('Favoritas', () => { f.fav = !f.fav; favB.classList.toggle('on', f.fav); list(); }, 'small');
  clear(root, h('div.closet', h('div.cleft', sv.el, ch && h('div.briefbox', brief, relogio), hold, worn, h('div.dtools', undo, redo, btn('Surpresa!', () => { const l = o.list(); if (l.length) commit(randomOutfit(l, Math.random, ch ? i => i.estilos.some(e => ch.estilos.includes(e)) : null)); }, 'small'), o.inicial && btn('Visual inicial', () => commit({ ...o.inicial }), 'small'), btn('Limpar', () => commit({}), 'small'), origB, btn('Ampliar', full, 'small'), select(Object.entries(POSE_NAMES), pose, v => { pose = v; o.onPose?.(v); draw(); }, 'Pose'))),
    h('div.cright', tabs, h('div.filters', h('input.field', { type: 'search', placeholder: 'Buscar peça...', 'aria-label': 'Buscar peça', oninput: e => { f.texto = e.target.value.trim(); list(); } }), select([['', 'Todos os estilos'], ...Object.entries(STYLES).map(([k, v]) => [k, v.nome])], '', v => { f.estilo = v; list(); }, 'Estilo'), select([['', 'Todas as cores'], ...Object.keys(COLORS).map(c => [c, c[0].toUpperCase() + c.slice(1)])], '', v => { f.cor = v; list(); }, 'Cor'), select([['nome', 'A-Z'], ['preco', 'Menor preço'], ['precoDesc', 'Maior preço'], ['raridade', 'Raridade']], 'nome', v => { f.ordem = v; list(); }, 'Ordenar'), favB, count), grid, info, h('div.cfoot', o.extras?.map(([t, fn, c]) => btn(t, () => fn(outfit, pose, v => commit(v)), c || '')), ch && btn(o.doneLabel || 'Ir para a passarela!', async () => { const it = itemsOf(outfit); if (!it.length) return toast('Vista alguma peça primeiro!'); const comp = outfit.vestido || (outfit.blusa && outfit.baixo); if ((!comp || !outfit.sapato) && !await ask('Look incompleto', !comp ? 'Falta a parte de cima ou de baixo. Desfilar assim mesmo?' : 'Você está sem sapatos. Desfilar assim mesmo?', 'Desfilar', 'Voltar')) return; done(); }, 'pink big')))));
  let fim = false; const done = () => { if (fim) return; fim = true; clearInterval(timer); o.onDone(outfit, pose); };
  if (ch?.tempo && G.s.config.tempo) { let t = ch.tempo; const show = () => { relogio.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; relogio.classList.toggle('hurry', t <= 20); }; show(); timer = setInterval(() => { if (root.closest('.min') || document.querySelector('.modal')) return; t--; show(); if (t <= 0) { toast('O tempo acabou! Hora de desfilar.', 'bolt', '#ffb52e'); done(); } }, 1000); }
  const first = itemsOf(outfit)[0] || o.list()[0]; if (first) showInfo(first); draw(); list();
  return () => { clearInterval(timer); sv.stop(); };
}
