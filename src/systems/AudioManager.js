import { RECEITAS, mesa } from './Efeitos.js';
import { trilhas, tocarTrilha } from './Trilhas.js';

const intervalos = { hover: .32, clique: .085, conquista: 1, vitoria: 1, notificacao: .55, erro: .35, transicao: .65 };
const roupas = new Set(['blusa', 'baixo', 'vestido', 'casaco', 'meia', 'sapato']);
class AudioManager {
  map = {};
  vol = { musica: .6, efeitos: .8 };
  ultimos = new Map();
  ambiente = 'menu';
  async init() {
    try {
      const r = await fetch('./assets/audio/manifest.json');
      if (r.ok) this.map = await r.json();
    } catch { /* A síntese funciona sem o manifesto. */ }
  }
  definirAmbiente(nome) {
    this.ambiente = nome;
    if (this.nome !== 'desfile') this.retomar();
  }
  retomar() {
    const nome = this.ambiente;
    if (nome === 'jogos' && this.jogo) this.play(this.jogo.nome, this.jogo.bpm);
    else this.play(nome);
  }
  trilhaDoJogo(nome, bpm) {
    this.jogo = nome ? { nome, bpm } : null;
    this.definirAmbiente(this.ambiente);
  }
  setVolumes(m, e) {
    this.vol = { musica: m / 100, efeitos: e / 100 };
    if (!this.ctx) return;
    this.saida.gain.setTargetAtTime(this.vol.efeitos, this.ctx.currentTime, .015);
    this.fundo.gain.setTargetAtTime(this.vol.musica, this.ctx.currentTime, .015);
  }
  ligar() {
    if (!globalThis.AudioContext || navigator.userActivation?.hasBeenActive === false) return;
    if (!this.ctx) {
      const c = this.ctx = new AudioContext();
      this.saida = c.createGain();
      this.fundo = c.createGain();
      this.saida.gain.value = this.vol.efeitos;
      this.fundo.gain.value = this.vol.musica;
      const filtro = c.createBiquadFilter(), lim = c.createDynamicsCompressor();
      filtro.frequency.value = 3900;
      lim.threshold.value = -14;
      lim.knee.value = 10;
      lim.ratio.value = 6;
      this.saida.connect(filtro);
      this.fundo.connect(filtro);
      filtro.connect(lim).connect(c.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.nome && !this.music) this.iniciar();
    return this.ctx;
  }
  vestir(slot) { this.sfx(!slot || roupas.has(slot) ? 'vestir' : 'acessorio'); }
  sfx(n, v) {
    if (!this.vol.efeitos) return;
    const c = this.ligar();
    if (!c) return;
    const t = c.currentTime;
    if (t - this.ultimos.get(n) < (intervalos[n] || .07)) return;
    if (['hover','clique'].includes(n) && t - this.especial < .09) return;
    if (!['hover','clique','transicao','compasso'].includes(n)) this.especial = t;
    this.ultimos.set(n, t);
    const f = this.map['sfx-' + n];
    if (f) {
      const a = new Audio('./assets/audio/' + f);
      const node = c.createMediaElementSource(a);
      node.connect(this.saida);
      a.onended = () => node.disconnect();
      a.play().catch(() => node.disconnect());
    } else RECEITAS[n]?.(mesa(c, this.saida, t, true), v);
  }
  /** Motor da corrida: um som contínuo que fica mais agudo com a velocidade (0 a 1). Se ninguém chamar mover(), ele se cala sozinho, por exemplo na pausa. */
  motor() {
    const c = this.ligar(); if (!c) return { mover() {}, parar() {} }; const g = c.createGain(), f = c.createBiquadFilter(), os = [['triangle', 1], ['sine', .5]].map(([t, k]) => { const o = c.createOscillator(); o.type = t; o.connect(f); o.start(); return [o, k]; }); g.gain.value = 0; f.type = 'lowpass'; f.connect(g); g.connect(this.saida);
    return { mover(q) { const t = c.currentTime; for (const [o, k] of os) o.frequency.setTargetAtTime((55 + q * 125) * k, t, .06); f.frequency.setTargetAtTime(260 + q * 900, t, .06); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(.09 + q * .05, t, .05); g.gain.setTargetAtTime(0, t + .2, .06); }, parar() { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .01); for (const [o] of os) o.stop(c.currentTime + .08); } };
  }
  play(n, bpm) {
    if (this.nome === n && this.bpm === bpm && this.music) return;
    const anterior = this.music;
    if (anterior) {
      const t = this.ctx.currentTime;
      anterior.ganho.gain.setTargetAtTime(0, t, .16);
      setTimeout(() => {
        anterior.parar();
        anterior.ganho.disconnect();
      }, 900);
    }
    this.nome = n;
    this.bpm = bpm;
    this.music = null;
    if (this.ligar() && anterior) this.sfx('transicao');
  }
  iniciar() {
    const c = this.ctx, ganho = c.createGain(), n = this.nome;
    ganho.gain.value = 0;
    ganho.gain.setTargetAtTime(1, c.currentTime, .24);
    ganho.connect(this.fundo);
    const faixa = this.music = { ganho, parar() {} };
    const sintetizar = () => {
      if (faixa === this.music && trilhas[n]) Object.assign(faixa, tocarTrilha(c, ganho, n, this.bpm));
    };
    const arquivo = this.map['musica-' + n];
    if (!arquivo) return sintetizar();
    const a = new Audio('./assets/audio/' + arquivo);
    a.loop = true;
    const fonte = c.createMediaElementSource(a);
    fonte.connect(ganho);
    faixa.parar = () => { a.pause(); fonte.disconnect(); };
    a.play().catch(() => { faixa.parar(); sintetizar(); });
  }
}
export const audio = new AudioManager();
