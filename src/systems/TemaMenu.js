import { mesa } from './Efeitos.js';

// "Gloss de Morango" — cada compasso tem oito colcheias.
// Baixo e vozes do piano elétrico, com notas comuns entre os acordes.
const vozes = {
  F9: [41, 57, 60, 64, 67], G6: [43, 55, 59, 62, 64],
  Em7: [40, 55, 59, 62, 64], Am9: [45, 55, 59, 60, 64],
  Dm9: [38, 53, 57, 60, 64], G7: [43, 53, 59, 62, 67],
  C9: [36, 55, 59, 62, 64], C7: [36, 55, 58, 60, 64],
  Bb9: [46, 53, 57, 60, 62], E7: [40, 56, 59, 62, 64],
};
const harmonia = [
  'F9 G6 Em7 Am9 Dm9 G7 C9 C7',
  'F9 G6 Em7 Am9 Dm9 Em7 F9 E7',
  'Am9 Em7 F9 C9 Bb9 Am9 Dm9 G7',
  'F9 G6 Em7 Am9 Dm9 G7 C9 C7',
].join(' ').split(' ');

// Posição, nota e duração. Uma frase curta ganha respostas diferentes.
const tema = [
  [[0,69,1.4],[2,72,.7],[3,76,2.3],[6,74,.8],[7,72,.8]],
  [[0,71,2.6],[4,67,1],[5,69,.7],[6,71,1.2]],
  [[1,67,.8],[2,71,.8],[3,74,2],[6,76,1.5]],
  [[0,72,3],[5,71,.8],[6,69,1.4]],
  [[0,65,1.5],[2,69,.8],[3,72,2.4],[6,76,1.4]],
  [[0,74,1.6],[2,71,.8],[3,67,2.6]],
  [[1,64,.8],[2,67,.8],[3,72,3.2]],
  [[2,70,1.3],[4,67,1.2],[7,64,.8]],
];
const resposta = [
  [[0,69,2.3],[3,67,.8],[4,64,2.5]],
  [[1,62,1.5],[3,67,2.4],[6,71,1.2]],
  [[0,72,2],[3,69,1],[5,67,2]],
  [[0,64,3.5],[6,62,1]],
  [[0,65,1.6],[2,69,1.5],[5,72,2]],
  [[0,71,1.5],[2,69,2],[5,64,1.5]],
  [[1,65,1.4],[3,69,1],[4,72,2]],
  [[0,74,2.4],[4,71,1.4],[6,67,1]],
];
const hz = n => 440 * 2 ** ((n - 69) / 12);
export const menu = [98, harmonia.join(' ')];

export function temaMenu(ctx, destino) {
  const passo = 30 / menu[0];
  const canal = pan => {
    const node = ctx.createStereoPanner();
    node.pan.value = pan;
    node.connect(destino);
    return node;
  };
  const esquerda = canal(-.28), direita = canal(.28);

  // Ataque arredondado, sustentação e cauda curta para unir as frases.
  function voz(saida, t, n, dur, nivel, onda = 'sine', ataque = .018) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = onda;
    o.frequency.value = hz(n);
    const fim = t + dur * passo;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(nivel, t + ataque);
    g.gain.exponentialRampToValueAtTime(nivel * .39, fim);
    g.gain.exponentialRampToValueAtTime(.00001, fim + .16);
    o.connect(g).connect(saida);
    o.start(t);
    o.stop(fim + .17);
  }

  function tocar(i, quando) {
    const barra = Math.floor(i / 8) % harmonia.length, p = i % 8;
    const secao = Math.floor(barra / 8), b = barra % 8;
    const ponte = secao === 2, cheio = secao === 1 || secao === 3;
    const t = quando + (p % 2 ? .022 : 0);
    const [baixo, ...teclas] = vozes[harmonia[barra]];
    const m = mesa(ctx, destino, t);
    if (p === 0 || (p === 5 && !ponte && b !== 7)) {
      teclas.forEach((n, j) => {
        const lado = j % 2 ? esquerda : direita;
        voz(lado, t + j * .009, n, p ? 1.2 : ponte ? 6 : 3.6, p ? .014 : .023, 'triangle', .035);
        voz(lado, t + j * .009, n + 12, .42, .007);
      });
    }
    if (p === 0 || (!ponte && p === 5) || (cheio && p === 3))
      voz(destino, t, baixo + (p === 3 ? 12 : p === 5 ? 7 : 0), p ? 1.1 : 2.5, p ? .056 : .084, 'triangle');

    const frase = ponte ? resposta[b] : secao === 1 && b >= 4 ? resposta[b - 4] : tema[b];
    for (const [pos, n, dur] of frase) {
      if (p !== pos) continue;
      voz(destino, t, n, dur, ponte ? .055 : .071);
      voz(esquerda, t, n, dur * .65, .019, 'triangle');
      voz(direita, t + passo * 1.5, n, .8, .014);
    }
    if (cheio && [1, 4, 7].includes(p)) {
      voz(direita, t, teclas[(p + b) % 4] + (secao === 3 ? 12 : 0), .55, .023);
    }
    if (barra === 31 && p >= 4) return;
    if (p === 0 || (!ponte && p === 4) || (cheio && p === 7 && b % 2))
      m.nota(137, 0, .29, { onda: 'sine', ate: 49, vol: ponte ? .07 : .13 });
    if (!ponte && p % 4 === 2) {
      m.chiado(.009, .17, { freq: 1650, ate: 850, vol: .135 });
      m.nota(192, 0, .12, { onda: 'sine', ate: 152, vol: .053 });
    }
    if (p % 2 && (!ponte || p === 3)) m.chiado(0, .1, { freq: 3000, vol: p === 3 ? .046 : .03 });
  }
  return { passo, tamanho: harmonia.length * 8, tocar };
}
