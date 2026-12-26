// MOLDES DE ROUPA. Cada molde recebe (put, p, m, ctx) e desenha em uma ou mais camadas.
// put(z) devolve a camada de profundidade z. p = parâmetros, m = materiais [principal, 2º, 3º].
import { L, P, S, poly, ell, hash, ramp, rgb2hex } from './pixel.js';
import { torso, torsoW, arm, banda, armPoint, leg, legC, legW, dedosSegurando } from './body.js';

export const Z = { costas: 0, meia: 20, sapato: 25, baixo: 30, saia: 32, blusa: 35, vestido: 38, cinto: 40, colar: 42, casaco: 45, bracos: 50, manga: 52, mangaCasaco: 54, pulso: 56, bolsa: 58, mao: 60, cabeca: 70, brinco: 72, oculos: 74, topo: 76, efeito: 80 };
const both = f => [f(-1), f(1)];
const dk = m => rgb2hex(ramp(m.c)[0]), hi = m => rgb2hex(ramp(m.c)[4]);
const NECK = {
  redonda: [ell(0, 85, 9, 6)], canoa: [ell(0, 85, 14, 5)], v: [poly([[-10, 82], [10, 82], [0, 103]])], quadrada: [poly([[-11, 82], [11, 82], [10, 99], [-10, 99]])], funda: [ell(0, 86, 12, 11)],
  alta: [], camisa: [poly([[-5, 82], [5, 82], [0, 94]])],
  regata: [ell(0, 87, 11, 11), ell(23, 92, 6.5, 13), ell(-23, 92, 6.5, 13)],
  alcinha: [P('M-15 80 L15 80 L14 97 Q0 104 -14 97Z'), P('M17 80 L30 80 L30 107 L20 105Z'), P('M-17 80 L-30 80 L-30 107 L-20 105Z')],
  frente: [P('M-6 80 L6 80 L6 84 Q0 100 -5 84Z'), P('M10 80 L30 80 L30 107 L20 105 Q10 98 10 80Z'), P('M-10 80 L-30 80 L-30 107 L-20 105 Q-10 98 -10 80Z')],
  tomara: [P('M-30 78 L30 78 L30 97 L20 98 Q10 93 0 100 Q-10 93 -20 98 L-30 97Z')], ombro: [P('M-30 78 L30 78 L30 92 Q0 101 -30 92Z')],
};
const pleats = n => (x, y, v) => Math.sin(x * n / (.55 + v * .5)) * .26;
const drape = (x, y, v) => Math.sin(x * .28 + Math.sin(y * .05)) * .13 * (.3 + v);

function saia(o, m, y0, y1, w1, hem = 'reta', w0 = torsoW(y0) + 1.6, bulge = 0) {
  return c => {
    c.beginPath(); c.moveTo(-w0, y0); c.lineTo(w0, y0);
    c.quadraticCurveTo(w0 + bulge + (w1 - w0) * .45, y0 + (y1 - y0) * .45, w1, y1);
    const n = 24; for (let i = 0; i <= n; i++) { const u = i / n, x = w1 - 2 * w1 * u, arc = Math.sin(u * Math.PI) * w1 * .1; const e = hem === 'babado' ? (i % 2) * 2.5 : hem === 'petala' ? -(Math.abs((u * 6) % 1 - .5)) * 14 + 5 : hem === 'recorte' ? Math.sin(u * Math.PI * 8) ** 2 * 4 : 0; c.lineTo(x, y1 + arc + e); }
    c.quadraticCurveTo(-(w0 + bulge + (w1 - w0) * .45), y0 + (y1 - y0) * .45, -w0, y0); c.closePath(); c.fill();
  };
}
function mangas(put, z, p, m, x, extra = 0) {
  const g = put(z), t = { curta: .38, boba: .3, meia: .6, longa: .97, sino: .95, cava: 0, bufante: .97 }[p.manga] || 0; if (!t) return;
  for (const s of [-1, 1]) {
    const f = { fold: (a, b) => Math.sin(b * .5 + a * .2) * .1 };
    if (p.manga === 'boba') { const [a, b] = armPoint(x.pose, s, .1); g.shape(m[0], [ell(a + s * 1.5, b + 1, 9.5 + extra, 9)], { fold: (q, r) => Math.sin(q * 1.1) * .18 }); }
    else g.shape(m[0], [arm(x.pose, s, 0, t, 1.3 + extra, p.manga === 'sino' ? 5.5 : p.manga === 'bufante' ? 4 : 1.8 + extra)], f);
    if (p.punho || p.manga === 'bufante') g.shape(m[p.punho] || m[1] || m[0], [banda(x.pose, s, t + .05, 5, (p.manga === 'bufante' ? 3 : 2.6) + extra)], { flat: 1 });
    if (p.listraManga) g.shape(m[1], [banda(x.pose, s, t * .72, 5, 2.4 + extra)], { flat: 1 });
  }
}
const costura = (g, s, c = '#f1c98a') => g.line(c, L(s), { dash: 2 });

export const TEMPLATES = {
  // ---------------- BLUSAS ----------------
  blusa(put, p, m, x) {
    const g = put(Z.blusa), y1 = p.fim || 133, bare = ['tomara', 'ombro', 'alcinha', 'frente', 'regata'].includes(p.gola);
    g.shape(m[0], [torso(p.gola === 'alta' ? 78 : 86, y1, 1.3, p.solta || 1.4), ...(p.gola === 'alta' ? [P('M-8.5 76 L8.5 76 L9 90 L-9 90Z')] : [])], { sub: NECK[p.gola || 'redonda'], fold: p.franzido ? (a, b) => Math.sin(b * .8) * .07 : (a, b) => Math.sin(b * .32 + a * .16) * .08 });
    if (p.alca) for (const s of [-1, 1]) g.shape(m[1] || m[0], [poly([[s * 7, 84], [s * 10, 84], [s * 14, 100], [s * 11, 100]])], { flat: 1 });
    if (p.barra) g.shape(m[p.barra], [torso(y1 - 4, y1, 1.8)], { flat: 1 });
    if (p.golinha) g.shape(m[p.golinha], [ell(0, 86, 11.5, 8)], { sub: [ell(0, 84, 8.5, 6), P('M-20 70 H20 V84 H-20Z')], flat: 1 });
    if (p.camisa) { g.shape(m[1], [S('M0 95 L3 86 L9 83 L13 89 L7 96Z')], { flat: 1 }); g.line(dk(m[0]), L(`0 96 0 ${y1}`), {}); for (let y = 100; y < y1; y += 8) g.dot(1, y, hi(m[1]), 2); }
    if (p.gravata) g.shape(m[2], [P('M-2.5 91 L2.5 91 L2 96 L4.5 120 L0 126 L-4.5 120 L-2 96Z')], {});
    if (p.laco) g.stamp('bow', 0, p.lacoY || 98, m[1].c, hi(m[1]), { line: true });
    if (p.motivo) g.stamp(p.motivo, 0, 110, m[1].c, (m[2] || { c: '#fff' }).c, { scale: p.grande ? 2 : 1, line: p.contorno });
    if (p.strass) for (let i = -3; i <= 3; i++) g.dot(i * 4, 99 + Math.abs(i) * -1.2 + 3, i % 2 ? '#fff' : '#ffd1f0', 2);
    if (p.corset) { for (const a of [-9, 0, 9]) g.line(dk(m[0]), L(`${a} 99 ${a * .8} ${y1}`)); for (let y = 104; y < y1 - 2; y += 5) g.line(hi(m[1] || m[0]), L(`-3 ${y} 3 ${y + 3}`)); }
    if (p.babado) g.shape(m[1] || m[0], [saia(0, 0, y1 - 5, y1 + 4, torsoW(y1) + 5, 'babado')], { fold: pleats(.9) });
    if (p.faixa) g.shape(m[1], [torso(104, 113, 1.5)], { flat: 1 });
    if (p.texto) { const w = p.texto.length * 4; [...p.texto].forEach((ch, i) => FONT(g, ch, i * 4 - w / 2 + .5, p.motivo ? 119 : 107, m[1].c)); }
    mangas(put, Z.manga, p, m, x); if (p.gola === 'ombro') put(Z.manga).shape(m[0], both(s => arm(x.pose, s, .06, .3, 1.8)), {});
  },
  // ---------------- CALÇAS ----------------
  calca(put, p, m) {
    const g = put(Z.baixo), y1 = p.fim || 243, J = p.joelho ?? 3, H = p.boca ?? 8, T = p.coxa ?? 1.5;
    const f = y => y < 192 ? T + (J - T) * Math.max(0, (y - 160) / 32) : J + (H - J) * ((y - 192) / (y1 - 192)) ** (p.curva || 1.3);
    const jeans = m[0].fin === 'jeans';
    g.shape(m[0], [torso(p.alta ? 126 : 133, 157, 1.2), leg(-1, 148, y1, f), leg(1, 148, y1, f)], { fold: (a, y) => Math.sin(y * .22 + a * .12) * .08 + (Math.abs(Math.abs(a) - 5) < 2 ? -.06 : 0) });
    const top = p.alta ? 126 : 133;
    g.line(dk(m[0]), L(`0 ${top + 6} 0 158`)); g.line(rgb2hex(ramp(m[0].c).line), L(`0 158 0 ${y1}`), { w: 2 }); g.line(dk(m[0]), L(`-16 ${top + 6} 16 ${top + 6}`));
    if (p.bolso !== 0) for (const s of [-1, 1]) { g.line(dk(m[0]), L(`${s * 9} ${top + 7} ${s * 12} ${top + 13} ${s * 20} ${top + 14}`)); if (jeans) costura(g, `${s * 8} ${top + 8} ${s * 11} ${top + 15} ${s * 20} ${top + 16}`); }
    if (jeans) { g.dot(-1, top + 2, '#ffe7a3', 3); costura(g, `4 ${top + 7} 4 158 0 162`); for (const s of [-1, 1]) { g.dot(s * 10, top, hi(m[0]), 2, 6); costura(g, Array.from({ length: 12 }, (_, i) => { const y = 156 + i * (y1 - 158) / 11; return `${s * (legC(y) + legW(y) + f(y) - 3)} ${y}`; }).join(' ')); } }
    if (p.cargo) for (const s of [-1, 1]) for (const y of [174, 206]) { const X = legC(y) + legW(y) + f(y) - 4; g.shape(m[0], [poly([[s * (X - 8), y], [s * (X + 6), y - 1], [s * (X + 7), y + 18], [s * (X - 7), y + 19]])], {}); g.shape(m[0], [poly([[s * (X - 9), y - 2], [s * (X + 7), y - 3], [s * (X + 7), y + 4], [s * (X - 8), y + 5]])], {}); g.dot(s * X, y + 1, '#fff1c9', 2); }
    if (p.lateral) for (const s of [-1, 1]) g.line(m[1].c, L(Array.from({ length: 12 }, (_, i) => { const y = 140 + i * (y1 - 142) / 11, X = y < 157 ? torsoW(y) - 2 : legC(y) + legW(y) + f(y) - 4; return `${s * X} ${y}`; }).join(' ')), { w: 3 });
    if (p.bordado) for (const s of [-1, 1]) { g.stamp(p.bordado, s * 17, y1 - 18, m[1].c, (m[2] || m[1]).c, { scale: 1 }); g.stamp(p.bordado, s * 21, y1 - 34, (m[2] || m[1]).c, m[1].c, {}); g.stamp(p.bordado, s * 13, 172, m[1].c, (m[2] || m[1]).c); }
    if (p.rasgo) for (const s of [-1, 1]) for (const y of [180, 188, 196]) { g.dot(s * 13 - 5, y, '#f2ead9', 9, 1); g.dot(s * 13 - 4, y + 1, dk(m[0]), 8, 1); }
    if (p.barraCor) g.shape(m[1], both(s => leg(s, y1 - 8, y1, y => f(y) + .6)), { fold: m[1].fin === 'pelucia' ? (a, y) => hash(a, y) * .2 : null });
    if (p.brilhoCos) for (let a = -16; a <= 14; a += 4) g.dot(a, top + 2, a % 8 ? '#fff' : '#ffb6e6', 2);
  },
  // ---------------- SAIAS ----------------
  saia(put, p, m) {
    const g = put(Z.saia), y1 = p.fim || 168, w = p.roda || 30;
    if (p.anagua) put(Z.saia - 1).shape(m[p.anagua], [saia(0, 0, 134, y1 + 5, w + 1, 'babado')], { fold: pleats(1.1) });
    if (p.camadas) for (let i = p.camadas - 1; i >= 0; i--) { const u = (i + 1) / p.camadas; g.shape(m[i % 2 && m[1] ? 1 : 0], [saia(0, 0, 131, 131 + (y1 - 131) * u, 17 + (w - 17) * u, p.barra || 'babado')], { fold: pleats(.75) }); }
    else g.shape(m[0], [saia(0, 0, 131, y1, w, p.barra || 'reta', undefined, p.vol || 0)], { fold: p.pregas ? pleats(p.pregas) : drape });
    if (p.fio) g.line(m[1].c, c => { c.beginPath(); c.moveTo(-w, y1 - 4); c.quadraticCurveTo(0, y1 + w * .2 - 4, w, y1 - 4); }, { w: 2 });
    g.shape(p.cos ? m[p.cos] : m[0], [torso(129, 135, 1.8)], { flat: 1 });
    if (m[0].fin === 'jeans') { g.line(dk(m[0]), L(`0 135 0 ${y1 - 4}`)); costura(g, `3 136 3 150 0 153`); for (const s of [-1, 1]) { costura(g, `${s * 8} 137 ${s * 11} 145 ${s * 22} 146`); g.dot(s * 10, 129, hi(m[0]), 2, 6); } costura(g, `${-w + 2} ${y1 - 4} -12 ${y1 - 1} 12 ${y1 - 1} ${w - 2} ${y1 - 4}`); g.dot(-1, 131, '#ffe7a3', 3); }
    if (p.laco) g.stamp('bow', p.lado || 0, 134, m[1].c, hi(m[1]), { line: true });
    if (p.motivo) for (const [a, b] of [[-14, 156], [2, 162], [16, 154]]) g.stamp(p.motivo, a, b, m[1].c, (m[2] || m[1]).c);
    if (p.corrente) g.line('#dfe2ee', c => { c.beginPath(); c.moveTo(-18, 137); c.quadraticCurveTo(-4, 160, 14, 139); }, { w: 2, dash: 2 });
  },
  // ---------------- VESTIDOS ----------------
  vestido(put, p, m, x) {
    const g = put(Z.vestido), y1 = p.fim || 180, w = p.roda || 34, bc = p.corpo != null ? m[p.corpo] : m[0];
    if (p.anagua) g.shape(m[p.anagua], [saia(0, 0, 138, y1 + 5, w + 1, 'babado', 20, p.vol || 0)], { fold: pleats(1.1) });
    if (p.camadas) for (let i = p.camadas - 1; i >= 0; i--) { const u = (i + 1) / p.camadas; g.shape(m[i % 2 && m[1] ? 1 : 0], [saia(0, 0, 128, 128 + (y1 - 128) * u, 17 + (w - 17) * u ** .8, p.barra || 'babado', 16, p.vol || 0)], { fold: pleats(.6) }); }
    else g.shape(m[0], [saia(0, 0, p.reto ? 120 : 128, y1, w, p.barra || 'reta', 16, p.vol || 0)], { fold: p.pregas ? pleats(p.pregas) : drape });
    if (p.sobre) g.shape(m[p.sobre], [c => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, 129); c.quadraticCurveTo(s * (w * .5), 142, s * (w * .42), y1 - 2); c.lineTo(s * w * .97, y1 - 3); c.quadraticCurveTo(s * (w * .7 + (p.vol || 0)), 145, s * 16, 129); c.fill(); } }], { fold: drape });
    if (p.fio) for (const d of [4, 9]) g.line(m[1].c, c => { c.beginPath(); c.moveTo(-w, y1 - d); c.quadraticCurveTo(0, y1 + w * .2 - d, w, y1 - d); }, { w: 1 });
    if (p.motivo) for (const [a, b] of [[-.55, .5], [.05, .62], [.55, .48], [-.25, .82], [.38, .84]]) g.stamp(p.motivo, a * w, 130 + (y1 - 130) * b, m[1].c, (m[2] || m[1]).c, { clip: g.last });
    g.shape(bc, [torso(86, 131, 1.3), ...(p.gola === 'alta' ? [P('M-8.5 76 L8.5 76 L9 90 L-9 90Z')] : [])], { sub: NECK[p.gola || 'tomara'], fold: (a, b) => Math.sin(b * .3 + a * .2) * .08 });
    if (p.golinha) g.shape(m[p.golinha], [S('M0 94 L2 86 L9 83 L14 89 L8 97Z')], { flat: 1 });
    if (p.avental) g.shape(m[p.avental], [P(`M-10 101 L10 101 L11 129 L${w * .5} ${y1 - 8} L${-w * .5} ${y1 - 8} L-11 129Z`)], { fold: pleats(.5) });
    if (p.corset) { for (const a of [-8, 0, 8]) g.line(dk(bc), L(`${a} 100 ${a * .8} 129`)); for (let y = 103; y < 127; y += 5) g.line(hi(m[1] || bc), L(`-3 ${y} 3 ${y + 3}`)); }
    if (p.faixa) g.shape(m[p.faixa], [torso(125, 132, 2)], { flat: 1 });
    if (p.laco) g.stamp('bow', 0, p.lacoY || 128, m[1].c, hi(m[1]), { line: true, scale: p.lacao ? 2 : 1 });
    if (p.pedra) { g.stamp('heart', 0, 101, p.pedra, '#fff', { line: true }); }
    if (p.strass) for (let i = 0; i < 26; i++) { const a = (hash(i, 7) - .5) * 1.5, b = hash(i, 11); g.dot(a * (16 + (w - 16) * b), 128 + (y1 - 132) * b, i % 3 ? '#fff' : '#ffe08a', i % 4 ? 1 : 2); }
    mangas(put, Z.manga, p, m, x); if (p.gola === 'ombro') put(Z.manga).shape(bc, both(s => arm(x.pose, s, .06, .28, 2)), {});
  },
  // ---------------- CASACOS ----------------
  casaco(put, p, m, x) {
    const g = put(Z.casaco), y1 = p.fim || 138, a = p.abre ?? 7, b = p.abreFim ?? 11;
    const fur = m[0].fin === 'pelucia';
    g.shape(m[0], [torso(86, y1, fur ? 4.5 : 2.8, p.folga || (fur ? 6 : 3.4))], { sub: p.fechado ? [ell(0, 84, 9, 8)] : [poly([[-a, 80], [a, 80], [b, y1 + 4], [-b, y1 + 4]])], fold: (q, r) => Math.sin(r * .3 + q * .2) * .09 });
    if (p.barra) g.shape(m[p.barra], [torso(y1 - 5, y1, fur ? 6 : 4)], { sub: p.fechado ? [] : [poly([[-b, 80], [b, 80], [b, y1 + 4], [-b, y1 + 4]])], fold: q => q % 2 ? -.15 : 0 });
    if (p.lapela) g.shape(m[p.lapela - 1] || m[0], [S(`M${a} 84 L15 86 L18 98 L${a + 5} 112 L${a + 1} 108Z`)], {});
    if (p.gola === 'pelo') g.shape(m[1], [S('M5 82 Q14 78 19 88 L15 112 Q8 108 6 96Z')], {});
    if (p.gola === 'alta') g.shape(m[0], [S('M5 78 L10 76 L14 88 L7 93Z')], {});
    if (p.capuz) { g.shape(m[0], [S('M4 90 Q8 78 17 84 Q20 90 14 94 Q8 98 4 90Z')], {}); for (const s of [-1, 1]) g.line(hi(m[1] || m[0]), L(`${s * 5} 94 ${s * 5} 110`), { clip: null }); }
    if (p.ziper) for (const s of p.fechado ? [0] : [-1, 1]) g.line('#dde0ee', L(`${s * (a + 1.5)} 92 ${s * (b + 1.5)} ${y1}`), { dash: 1 });
    if (p.bolsos) for (const s of [-1, 1]) { g.line(dk(m[0]), L(`${s * 13} ${y1 - 18} ${s * 19} ${y1 - 16}`)); if (m[0].fin === 'jeans') { costura(g, `${s * 10} 104 ${s * 18} 104 ${s * 18} 112 ${s * 14} 114 ${s * 10} 112`); g.dot(s * 14, 103, '#ffe7a3', 2); } }
    if (p.botoes) for (let y = 104; y < y1 - 3; y += 9) g.dot(b + 1, y, p.botoes, 2);
    if (p.motivo) g.stamp(p.motivo, 14, 106, m[1].c, '#fff', {});
    if (p.fechado && p.motivoG) g.stamp(p.motivoG, 0, 112, m[1].c, '#fff', { scale: 2 });
    if (p.tachas) for (const s of [-1, 1]) for (let y = 94; y < 106; y += 4) g.dot(s * 17, y, '#f0f2fa', 2);
    if (p.laco) g.stamp('bow', 0, 94, m[1].c, hi(m[1]), { line: true });
    if (p.ombreira) put(Z.mangaCasaco + .5).shape(m[1], both(s => ell(s * 20, 92, 7, 4)), {});
    mangas(put, Z.mangaCasaco, { manga: 'longa', ...p }, m, x, fur ? 3 : .9);
  },
  // ---------------- MEIAS ----------------
  meia(put, p, m) {
    const g = put(Z.meia); g.shape(m[0], both(s => leg(s, p.y || 200, 242, () => p.folga || .7)), { flat: p.folga ? 0 : 1, fold: p.folga ? (a, y) => Math.sin(y * .9) * .3 : null });
    if (p.barra) g.shape(m[1], both(s => leg(s, p.y || 200, (p.y || 200) + 5, () => 1.6)), { flat: 1 });
    if (p.laco) for (const s of [-1, 1]) g.stamp('bow', s * 14, (p.y || 200) + 2, m[1].c, hi(m[1]), { line: true });
  },
  // ---------------- CALÇADOS ----------------
  sapato(put, p, m) {
    const g = put(Z.sapato), t = p.tipo;
    for (const s of [-1, 1]) {
      const M = d => c => { c.save(); c.scale(s, 1); P(d)(c); c.restore(); }, ln = (col, str, o) => { const n = str.split(' ').map((v, i) => i % 2 ? v : v * s).join(' '); g.line(col, L(n), o); };
      if (t === 'tenis') {
        g.shape(m[0], [M('M8 231 Q16 227 23 231 L25 240 Q31 242 31 249 L2 249 Q2 241 7 239Z')]);
        g.shape(m[1], [M('M4 249 Q6 240 15 241 Q26 241 29 249Z')], { flat: 1 }); g.shape(m[2] || { c: '#ffffff' }, [M(`M1 ${p.plat ? 245 : 247} L32 ${p.plat ? 245 : 247} L31 253 L2 253Z`)], { flat: 1 });
        for (const y of [233, 236, 239]) ln((m[2] || { c: '#fff' }).c, `11 ${y} 20 ${y + 1}`); if (p.motivo) g.stamp(p.motivo, s * 25, 243, (m[2] || m[1]).c);
      } else if (t === 'bota') {
        const y = p.cano || 214, w = p.larga || 1.5;
        g.shape(m[0], [leg(s, y, 243, () => w), M('M7 236 L24 236 Q30 240 30 249 L3 249 Q3 241 7 236Z')], { fold: (a, r) => Math.sin(r * .45) * .1 });
        g.shape(m[1] || m[0], [M(p.salto ? 'M4 247 L29 247 L28 253 L18 253 L17 250 L4 251Z' : `M2 ${p.plat ? 243 : 247} L31 ${p.plat ? 243 : 247} L31 253 L2 253Z`)], {});
        if (p.cadarco) for (let r = y + 5; r < 240; r += 5) ln(p.cadarco, `10 ${r} 20 ${r + 2}`);
        if (p.fivela) for (const r of [y + 7, y + 17, y + 27].filter(q => q < 242)) { g.shape(m[1] || m[0], [leg(s, r, r + 3, () => w + .8)], { flat: 1 }); g.dot(s * 15 - 2, r, '#f4f4ff', 4, 4); }
        if (p.pelo) g.shape(m[2] || m[1], [leg(s, y - 3, y + 5, () => w + 2.4)], { fold: (a, r) => (hash(a, r) - .5) * .5 });
        if (p.motivo) g.stamp(p.motivo, s * 15, y + 12, (m[2] || m[1]).c, '#fff');
      } else if (t === 'boneca') {
        g.shape(m[0], [M('M4 243 Q8 239 15 239 Q26 239 29 247 L29 250 L3 250Z')], { sub: [ell(s * 14, 240, 7, 4)] });
        if (p.tira) g.shape(m[0], [M('M7 235 L22 235 L23 239 L7 239Z')], { flat: 1 }); g.shape(m[1] || m[0], [M(`M2 ${p.plat ? 245 : 249} L30 ${p.plat ? 245 : 249} L30 253 L2 253Z`)], { flat: 1 });
        if (p.motivo) g.stamp(p.motivo, s * 16, 246, (m[1] || m[0]).c, '#fff', { line: true });
      } else if (t === 'sandalia') {
        g.shape(m[1] || m[0], [M(p.salto ? 'M4 248 L28 248 L28 253 L19 253 L18 250 L4 251Z' : `M3 ${p.plat ? 244 : 248} L30 ${p.plat ? 244 : 248} L30 253 L3 253Z`)], {});
        g.shape(m[0], [M('M5 242 L26 240 L28 246 L4 247Z'), M('M8 231 L22 231 L22 234 L8 234Z')], {}); if (p.motivo) g.stamp(p.motivo, s * 16, 244, (m[2] || m[1]).c, '#fff', { line: true });
        if (p.amarra) for (const r of [208, 216, 224]) { ln(m[0].c, `8 ${r} 22 ${r + 6}`, { clip: null, w: 2 }); ln(m[0].c, `22 ${r} 8 ${r + 6}`, { clip: null, w: 2 }); }
      } else { // salto
        g.shape(m[0], [M('M5 243 Q9 238 15 239 Q24 239 28 247 L27 250 L4 250Z')], { sub: [ell(s * 14, 240, 6, 3.6)] }); g.shape(m[1] || m[0], [M('M19 249 L27 249 L25 254 L22 254Z'), M('M4 249 L15 249 L14 252 L4 252Z')], {});
        if (p.motivo) g.stamp(p.motivo, s * 16, 246, (m[1] || m[0]).c, '#fff', { line: true });
      }
    }
  },
  // ---------------- CINTOS E COLARES ----------------
  cinto(put, p, m) {
    const g = put(Z.cinto);
    if (p.tipo === 'corrente') { for (const d of p.dupla ? [0, 7] : [0]) g.line(m[0].c, c => { c.beginPath(); c.moveTo(-19, 133); c.quadraticCurveTo(0, 150 + d * 1.6, 19, 134); }, { w: 3, dash: 2, clip: null }); if (p.motivo) g.stamp(p.motivo, 7, 147, m[1].c, '#fff', { line: true }); return; }
    g.shape(m[0], [torso(p.y || 129, (p.y || 129) + (p.larg || 6), 2.4)], { flat: 1 });
    if (p.tachas) for (let a = -18; a <= 16; a += 4) g.dot(a, (p.y || 129) + 2, a % 8 ? '#ffffff' : m[1].c, 2);
    if (p.motivo) g.stamp(p.motivo, 0, (p.y || 129) + 3, m[1].c, '#fff', { line: true, scale: p.grande ? 2 : 1 }); else g.shape(m[1], [P(`M-5 128 L5 128 L5 136 L-5 136Z`)], { sub: [P('M-2 131 L2 131 L2 133 L-2 133Z')] });
  },
  colar(put, p, m) {
    const g = put(Z.colar), y = p.y || 96;
    if (p.tipo === 'gargantilha') { g.shape(m[0], [P('M-8 80 Q0 85 8 80 L8 85 Q0 90 -8 85Z')], { flat: 1 }); if (p.motivo) g.stamp(p.motivo, 0, 88, m[1].c, '#fff', { line: true }); return; }
    if (p.tipo === 'perolas') { for (const d of [0, ...(p.dupla ? [7] : [])]) for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1, a = u * 11, b = 86 + (1 - u * u) * (y - 86 + d); g.shape(m[0], [ell(a, b, 2)], {}); } }
    else for (const d of [0, ...(p.dupla ? [8] : [])]) g.line(m[0].c, c => { c.beginPath(); c.moveTo(-10, 85); c.quadraticCurveTo(0, y * 2 - 85 + d * 2, 10, 85); }, { w: p.grosso ? 3 : 1.6, clip: null, dash: p.grosso ? 2 : 0 });
    if (p.motivo) g.stamp(p.motivo, 0, y + 4 + (p.dupla ? 8 : 0), m[1].c, '#fff', { line: true });
  },
  pulseira(put, p, m, x) { const g = put(Z.pulso); for (const s of p.uma ? [1] : [-1, 1]) for (let i = 0; i < (p.n || 2); i++) g.shape(m[i % m.length], [banda(x.pose, s, .95 - i * .085, 3.6, 1.6)], { flat: 1 }); if (p.motivo) { const [a, b] = armPoint(x.pose, 1, .82); g.stamp(p.motivo, a, b, m[1].c, '#fff', { line: true }); } },
  // ---------------- BOLSAS (seguem a mão esquerda da tela) ----------------
  bolsa(put, p, m, x) {
    if (p.tipo === 'mochila') { const b = put(Z.costas + 2); b.shape(m[0], [P('M-27 92 Q0 82 27 92 L29 138 Q0 146 -29 138Z')], {}); const g = put(Z.casaco + 1); for (const s of [-1, 1]) g.shape(m[1] || m[0], [poly([[s * 11, 87], [s * 16, 87], [s * 18, 122], [s * 14, 122]])], { flat: 1 }); if (p.orelhas) for (const s of [-1, 1]) b.shape(m[0], [ell(s * 27, 88, 7)], {}); return; }
    const g = put(Z.bolsa), [hx, hy] = armPoint(x.pose, -1, .74), W = p.larg || 15, H = p.alt || 15, cx = hx - 5, y = hy + 14;
    g.line(rgb2hex(ramp(m[p.alca || 0].c)[1]), c => { c.beginPath(); c.moveTo(cx - W + 4, y + 2); c.quadraticCurveTo(cx, y - 30, cx + W - 4, y + 2); }, { w: 4, clip: null }); g.line(m[p.alca || 0].c, c => { c.beginPath(); c.moveTo(cx - W + 4, y + 2); c.quadraticCurveTo(cx, y - 30, cx + W - 4, y + 2); }, { w: 2, clip: null });
    if (p.forma === 'coracao') g.shape(m[0], [P(`M${cx} ${y + H * 1.7} C${cx - W * 2} ${y + 6} ${cx - W * .8} ${y - 9} ${cx} ${y + 4} C${cx + W * .8} ${y - 9} ${cx + W * 2} ${y + 6} ${cx} ${y + H * 1.7}Z`)], {});
    else if (p.forma === 'bicho') { g.shape(m[0], [ell(cx, y + H * .7, W * .85, H * .8), ell(cx - 7, y - 5, 4, p.orelhao || 6), ell(cx + 7, y - 5, 4, p.orelhao || 6)], {}); g.dot(cx - 5, y + 8, '#2a1030', 2, 3); g.dot(cx + 4, y + 8, '#2a1030', 2, 3); g.dot(cx - 1, y + 12, '#ff6fae', 2); }
    else if (p.forma === 'morango') { g.shape(m[0], [P(`M${cx - W} ${y + 2} Q${cx} ${y - 5} ${cx + W} ${y + 2} Q${cx + W * .7} ${y + H * 1.3} ${cx} ${y + H * 1.5} Q${cx - W * .7} ${y + H * 1.3} ${cx - W} ${y + 2}Z`)], {}); for (let i = 0; i < 9; i++) g.dot(cx - 9 + (i % 3) * 8 + (i > 2 ? 2 : 0), y + 7 + ((i / 3) | 0) * 5, '#fff3b8', 1, 2); g.shape(m[1], [ell(cx, y + 1, 9, 3)], {}); }
    else if (p.forma === 'lua') g.shape(m[0], [ell(cx, y + H * .7, W * .9)], { sub: [ell(cx + 6, y + 4, W * .65)] });
    else { g.shape(m[0], [P(`M${cx - W} ${y} Q${cx} ${y + 5} ${cx + W} ${y} L${cx + W + 1} ${y + H} Q${cx} ${y + H + 6} ${cx - W - 1} ${y + H}Z`)], {}); if (p.aba) g.shape(m[1] || m[0], [P(`M${cx - W} ${y} Q${cx} ${y + 5} ${cx + W} ${y} L${cx + W} ${y + 6} Q${cx} ${y + 13} ${cx - W} ${y + 6}Z`)], {}); }
    if (p.motivo) g.stamp(p.motivo, cx, y + H * .62 + 1, m[1].c, (m[2] || { c: '#fff' }).c, { line: p.contorno });
    if (p.corrente) g.line('#f0f0fa', c => { c.beginPath(); c.moveTo(cx - W + 4, y + 2); c.quadraticCurveTo(cx, y - 30, cx + W - 4, y + 2); }, { w: 2, dash: 2, clip: null });
  },
  // ---------------- OBJETOS DE MÃO ----------------
  mao(put, p, m, x) {
    const g = put(Z.mao), [hx, hy] = armPoint(x.pose, 1, 1), t = p.tipo, y = hy - 6;
    if (t === 'flip') { g.shape(m[0], [P(`M${hx - 5} ${y - 16} h10 v13 h-10Z`)], {}); g.shape({ c: '#bfeaff' }, [P(`M${hx - 3} ${y - 14} h6 v8 h-6Z`)], { flat: 1 }); g.shape(m[0], [P(`M${hx - 5} ${y - 3} h10 v13 h-10Z`)], {}); for (let i = 0; i < 6; i++) g.dot(hx - 3 + (i % 3) * 3, y + 1 + ((i / 3) | 0) * 3, '#fff', 1); if (p.pingente) { g.line(m[1].c, L(`${hx + 5} ${y - 2} ${hx + 11} ${y + 6}`), { clip: null }); g.stamp(p.pingente, hx + 11, y + 10, m[1].c, '#fff', { line: true }); } }
    if (t === 'camera') { g.shape(m[0], [P(`M${hx - 10} ${y - 8} h20 v14 h-20Z`), P(`M${hx - 7} ${y - 11} h6 v5 h-6Z`)], {}); g.shape({ c: '#dfe4f2', fin: 'metal' }, [ell(hx + 2, y - 1, 5.5)], {}); g.shape({ c: '#35508f' }, [ell(hx + 2, y - 1, 3.2)], {}); g.dot(hx + 1, y - 3, '#fff', 1); g.dot(hx - 7, y - 5, '#fff7b0', 3, 2); }
    if (t === 'mp3') { g.line('#ffffff', L(`${hx} ${y - 4} ${hx + 5} ${y - 20} ${hx - 4} ${y - 30}`), { clip: null }); g.shape(m[0], [P(`M${hx - 5} ${y - 9} h10 v18 h-10Z`)], {}); g.shape({ c: '#c9f3ff' }, [P(`M${hx - 3} ${y - 7} h6 v5 h-6Z`)], { flat: 1 }); g.shape({ c: '#fff' }, [ell(hx, y + 3, 3)], {}); }
    if (t === 'varinha') { g.line('#5b2a62', L(`${hx} ${hy + 8} ${hx + 5} ${y - 20}`), { w: 4, clip: null }); g.line(m[1].c, L(`${hx} ${hy + 8} ${hx + 5} ${y - 20}`), { w: 2, clip: null }); g.stamp(p.motivo || 'star', hx + 6, y - 26, m[0].c, '#fff', { line: true, scale: 2 }); }
    if (t === 'mic') { g.line('#241028', L(`${hx} ${hy + 7} ${hx - 1} ${y - 6}`), { w: 5, clip: null }); g.shape(m[0], [ell(hx - 1, y - 11, 5.5, 6)], { fold: (a, b) => (a + b) % 2 ? .2 : -.1 }); g.line(m[1].c, L(`${hx - 5} ${y - 5} ${hx + 3} ${y - 5}`), { w: 2, clip: null }); }
    if (t === 'revista') { g.shape(m[0], [P(`M${hx - 9} ${y - 17} h18 v24 h-18Z`)], {}); g.dot(hx - 7, y - 15, '#fff', 14, 4); g.stamp('heart', hx, y - 3, m[1].c); }
    if (t === 'buque') { g.shape({ c: '#5cb86a' }, [P(`M${hx - 3} ${hy + 10} L${hx - 8} ${y - 6} h16 L${hx + 3} ${hy + 10}Z`)], {}); for (const [a, b] of [[-7, -9], [0, -13], [7, -9], [0, -5]]) g.stamp('flower', hx + a, y + b, m[0].c, m[1].c, { line: true }); }
    if (x.head.skin) dedosSegurando(put(Z.mao + 1), x.head.skin, x.pose, x.head.nails);
  },
  // ---------------- CABEÇA (usam os pontos do rosto de cada personagem) ----------------
  brinco(put, p, m, x) {
    const g = put(Z.brinco); for (const [a, b] of x.head.ears) {
      if (p.tipo === 'argola') g.shape(m[0], [ell(a, b + 7, p.r || 6)], { sub: [ell(a, b + 6.4, (p.r || 6) - 2)] });
      else { if (p.pende) g.line(m[0].c, L(`${a} ${b} ${a} ${b + 10}`), { w: 1, clip: null }); g.stamp(p.motivo, a, b + (p.pende ? 13 : 5), m[p.pende ? 1 : 0].c, (m[1] || m[0]).c, { line: true }); }
    }
  },
  oculos(put, p, m, x) {
    const g = put(Z.oculos), [[ax, ay], [bx, by]] = x.head.eyes, r = Math.atan2(by - ay, bx - ax), R = p.r || 11.5, lens = { c: (m[1] || m[0]).c, fin: 'transp' };
    const heart = (X, Y, k) => c => { c.save(); c.translate(X, Y); c.rotate(r); c.scale(k, k); P('M0 11 C-16 0 -11 -12 0 -5 C11 -12 16 0 0 11Z')(c); c.restore(); };
    const box = (X, Y, w, h) => c => { c.save(); c.translate(X, Y); c.rotate(r); c.beginPath(); c.roundRect(-w, -h, w * 2, h * 2, p.canto ?? 4); c.fill(); c.restore(); };
    const f = (X, Y, k) => p.tipo === 'coracao' ? heart(X, Y, k * 1.08) : p.tipo === 'ret' ? box(X, Y, R * k, R * .62 * k) : p.tipo === 'gato' ? c => { box(X, Y, R * k, R * .66 * k)(c); poly([[X + (X < (ax + bx) / 2 ? -1 : 1) * R * .6, Y - R * .6 * k], [X + (X < (ax + bx) / 2 ? -1 : 1) * (R + 3) * k, Y - R * .95 * k], [X + (X < (ax + bx) / 2 ? -1 : 1) * R * k, Y]])(c); } : ell(X, Y, R * k, R * k);
    if (p.tipo === 'mascara') { const c = [(ax + bx) / 2, (ay + by) / 2]; g.shape(m[0], [box(...c, 27, 9.5)]); g.shape({ ...lens, fin: m[1].fin || 'transp' }, [box(...c, 25, 7.5)], { noline: 1 }); return; }
    g.line(m[0].c, L(`${ax + 8} ${ay - 1} ${bx - 8} ${by - 1}`), { w: 3, clip: null });
    for (const [X, Y] of x.head.eyes) { g.shape(lens, [f(X, Y, .92)], { noline: 1, flat: 1 }); g.shape(m[0], [f(X, Y, 1.08)], { sub: [f(X, Y, .84)], noline: p.fino }); g.dot(X - 5, Y - 6, '#ffffff', 3, 1); }
  },
  cabeca(put, p, m, x) {
    const g = put(Z.topo), [tx, ty] = x.head.top, { hx, hw } = x.head, t = p.tipo;
    const arco = (o, i, dy = 0) => ({ a: [c => { c.beginPath(); c.ellipse(tx, ty + 36 + dy, Math.min(o, hw - 3), 36, 0, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = i; c.lineCap = 'butt'; c.stroke(); }] });
    if (t === 'presilhas') { for (const [a, b] of p.pos || [[-24, 14], [24, 13]]) g.stamp(p.motivo, tx + a, ty + b, m[0].c, m[1].c, { line: true, scale: p.scale || 1 }); }
    if (t === 'laco') g.stamp('bow', tx + (p.dx ?? 18), ty + (p.dy ?? 11), m[0].c, m[1].c, { line: true, scale: p.scale || 2 });
    if (t === 'tiara') { g.shape(m[0], arco(34, 5).a, {}); if (p.motivo) for (const a of p.varios ? [-24, -13, 0, 13, 24] : [p.dx ?? 20]) g.stamp(p.motivo, tx + a, ty + 1 + Math.abs(a) ** 2 / 60, m[1].c, (m[2] || { c: '#fff' }).c, { line: true, scale: p.scale || 1 }); }
    if (t === 'orelhas') { for (const s of [-1, 1]) { g.shape(m[0], [p.coelho ? ell(tx + s * 14, ty - 0, 6, 9) : poly([[tx + s * 9, ty + 4], [tx + s * 26, ty + 10], [tx + s * 24, ty - 7]])], {}); g.shape(m[1], [p.coelho ? ell(tx + s * 14, ty + 1, 3, 6) : poly([[tx + s * 14, ty + 4], [tx + s * 23, ty + 7], [tx + s * 22, ty - 2]])], { noline: 1 }); } g.shape(m[0], arco(34, 4).a, {}); }
    if (t === 'coroa') { g.shape(m[0], [poly([[tx - 17, ty + 9], [tx - 20, ty - 5], [tx - 10, ty + 1], [tx, ty - 8], [tx + 10, ty + 1], [tx + 20, ty - 5], [tx + 17, ty + 9]])], {}); for (const [a, b, c] of [[-10, 5, 3], [0, 3, 4], [10, 5, 3]]) g.stamp('heart', tx + a, ty + b, m[1].c); for (const a of [-20, 0, 20]) g.dot(tx + a - 1, ty + (a ? -6 : -8), '#fff', 3); }
    if (t === 'diadema') { g.line(m[0].c, c => { c.beginPath(); c.moveTo(tx - 26, ty + 19); c.quadraticCurveTo(tx, ty - 5, tx + 26, ty + 19); }, { w: 4, clip: null }); for (const a of [-16, -8, 0, 8, 16]) { const b = ty + 7 + a * a / 32; g.shape(m[0], [poly([[tx + a - 4, b + 2], [tx + a, b - (a ? 7 : 11)], [tx + a + 4, b + 2]])], {}); g.dot(tx + a - 1, b - 1, m[1].c, 2, 3); } }
    if (t === 'gorro' || t === 'bone') {
      const dome = c => { c.beginPath(); c.ellipse(tx, ty + 24, 38, 27, 0, Math.PI, 0); c.closePath(); c.fill(); };
      g.shape(m[0], [dome], { fold: (a, y) => t === 'bone' ? (Math.abs((a - tx) % 15) < 1 ? -.3 : 0) : ((a % 4) ? 0 : -.2) });
      if (t === 'gorro') { g.shape(m[1], [P(`M${tx - 38} ${ty + 17} Q${tx} ${ty + 7} ${tx + 38} ${ty + 17} L${tx + 38} ${ty + 26} Q${tx} ${ty + 15} ${tx - 38} ${ty + 26}Z`)], { fold: a => (a % 4 ? 0 : -.2) }); if (p.pompom) g.shape(m[1], [ell(tx, ty - 1, 7)], {}); }
      else g.shape(m[1], [P(`M${tx - 30} ${ty + 20} Q${tx} ${ty + 8} ${tx + 34} ${ty + 20} Q${tx + 30} ${ty + 29} ${tx + 8} ${ty + 25} Q${tx - 16} ${ty + 20} ${tx - 30} ${ty + 20}Z`)], {});
      if (p.motivo) g.stamp(p.motivo, tx, ty + (t === 'bone' ? 9 : 5), m[2]?.c || '#fff', '#fff', { line: t === 'bone' });
    }
    if (t === 'fones') { const ey = (x.head.ears[0][1] + x.head.ears[1][1]) / 2 - 8; g.shape(m[0], [c => { c.beginPath(); c.ellipse(hx + (tx - hx) * .5, ey, Math.min(hw, 38) * .93, ey - ty - 1, 0, Math.PI, Math.PI * 2); c.lineWidth = 5; c.lineCap = 'butt'; c.stroke(); }], {}); for (const s of [-1, 1]) { const b = x.head.ears[s < 0 ? 0 : 1][1] - 6, a = hx + s * Math.min(hw, 38) * .93; g.shape(m[1], [ell(a, b, 7, 11)], {}); g.shape(m[0], [ell(a + s * 2, b, 5, 8)], {}); if (p.motivo) g.stamp(p.motivo, a + s * 2, b, m[1].c); } }
    if (t === 'bruxa') { g.shape(m[0], [P(`M${tx - 27} ${ty + 14} Q${tx - 8} ${ty} ${tx + 6} ${ty - 9} L${tx + 16} ${ty - 9} Q${tx + 12} ${ty + 2} ${tx + 27} ${ty + 14}Z`)], {}); g.shape(m[0], [ell(tx, ty + 15, 47, 6)], {}); g.shape(m[1], [P(`M${tx - 26} ${ty + 8} Q${tx} ${ty + 15} ${tx + 25} ${ty + 8} L${tx + 28} ${ty + 13} Q${tx} ${ty + 20} ${tx - 28} ${ty + 13}Z`)], { flat: 1 }); g.stamp('star', tx, ty + 14, '#ffd84a', '#fff', { line: true }); }
    if (t === 'halo') { g.line(rgb2hex(ramp(m[0].c)[1]), c => { c.beginPath(); c.ellipse(tx, ty - 1, 21, 5, 0, 0, 7); }, { w: 5, clip: null }); g.line(m[0].c, c => { c.beginPath(); c.ellipse(tx, ty - 1, 21, 5, 0, 0, 7); }, { w: 3, clip: null }); }
    if (t === 'mini') { g.shape(m[0], [ell(tx + 15, ty + 9, 15, 5), P(`M${tx + 6} ${ty + 7} L${tx + 5} ${ty - 7} H${tx + 25} L${tx + 24} ${ty + 7}Z`)], {}); g.shape(m[1], [P(`M${tx + 6} ${ty + 2} H${tx + 24} V${ty + 6} H${tx + 6}Z`)], { flat: 1 }); g.stamp('rose', tx + 8, ty + 4, m[2]?.c || '#c92443', '#ffb0c0', { line: true }); }
    if (t === 'bandana') { g.shape(m[0], [P(`M${tx - 33} ${ty + 20} Q${tx} ${ty - 6} ${tx + 33} ${ty + 20} L${tx + 34} ${ty + 12} Q${tx + 16} ${ty - 4} ${tx} ${ty - 3} Q${tx - 18} ${ty - 4} ${tx - 34} ${ty + 12}Z`)], {}); }
  },
  // ---------------- COSTAS ----------------
  asas(put, p, m) {
    const g = put(Z.costas), t = p.tipo;
    for (const s of [-1, 1]) {
      const M = d => c => { c.save(); c.scale(s, 1); P(d)(c); c.restore(); };
      if (t === 'anjo') for (const [a, b, r, l] of [[30, 128, .9, 26], [38, 118, .6, 30], [44, 106, .3, 34], [44, 95, 0, 38]]) g.shape(m[0], [ell(s * a, b, l * .85, 9, s * -(.75 - r * .9))], { fold: q => Math.sin(q * .7) * .12 });
      else if (t === 'morcego') g.shape(m[0], [M('M10 100 L42 66 Q62 74 78 96 Q66 96 62 110 Q50 104 44 120 Q34 110 10 124Z')], { fold: q => Math.abs(q % 17) < 1 ? -.4 : 0 });
      else if (t === 'capa') { if (s > 0) g.shape(m[0], [P('M-22 88 L22 88 Q46 160 50 228 Q0 242 -50 228 Q-46 160 -22 88Z')], { fold: drape }); }
      else { g.shape(m[0], [M('M10 104 C24 56 70 54 82 78 C86 104 40 118 10 110Z')], { fold: (q, y) => Math.abs((Math.abs(q) - y * .4) % 13) < 1 ? .5 : 0 }); g.shape(m[1] || m[0], [M('M10 110 C38 112 66 128 58 152 C44 166 20 144 10 116Z')], { fold: (q, y) => Math.abs((Math.abs(q) + y * .3) % 11) < 1 ? .5 : 0 }); if (t === 'borboleta') { g.shape(m[2] || m[1], [ell(s * 62, 82, 8, 6)], {}); g.shape(m[2] || m[1], [ell(s * 44, 140, 6, 5)], {}); } }
    }
  },
  // ---------------- EFEITOS ----------------
  efeito(put, p, m) { const g = put(Z.efeito); [[-62, 70], [58, 58], [-50, 150], [62, 140], [-70, 110], [70, 100], [-44, 204], [52, 196], [-58, 30], [48, 22]].forEach(([a, b], i) => g.stamp(p.motivo, a, b, m[i % m.length].c, '#fff', { line: true, scale: i % 4 === 0 ? 2 : 1 })); },
};

// mini fonte 3x5 para camisetas
const F = { A: '757755', B: '656566', C: '744447', D: '655556', E: '746447', F: '746444', G: '745557', H: '557555', I: '722227', K: '556655', L: '444447', M: '577555', N: '655555', O: '755557', P: '757444', R: '756655', S: '747117', T: '722222', U: '555557', V: '555552', X: '552255', Y: '557222', 0: '755557', 2: '717447', 6: '747557', '!': '222202', ' ': '000000' };
function FONT(g, ch, x, y, c) { const r = F[ch]; if (r) [...r].slice(0, 6).forEach((v, j) => { for (let i = 0; i < 3; i++) if (v & (4 >> i)) g.dot(x + i, y + j, c); }); }
