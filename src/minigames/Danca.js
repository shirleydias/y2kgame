// DANCE STAR: setas sobem até os alvos; aperte no tempo certo. A diferença de tempo decide o acerto.
import { h, btn, clear, doll } from '../core/dom.js'; import { G } from '../core/Game.js'; import { currentItems } from '../core/GameState.js'; import { seeded } from '../systems/ChallengeSystem.js'; import { audio } from '../systems/AudioManager.js'; import { laco, teclado, tela, texto } from './arcade.js';
const LADOS = ['esq', 'baixo', 'cima', 'dir'], COR = ['#ff4fa8', '#22b8d8', '#8f5fe0', '#ffb52e'], POSE = ['oi', 'solta', 'brilha', 'segura'];
export const FAIXAS = [{ nome: 'Beijo de Gloss', nivel: 'Fácil', bpm: 100, dens: .12, semente: 3 }, { nome: 'Glitter na Pista', nivel: 'Médio', bpm: 122, dens: .32, semente: 8 }, { nome: 'Neon Tears (Remix)', nivel: 'Difícil', bpm: 140, dens: .55, semente: 21 }];
/** Monta a coreografia: uma seta por batida e, às vezes, outra na meia batida ou em dupla. */
export function coreografia({ bpm, dens, semente }, seg = 45) { const r = seeded(semente), b = 60 / bpm, n = []; let ant = -1; for (let t = 3; t < seg; t += b) { let l; do l = Math.floor(r() * 4); while (l === ant && r() < .7); ant = l; n.push({ t, l }); if (r() < dens) n.push({ t: t + b / 2, l: (l + 1 + Math.floor(r() * 3)) % 4 }); else if (r() < dens * .4) n.push({ t, l: (l + 2) % 4 }); } return n; }
export const JANELA = [[.07, 'PERFEITO!', 1], [.13, 'Ótimo!', .75], [.2, 'Bom', .45]];
/** Acha a seta mais próxima daquela coluna e devolve o resultado, ou null se não houver nenhuma por perto. */
export function julgar(notas, l, t) { let m = null; for (const n of notas) if (!n.r && n.l === l && Math.abs(n.t - t) <= JANELA[2][0] && (!m || Math.abs(n.t - t) < Math.abs(m.t - t))) m = n; if (!m) return null; m.r = JANELA.find(j => Math.abs(m.t - t) <= j[0]); return m.r; }
const seta = (g, l, x, y, r, cor, borda = '#3a1040') => { g.save(); g.translate(x, y); g.rotate([Math.PI, Math.PI / 2, -Math.PI / 2, 0][l]); g.beginPath(); for (const [a, b] of [[r, 0], [0, -r], [0, -r * .42], [-r, -r * .42], [-r, r * .42], [0, r * .42], [0, r]]) g.lineTo(a, b); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = borda; g.stroke(); g.fillStyle = cor; g.fill(); g.restore(); };
export function danca(root, api) {
  let parar = []; api.hud('Escolha a música'); const s = G.s, base = { char: s.char, look: s.look, items: currentItems(s) };
  const comecar = f => {
    const notas = coreografia(f), poses = Object.fromEntries(['charme', 'diva', ...POSE].map(p => [p, doll({ ...base, pose: p }, 500)])), [cv, g] = tela(200, 270), palco = h('div.dpista', h('div.dluz'), h('div.dchao', Array.from({ length: 24 }, () => h('i'))), h('div.ddoll', poses.charme)), chao = [...palco.querySelectorAll('.dchao i')]; let t = 0, pontos = 0, combo = 0, melhor = 0, msg = null, brilho = [0, 0, 0, 0], bat = -1, acabou = false, volta = 0; const alvoY = 36, vel = 118, st = cv.jogo = { notas, get t() { return t; } };
    const pose = p => palco.querySelector('.ddoll').replaceChildren(poses[p]);
    const toque = (k, v) => { const l = LADOS.indexOf(k); if (l < 0 || !v || acabou) return; brilho[l] = .16; const r = julgar(notas, l, t); if (!r) return; audio.sfx('acerto', l); combo++; melhor = Math.max(melhor, combo); pontos += r[2]; msg = [r[1], .5, r[2] === 1 ? '#ffe066' : '#fff']; pose(POSE[l]); volta = .55; }; st.toque = toque;
    clear(root, h('div.gpalco.lado', palco, cv, h('div.dbt', LADOS.map((k, i) => h('button.gbtn.g-' + k, { type: 'button', tabIndex: -1, 'aria-label': 'Seta ' + k, style: { background: COR[i] }, onpointerdown: e => { e.preventDefault(); toque(k, true); } }, h('i'))))));
    audio.trilhaDoJogo('danca', f.bpm);
    parar = [teclado(root, toque), laco(root, dt => {
      t += dt; if (audio.nome === 'danca') audio.music?.atualizar?.(t); brilho = brilho.map(v => Math.max(0, v - dt)); if (msg && (msg[1] -= dt) < 0) msg = null; if (volta > 0 && (volta -= dt) <= 0) pose(combo > 7 ? 'diva' : 'charme'); for (const n of notas) if (!n.r && t - n.t > JANELA[2][0]) { n.r = [0, 'errou', 0]; if (combo) audio.sfx('errou'); combo = 0; msg = ['Errou', .4, '#c8b0d8']; }
      const b = 8 + Math.floor((t - 3) * f.bpm / 60); if (b !== bat) { bat = b; 
        chao.forEach((e, i) => { e.style.background = (i * 7 + b * 5) % 4 === 0 ? COR[(i + b) % 4] : ''; }); palco.classList.toggle('bat', b % 2 === 0); }
      g.fillStyle = '#1d0a35'; g.fillRect(0, 0, 200, 270); for (let l = 0; l < 4; l++) { g.fillStyle = l % 2 ? '#2a1048' : '#33145a'; g.fillRect(4 + l * 48, 0, 48, 270); if (brilho[l]) { g.globalAlpha = brilho[l] * 4; g.fillStyle = COR[l]; g.fillRect(4 + l * 48, 0, 48, 270); g.globalAlpha = 1; } seta(g, l, 28 + l * 48, alvoY, 15 + brilho[l] * 20, brilho[l] ? '#fff' : '#5a4080', '#c8a2ff'); }
      for (const n of notas) { if (n.r) continue; const y = alvoY + (n.t - t) * vel; if (y > -20 && y < 290) seta(g, n.l, 28 + n.l * 48, y, 15, COR[n.l]); } if (msg) texto(g, msg[0], 100, 130, 24, msg[2]); if (combo > 2) texto(g, combo + ' combo', 100, 156, 16, '#ff9fd4'); if (t < 2.6) texto(g, ['3', '2', '1'][Math.min(2, Math.floor(t / .9))], 100, 210, 44);
      const feitas = notas.filter(n => n.r).length, pct = Math.round(pontos / notas.length * 100); api.hud(f.nome, 'Combo ' + combo, 'Dança ' + pct + '%');
      if (!acabou && feitas === notas.length && t > notas.at(-1).t + .8) { acabou = true; const nivel = FAIXAS.indexOf(f); api.end({ venceu: pct >= 65, pontos: pct, premio: pct * (.8 + nivel * .3) + (melhor >= notas.length ? 40 : 0), texto: `${pct}% de precisão e combo máximo de ${melhor}. ${pct >= 90 ? 'A pista parou para ver!' : pct >= 65 ? 'Arrasou!' : 'A meta é 65%.'}` }); }
    })];
  };
  clear(root, h('div.gpre', h('h3', 'Escolha a música'), h('div.row.center', FAIXAS.map((f, i) => h('button.gfaixa', { type: 'button', style: { '--k': COR[i] }, onclick: () => comecar(f) }, h('span.cd'), h('b', f.nome), h('small', `${f.nivel} · ${f.bpm} BPM`)))), h('p', 'Aperte a seta, no teclado ou na tela, quando a seta colorida chegar ao topo.')));
  return () => { parar.forEach(f => f()); audio.trilhaDoJogo(); };
}
