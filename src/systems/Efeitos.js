// EFEITOS SONOROS: cada som é uma receita curta de notas e chiados, calculada pelo navegador (Web Audio API).
// Não há arquivos: uma "nota" é uma onda com uma frequência (em hertz); um "chiado" é uma lista de números sorteados.

/** Ferramentas para tocar num contexto de áudio, a partir do instante t0. "saida" é para onde o som vai. */
export function mesa(ctx, saida, t0 = ctx.currentTime, variar = false) {
  const tom = variar ? .98 + Math.random() * .04 : 1, nivel = variar ? .92 + Math.random() * .12 : 1;
  // O volume sobe em 4 milésimos e cai até quase zero: sem isso, o som "estala" ao começar e ao terminar.
  const volume = (ini, dur, vol, ataque) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, ini); g.gain.linearRampToValueAtTime(vol * nivel, ini + Math.min(ataque, dur / 2)); g.gain.exponentialRampToValueAtTime(.0001, ini + dur); g.connect(saida); return g; };
  return {
    nota(freq, em, dur, { vol = .2, onda = 'triangle', ate = freq, ataque = .006 } = {}) { const o = ctx.createOscillator(), ini = t0 + em; o.type = onda; o.frequency.setValueAtTime(freq * tom, ini); o.frequency.exponentialRampToValueAtTime(ate * tom, ini + dur); o.connect(volume(ini, dur, vol, ataque)); o.start(ini); o.stop(ini + dur + .02); },
    chiado(em, dur, { vol = .2, freq = 2000, ate = freq, tipo = 'bandpass', q = 1, ataque = .009 } = {}) { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ini = t0 + em; for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(freq * tom, ini); f.frequency.exponentialRampToValueAtTime(ate * tom, ini + dur); s.connect(f); f.connect(volume(ini, dur, vol, ataque)); s.start(ini); },
  };
}
const fila = (m, notas, passo, op) => notas.forEach((n, i) => m.nota(n, i * passo, op.dur || .16, op));
/** Nome do efeito -> receita. O segundo valor (v) varia o tom quando o jogo pede. */
export const RECEITAS = {
  // sistema
  clique: m => m.nota(420, 0, .08, { vol: .12, onda: 'sine', ate: 280 }),
  hover: m => m.chiado(0, .095, { vol: .045, freq: 1350, ate: 1900, ataque: .026 }),
  janela: m => m.nota(255, 0, .25, { vol: .11, onda: 'sine', ate: 475, ataque: .042 }),
  fechar: m => m.nota(350, 0, .19, { vol: .11, onda: 'sine', ate: 165, ataque: .015 }),
  transicao: m => m.chiado(0, .48, { vol: .16, freq: 550, ate: 1550, ataque: .16, q: .65 }),
  vestir: m => {
    m.chiado(0, .21, { vol: .17, freq: 900, ate: 2300, ataque: .055 });
    m.chiado(.085, .22, { vol: .14, freq: 2000, ate: 600, ataque: .05 });
  },
  acessorio: m => fila(m, [587, 880], .065, { vol: .075, onda: 'sine', dur: .34 }),
  maquiagem: m => m.chiado(0, .26, { vol: .26, tipo: 'lowpass', freq: 1650, ate: 480, ataque: .045 }),
  compra: m => {
    fila(m, [493, 659, 830], .075, { vol: .1, onda: 'sine', dur: .36 });
    m.chiado(.14, .2, { vol: .052, freq: 2250 });
  },
  notificacao: m => fila(m, [415, 622], .135, { vol: .13, onda: 'sine', dur: .42 }),
  camera: m => {
    m.chiado(0, .055, { vol: .29, freq: 1850 });
    m.nota(300, .018, .07, { vol: .12, ate: 155 });
    m.chiado(.092, .11, { vol: .15, freq: 2600, ate: 850 });
  },
  vitoria: m => {
    fila(m, [330, 392, 494, 587], .105, { vol: .12, dur: .32 });
    for (const f of [392, 494, 740]) m.nota(f, .46, .85, { vol: .073, onda: 'sine' });
  },
  conquista: m => fila(m, [392, 587, 494, 784], .105, { vol: .115, onda: 'sine', dur: .52 }),
  erro: m => m.nota(255, 0, .3, { vol: .15, onda: 'sine', ate: 148, ataque: .02 }),
  // jogos
  contagem: m => m.nota(440, 0, .2, { vol: .15, onda: 'sine' }),
  largada: m => m.nota(880, 0, .55, { vol: .15, onda: 'sine' }),
  turbo: m => { m.chiado(0, .9, { vol: .4, freq: 400, ate: 3600, q: .8 }); m.nota(180, 0, .7, { vol: .16, onda: 'triangle', ate: 720 }); },
  estrela: m => fila(m, [440, 554, 660], .06, { vol: .2, dur: .16 }),
  batida: m => { m.chiado(0, .24, { vol: .55, freq: 900, ate: 180, tipo: 'lowpass' }); m.nota(130, 0, .22, { vol: .4, ate: 45 }); },
  escorregao: m => { m.nota(680, 0, .5, { vol: .14, onda: 'triangle', ate: 320 }); m.chiado(0, .5, { vol: .16, freq: 2600, ate: 1100, q: 4 }); },
  volta: m => fila(m, [587, 698], .12, { vol: .22, dur: .25 }),
  compasso: (m, forte) => m.chiado(0, forte ? .06 : .035, { vol: forte ? .4 : .22, freq: forte ? 1450 : 2150, q: 2 }),
  acerto: (m, v = 0) => m.nota([523, 659, 784, 1046][v], 0, .16, { vol: .22 }),
  errou: m => m.nota(196, 0, .14, { vol: .16, onda: 'sine', ate: 140 }),
  tiro: m => m.nota(320, 0, .12, { vol: .15, ate: 960 }),
  grudou: m => m.nota(260, 0, .08, { vol: .15, ate: 170 }),
  estouro: (m, v = 3) => { for (let i = 0; i < Math.min(v, 9); i++) m.nota(320 + i * 35, i * .045, .07, { vol: .15, ate: 590 + i * 40 }); },
  comer: m => { m.nota(620, 0, .06, { vol: .18, onda: 'sine' }); m.nota(740, .06, .09, { vol: .18, onda: 'sine' }); },
  abrir: m => m.nota(700, 0, .05, { vol: .2, ate: 520 }),
  flor: m => { m.nota(523, 0, .07, { vol: .18, onda: 'sine' }); m.nota(698, .06, .1, { vol: .18, onda: 'sine' }); },
  preparar: m => m.chiado(0, .4, { vol: .22, freq: 2400, ate: 950, q: .7 }),
  pronto: m => m.nota(659, 0, .55, { vol: .2, onda: 'sine' }),
  pegar: m => m.nota(480, 0, .08, { vol: .15, ate: 760 }),
};
