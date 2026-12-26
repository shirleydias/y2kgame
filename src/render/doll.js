// PAPER DOLL: junta corpo, cabeça e roupas em ordem de profundidade (z).
import { N, Layer, makeCanvas } from './pixel.js';
import { drawBody } from './body.js';
import { buildHead, originalImage } from './head.js';
import { TEMPLATES, Z } from './garments.js';
import { charById } from '../data/characters.js';

// Caches (memória): evitam redesenhar a mesma peça. Map mantém ordem => descarte do mais antigo.
const memo = (max, f) => { const c = new Map(); return (key, ...a) => { if (c.has(key)) { const v = c.get(key); c.delete(key); c.set(key, v); return v; } const v = f(...a); c.set(key, v); if (c.size > max) c.delete(c.keys().next().value); return v; }; };
const headOf = memo(24, buildHead), bodyOf = memo(24, drawBody);
const itemOf = memo(260, (item, pose, head) => {
  const layers = new Map(), put = z => { if (!layers.has(z)) { const l = new Layer(); l.first = item.mats[0]; layers.set(z, l); } return layers.get(z); };
  TEMPLATES[item.molde](put, item.p, item.mats, { pose, head });
  return [...layers].map(([z, l]) => ({ z, c: l.toCanvas() }));
});
const HEADY = new Set(['brinco', 'oculos', 'cabeca', 'mao']);
const lookKey = l => JSON.stringify(l || {});

export function autoPose(items, pose = 'charme') { return items.some(i => i.molde === 'mao') && !['segura', 'brilha'].includes(pose) ? 'segura' : (pose === 'brilha' && items.some(i => i.molde === 'mao')) ? 'segura' : pose; }

/** Desenha a boneca completa em um canvas 512x512 (fundo transparente). */
export function renderDoll({ char, look = {}, items = [], pose = 'charme', original = false }) {
  const ch = charById(char), out = makeCanvas(512, 512), g = out.getContext('2d'); g.imageSmoothingEnabled = false;
  if (original) { g.drawImage(originalImage(char), 0, 0, 512, 512); return out; }
  const trocarBrinco = !!ch.joias && items.some(i => i.slot === 'brinco');
  const head = headOf(char + lookKey(look) + (trocarBrinco ? ':brinco' : ''), ch, look, trocarBrinco);
  const ps = autoPose(items, pose), info = { ...head.info, skin: head.skin, nails: look.nails }, segura = items.some(i => i.molde === 'mao');
  const top = items.some(i => i.slot === 'blusa' || i.slot === 'vestido'), low = items.some(i => i.slot === 'baixo' || i.slot === 'vestido');
  const body = bodyOf(head.skin + ps + (look.nails || '') + top + low + segura, head.skin, ps, look.nails, top, low, segura);
  const list = [{ z: 5, c: head.back, big: 1 }, { z: 10, c: body.baseC ||= body.base.toCanvas() }, { z: Z.bracos, c: body.armsC ||= body.arms.toCanvas() }, { z: Z.cabeca, c: head.front, big: 1 }];
  for (const it of items) for (const l of itemOf(it.id + ps + (HEADY.has(it.molde) ? char + (look.style || '') + (it.molde === 'mao' ? look.nails || '' : '') : ''), it, ps, info)) list.push(l);
  list.sort((a, b) => a.z - b.z);
  // contorno externo: a silhueta das roupas/corpo é "carimbada" 1 célula para cada lado em ameixa
  const sil = makeCanvas(512, 512), sg = sil.getContext('2d'); sg.imageSmoothingEnabled = false;
  for (const l of list) if (!l.big && l.z >= 10 && l.z < Z.cabeca) sg.drawImage(l.c, 0, 0, 512, 512);
  sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#1d0a20'; sg.fillRect(0, 0, 512, 512);
  let outlined = false;
  for (const l of list) {
    if (!outlined && l.z >= 10) { for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) g.drawImage(sil, x, y); outlined = true; }
    g.drawImage(l.c, 0, 0, 512, 512);
  }
  return out;
}

const thumbs = new Map();
/** Miniatura da peça: renderiza sozinha e corta no retângulo mínimo. */
export function renderItem(item, size = 96) {
  const key = item.id + size; if (thumbs.has(key)) return thumbs.get(key);
  const head = { eyes: [[-13, 55], [13, 55]], ears: [[-26, 64], [26, 64]], top: [0, 10], mouth: [0, 70], hx: 0, hw: 36 };
  const ls = itemOf(item.id + 'thumb', item, item.molde === 'mao' ? 'segura' : 'normal', head).slice().sort((a, b) => a.z - b.z);
  const full = makeCanvas(N, N), f = full.getContext('2d', { willReadFrequently: true }); ls.forEach(l => f.drawImage(l.c, 0, 0));
  const d = f.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, c = makeCanvas(size, size), g = c.getContext('2d'), k = Math.min((size - 6) / w, (size - 6) / h, 3); g.imageSmoothingEnabled = k >= 1 ? false : true;
  g.drawImage(full, x0, y0, w, h, (size - w * k) / 2, (size - h * k) / 2, w * k, h * k); thumbs.set(key, c); return c;
}
