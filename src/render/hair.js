// MECHAS: desenha cabelo fio a fio, no mesmo estilo das sprites (fundo escuro, faixa de luz ondulada e brilho nas curvas).
// Uma mecha é um caminho com largura. Para pintar, andamos pelo caminho e, em cada ponto, atravessamos a mecha de um lado
// ao outro; a posição na travessia (u, de -1 a 1) e a fase da onda decidem a luz. Medidas em "células" (1 célula = 2 pixels).
import { CX, mix } from './pixel.js';
const W = 512; export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
/** Jeito de cada cabelo: amplitude e período da onda, largura da mecha e distância entre mechas. */
export const JEITO = { liso: { amp: .25, per: 70, larg: 3.4, passo: 4.4 }, ondas: { amp: 2.3, per: 34, larg: 4.6, passo: 5.6 }, cachos: { amp: 2.1, per: 14, larg: 3.7, passo: 5.2 } };
/** Sorteio repetível: o mesmo número dá sempre o mesmo resultado, então o cabelo não muda a cada desenho. */
export const sorte = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Mechas {
  /** paleta: 6 cores do escuro ao brilho. tingir: função que troca a cor natural pela tintura. */
  constructor(paleta, tingir = c => c) {
    this.img = new ImageData(W, W); this.pal = paleta; this.tingir = tingir; this.linha = tingir(paleta[0]);
    // tabela pronta com as 16 cores possíveis: misturar e tingir pixel por pixel deixava o salão lento
    this.cores = Array.from({ length: 16 }, (_, i) => { const n = i / 3, a = Math.min(4, Math.floor(n)); return tingir(mix(paleta[a], paleta[a + 1], n - a)); });
  }
  tom(v, x, y) { const q = Math.max(0, Math.min(4.99, v * 5 + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .5)); return this.cores[Math.round(q * 3)]; }
  ponto(x, y, c) { if (x < 0 || y < 0 || x >= W || y >= W) return; const k = (y * W + x) * 4, d = this.img.data; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
  /**
   * Pinta uma mecha. caminho(t) devolve [x, y] com t de 0 a 1 (x relativo ao centro do corpo).
   * op: jeito, larg (multiplica a largura), fase, sombra (0 a 1), raiz (a mecha nasce fina?), ponta (quanto afina no fim).
   */
  mecha(caminho, { jeito = 'liso', larg = 1, fase = 0, sombra = 0, raiz = true, ponta = 15 } = {}) {
    const J = JEITO[jeito], P = []; let comp = 0, ant = caminho(0); const N = 160, base = [ant]; for (let i = 1; i <= N; i++) { const p = caminho(i / N); comp += Math.hypot(p[0] - ant[0], p[1] - ant[1]); base.push(ant = p); } const passos = Math.ceil(comp * (jeito === 'cachos' ? 9 : 4.5)); // curvas fechadas pedem mais amostras, senão sobram buracos
    const em = t => { const q = Math.min(N - .001, Math.max(0, t) * N), a = Math.floor(q), f = q - a; return [base[a][0] + (base[a + 1][0] - base[a][0]) * f, base[a][1] + (base[a + 1][1] - base[a][1]) * f]; };
    const onda = t => { const s = t * comp, [x, y] = em(t), [x2, y2] = em(Math.min(1, t + .01)), [x1, y1] = em(t - .01), tx = x2 - x1, ty = y2 - y1, n = Math.hypot(tx, ty) || 1, o = J.amp * Math.min(1, s / 12) * Math.sin(s / J.per * 6.283 + fase); return [x - ty / n * o, y + tx / n * o]; };
    for (let i = 0; i <= passos; i++) { const t = i / passos, s = t * comp, [x, y] = onda(t), [a, b] = onda(Math.min(1, t + .004)), [c, d] = onda(Math.max(0, t - .004)), n = Math.hypot(a - c, b - d) || 1, resta = comp - s; P.push([x, y, -(b - d) / n, (a - c) / n, J.larg * larg * (raiz ? Math.min(1, .35 + s / 11) : 1) * (resta < ponta ? Math.max(.08, (resta / ponta)) ** .62 : 1), s]); }
    for (const contorno of [true, false]) for (const [x, y, nx, ny, w, s] of P) {
      const r = w + (contorno ? .75 : 0), k = Math.ceil(r * 3.4), nasce = raiz ? s / 10 : 1;
      for (let j = -k; j <= k; j++) {
        const u = j / k, X = Math.round((x + nx * u * r + CX) * 2), Y = Math.round((y + ny * u * r) * 2); if (nasce < 1 && BAYER[(Y & 3) * 4 + (X & 3)] > nasce) continue; // a raiz surge aos poucos, misturada ao cabelo de baixo
        if (contorno) { this.ponto(X, Y, this.linha); continue; }
        const f = Math.sin(s / J.per * 6.283 + fase), luz = jeito === 'liso' ? .55 + .45 * Math.sin(s * .055 + fase * 1.7) : .5 + .5 * f, faixa = Math.max(0, 1 - ((u - .12) / .86) ** 2);
        let v = .16 + faixa * (.22 + .42 * luz) + Math.sin(u * 8 + fase * 3) * .06; if (faixa > .75 && luz > .8 && Math.sin(u * 9 + s * .4 + fase) > .35) v += .24; if (w < 1.6) v *= .8;
        this.ponto(X, Y, this.tom(v * (1 - sombra), X, Y));
      }
    }
  }
  /** Coque: uma esfera com fios enrolados em espiral. */
  coque(cx, cy, r, lado) {
    for (let Y = Math.floor((cy - r - 2) * 2); Y <= (cy + r + 2) * 2; Y++) for (let X = Math.floor((cx - r - 2 + CX) * 2); X <= (cx + r + 2 + CX) * 2; X++) {
      const x = (X / 2 - CX - cx) / r, y = (Y / 2 - cy) / r, borda = 1 + .035 * Math.sin(Math.atan2(y, x) * 7 + lado), d = Math.hypot(x, y) / borda; if (d > 1.08) continue; if (d > .97) { this.ponto(X, Y, this.linha); continue; }
      const giro = Math.atan2(y + .15, (x - .1 * lado) * lado), fio = Math.sin(giro * 2 + d * 8.5), v = .5 - x * .16 - y * .34 - d * d * .2 + fio * .17 + (fio > .85 && y < .1 ? .16 : 0); this.ponto(X, Y, fio < -.93 ? this.linha : this.tom(v, X, Y));
    }
  }
}
