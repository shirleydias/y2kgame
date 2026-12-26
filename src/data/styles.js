// ESTILOS, RARIDADES, CORES e as duas MATRIZES de compatibilidade usadas na nota.
export const STYLES = {
  barbiecore: { nome: 'Barbiecore', cor: '#ff4fa8' }, mcbling: { nome: 'McBling', cor: '#d9a441' }, y2k: { nome: 'Y2K', cor: '#5ab8ff' }, lolita: { nome: 'Gothic Lolita', cor: '#8b1e3f' },
  emo: { nome: 'Emo 2005', cor: '#3a2440' }, kawaii: { nome: 'Kawaii', cor: '#ff9fcf' }, fairy: { nome: 'Fairycore', cor: '#6cc07a' }, magical: { nome: 'Magical Girl', cor: '#a77bff' },
  street: { nome: 'Streetwear', cor: '#ff8a3d' }, aero: { nome: 'Frutiger Aero', cor: '#22b8d8' }, preppy: { nome: 'Preppy', cor: '#35508f' }, rock: { nome: 'Rockstar', cor: '#b0283c' },
};
export const STYLE_IDS = Object.keys(STYLES);
// Matriz simétrica 12x12: 0 = contraste difícil ... 1 = combinação perfeita. Ordem = STYLE_IDS.
export const STYLE_MATRIX = [
  /*barbie*/[1, .9, .75, .3, .35, .8, .55, .75, .45, .5, .7, .5],
  /*mcbling*/[.9, 1, .8, .35, .4, .45, .3, .5, .75, .45, .45, .7],
  /*y2k*/[.75, .8, 1, .3, .55, .65, .5, .6, .85, .9, .6, .7],
  /*lolita*/[.3, .35, .3, 1, .85, .5, .5, .65, .25, .2, .55, .7],
  /*emo*/[.35, .4, .55, .85, 1, .5, .3, .4, .75, .25, .45, .9],
  /*kawaii*/[.8, .45, .65, .5, .5, 1, .85, .85, .5, .6, .65, .35],
  /*fairy*/[.55, .3, .5, .5, .3, .85, 1, .9, .25, .65, .45, .3],
  /*magical*/[.75, .5, .6, .65, .4, .85, .9, 1, .3, .7, .4, .45],
  /*street*/[.45, .75, .85, .25, .75, .5, .25, .3, 1, .6, .6, .8],
  /*aero*/[.5, .45, .9, .2, .25, .6, .65, .7, .6, 1, .5, .4],
  /*preppy*/[.7, .45, .6, .55, .45, .65, .45, .4, .6, .5, 1, .4],
  /*rock*/[.5, .7, .7, .7, .9, .35, .3, .45, .8, .4, .4, 1],
];
export const styleAffinity = (a, b) => STYLE_MATRIX[STYLE_IDS.indexOf(a)][STYLE_IDS.indexOf(b)];

export const COLORS = { rosa: '#ff69b4', vermelho: '#d8263f', laranja: '#f28a3a', amarelo: '#f7cf3d', verde: '#5cb86a', ciano: '#3fc8d8', azul: '#4a7fc8', roxo: '#9a62e0', marrom: '#8a5a3a', preto: '#2b2233', prata: '#c3c6d4', branco: '#fbf6fb' };
export const COLOR_IDS = Object.keys(COLORS);
// Matriz 12x12 (rosa, vermelho, laranja, amarelo, verde, ciano, azul, roxo, marrom, preto, prata, branco)
export const COLOR_MATRIX = [
  [1, .7, .55, .7, .7, .85, .8, .95, .7, .95, 1, 1],
  [.7, 1, .55, .65, .6, .5, .65, .5, .7, 1, .9, 1],
  [.55, .55, 1, .85, .6, .7, .85, .5, .9, .8, .7, .95],
  [.7, .65, .85, 1, .8, .7, .95, .85, .85, .85, .7, .95],
  [.7, .6, .6, .8, 1, .85, .7, .65, .95, .75, .8, 1],
  [.85, .5, .7, .7, .85, 1, .95, .85, .6, .8, 1, 1],
  [.8, .65, .85, .95, .7, .95, 1, .8, .8, .85, 1, 1],
  [.95, .5, .5, .85, .65, .85, .8, 1, .55, .95, 1, .95],
  [.7, .7, .9, .85, .95, .6, .8, .55, 1, .7, .6, .95],
  [.95, 1, .8, .85, .75, .8, .85, .95, .7, 1, 1, 1],
  [1, .9, .7, .7, .8, 1, 1, 1, .6, 1, 1, 1],
  [1, 1, .95, .95, 1, 1, 1, .95, .95, 1, 1, 1],
];
export const colorAffinity = (a, b) => COLOR_MATRIX[COLOR_IDS.indexOf(a)][COLOR_IDS.indexOf(b)];
export const NEUTRAL = new Set(['preto', 'prata', 'branco']);

/** Classifica um hexadecimal em uma das 12 famílias (condicionais sobre matiz, saturação e luz). */
export function colorFamily(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), n = Math.min(r, g, b), l = (M + n) / 2, d = M - n, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (l < .2) return 'preto'; if (l > .93 || (l > .87 && s < .55)) return 'branco'; if (s < .17) return l < .4 ? 'preto' : 'prata';
  let h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
  if (h < 12 || h >= 348) return l > .7 ? 'rosa' : 'vermelho'; if (h < 42) return l < .5 || s < .45 ? 'marrom' : 'laranja'; if (h < 68) return l < .35 ? 'marrom' : 'amarelo';
  if (h < 165) return 'verde'; if (h < 197) return 'ciano'; if (h < 250) return 'azul'; if (h < 293) return 'roxo'; return 'rosa';
}

export const RARITIES = { comum: { nome: 'Comum', cor: '#b9a7c4', min: 20, max: 80, n: 0 }, incomum: { nome: 'Incomum', cor: '#5cc98a', min: 80, max: 150, n: 1 }, rara: { nome: 'Rara', cor: '#4aa3ff', min: 150, max: 300, n: 2 }, epica: { nome: 'Épica', cor: '#a55bff', min: 300, max: 600, n: 3 }, lendaria: { nome: 'Lendária', cor: '#ffb52e', min: 600, max: 1000, n: 4 } };
