// MOTOR DE PIXEL ART
// Cada peça de roupa é uma lista de "formas". Uma forma vira uma máscara (matriz 256x256
// de 0 e 1), recebe sombreamento em 5 tons, estampa e contorno. Por isso tudo combina com
// as sprites: mesma grade de pixels, mesma luz vindo da esquerda, mesmo contorno ameixa.
export const N = 256;          // lado da matriz lógica (cada célula = 2px da sprite de 512)
export const CX = 128;         // eixo central do corpo

export const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }); return c; }; // memória comum em vez da placa de vídeo: são muitos canvases pequenos
const scratch = { c: null };
function sctx() {
  if (!scratch.c) { scratch.c = makeCanvas(N, N); scratch.x = scratch.c.getContext('2d', { willReadFrequently: true }); }
  return scratch.x;
}

// ---------- cores ----------
export const hex2rgb = h => h.length === 4 ? [...h.slice(1)].map(v => parseInt(v + v, 16)) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const rgb2hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const PLUM = [34, 10, 38], LIGHT = [255, 250, 240];
const rampCache = new Map();
/** Rampa de 5 tons: sombras puxam para o ameixa, luzes para o branco quente. */
export function ramp(color, contrast = 1) {
  const key = color + contrast; let r = rampCache.get(key); if (r) return r;
  const c = Array.isArray(color) ? color : hex2rgb(color), k = contrast;
  r = [mix(c, PLUM, .5 * k), mix(c, PLUM, .24 * k), c, mix(c, LIGHT, .24 * k), mix(c, LIGHT, .52 * k)];
  r.line = mix(c, PLUM, .8); rampCache.set(key, r); return r;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
export const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// ---------- bitmaps de estampas (matrizes escritas como texto) ----------
export const BMP = {
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.'],
  star4: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
  butterfly: ['##.......##', '####.o.####', '#####o#####', '.####o####.', '..###o###..', '.####o####.', '.###.o.###.', '..#.....#..'],
  bow: ['##.....##', '####.####', '####o####', '####o####', '##.#.#.##', '...#.#...', '..##.##..'],
  flower: ['..##.##..', '..##.##..', '##.#.#.##', '###ooo###', '...ooo...', '###ooo###', '##.#.#.##', '..##.##..', '..##.##..'],
  cherry: ['....oo.', '...o.o.', '..o..o.', '.##.o..', '####.##', '####.##', '.##.##.'],
  berry: ['..ooo..', '.ooooo.', '#######', '##.#.##', '#######', '.#.#.#.', '..###..', '...#...'],
  skull: ['.#####.', '#######', '#..#..#', '#..#..#', '###.###', '.#####.', '.#.#.#.'],
  moon: ['..###..', '.##....', '##.....', '##.....', '##....#', '.##..##', '..####.'],
  crown: ['#...#...#', '##.###.##', '#########', '#########', '#o##o##o#', '#########'],
  cat: ['#.....#', '##...##', '#######', '#o###o#', '#######', '#######', '.#####.'],
  bolt: ['...###', '..###.', '.###..', '######', '...##.', '..##..', '.##...', '##....'],
  bubble: ['..###..', '.#...#.', '#.o...#', '#.....#', '#.....#', '.#...#.', '..###..'],
  rose: ['..###..', '.#o##o.', '##oo###', '#o##o##', '##oo##.', '.####..', '...o...'],
  peace: ['..###..', '.#.#.#.', '#..#..#', '#..#..#', '#.###.#', '.#.#.#.', '..###..'],
  controle: ['.####...####.', '#############', '###o#####o###', '##ooo###o#o##', '###o#####o###', '#############', '#####...#####', '.###.....###.'],
  music: ['...###', '...#.#', '...#..', '...#..', '.###..', '####..', '.##...'],
};
const stampAt = (b, x, y) => (y >= 0 && y < b.length && x >= 0 && x < b[0].length) ? b[y][x] : '.';
const tile = (b, x, y, w, h) => { const r = Math.floor(y / h); const xx = ((x + (r % 2 ? w >> 1 : 0)) % w + w) % w; return stampAt(b, xx, ((y % h) + h) % h); };
const m = (a, n) => ((a % n) + n) % n;
/** Estampas: recebem (x,y) e devolvem 0 = cor base, 1 = 2ª cor, 2 = 3ª cor. */
export const PATTERNS = {
  listras: (x, y) => m(y, 8) < 4 ? 1 : 0,
  listrinhas: (x, y) => m(y, 4) < 1 ? 1 : 0,
  risca: x => m(x, 6) < 1 ? 1 : 0,
  xadrez: (x, y) => { const a = m(x, 11) < 4, b = m(y, 11) < 4; return a && b ? 1 : (a || b) ? ((x + y) % 2 ? 1 : 0) : (m(x, 11) === 7 || m(y, 11) === 7) ? 2 : 0; },
  vichy: (x, y) => { const a = m(x, 6) < 3, b = m(y, 6) < 3; return a && b ? 1 : (a || b) ? ((x + y) & 1) : 0; },
  dama: (x, y) => (m(x, 8) < 4) !== (m(y, 8) < 4) ? 1 : 0,
  oncinha: (x, y) => { const c = tile(['.##..', '#oo#.', '#oo..', '.##..'], x + Math.floor(hash(x >> 3, y >> 3) * 2), y, 8, 6); return c === '#' ? 1 : c === 'o' ? 2 : 0; },
  zebra: (x, y) => Math.sin(y * .75 + Math.sin(x * .32) * 2.2) > .45 ? 1 : 0,
  poa: (x, y) => tile(['##', '##'], x, y, 8, 6) === '#' ? 1 : 0,
  coracoes: (x, y) => tile(['#.#', '###', '.#.'], x, y, 9, 7) === '#' ? 1 : 0,
  estrelas: (x, y) => tile(['.#.', '###', '.#.'], x, y, 9, 8) === '#' ? 1 : 0,
  flores: (x, y) => { const c = tile(['.#.', '#o#', '.#.'], x, y, 9, 7); return c === '#' ? 1 : c === 'o' ? 2 : 0; },
  cerejas: (x, y) => { const c = tile(['..o.', '.o.o', '##.#', '##.#'], x, y, 11, 8); return c === '#' ? 1 : c === 'o' ? 2 : 0; },
  morangos: (x, y) => { const c = tile(['.oo.', '####', '####', '.##.'], x, y, 11, 8); return c === '#' ? 1 : c === 'o' ? 2 : 0; },
  borboletas: (x, y) => tile(['#...#', '##.##', '.###.', '##.##'], x, y, 13, 9) === '#' ? 1 : 0,
  bolhas: (x, y) => tile(['.##.', '#..#', '#..#', '.##.'], x, y, 9, 8) === '#' ? 1 : 0,
  renda: (x, y) => (m(x + y, 4) === 0 || m(x - y, 4) === 0) ? 1 : 0,
  tiedye: (x, y) => { const s = Math.sin(Math.hypot(x, y - 108) * .42 + Math.atan2(y - 108, x) * 2); return s > .35 ? 1 : s < -.45 ? 2 : 0; },
  degrade: (x, y, v) => v + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .35 > .5 ? 1 : 0,
  camuflado: (x, y) => { const s = Math.sin(x * .31 + Math.sin(y * .22) * 2) + Math.sin(y * .37 + x * .1); return s > .7 ? 1 : s < -.8 ? 2 : 0; },
};
const HOLO = ['#ffb6e6', '#c8a2ff', '#9ad8ff', '#a6f5dc', '#fff3b8'].map(hex2rgb);

/** Uma camada é um "papel vegetal" de 256x256 onde as formas são pintadas. */
export class Layer {
  constructor() { this.img = new ImageData(N, N); this.d = this.img.data; }
  /** Rasteriza caminhos (coordenadas relativas ao centro do corpo) em uma máscara. */
  static mask(add, sub = []) {
    const c = sctx(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, N, N); c.setTransform(1, 0, 0, 1, CX, 0);
    c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round';
    for (const f of add) f(c);
    c.globalCompositeOperation = 'destination-out'; for (const f of sub) f(c);
    c.globalCompositeOperation = 'source-over';
    const d = c.getImageData(0, 0, N, N).data, r = new Uint8Array(N * N);
    for (let i = 0, k = 3; i < r.length; i++, k += 4) if (d[k] > 120) r[i] = 1;
    return r;
  }
  put(i, c, a = 255) { const k = i * 4; this.d[k] = c[0]; this.d[k + 1] = c[1]; this.d[k + 2] = c[2]; this.d[k + 3] = a; }
  /** Pinta uma forma. mat = {c, c2, c3, pat, fin}; o = {fold, line, flat, sub}. */
  shape(mat, add, o = {}) {
    if (!Array.isArray(add)) add = [add]; mat = mat || this.first;
    const mk = add[0] instanceof Uint8Array ? add[0] : Layer.mask(add, o.sub);
    const fin = mat.fin || '';
    const k = { couro: 1.45, metal: 1.6, vinil: 1.5, veludo: 1.2, cetim: 1.3, malha: .9, holo: .7 }[fin] || 1;
    const R = [ramp(mat.c, k), ramp(mat.c2 || mat.c, k), ramp(mat.c3 || mat.c2 || mat.c, k)];
    const pat = PATTERNS[mat.pat], alpha = fin === 'tule' ? 185 : fin === 'transp' ? 150 : 255;
    let y0 = N, y1 = 0; for (let i = 0; i < mk.length; i++) if (mk[i]) { const y = (i / N) | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (let y = y0; y <= y1; y++) for (let x = 0; x < N; x++) {
      if (!mk[y * N + x]) continue;
      let e = x; while (e < N && mk[y * N + e]) e++;           // fim deste trecho da linha
      const w = e - x, v = (y - y0) / Math.max(1, y1 - y0);
      for (let px = x; px < e; px++) {
        const i = y * N + px, t = (px - x + .5) / w, rx = px - CX;
        const edge = !mk[i - 1] || !mk[i + 1] || !mk[i - N] || !mk[i + N];
        if (edge && !o.noline) { this.put(i, R[0].line, 255); continue; }
        let s = .74 - Math.abs(t - .34) * .85 - (v > .85 ? (v - .85) * 1.4 : 0);
        if (o.fold) s += o.fold(rx, y, v, t);
        if (o.flat) s = .5 + (s - .5) * .35;
        const h = hash(px, y);
        if (fin === 'jeans') s += (h - .5) * .13;
        if (fin === 'pelucia') s += (hash(px >> 1, y >> 1) - .5) * .55;
        if (fin === 'malha') s += m(px, 3) === 0 ? -.2 : .04;
        if (fin === 'metal' || fin === 'vinil' || fin === 'cetim') s += Math.sin(rx * .55 + y * .16) * .17;
        let q = Math.floor(s * 4.6 + (BAYER[(y & 3) * 4 + (px & 3)] - .5) * .55); q = q < 0 ? 0 : q > 4 ? 4 : q;
        const pi = pat ? pat(rx, y, v) : 0;
        let c = R[pi][q];
        if (fin === 'holo') c = mix(HOLO[m(Math.floor((rx + y * .7) / 5), 5)], R[0][q], .28);
        if ((fin === 'glitter' || mat.glit) && h > .9) c = h > .95 ? [255, 255, 255] : R[0][4];
        if (fin === 'paete') c = m(px + (y >> 1) % 2, 2) ? R[pi][Math.min(4, q + (h > .7 ? 2 : 0))] : R[pi][Math.max(0, q - 1)];
        this.put(i, c, alpha);
      }
      x = e;
    }
    this.last = mk; return mk;
  }
  /** Linha de detalhe (costura, zíper, prega) recortada pela última forma. */
  line(color, f, { w = 1, dash = 0, clip = this.last } = {}) {
    const mk = Layer.mask([c => { c.lineWidth = w; f(c); c.stroke(); }]), c = hex2rgb(color);
    for (let i = 0; i < mk.length; i++) if (mk[i] && (!clip || clip[i])) { if (dash && m((i % N) + ((i / N) | 0), dash * 2) >= dash) continue; this.put(i, c); }
  }
  /** Carimba um bitmap centrado em (x,y). */
  stamp(name, x, y, c1, c2 = '#ffffff', { clip = null, line = false, scale = 1 } = {}) {
    const b = BMP[name], W = b[0].length * scale, H = b.length * scale, a = hex2rgb(c1), o = hex2rgb(c2), hi = mix(a, LIGHT, .45);
    const X = Math.round(x - W / 2) + CX, Y = Math.round(y - H / 2), at = (i, j) => stampAt(b, Math.floor(i / scale), Math.floor(j / scale));
    if (line) for (let j = -1; j <= H; j++) for (let i = -1; i <= W; i++) if (at(i, j) === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => at(i + p, j + q) !== '.')) this.put((Y + j) * N + X + i, mix(a, PLUM, .8));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = at(i, j); const k = (Y + j) * N + X + i; if (ch === '.' || (clip && !clip[k])) continue; this.put(k, ch === 'o' ? o : (i + j < W * .45 ? hi : a)); }
  }
  dot(x, y, c, w = 1, h = w) { const r = hex2rgb(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put((y + j) * N + x + i + CX, r); }
  toCanvas() { const c = makeCanvas(N, N); c.getContext('2d').putImageData(this.img, 0, 0); return c; }
}

// ---------- caminhos ----------
export const P = s => { const p = new Path2D(s); return c => c.fill(p); };
/** Meio desenho + espelho: basta descrever o lado direito. */
export const S = s => { const p = new Path2D(s); return c => { c.fill(p); c.save(); c.scale(-1, 1); c.fill(p); c.restore(); }; };
export const poly = pts => c => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
export const ell = (x, y, a, b = a, r = 0) => c => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
export const L = s => { const n = s.trim().split(/[\s,]+/).map(Number); return c => { c.beginPath(); for (let i = 0; i < n.length; i += 2) i ? c.lineTo(n[i], n[i + 1]) : c.moveTo(n[i], n[i + 1]); }; };
export const lerpTable = tb => y => { if (y <= tb[0][0]) return tb[0][1]; for (let i = 1; i < tb.length; i++) if (y <= tb[i][0]) { const [a, b] = tb[i - 1], [c, d] = tb[i]; const t = (y - a) / (c - a); return b + (d - b) * t * t * (3 - 2 * t) * .5 + (d - b) * t * .5; } return tb.at(-1)[1]; };
