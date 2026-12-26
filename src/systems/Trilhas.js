import { menu, temaMenu } from './TemaMenu.js';
﻿import { mesa } from './Efeitos.js';

// Cifras com sétimas e nonas. Cada linha traz andamento, harmonia,
// passos da melodia (colcheias), graus do acorde e padrão do bumbo.
const acordes = {
  C: [48, 52, 55, 59, 62], Dm: [50, 53, 57, 60, 64],
  Em: [52, 55, 59, 62, 66], F: [53, 57, 60, 64, 67],
  G: [43, 50, 55, 59, 65], Am: [45, 52, 57, 60, 64],
  Bb: [46, 53, 57, 62, 65], E: [40, 52, 56, 59, 62],
};
export const trilhas = {
  menu,
  quarto: [74, 'Dm G C Am Dm Em F Em', [0,3,6], [3,2,1, 2,1,2, 3,4,2, 1,2,1], [0,5]],
  shopping: [116, 'C Em F G Am Em Dm G', [1,3,4,7], [2,2,4,3, 1,3,2,1, 2,3,4,2, 3,2,1,2], [0,2,4,6]],
  closet: [102, 'F G Em Am Dm G C C', [0,2,3,6], [1,3,2,4, 3,1,2,1, 2,1,3,2, 4,3,2,1], [0,3,5]],
  desfile: [124, 'Am Am F E Am C Bb E', [1,4,5,7], [1,2,1,3, 1,2,1,4, 2,3,1,2, 3,2,1,1], [0,2,4,6]],
  jogos: [112, 'C F Am G F Em Dm G', [0,1,3,5,6], [2,3,4,2,1, 1,2,3,4,2], [0,3,4,6]],
  caixa: [108, 'F Dm G C F Em Am G', [0,3,4,6], [2,4,3,1, 2,1,3,2, 1,3,2,4, 3,2,1,2], [0,3,5]],
  bolhas: [118, 'Bb F C Dm Bb C F F', [1,2,5,7], [1,3,4,2, 2,4,3,1, 1,2,4,3, 3,1,2,1], [0,4,7]],
  cobrinha: [128, 'Dm Am Bb C Dm F G E', [0,1,2,4,5,6], [1,2,3,4,3,2, 3,2,1,2,3,4], [0,2,4,6]],
  campo: [82, 'Em Am Dm G Em F Dm E', [0,3,5], [2,1,3, 1,2,1, 3,2,4, 2,3,1], [0,6]],
  estilista: [121, 'Am C F Em Dm F G E', [0,3,4,5,7], [3,2,1,3,4, 2,3,4,2,1, 1,3,2,4,3, 4,3,2,1,2], [0,2,4,6]],
  corrida: [132, 'Em G Am C Em Dm F E', [0,2,3,5,7], [1,2,3,2,1, 2,3,2,4,3], [0,2,4,6]],
  danca: [100, 'Am F C G Dm Em F E', [0,1,3,4,6], [2,1,3,4,2, 3,2,1,2,4], [0,2,4,6]],
};
const hz = n => 440 * 2 ** ((n - 69) / 12);

export function partitura(ctx, destino, nome, bpm) {
  if (nome === 'menu') return temaMenu(ctx, destino);
  const [tempo, cifras, passos, graus, bumbo] = trilhas[nome];
  const harmonia = cifras.split(' '), passo = 30 / (bpm || tempo);
  const calma = tempo < 90, house = tempo >= 116 || nome === 'danca';
  const swing = nome === 'quarto' ? .13 : nome === 'caixa' ? .17 : nome === 'closet' ? .07 : 0;


  function tocar(i, quando) {
    const p = i % 8, barra = Math.floor(i / 8) % 8;
    const acorde = acordes[harmonia[barra]];
    const m = mesa(ctx, destino, quando + (p % 2) * swing * passo);
    const nota = (n, dur, vol, onda = 'sine', ataque = .012) =>
      m.nota(hz(n), 0, dur * passo, { vol, onda, ataque });
    if (p === 0 || (house && p === 5)) {
      for (const n of acorde.slice(1)) nota(n, calma ? 13 : house ? 3 : 6, .038, 'triangle', calma ? .12 : .02);
    }
    if ((house ? [1,3,5,7] : [0,5]).includes(p))
      nota(acorde[0] - 12 + (p === 7 ? 12 : 0), house ? 1.8 : 5, .11, 'triangle');
    const j = passos.indexOf(p);
    if (j >= 0 && !(barra === 7 && p > 4) && !(calma && barra % 2 && p === 0)) {
      const k = barra * passos.length + j + (barra >= 4 ? 2 : 0) + (bpm === 122 ? 3 : bpm === 140 ? 6 : 0);
      const n = acorde[graus[k % graus.length]] + (['quarto', 'campo'].includes(nome) ? 0 : 12);
      if (nome === 'bolhas') {
        m.nota(hz(n) * .8, 0, .15, { onda: 'sine', ate: hz(n), vol: .085, ataque: .035 });
      } else if (nome === 'cobrinha') {
        nota(n, 1.6, .075, 'triangle');
      } else {
        nota(n, calma ? 5 : 2.5, j ? .064 : .082);
      }
      if (j === 0) m.nota(hz(n), passo * 1.5, passo * 3, { vol: .019, onda: 'sine' });
    }
    if (bumbo.includes(p)) m.nota(145, 0, .25, { vol: calma ? .075 : .16, ate: 53, onda: 'sine' });
    if (p % 4 === 2) m.chiado(0, .155, { freq: 1450, ate: 820, vol: calma ? .07 : .15 });
    if (p % 2 && (!calma || p === 3)) m.chiado(0, .08, { freq: 3300, vol: p === 3 ? .052 : .032 });
  }

  return { passo, tocar, tamanho: harmonia.length * 8 };
}

export function tocarTrilha(ctx, destino, nome, bpm) {
  const { passo, tocar } = partitura(ctx, destino, nome, bpm);
  const inicio = ctx.currentTime;
  let proximo = 0;
  // A dança usa o relógio das setas, inclusive após uma pausa.
  function agendar(t) {
    const tempoLocal = nome === 'danca' ? t - 3 : ctx.currentTime - inicio;
    proximo = Math.max(proximo, Math.ceil((tempoLocal - .04) / passo));
    while (proximo * passo < tempoLocal + .12) {
      tocar(proximo, ctx.currentTime + Math.max(0, proximo * passo - tempoLocal));
      proximo++;
    }
  }
  if (nome === 'danca') return { atualizar: agendar, parar() {} };
  agendar();
  const timer = setInterval(agendar, 40);
  return { parar: () => clearInterval(timer) };
}
