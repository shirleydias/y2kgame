// BASE DOS JOGOS DE AÇÃO: tela em pixel art, teclado, botões de toque, pausa e laço de animação.
import { h } from '../core/dom.js'; import { makeCanvas } from '../render/pixel.js';
const TECLAS = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', Space: 'acao', ShiftLeft: 'acao' };
export const pausado = root => document.hidden || !root.isConnected || !!root.closest('.min') || !!document.querySelector('.modal');
/** Teclado: chama fn(tecla, apertou). Devolve a função que desliga. */
export function teclado(root, fn) {
  const f = e => { const k = TECLAS[e.code]; if (!k || e.target.matches?.('input,textarea,select') || pausado(root)) return; e.preventDefault(); if (e.target.matches?.('button') && e.type === 'keydown') e.target.blur(); if (e.type === 'keyup' || !e.repeat) fn(k, e.type === 'keydown'); };
  addEventListener('keydown', f); addEventListener('keyup', f); return () => { removeEventListener('keydown', f); removeEventListener('keyup', f); };
}
/** Chama passo(dt) até ~60 vezes por segundo; dt em segundos, limitado para não "pular" após uma travada. */
export function laco(root, passo) { let raf, ant = performance.now(); const f = t => { raf = requestAnimationFrame(f); const dt = Math.min(.05, (t - ant) / 1000); ant = t; if (!pausado(root)) passo(dt); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }
export function tela(w, hh, k = 2) { const c = makeCanvas(w, hh), g = c.getContext('2d'); g.imageSmoothingEnabled = false; c.className = 'px gtela'; c.style.width = w * k + 'px'; c.style.height = hh * k + 'px'; return [c, g]; }
/** Botões para mouse/toque que imitam teclas seguradas. */
export const controles = (lista, fn) => h('div.gctrl', lista.map(([k, t]) => h('button.gbtn.g-' + k, { type: 'button', 'aria-label': t, tabIndex: -1, onpointerdown: e => { e.preventDefault(); fn(k, true); }, onpointerup: () => fn(k, false), onpointerleave: () => fn(k, false), onpointercancel: () => fn(k, false) }, h('i'), h('small', t))));
export const texto = (g, t, x, y, tam, cor = '#fff', al = 'center', borda = '#4a1050') => { g.font = `${tam}px "Lilita One"`; g.textAlign = al; g.lineJoin = 'round'; if (borda) { g.lineWidth = tam / 4; g.strokeStyle = borda; g.strokeText(t, x, y); } g.fillStyle = cor; g.fillText(t, x, y); };
/** Desenha um "mapa de letras": cada letra é uma cor da paleta. */
export function mapa(linhas, pal, k = 1) { const c = makeCanvas(linhas[0].length * k, linhas.length * k), g = c.getContext('2d'); linhas.forEach((l, y) => [...l].forEach((v, x) => { if (pal[v]) { g.fillStyle = pal[v]; g.fillRect(x * k, y * k, k, k); } })); return c; }
