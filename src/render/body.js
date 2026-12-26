// CORPO MODULAR: base neutra VESTIDA (regata e bermuda) + pontos de referência + poses.
import { Layer, S, poly, ell, lerpTable, ramp, rgb2hex, L } from './pixel.js';

/** Meia-largura do tronco em cada altura y (tabela interpolada). */
export const torsoW = lerpTable([[84, 8], [87, 14], [90, 19], [95, 20.5], [104, 19], [112, 17.5], [120, 15], [127, 14.5], [134, 17.5], [141, 20.5], [148, 22], [157, 22.5]]);
export const legC = lerpTable([[148, 11.5], [192, 13], [240, 15]]);
export const legW = lerpTable([[148, 11.2], [165, 11.4], [190, 7.8], [207, 8.6], [230, 5.4], [240, 4.8]]);
export const ANCHORS = { neck: [0, 82], shoulder: [19, 93], waist: [0, 128], hip: [0, 146], knee: [13, 192], foot: [15, 246] };

// Cada pose: braço esquerdo da tela (-1) e direito (+1): ombro, cotovelo, mão.
const D = [[18, 95], [27, 115], [30, 137]], H = [[18, 95], [37, 113], [22, 133]], U = [[18, 95], [36, 110], [43, 88]], O = [[18, 95], [32, 113], [45, 131]];
export const POSES = { normal: [D, D], charme: [D, H], diva: [H, H], oi: [U, D], segura: [D, U], solta: [O, O], brilha: [U, H] };
export const POSE_NAMES = { normal: 'Clássica', charme: 'Charme', diva: 'Diva', oi: 'Oi!', segura: 'Segurando', solta: 'Leve', brilha: 'Estrela' };

export function armPoint(pose, side, t) {
  const p = POSES[pose][side < 0 ? 0 : 1]; const k = t < .5 ? 0 : 1, u = (t - k * .5) * 2;
  return [side * (p[k][0] + (p[k + 1][0] - p[k][0]) * u), p[k][1] + (p[k + 1][1] - p[k][1]) * u];
}
/** Braço como uma fila de círculos ao longo de ombro→cotovelo→mão (interpolação linear). */
export const arm = (pose, side, t0, t1, a0 = 0, a1 = a0) => c => {
  for (let i = 0; i <= 40; i++) { const u = i / 40, t = t0 + (t1 - t0) * u, [x, y] = armPoint(pose, side, t), r = 6 - 2.3 * t + a0 + (a1 - a0) * u; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
};
/** Faixa perpendicular ao braço (punhos, listras e pulseiras). */
export const banda = (pose, side, t, h, extra = 0) => c => {
  const [x, y] = armPoint(pose, side, t), [a, b] = armPoint(pose, side, Math.max(0, t - .06)), n = Math.hypot(x - a, y - b) || 1, ux = (x - a) / n, uy = (y - b) / n, r = 6 - 2.3 * t + extra;
  c.beginPath(); c.moveTo(x - uy * r, y + ux * r); c.lineTo(x + uy * r, y - ux * r); c.lineTo(x + uy * r - ux * h, y - ux * r - uy * h); c.lineTo(x - uy * r - ux * h, y + ux * r - uy * h); c.closePath(); c.fill();
};
export const torso = (y0, y1, ease = 0, e1 = ease) => c => {
  c.beginPath(); for (let y = y0; y <= y1; y++) c.lineTo(torsoW(y) + ease + (e1 - ease) * (y - y0) / (y1 - y0), y);
  for (let y = y1; y >= y0; y--) c.lineTo(-torsoW(y) - ease - (e1 - ease) * (y - y0) / (y1 - y0), y); c.closePath(); c.fill();
};
/** Perna: centro legC(y) ± largura. f(y) soma folga à largura do corpo. */
export const leg = (side, y0, y1, f = () => 0) => c => {
  c.beginPath(); for (let y = y0; y <= y1; y++) c.lineTo(side * (legC(y) + legW(y) + f(y)), y);
  for (let y = y1; y >= y0; y--) c.lineTo(side * Math.max(.5, legC(y) - legW(y) - f(y)), y); c.closePath(); c.fill();
};

/**
 * MÃOS. Desenhadas em coordenadas próprias: u = do pulso para os dedos, v = para o lado do polegar;
 * depois são giradas para a direção do antebraço. Tipos: 'solta' (caída), 'quadril', 'aberta' (acenando) e 'fechada' (segurando).
 */
export const tipoMao = (pose, s, segura) => { const p = POSES[pose][s < 0 ? 0 : 1]; return p === U ? (segura && s > 0 ? 'fechada' : 'aberta') : p === H ? 'quadril' : 'solta'; };
export function eixoMao(pose, s) { const [hx, hy] = armPoint(pose, s, 1), [wx, wy] = armPoint(pose, s, .8), n = Math.hypot(hx - wx, hy - wy) || 1, ux = (hx - wx) / n, uy = (hy - wy) / n; let vx = -uy, vy = ux; if (vx * -s < 0) { vx = -vx; vy = -vy; } return (u, v) => [hx + ux * u + vx * v, hy + uy * u + vy * v]; }
function mao(arms, sk, pose, s, nails, segura, soft) {
  const w = eixoMao(pose, s), t = tipoMao(pose, s, segura), pol = p => poly(p.map(([u, v]) => w(u, v))), risco = p => arms.line(rgb2hex(ramp(sk.c)[0]), L(p.map(([u, v]) => w(u, v).join(' ')).join(' ')), { clip: null }), braco = arm(pose, s, 0, 1), unha = (u, v, l = 2) => { if (nails) { const [x, y] = w(u, v); arms.dot(x - .5, y - .5, nails, l); } };
  const dedo = (a, b, l = 3.6) => c => { c.lineWidth = l; c.beginPath(); c.moveTo(...w(...a)); c.lineTo(...w(...b)); c.stroke(); };
  if (t === 'aberta') {
    const D4 = [[[5, -3.4], [11, -6.6]], [[6, -1.2], [14, -2.4]], [[6, 1.4], [14, 2]], [[5, 3.6], [11.5, 6.4]]], pg = [[1, 3], [5, 9.2]];
    arms.shape(sk, [braco, pol([[-3, 3.4], [1, 5], [6.5, 5.2], [7.5, 0], [6.5, -5], [1, -4.6], [-3, -3.4]]), ...D4.map(d => dedo(...d)), dedo(...pg)], { fold: soft }); risco([[3, 2.6], [4.4, -1.6]]); D4.forEach(([, b]) => unha(...b)); unha(...pg[1]);
  } else if (t === 'fechada') {
    arms.shape(sk, [braco, pol([[-2, 3.6], [1, 5.6], [6, 6], [9, 3.6], [9.4, -2], [7, -5], [1, -5], [-2, -3.6]])], { fold: soft });
  } else {
    const k = t === 'quadril' ? .84 : 1, q = p => p.map(([u, v]) => [u * k, v]);
    arms.shape(sk, [braco, pol(q([[-3, 3.4], [1, 4.6], [6, 4.8], [10, 4.2], [13.4, 2.4], [14.6, .2], [13.6, -2.2], [10.4, -4.2], [5, -4.8], [1, -4.4], [-3, -3.4]])), pol(q([[-1, 3], [2, 6.4], [6, 7.6], [9.4, 6.6], [9.6, 4.6], [6, 3.6]]))], { fold: soft });
    risco(q([[4, 3.4], [8.6, 4.4]])); for (const v of [-2, .2, 2.2]) risco(q([[8, v * .9], [12.2, v * .8]])); for (const v of [-2.4, 0, 2.4]) unha(12.4 * k, v, 1);
  }
}
/** Dedos por cima do objeto segurado: fazem parecer que a mão realmente o agarra. */
export function dedosSegurando(layer, skin, pose, nails) { const w = eixoMao(pose, 1); for (const u of [.6, 3.2, 5.8, 8.2]) { layer.shape({ c: skin }, [c => { c.lineWidth = 3.6; c.beginPath(); c.moveTo(...w(u, -5)); c.lineTo(...w(u, .6)); c.stroke(); }], { flat: 1 }); if (nails) { const [x, y] = w(u, .4); layer.dot(x - .5, y - .5, nails, 2); } } }

export function drawBody(skin, pose, nails, top, low, segura) {
  const sk = { c: skin }, base = new Layer(), arms = new Layer(), soft = (x, y, v, t) => (t > .3 && t < .6 ? .06 : 0) - .05;
  for (const s of [-1, 1]) {
    base.shape(sk, [ell(s * 15.5, 243, 7.5, 5)], {});
    base.shape(sk, [leg(s, 148, 240)], { fold: soft });
    base.line(rgb2hex(ramp(skin)[1]), L(`${s * 13 - 3} 191 ${s * 13} 193 ${s * 13 + 3} 191`));
  }
  base.shape(sk, [torso(86, 152), S('M-1 70 L7.5 70 L7.5 84 L11 89 L-1 92Z')], { fold: soft });
  base.line(rgb2hex(ramp(skin)[1]), L('-6 82 0 84 6 82'), { w: 2 });
  base.line(rgb2hex(ramp(skin)[1]), L('-11 91 -4 93'), {}); base.line(rgb2hex(ramp(skin)[1]), L('4 93 11 91'), {});
  // roupa neutra permanente da base
  const neutro = { c: '#efe3f2', fin: 'malha' };
  base.shape(neutro, [torso(134, 156, .6), leg(-1, 148, low ? 159 : 172, () => .8), leg(1, 148, low ? 159 : 172, () => .8)], { flat: 1 });
  if (top) base.shape(neutro, [torso(108, 128, .3)], { flat: 1 });   // versão discreta sob blusas e vestidos
  else base.shape(neutro, [torso(89, 137, .5)], { flat: 1, sub: [ell(0, 87, 11, 11), ell(23, 92, 6.5, 13), ell(-23, 92, 6.5, 13)] });
  for (const s of [-1, 1]) {
    mao(arms, sk, pose, s, nails, segura, soft);
  }
  return { base, arms };
}
