// GERENCIADOR DE JANELAS do Pink OS: abrir, focar, arrastar, minimizar e fechar.
import { h, clear } from '../core/dom.js';
import { G, stageXY } from '../core/Game.js';
import { audio } from '../systems/AudioManager.js';
function ambiente() {
  const ativa = [...windows.values()].filter(w => !w.el.classList.contains('min') && ['closet','shopping','quarto','jogos'].includes(w.id))
    .sort((a,b) => b.el.style.zIndex - a.el.style.zIndex)[0];
  audio.definirAmbiente(ativa?.id || 'menu');
}
let z = 10; export const windows = new Map();
let layer, bar; export const mount = (l, b) => { layer = l; bar = b; windows.clear(); };
const refresh = () => bar && clear(bar, [...windows.values()].map(w => h('button.task' + (w.el.classList.contains('min') ? '' : '.on'), { type: 'button', onclick: () => w.el.classList.contains('min') || w.el.style.zIndex != z ? focus(w.id) : minimize(w.id) }, w.icon?.(), h('span', w.title))));
export function focus(id) { const w = windows.get(id); if (!w) return; w.el.classList.remove('min'); w.el.style.zIndex = ++z; for (const o of windows.values()) o.el.classList.toggle('front', o === w); refresh(); ambiente(); }
export function minimize(id) { windows.get(id)?.el.classList.add('min'); refresh(); audio.sfx('fechar'); ambiente(); }
export function close(id) { const w = windows.get(id); if (!w) return; w.cleanup?.(); w.off?.(); w.el.remove(); windows.delete(id); refresh(); audio.sfx('fechar'); ambiente(); }
export const closeAll = () => [...windows.keys()].forEach(close);
/** app = {id,title,icon,w,h,render(corpo, args, win)}. render pode devolver uma função de limpeza. */
export function open(app, args) {
  if (windows.has(app.id)) { if (args === undefined) return focus(app.id); close(app.id); }
  const n = windows.size % 5, W = app.w || 1180, H = app.h || 640, body = h('div.wbody'), title = h('b', app.title);
  const el = h('section.win.app-' + app.id, { role: 'dialog', 'aria-label': app.title, style: { width: W + 'px', height: H + 'px', left: Math.min(1280 - W, Math.max(0, (1280 - W) / 2 + (W < 1100 ? n * 18 : 0))) + 'px', top: Math.max(0, (676 - H) / 2 + (H < 600 ? n * 12 : 0)) + 'px' }, onpointerdown: () => el.style.zIndex != z && focus(app.id) },
    h('div.bar', app.icon?.(), title, h('span.grow'), h('button.wb', { type: 'button', 'aria-label': 'Minimizar', onclick: () => minimize(app.id) }, h('i.mi')), h('button.wb.x', { type: 'button', 'aria-label': 'Fechar', onclick: () => close(app.id) }, h('i.cl'))), body);
  const w = { id: app.id, title: app.title, icon: app.icon, el, body, setTitle: t => { title.textContent = t; }, close: () => close(app.id), on: f => { w.off = G.on(f); } }; windows.set(app.id, w); layer.append(el);
  const head = el.firstChild; head.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const [x, y] = stageXY(e), l = el.offsetLeft, t = el.offsetTop; head.setPointerCapture(e.pointerId); const mv = v => { const [a, b] = stageXY(v); el.style.left = Math.max(120 - W, Math.min(1160, l + a - x)) + 'px'; el.style.top = Math.max(0, Math.min(640, t + b - y)) + 'px'; }, up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); }; head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up); });
  audio.sfx('janela');
  w.cleanup = app.render(body, args || {}, w); focus(app.id); return w;
}
