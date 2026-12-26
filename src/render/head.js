// CABEÇAS: recorta rosto + cabelo da sprite original (somente em memória; o PNG nunca muda),
// reconstrói o cabelo que ficava escondido atrás do corpo e aplica tintura/maquiagem.
import { CX, Layer, makeCanvas, ramp, hex2rgb, rgb2hex, mix } from './pixel.js'; import { Mechas, JEITO, BAYER, sorte, suave } from './hair.js';

const images = new Map(); const parts = new Map();
export function loadCharacterImage(ch, base = './assets/characters/') {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => { images.set(ch.id, i); ok(i); }; i.onerror = () => no(new Error('sprite ' + ch.id)); i.src = `${base}${ch.id}.png`; });
}
export const originalImage = id => images.get(id);

// O ponto está dentro do polígono se houver um número ímpar de bordas à direita dele.
// Os cruzamentos são calculados uma vez por linha: os pixels vizinhos da mesma linha só contam.
const linhas = new WeakMap();
const inside = (pts, x, y) => {
  let l = linhas.get(pts); if (!l || l.y !== y) { l = { y, bordas: [] }; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y)) l.bordas.push((c - a) * (y - b) / (d - b) + a); } linhas.set(pts, l); }
  let r = false; for (const b of l.bordas) if (x < b) r = !r; return r;
};
const lum = (r, g, b) => r * .3 + g * .59 + b * .11;

/** Analisa a sprite uma única vez: pixels do cabelo/rosto, tom de pele e paleta do cabelo. */
function analyse(ch) {
  if (parts.has(ch.id)) return parts.get(ch.id);
  const c = makeCanvas(512, 512), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(images.get(ch.id), 0, 0, 512, 512);
  const src = g.getImageData(0, 0, 512, 512), d = src.data;
  const ex = (ch.eyes[0][0] + ch.eyes[1][0]) / 2, ey = (ch.eyes[0][1] + ch.eyes[1][1]) / 2;
  const med = (x, y, r) => { const s = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = ((y * 2 + j | 0) * 512 + (x * 2 + i | 0)) * 4; s.push([d[k], d[k + 1], d[k + 2]]); } s.sort((a, b) => lum(...a) - lum(...b)); return s[s.length >> 1]; };
  const skin = med(ex, ey + 6, 5), skinL = lum(...skin);
  const kind = new Uint8Array(512 * 512);            // 0 nada, 1 rosto, 2 cabelo
  const hairL = [], corpo = new Uint8Array(512 * 512), em = (r, x, y) => (r || []).some(([a, b, c, e]) => x >= a && x <= c && y >= b && y <= e);
  for (let py = 0; py < 512; py++) for (let px = 0; px < 512; px++) {
    const i = py * 512 + px, k = i * 4, x = px / 2, y = py / 2;
    if (inside(ch.body, x, y)) { corpo[i] = 1; continue; } if (d[k + 3] < 170 || y > ch.hairLen + 6) continue;
    const l = lum(d[k], d[k + 1], d[k + 2]);
    if (y > ch.chin + 4 && Math.min(d[k], d[k + 1], d[k + 2]) > 150) continue;   // resto de fundo/roupa clara
    const fx = (x - ex) / 28, fy = (y - (ey + 1)) / 28, face = fx * fx + fy * fy < 1;
    const ear = em(ch.orelhas, x, y) && l > skinL * .42, joia = em(ch.joias, x, y) && l > 74, franja = ch.franja && inside(ch.franja, x, y) && l < skinL * .62;
    const fringe = face && y < ey - 13 && l < skinL * .6 && !(y > ey - 18 && Math.abs(x - ex) < 26);
    const sobr = em(ch.sobrancelhas, x, y), side = face && !sobr && fx * fx + fy * fy > .7 && l < skinL * .66 && l > 24 && y < ch.mouth[1] && ch.eyes.every(([a, b]) => Math.hypot(x - a, y - b) > 14) && d[k] - d[k + 2] < 130;
    const mecha = face && fx * fx + fy * fy > .5 && y < ch.mouth[1] + 6 && d[k] / (d[k + 2] + 1) > skin[0] / skin[2] * 1.4 && l < skinL * .82 && ch.eyes.every(([a, c]) => Math.hypot(x - a, y - c) > 10.8) && !sobr; // cabelo ruivo sobre a pele
    kind[i] = joia || ear || (face && !fringe && !side && !mecha && !franja && !em(ch.cacho, x, y)) ? 1 : 2;
    if (kind[i] === 2 && y < ey + 8 && fx * fx + fy * fy > 1.25 && (px + py) % 5 === 0) // longe do rosto, das mãos e das roupas
      hairL.push([l, d[k], d[k + 1], d[k + 2]]);
  }
  // remove ilhas minúsculas de pixels (restos de fundo) com uma busca em largura (fila)
  const seen = new Uint8Array(kind.length);
  for (let s = 0; s < kind.length; s++) { if (!kind[s] || seen[s]) continue; const q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, 512, -512]) { const n = q[h] + d; if (kind[n] && !seen[n]) { seen[n] = 1; q.push(n); } } if (q.length < 500) for (const n of q) kind[n] = 0; }
  // cachos escuros sobre o rosto: "vazam" a partir do cabelo, sem entrar em olhos e sobrancelhas
  const fila = []; for (let s = 0; s < kind.length; s++) if (kind[s] === 2) fila.push(s);
  for (let h = 0; h < fila.length; h++) for (const p of [1, -1, 512, -512]) { const n = fila[h] + p, k = n * 4, x = (n % 512) / 2, y = (n >> 9) / 2; if (kind[n] !== 1 || Math.hypot(x - ch.mouth[0], (y - ch.mouth[1]) * 1.5) < 14.5 || em(ch.joias, x, y) || em(ch.sobrancelhas, x, y) || lum(d[k], d[k + 1], d[k + 2]) > skinL * .42 || Math.hypot(x - ex, y - ey) < 19 || ch.eyes.some(([a, b]) => Math.hypot(x - a, y - b) < 11 || Math.hypot(x - a, y - b + 9) < 9)) continue; kind[n] = 2; fila.push(n); }
  // pele que sobrou entre os fios da testa: "vaza" a partir do rosto por cores parecidas com a pele
  const pele = i => { const k = i * 4, q = lum(d[k], d[k + 1], d[k + 2]) / skinL; return q > .7 && q < 1.18 && Math.abs(d[k] - skin[0] * q) + Math.abs(d[k + 1] - skin[1] * q) + Math.abs(d[k + 2] - skin[2] * q) < 38; };
  const beira = []; for (let s = 0; s < kind.length; s++) if (kind[s] === 1 && pele(s)) beira.push([s, 0]);
  for (let h = 0; h < beira.length; h++) { const [s, n] = beira[h]; if (n < 9) for (const p of [1, -1, 512, -512]) if (kind[s + p] === 2 && (s + p >> 9) / 2 < ey - 4 && pele(s + p)) { kind[s + p] = 1; beira.push([s + p, n + 1]); } }
  hairL.sort((a, b) => a[0] - b[0]);
  const make = makeupMask(ch, d, kind, skin); // onde passam sombra e batom
  const pick = q => { const i = Math.floor(hairL.length * q), v = hairL.slice(Math.max(0, i - 40), i + 40); return [1, 2, 3].map(k => v.reduce((a, c) => a + c[k], 0) / v.length); }; // média de cores vizinhas na lista
  const r = { src, kind, corpo, make, skin: rgb2hex(skin), skinRGB: skin, hair: rgb2hex(pick(.66)), hairMid: lum(...pick(.6)), paleta: [.03, .22, .48, .72, .9, .985].map(pick), ex, ey };
  const e0 = extents(ch, kind), [l0, r0] = e0(66), slack = ch.hair === 'liso' ? 2.5 : 8;
  r.ext = y => { const [a, b] = e0(y); return y > 66 ? [Math.max(a, l0 - slack), Math.min(b, r0 + slack)] : [a, b]; }; parts.set(ch.id, r); return r;
}
/**
 * MAQUIAGEM: descobre a forma real dos olhos e da boca em vez de pintar uma elipse por cima.
 * Olho: os pixels escuros ligados ao centro do olho formam uma "mancha"; o topo dela em cada coluna é a linha dos cílios.
 * A sombra nasce nessa linha e desaparece para cima, sem chegar à sobrancelha.
 */
function makeupMask(ch, d, kind, skin) {
  const sombra = new Float32Array(512 * 512), boca = new Uint8Array(512 * 512), sL = lum(...skin), sr = skin[1] / skin[0], L = i => lum(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
  const mancha = (sementes, cabe) => { const v = new Set(sementes), q = [...v]; for (let h = 0; h < q.length; h++) for (const p of [1, -1, 512, -512]) { const n = q[h] + p; if (!v.has(n) && cabe(n)) { v.add(n); q.push(n); } } return q; };
  for (const [e, [a, b]] of ch.eyes.entries()) {
    const X = a * 2, Y = b * 2, naoPele = i => Math.abs(i % 512 - X) < 25 && (i >> 9) > Y - 17 && (i >> 9) < Y + 16 && (L(i) < sL * .6 || d[i * 4 + 2] > d[i * 4] * .92), sem = [];
    for (let y = Y - 9; y <= Y + 9; y++) for (let x = X - 9; x <= X + 9; x++) if (naoPele(y * 512 + x)) sem.push(y * 512 + x);
    const topo = new Map(); for (const i of mancha(sem, naoPele)) { const x = i % 512, y = i >> 9; if (!topo.has(x) || y < topo.get(x)) topo.set(x, y); }
    const xs = [...topo.keys()].sort((p, q) => p - q); if (xs.length < 12) continue; const x0 = xs[0], x1 = xs.at(-1), fora = e ? 1 : -1;
    const liso = x => { const v = []; for (let k = -4; k <= 4; k++) if (topo.has(x + k)) v.push(topo.get(x + k)); v.sort((p, q) => p - q); return v[v.length >> 1]; }; // mediana: ignora cílios soltos
    for (let x = x0; x <= x1; x++) { const base = liso(x); if (base == null) continue; const u = (x - x0) / (x1 - x0) * 2 - 1, alt = Math.round(10 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + .22 * u * fora)); let livre = 0;
      for (let k = -3; k < alt; k++) { const y = base - k, i = y * 512 + x; if (kind[i] !== 1) break; if (L(i) < sL * .5) { if (k > 1) break; continue; } livre++; sombra[i] = .8 * (1 - Math.max(0, k) / alt) ** .7 * Math.min(1, (1 - Math.abs(u)) * 5); } }
  }
  // Boca: lábio = avermelhado perto da boca; só grupos grandes contam (narinas, pintas e contorno do queixo ficam de fora)
  const [mx, my] = ch.mouth, visto = new Set(), labio = i => { const x = (i % 512) / 2, y = (i >> 9) / 2, r = d[i * 4], g = d[i * 4 + 1]; return kind[i] === 1 && Math.abs(x - mx) < 14 && Math.abs(y - my) < 9 && r > 95 && g / r < sr * .84 && L(i) < sL * .95; };
  for (let y = my * 2 - 18; y < my * 2 + 18; y++) for (let x = mx * 2 - 28; x < mx * 2 + 28; x++) { const s = y * 512 + x; if (visto.has(s) || !labio(s)) continue; const m = mancha([s], labio); let sx = 0, sy = 0; for (const i of m) { visto.add(i); sx += i % 512; sy += i >> 9; } if (m.length >= 30 && Math.abs(sy / m.length / 2 - my) < 5.5 && Math.abs(sx / m.length / 2 - mx) < 7) for (const i of m) boca[i] = 1; }
  return { sombra, boca };
}
/** Limites esquerdo/direito do cabelo por linha; onde o corpo original tapava, interpola. */
function extents(ch, kind) {
  const L = [], R = [];
  for (let y = 36; y <= ch.hairLen; y++) {
    let a = 999, b = -1, p = 999, q = -1;
    for (let x = 0; x < 256; x++) { if (kind[y * 2 * 512 + x * 2]) { a = Math.min(a, x); b = x; } if (inside(ch.body, x, y)) { p = Math.min(p, x); q = x; } }
    if (a < p - 1 && a < 999) L.push([y, a]); if (b > q + 1) R.push([y, b]);
  }
  const at = (t, y) => { let lo = t[0], hi = t.at(-1); for (const e of t) { if (e[0] <= y) lo = e; if (e[0] >= y) { hi = e; break; } } return hi[0] === lo[0] ? lo[1] : lo[1] + (hi[1] - lo[1]) * Math.max(0, Math.min(1, (y - lo[0]) / (hi[0] - lo[0]))); };
  // os pontos medidos ficam em linhas inteiras, então uma tabela por linha + interpolação dá o mesmo valor sem procurar na lista
  const TL = Array.from({ length: 258 }, (_, y) => at(L, y)), TR = Array.from({ length: 258 }, (_, y) => at(R, y));
  return y => { const v = Math.max(0, Math.min(256, y)), a = Math.floor(v), f = v - a; return [TL[a] + (TL[a + 1] - TL[a]) * f, TR[a] + (TR[a + 1] - TR[a]) * f]; };
}

export const HAIR_COLORS = { natural: null, loiro: '#e8bf62', mel: '#b9743a', chocolate: '#5a3527', preto: '#2b2433', cobre: '#c4552a', rosa: '#ff62b0', lilas: '#a877ec', azul: '#3e9fe8', menta: '#4fcfa5', vermelho: '#c92443', platinado: '#e6dccf' };
export const HAIR_STYLES = { original: 'Original', curto: 'Chanel Y2K', liso: 'Longo liso', ondas: 'Longo ondulado', cachos: 'Longo cacheado', rabo: 'Rabo lateral', chiquinhas: 'Maria-chiquinha', coques: 'Coquinhos' };

/**
 * Acabamento da silhueta. Olhando todas as camadas juntas: pixel com no máximo 1 vizinho é um pontinho solto e some;
 * buraco com 3 ou 4 vizinhos é um furo entre os fios e recebe a cor média deles.
 */
function limpar(camadas, rosto) {
  const VIZ = [1, -1, 512, -512], fim = 512 * 511, cheio = new Uint8Array(512 * 512);
  for (let i = 0; i < cheio.length; i++) cheio[i] = rosto[i] || camadas.some(c => c[i * 4 + 3]) ? 1 : 0;
  const conta = i => cheio[i - 1] + cheio[i + 1] + cheio[i - 512] + cheio[i + 512];
  for (let n = 0; n < 4; n++) { const sai = []; for (let i = 512; i < fim; i++) if (cheio[i] && !rosto[i] && conta(i) < 2) sai.push(i); for (const i of sai) { cheio[i] = 0; for (const c of camadas) c[i * 4 + 3] = 0; } if (!sai.length) break; }
  for (let n = 0; n < 2; n++) { const entra = []; for (let i = 512; i < fim; i++) if (!cheio[i] && conta(i) > 2) entra.push(i);
    for (const i of entra) { const c = [...camadas].reverse().find(q => VIZ.filter(p => q[(i + p) * 4 + 3]).length > 1); if (!c) continue; const v = VIZ.filter(p => c[(i + p) * 4 + 3]); for (let k = 0; k < 3; k++) c[i * 4 + k] = v.reduce((s, p) => s + c[(i + p) * 4 + k], 0) / v.length; c[i * 4 + 3] = 255; cheio[i] = 1; } }
}

/**
 * Monta a cabeça. Devolve {back, front, info}: canvases de 512x512 já alinhados ao corpo modular.
 * back fica atrás do corpo; front (rosto, topo do cabelo e mechas da frente) fica por cima das roupas.
 */
// Contornos das joias embutidas em pixels da sprite 512x512, relativos ao
// ponto de cada orelha. O último par indica uma amostra de cabelo próxima.
const brincos = {
  cacau: [[0, [[-3,-5],[2,-5],[10,1],[10,10],[2,16],[-4,16],[-10,9],[-10,0]], [-13,4]]],
  dani: [
    [0, [[-3,1],[6,0],[11,7],[6,14],[11,27],[7,31],[9,43],[-2,46],[-4,25],[-2,17],[-6,6]], [13,22]],
    [1, [[1,2],[7,2],[9,35],[0,40],[-5,30],[-2,12]], [10,21]],
  ],
  gabi: [
    [0, [[-4,-4],[1,-4],[3,2],[11,13],[8,21],[-1,25],[-10,17],[-9,6]], [-13,10]],
    [1, [[-4,-1],[3,-1],[10,12],[7,22],[-3,26],[-11,18]], [12,12]],
  ],
  maisa: [
    [0, [[-1,-6],[5,-6],[7,0],[6,9],[10,13],[3,22],[-7,17],[-8,3]], [-12,4]],
    [1, [[2,-2],[6,0],[11,12],[7,20],[-2,22],[-8,14]], [12,10]],
  ],
  shirley: [[1, [[-2,-2],[4,-2],[8,11],[-2,14],[-5,4]], [10,3]]],
};
function semBrincos(ch, original) {
  const kind = original.kind.slice(), data = original.src.data.slice();
  for (const [lado, contorno, [sx, sy]] of brincos[ch.id]) {
    const [x, y] = ch.ears[lado];
    const base = 2 * (y * 512 + x);
    // Prolonga as sombras dos fios vizinhos sem repetir blocos de textura.
    const amostra = base + sy * 512 + sx;
    const pixels = [];
    for (let v = -6; v <= 46; v++) for (let u = -11; u <= 11; u++) {
      if (!inside(contorno, u + .5, v + .5)) continue;
      const i = base + v * 512 + u;
      if (!kind[i]) continue;
      kind[i] = 2;
      pixels.push(i);
      data.copyWithin(i * 4, amostra * 4, amostra * 4 + 3);
    }
    for (let passo = 0; passo < 18; passo++) for (const i of pixels) {
      for (let c = 0; c < 3; c++) {
        let soma = data[amostra * 4 + c], peso = 1;
        for (const d of [-1, 1, -512, 512]) {
          const j = i + d;
          if (kind[j] !== 2 || data[j * 4] > 115) continue;
          const k = Math.abs(d) === 1 ? 2 : 4;
          soma += k * data[j * 4 + c];
          peso += k;
        }
        data[i * 4 + c] = soma / peso;
      }
    }
  }
  return { ...original, kind, src: { data } };
}

export function buildHead(ch, look = {}, trocarBrinco = false) {
  const original = analyse(ch);
  const A = trocarBrinco && brincos[ch.id] ? semBrincos(ch, original) : original;
  const dx = CX - ch.neck, dy = 80 - ch.chin, style = look.style || 'original', nativo = ch.hair, sd = A.src.data;
  const tint = HAIR_COLORS[look.color], T = tint && ramp(tint), lip = look.lip && hex2rgb(look.lip), shadow = look.shadow && hex2rgb(look.shadow), blush = look.blush && hex2rgb(look.blush);
  const tingir = c => { const l = lum(...c); if (!T) return c; if (l <= 22) return mix(T.line, [0, 0, 0], .35); const q = Math.min(3.99, l / A.hairMid * 1.55), a = Math.floor(q), n = mix(T[a], T[a + 1], q - a); return l < 45 ? mix(T.line, n, (l - 22) / 23) : n; };
  // medidas em células, relativas ao centro do corpo
  const ex = A.ex - ch.neck, ey = A.ey + dy, queixo = ch.chin + dy, E = y => A.ext(Math.min(y - dy, ch.hairLen)).map(v => v - ch.neck), [eL, eR] = E(70 + dy), hx = (eL + eR) / 2, hw = (eR - eL) / 2;
  const solto = ['liso', 'ondas', 'cachos'].includes(style), preso = style === 'rabo' || style === 'chiquinhas', jeito = solto ? style : nativo;
  const rosto = y => { const v = (y - ey - 1) / 28; return Math.abs(v) < 1 ? 28 * Math.sqrt(1 - v * v) : 0; }; // meia largura do rosto naquela linha
  const reto = E(ey - (nativo === 'liso' ? 6 : 2));
  /** Decide se um pixel do cabelo original continua na frente (1), vai para trás (2) ou sai (0). */
  const destino = (x, y) => {
    if (style === 'original' || style === 'coques') return y > queixo + 5 + (Math.abs(x) > 15 ? 1 + 11 * Math.abs(Math.sin(x * .3)) : 0) ? 2 : 1;
    if (preso) { if (y < 38 + dy) return 1; const lado = x < ex ? -1 : 1, topo = E(38 + dy)[lado < 0 ? 0 : 1] - ex, t = suave(38 + dy, ey + 10, y), fim = lado * (rosto(y) + 3.5 * (1 - suave(ey + 6, ey + 17, y))); return y < ey + 17 && Math.abs(x - ex) < Math.abs(topo * (1 - t) + fim * t) ? 1 : 0; }
    if (solto && y > ey - 6 && (x < reto[0] || x > reto[1])) return 0; // degrau da sprite, que viraria uma ponta solta
    if (solto) return Math.abs(x - ex) > rosto(y) - 2 && y > ey + 3 + 3 * Math.sin(x * .9) ? 0 : y > queixo + 4 ? 0 : 1;
    return y > queixo - 5 + 9 * BAYER[(y * 2 & 3) * 4 + ((x + CX) * 2 & 3)] ? 0 : 1; // chanel: some aos poucos, sobre as pontas novas
  };
  const out = new ImageData(512, 512), od = out.data, bk = new ImageData(512, 512), bd = bk.data, tira = new Uint8Array(512 * 512), rostoEm = new Uint8Array(512 * 512);
  for (let py = 0; py < 512; py++) for (let px = 0; px < 512; px++) {
    const i = py * 512 + px, kd = A.kind[i]; if (!kd) continue;
    const X = px + dx * 2, Y = py + dy * 2; if (X < 0 || Y < 0 || X > 511 || Y > 511) continue;
    const x = px / 2, y = py / 2, onde = kd === 2 ? destino(X / 2 - CX, Y / 2) : 1; if (!onde) { tira[Y * 512 + X] = 1; continue; }
    let c = [sd[i * 4], sd[i * 4 + 1], sd[i * 4 + 2]]; const l = lum(...c); if (kd === 2) c = tingir(c);
    if (kd === 1) {
      rostoEm[Y * 512 + X] = 1;
      if (lip && A.make.boca[i]) c = mix([0, 0, 0], lip, Math.min(1.15, .45 + l / 190));
      if (shadow && A.make.sombra[i]) { const q = Math.min(1.12, .3 + .75 * l / lum(...A.skinRGB)); c = mix(c, shadow.map(v => Math.min(255, v * q)), A.make.sombra[i]); }
      for (let e = 0; e < 2; e++) {
        const [a, b] = ch.eyes[e];
        const bu = (x - (a + (e ? 4 : -2))) / 7, bv = (y - (b + 11)) / 4.5;
        if (blush && bu * bu + bv * bv < 1 && l > lum(...A.skinRGB) * .7) c = mix(c, blush, .4 * (1 - (bu * bu + bv * bv)));
      }
    }
    const k = (Y * 512 + X) * 4, t = onde === 2 ? bd : od; t[k] = c[0]; t[k + 1] = c[1]; t[k + 2] = c[2]; t[k + 3] = 255;
  }
  const atras = new Mechas(A.paleta, tingir), frente = new Mechas(A.paleta, tingir);
  /** Cortina de mechas atrás do corpo, do centro para fora. fim(f) é a altura da ponta; largo é a meia largura embaixo. */
  const media = y => { const v = [-6, -3, 0, 3, 6].map(k => E(y + k)); return [0, 1].map(k => v.reduce((a, e) => a + e[k], 0) / 5); }; // silhueta sem degraus
  const cortina = (fim, largo, segue) => {
    const J = JEITO[jeito], n = Math.max(6, Math.round(2 * largo / J.passo)), fs = Array.from({ length: n + 1 }, (_, i) => [i / n * 2 - 1, i]).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
    for (const [f, i] of fs) { const y0 = 44 + dy, y1 = fim(f) - sorte(i) * 7; atras.mecha(t => { const y = y0 + (y1 - y0) * t, [a, b] = segue ? media(y) : E(Math.min(y, ey + 2)), folga = J.larg + J.amp + .5, m = segue ? 0 : suave(ey - 2, ey + 40, y); return [((a + b) / 2) * (1 - m) + hx * m + f * (((b - a) / 2 - folga) * (1 - m) + (largo - folga) * m), y]; }, { jeito, fase: i * .55, sombra: Math.abs(f) < .5 ? .42 : 0 }); }
  };
  /** Mechas da frente: nascem no cabelo original, na altura dos olhos, e caem dos dois lados do rosto. */
  const laterais = (y0, y1, abre, onde = frente) => { const J = JEITO[jeito]; for (const s of [-1, 1]) { const fora = E(ey + 2)[s < 0 ? 0 : 1] - s * (J.larg + J.amp * .6), dentro = ex + s * 28.5, n = Math.max(2, Math.round(Math.abs(fora - dentro) / (J.passo * .82)) + 1); for (let j = 0; j < n; j++) { const f = j / (n - 1), x0 = dentro + (fora - dentro) * f, a = y0 - f * 5 + sorte(j + s) * 3, b = y1 + (1 - Math.abs(f - .45) * 1.6) * 7 - sorte(j * 3 + s) * 5; onde.mecha(t => { const y = a + (b - a) * t, borda = E(Math.min(y, ey + 2))[s < 0 ? 0 : 1] - s * (J.larg + J.amp * .6); return [(s < 0 ? Math.max(x0, borda) : Math.min(x0, borda)) + s * abre * suave(.35, 1, t), y]; }, { jeito, fase: j * .55 + (s > 0 ? 2 : 0) }); } } };
  if (style === 'original' || style === 'coques') cortina(f => ch.hairLen + dy - 2 - 7 * f * f, hw, true);
  else if (solto) { cortina(f => (style === 'liso' ? 160 - 3 * f * f : 162 - 12 * f * f), hw + { liso: 0, ondas: 4, cachos: 5 }[style], false); laterais(ey - 10, queixo + 20, 2); }
  else if (style === 'curto') { cortina(f => queixo + 13 - 5 * f * f, hw, true); laterais(ey + 2, queixo + 10, -3, atras); }
  else { // rabo e maria-chiquinha: a mecha sai do laço, sobe um pouco e cai
    const n = style === 'rabo' ? 8 : 6, desce = style === 'rabo' ? 104 : 88;
    for (const s of style === 'rabo' ? [-1] : [-1, 1]) { const [x0, y0] = [E(36 + dy)[s < 0 ? 0 : 1] - s * 5, 36 + dy];
      for (const j of Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - n / 2 + .5) - Math.abs(a - n / 2 + .5)).reverse()) { const f = j / (n - 1), larg = style === 'rabo' ? 25 : 19, x1 = x0 + s * (4 + f * larg), y1 = y0 + desce - Math.abs(f - .4) * 34 - sorte(j + 5) * 6, sobe = 5 + f * 5; atras.mecha(t => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * (x0 + s * (7 + f * 9)) + 3 * u * t * t * (x1 + s * (3 + f * 5)) + t * t * t * x1, u * u * u * y0 + 3 * u * u * t * (y0 - sobe) + 3 * u * t * t * (y0 + desce * .45) + t * t * t * y1]; }, { jeito: jeito === 'liso' && style === 'rabo' ? 'ondas' : jeito, fase: j * .6, ponta: 22 }); } }
  }
  const tx = ch.top[0] - ch.neck, ty = ch.top[1] + dy; if (style === 'coques') for (const s of [-1, 1]) atras.coque(tx + s * 21, Math.max(13, ty + 5), 11.5, s);
  const linha = tingir(A.paleta[0]);
  if (style === 'curto') for (let i = Math.round(queixo - 5) * 1024; i < tira.length; i++) if (od[i * 4 + 3] && !rostoEm[i] && !atras.img.data[i * 4 + 3]) { od[i * 4 + 3] = 0; tira[i] = 1; } // a barra do chanel é só das mechas novas
  if (style !== 'original' && style !== 'coques') { // contorno novo onde o cabelo foi cortado, e limpeza de pixels soltos
    const novo = []; for (let i = 1024; i < tira.length - 1024; i++) if (tira[i] && !(style === 'curto' && atras.img.data[i * 4 + 3]) && [1, -1, 2, -2, 512, -512, 1024, -1024].some(p => od[(i + p) * 4 + 3])) novo.push(i); for (const i of novo) { od[i * 4] = linha[0]; od[i * 4 + 1] = linha[1]; od[i * 4 + 2] = linha[2]; od[i * 4 + 3] = 255; }
    const v = new Uint8Array(512 * 512); for (let s = 0; s < v.length; s++) { if (v[s] || !od[s * 4 + 3]) continue; const q = [s]; v[s] = 1; for (let h = 0; h < q.length; h++) for (const p of [1, -1, 512, -512]) { const n = q[h] + p; if (n >= 0 && n < v.length && !v[n] && od[n * 4 + 3]) { v[n] = 1; q.push(n); } } if (q.length < 900) for (const n of q) od[n * 4 + 3] = 0; }
  }
  const back = makeCanvas(512, 512), bg = back.getContext('2d'), por = (g, img) => { const c = makeCanvas(512, 512); c.getContext('2d').putImageData(img, 0, 0); g.drawImage(c, 0, 0); };
  if (style === 'original' || style === 'coques') { const ad = atras.img.data, vale = (x, y) => x >= 0 && y >= 0 && x < 512 && y < 512 && A.corpo[y * 512 + x]; for (let Y = (42 + dy) * 2; Y < 512; Y++) for (let X = 0; X < 512; X++) { const x = X - dx * 2, y = Y - dy * 2; if (!vale(x, y) && !vale(x + 5, y) && !vale(x - 5, y) && !A.kind[y * 512 + x]) ad[(Y * 512 + X) * 4 + 3] = 0; } }
  // as mechas da frente nunca cobrem rosto, orelhas nem brincos
  const fd = frente.img.data; for (let py = 0; py < 512; py++) for (let px = 0; px < 512; px++) if (A.kind[py * 512 + px] === 1) { const X = px + dx * 2, Y = py + dy * 2; if (X >= 0 && Y >= 0 && X < 512 && Y < 512) fd[(Y * 512 + X) * 4 + 3] = 0; }
  limpar([atras.img.data, bd, od, fd], rostoEm); por(bg, atras.img); por(bg, bk);
  const front = makeCanvas(512, 512), fg = front.getContext('2d'); fg.putImageData(out, 0, 0); por(fg, frente.img);
  if (preso) { const o = new Layer(); for (const s of style === 'rabo' ? [-1] : [-1, 1]) o.stamp('bow', E(36 + dy)[s < 0 ? 0 : 1] - s * 2, 36 + dy, look.bow || '#ff69b4', '#ffe2f1', { line: true, scale: 1.4 }); fg.imageSmoothingEnabled = false; fg.drawImage(o.toCanvas(), 0, 0, 512, 512); }
  const rel = ([x, y]) => [x - ch.neck, y + dy];
  const altura = { cacau: [3,0], dani: [0,0], gabi: [2,1], maisa: [3,1], shirley: [0,1] };
  const ears = ch.ears.map(([x,y], lado) => rel([x, y - (altura[ch.id]?.[lado] || 0)]));
  return { back, front, skin: A.skin, hair: tint || A.hair, info: { eyes: ch.eyes.map(rel), mouth: rel(ch.mouth), ears, top: rel(ch.top), hx, hw } };
}
