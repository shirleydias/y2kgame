// Pequenas funções para criar elementos de tela sem repetir código.
import { BMP, makeCanvas, hex2rgb, mix, rgb2hex } from '../render/pixel.js';
import { renderItem, renderDoll } from '../render/doll.js';
import { byId } from '../data/clothing.js';
import { RARITIES } from '../data/styles.js';

/** h('div.classe', {onclick}, filhos...) cria um elemento. Textos entram como texto puro (seguro). */
export function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' ');
  if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) a.startsWith('--') ? e.style.setProperty(a, b) : e.style[a] = b; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat(Infinity).filter(k => k != null && k !== false)); return e;
}
export const clear = (e, ...k) => { e.replaceChildren(...k.flat(Infinity).filter(x => x != null && x !== false)); return e; };
const urls = new Map();
/** Bitmap decorativo como imagem (coração, borboleta, estrela...). */
export function bmpURL(name, c1, c2 = '#ffffff', line = '#4a1550', s = 3) {
  const key = [name, c1, c2, line, s].join(); if (urls.has(key)) return urls.get(key);
  const m = BMP[name], w = m[0].length + 2, H = m.length + 2, c = makeCanvas(w * s, H * s), g = c.getContext('2d'), at = (i, j) => m[j]?.[i] ?? '.', hi = rgb2hex(mix(hex2rgb(c1), [255, 255, 255], .5));
  for (let j = -1; j < H; j++) for (let i = -1; i < w; i++) { const v = at(i, j); let col = v === '.' ? null : v === 'o' ? c2 : i + j < w * .4 ? hi : c1; if (v === '.' && line && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => at(i + p, j + q) !== '.')) col = line; if (col) { g.fillStyle = col; g.fillRect((i + 1) * s, (j + 1) * s, s, s); } }
  const u = c.toDataURL(); urls.set(key, u); return u;
}
export const bmp = (name, c1, size = 24, c2, line) => h('img.px', { src: bmpURL(name, c1, c2, line), alt: '', draggable: false, style: { height: size + 'px' } });
const copy = (src, w, hh = w) => { const c = makeCanvas(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); c.className = 'px'; c.style.width = w + 'px'; c.style.height = hh + 'px'; return c; };
export const thumb = (item, size = 72) => copy(renderItem(item, 96), size);
export const doll = (o, w = 512) => { const c = copy(renderDoll(o), w); c.classList.add('doll'); return c; };
/** Retrato: recorta a cabeça da boneca. */
export function face(o, size = 64, zoom = 200) { const src = renderDoll({ ...o, pose: 'charme' }), c = makeCanvas(zoom, zoom), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 256 - zoom / 2, 6, zoom, zoom, 0, 0, zoom, zoom); c.className = 'px face'; c.style.width = c.style.height = size + 'px'; return c; }
export const coin = n => h('span.coin', h('i'), n.toLocaleString?.('pt-BR') ?? n);
export const btn = (t, f, cls = '', extra = {}) => h('button.btn' + (cls ? '.' + cls : ''), { type: 'button', onclick: f, ...extra }, t);
export const rarityTag = i => h('span.rar.r-' + i.raridade, RARITIES[i.raridade].nome);
export const select = (opts, value, on, label) => { const s = h('select', { 'aria-label': label, onchange: e => on(e.target.value) }, opts.map(([v, t]) => h('option', { value: v }, t))); s.value = value; return s; };
export const items = o => Object.values(o).map(i => byId.get(i)).filter(Boolean);
/** Troca :) <3 :D etc. por emoticons próprios em pixel art. */
const EMO = { '<3': ['heart', '#ff3d9a'], ':D': ['feliz', '#ffd84a'], ':)': ['sorriso', '#ffd84a'], ':(': ['triste', '#8fc8ff'], ';)': ['pisca', '#ffd84a'] };
Object.assign(BMP, { sorriso: ['..#####..', '.#######.', '##o###o##', '##o###o##', '#########', '##o###o##', '###ooo###', '.#######.', '..#####..'], feliz: ['..#####..', '.#######.', '##o###o##', '##o###o##', '#########', '##ooooo##', '###ooo###', '.#######.', '..#####..'], triste: ['..#####..', '.#######.', '##o###o##', '##o###o##', '#########', '###ooo###', '##o###o##', '.#######.', '..#####..'], pisca: ['..#####..', '.#######.', '##o######', '##o##ooo#', '#########', '##o###o##', '###ooo###', '.#######.', '..#####..'] });
export const emoText = t => t.split(/(<3|:D|:\)|:\(|;\))/).map(p => EMO[p] ? bmp(...EMO[p], 18, EMO[p][0] === 'heart' ? '#fff' : '#4a1550') : p);
export const EMOTES = Object.keys(EMO);
