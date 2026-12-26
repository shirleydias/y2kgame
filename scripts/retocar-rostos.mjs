// RETOQUES: abre os olhos da Cacau e tira os óculos da Carol. Lê sprites-v4/ (que nunca muda) e grava as cópias usadas pelo jogo.
// CACAU
// 1) apaga os olhos fechados, completando a pele; 2) traz o formato dos olhos da Dani, que tem o rosto na mesma
// inclinação; 3) troca a íris azul por castanha. 
// CAROL
// 1) separa os olhos do resto da lente; 2) completa a pele por média dos vizinhos, repetida até alisar;
// 3) onde a armação cobria o cabelo, espelha as mechas do lado; 4) refaz contorno, pálpebra e bochechas.
// Uso: node scripts/retocar-rostos.mjs
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const ler = n => 'data:image/png;base64,' + fs.readFileSync(`sprites-v4/${n}.png`, 'base64'), b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage();
const png = await p.evaluate(async ([cacau, dani]) => {
  const abrir = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return [c, g, g.getImageData(0, 0, 512, 512)]; };
  const [cv, g, C] = await abrir(cacau), [, , D] = await abrir(dani), px = (m, x, y) => { const k = (y * 512 + x) * 4; return [m.data[k], m.data[k + 1], m.data[k + 2]]; }, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
  /** Pele "limpa": em cada coluna, liga a cor logo acima do olho à cor logo abaixo dele. */
  const limpa = (m, x0, x1, topo, base) => { const r = new Map(), media = (x, y) => { const s = [0, 0, 0]; let n = 0; for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) { const c = px(m, x + i, y + j); if (lum(c) < 118) continue; n++; c.forEach((v, k) => s[k] += v); } return n ? s.map(v => v / n) : px(m, x, y); }; for (let x = x0; x <= x1; x++) { const a = topo(x), A = media(x, a), B = media(x, base); for (let y = a; y <= base; y++) { const t = (y - a) / (base - a); r.set(y * 512 + x, A.map((v, k) => v + (B[k] - v) * t)); } } return r; };
  // Coordenadas em pixels de 512. dx, dy: deslocamento Dani -> Cacau.
  const OLHOS = [
    { cacau: [225, 264, x => x < 230 ? 103 : x < 233 ? 96 : 91, 117], dani: [211, 256, x => x < 224 ? 104 : 98, 126], dx: 10, dy: -7 },
    { cacau: [276, 309, x => x < 286 ? 87 : 85, 109], dani: [270, 303, x => x < 282 ? 92 : 89, 116], dx: 10, dy: -5 } ];
  const pele = OLHOS.map(o => limpa(C, ...o.cacau)), peleD = OLHOS.map(o => limpa(D, ...o.dani)), grava = (x, y, c) => { const k = (y * 512 + x) * 4; for (let i = 0; i < 3; i++) C.data[k + i] = Math.max(0, Math.min(255, Math.round(c[i]))); };
  for (const m of pele) for (const [i, c] of m) grava(i % 512, i >> 9, c);
  for (let y = 98; y <= 115; y++) for (let x = 221; x < 230; x++) if (lum(px(C, x, y)) < 125) grava(x, y, px(C, 231, y)); // canto do cílio antigo
  const IRIS = [[18, 8, 8], [62, 28, 15], [118, 62, 28], [156, 90, 44], [204, 138, 82]];
  OLHOS.forEach((o, n) => { for (const [i, s] of peleD[n]) { const x = i % 512, y = i >> 9, c = px(D, x, y), X = x + o.dx, Y = y + o.dy, l = lum(c), azul = c[2] - c[0];
    if (n === 0 && x < 222 && (y < 108 || y > 119)) continue; // contorno do rosto da Dani, não é olho
    if (azul > (l < 178 ? 2 : 14) && l < 205) { const q = Math.min(3.99, l / 176 * 4), a = Math.floor(q); grava(X, Y, IRIS[a].map((v, k) => v + (IRIS[a + 1][k] - v) * (q - a))); }      // íris: mesma luz, outra cor
    else if (l < lum(s) * .62 || c[2] > c[0] * .84) grava(X, Y, c);                                                                                                     // cílios e branco do olho
    else grava(X, Y, px(C, X, Y).map((v, k) => v * Math.min(1.03, c[k] / s[k]))); } });                                                                                // dobra da pálpebra: só a sombra
  g.putImageData(C, 0, 0); return cv.toDataURL('image/png').split(',')[1];
}, [ler('cacau'), ler('dani')]);
fs.writeFileSync('public/assets/characters/cacau.png', Buffer.from(png, 'base64'));
const carol = await p.evaluate(async ([carol, gabi]) => {
  const abrir = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return [c, g, g.getImageData(0, 0, i.width, i.height)]; };
  const [cv, g, C] = await abrir(carol), [, , D] = await abrir(gabi), W = C.width, d = C.data, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, px = (m, x, y) => { const k = (y * W + x) * 4; return [m.data[k], m.data[k + 1], m.data[k + 2]]; }, grava = (x, y, c) => { const k = (y * W + x) * 4; for (let i = 0; i < 3; i++) d[k + i] = Math.max(0, Math.min(255, Math.round(c[i]))); };
  const pele = [255, 203, 168], curva = (pts, y) => { let a = pts[0], b = pts.at(-1); for (const p of pts) { if (p[1] <= y) a = p; if (p[1] >= y) { b = p; break; } } return a[1] === b[1] ? a[0] : a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
  // medidas em meia escala (pixel / 2): lentes, ponte, olhos e as duas bordas do rosto
  const LENTES = [[114, 58], [143.8, 58]], OLHOS = [[114, 57], [142.5, 57]], ESQ = [[109.5, 44], [107, 49], [105.8, 54], [105.6, 60], [106.6, 66], [109, 72]], DIR = [[148, 44], [149.6, 49], [150.4, 54], [150.2, 60], [149.4, 66], [147, 72]];
  const lente = (x, y) => LENTES.some(([a, b]) => ((x - a) / 13) ** 2 + ((y - b) / 12.6) ** 2 < 1) || (x > 123 && x < 135 && y > 50 && y < 64.5) || (Math.abs(x - 129) < 28.5 && Math.abs(y - 56.5) < 3.5), olho = new Set();
  for (const [a, b] of OLHOS) { const cabe = i => { const x = i % W / 2, y = (i / W | 0) / 2, c = px(C, i % W, i / W | 0), r = Math.hypot(x - a, y - b); return x > 104 && x < 152 && Math.abs(x - a) < 10.2 && y > b - 7 && y < b + 6.3 && (lum(c) < 112 || c[2] > c[0] * .84) && (r < 7.2 || (lum(c) < 62 && c[0] - c[2] < 50) || c[2] > c[0] * .84); }, q = [b * 2 * W + a * 2]; olho.add(q[0]); for (let h = 0; h < q.length; h++) for (const p of [1, -1, W, -W]) { const n = q[h] + p; if (!olho.has(n) && cabe(n)) { olho.add(n); q.push(n); } } }
  for (let y = 100; y <= 123; y++) for (const [a] of OLHOS) { const l = [...olho].filter(i => (i / W | 0) === y && Math.abs(i % W - a * 2) < 24).map(i => i % W); if (l.length) for (let x = Math.min(...l); x <= Math.max(...l); x++) olho.add(y * W + x); } // completa a íris
  const rosto = new Map(), cabelo = []; for (let y = 88; y < 146; y++) for (let x = 196; x < 318; x++) { const X = x / 2, Y = y / 2, i = y * W + x; if (!lente(X, Y) || olho.has(i) || (Y < 48.6 && lum(px(C, x, y)) < 125)) continue; if (X > curva(ESQ, Y) && X < curva(DIR, Y)) rosto.set(i, pele.slice()); else cabelo.push([x, y]); }
  const fixo = i => { const c = px(C, i % W, i / W | 0); return !rosto.has(i) && !olho.has(i) && lum(c) > 175 && Math.abs(c[1] / c[0] - .8) < .06 && Math.abs(c[2] / c[0] - .66) < .08 ? c : null; };
  for (let n = 0; n < 500; n++) for (const [i, c] of rosto) { const s = [0, 0, 0]; let q = 0; for (const p of [1, -1, W, -W]) { const v = rosto.get(i + p) || fixo(i + p); if (v) { q++; for (let k = 0; k < 3; k++) s[k] += v[k]; } } if (q) for (let k = 0; k < 3; k++) c[k] = s[k] / q; }
  const antes = new Uint8ClampedArray(d); // o cabelo espelhado sai da imagem ainda sem retoque
  for (const [x, y] of cabelo) { const lado = x < 256 ? 201 : 314, m = 2 * lado - x, k = (y * W + m) * 4; if (antes[k + 3] > 200) grava(x, y, [antes[k], antes[k + 1], antes[k + 2]]); }
  for (const [i, c] of rosto) { const x = i % W, y = i / W | 0, X = x / 2, Y = y / 2; let v = c; for (const [a, b] of [[108.5, 65], [147, 65]]) { const r = ((X - a) / 7) ** 2 + ((Y - b) / 4) ** 2; if (r < 1) v = v.map((q, k) => q + ([250, 142, 122][k] - q) * .42 * (1 - r)); } grava(x, y, v); }
  // dobra da pálpebra: vem do olho esquerdo da Gabi, como sombra (proporção em relação à pele dela); no direito, espelhada
  const base = px(D, 252, 92); for (const s of [1, -1]) for (let y = 97; y < 110; y++) for (let x = 212; x < 252; x++) { const c = px(D, x, y), l = lum(c) / lum(base); if (l < .62 || l > .97 || c[2] > c[0] * .84) continue; const X = Math.round(s > 0 ? x - 2 : 285 - (x - 230)), Y = y + 1, i = Y * W + X; if (rosto.has(i)) grava(X, Y, px(C, X, Y).map((v, k) => v * c[k] / base[k])); }
  for (let y = 92; y < 142; y++) for (const [B, s] of [[ESQ, -1], [DIR, 1]]) for (let k = 0; k < 2; k++) { const x = Math.round(curva(B, y / 2) * 2) + s * k; if (lente(x / 2, y / 2) && !olho.has(y * W + x)) grava(x, y, k ? [44, 16, 14] : [92, 40, 28]); } // contorno do rosto
  for (let y = 92; y < 142; y++) for (let x = 198; x < 316; x++) { if (!lente(x / 2, y / 2) || olho.has(y * W + x)) continue; const v = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v.push(px(C, x + i, y + j)); const c = v[4]; v.sort((a, b) => lum(a) - lum(b)); if (lum(c) - lum(v[4]) > 45) grava(x, y, v[4]); } // pontinhos claros isolados
  g.putImageData(C, 0, 0); return cv.toDataURL('image/png').split(',')[1];
}, [ler('carol'), ler('gabi')]);
fs.writeFileSync('public/assets/characters/carol.png', Buffer.from(carol, 'base64')); await b.close(); console.log('cacau.png e carol.png atualizados em public/assets/characters');
