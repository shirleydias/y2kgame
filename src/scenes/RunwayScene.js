// DESFILE: cortina, caminhada, detalhes, flashes moderados e avaliação das juradas.
import { h, btn, bmp, doll, face, coin, clear, thumb } from '../core/dom.js';
import { G, toast } from '../core/Game.js'; import { sceneView } from '../ui/SceneView.js'; import { MAX, PART_NAMES } from '../systems/ScoringSystem.js'; import { STAGES, JUDGES } from '../data/world.js'; import { charById } from '../data/characters.js'; import { audio } from '../systems/AudioManager.js';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Mostra o desfile dentro de root. modelos: [{char, look, itens, pose, nome}]. Resolve ao terminar ou pular. */
export function runway(root, { cenario, tema, modelos }) {
  audio.play('desfile'); const sv = sceneView(cenario, 1180, 594), palco = h('div.palco'), legenda = h('div.legenda'), flash = h('div.flash'), det = h('div.detalhes'), timers = new Set(); let vivo = true, pular;
  const pulou = new Promise(r => { pular = r; }), wait = ms => Promise.race([pulou, new Promise(r => { const t = setTimeout(r, ms); timers.add(t); })]); let skip = false;
  clear(root, h('div.runway', sv.el, palco, det, legenda, flash, h('div.cortina.a'), h('div.cortina.b'), btn('Pular desfile', () => { skip = true; pular(); }, 'small pular')));
  const stop = () => { vivo = false; timers.forEach(clearTimeout); sv.stop(); pular(); };
  const run = (async () => {
    await wait(900); for (const m of modelos) {
      if (skip || !vivo) break; const d = doll({ char: m.char, look: m.look, items: m.itens, pose: m.pose || 'charme' }, 560); d.classList.add('andando'); clear(palco, d); clear(det); clear(legenda, h('small', `${STAGES[cenario]} · ${tema}`), h('b', m.nome));
      const curto = modelos.length > 1; if (curto) palco.classList.add('rapido'); await wait(reduce() ? 300 : curto ? 1900 : 3600); d.classList.remove('andando'); d.classList.add('chegou'); if (skip || !vivo) break;
      if (!curto) { const top = m.itens.slice().sort((a, b) => b.preco - a.preco).slice(0, 4); for (const [k, i] of top.entries()) { det.append(h('div.detalhe', { style: { '--i': k } }, thumb(i, 84), h('span', i.nome))); if (G.s.config.flashes && !reduce()) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); audio.sfx('camera'); } await wait(1100); if (skip) break; } } else if (G.s.config.flashes && !reduce()) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); await wait(900); }
    } await wait(500); if (vivo) audio.retomar(); sv.stop(); return vivo;
  })(); return { run, stop };
}
export function judgesRow(r) { return h('div.judges', r.juradas.map(j => { const b = JUDGES.find(x => x.id === j.id); return h('div.judge', { style: { '--c': j.cor } }, judgeFace(j.id), h('div', h('b', j.nome), h('small', b.bio), h('p', '"' + j.fala + '"')), h('span.jn', j.nota.toFixed(1).replace('.', ','))); })); }
/** Retrato simbólico das juradas (broche em pixel art; não usamos rostos das personagens). */
export const judgeFace = (id, s = 58) => h('span.jface', { style: { '--c': JUDGES.find(j => j.id === id)?.cor || '#5ab8ff', width: s + 'px', height: s + 'px' } }, bmp({ tiffany: 'crown', raven: 'rose', yumi: 'bow', kika: 'star' }[id] || 'heart', '#ffffff', s * .62, '#ff69b4'));
/** Tela de resultado. acoes = lista de botões. */
export function results(root, { tema, r, premio, modelo, acoes, extra }) {
  const parts = Object.keys(MAX).map(k => h('div.part', h('span', PART_NAMES[k]), h('i', h('u', { style: { width: r.partes[k] / MAX[k] * 100 + '%' } })), h('b', `${String(r.partes[k]).replace('.', ',')}/${MAX[k]}`)));
  audio.sfx(r.total >= 60 ? 'vitoria' : 'erro');
  clear(root, h('div.results', h('div.rdoll', doll({ ...modelo, items: modelo.itens }, 520)), h('div.rmain', h('div.rtop', h('div.nota', h('b', r.total), h('small', 'de 100')), h('div', h('small', tema), h('h2', r.classe), premio && h('p.prem', premio.coins ? coin(premio.coins) : null, premio.xp ? h('span', '+' + premio.xp + ' XP') : null, premio.recorde ? h('span.tag', { style: { '--c': '#ff3d9a' } }, 'Novo recorde!') : null))), h('div.parts', parts), h('ul.notes', r.notas.map(n => h('li', n))), judgesRow(r), extra, h('div.row.center', acoes))));
}
