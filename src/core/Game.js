// GAME: cola entre estado, janelas, avisos e salvamento.
import { h, btn, bmp, clear } from './dom.js';
import { save } from '../systems/SaveManager.js';
import { audio } from '../systems/AudioManager.js';
import { checkAchievements } from '../systems/AchievementSystem.js';
import { LEVELS, LEVEL_PERKS } from '../data/world.js';

export const stage = () => document.getElementById('stage');
const subs = new Set(); let timer, dirty = false;
export const G = {
  s: null, scale: 1, compacto: false,
  on(f) { subs.add(f); return () => subs.delete(f); },
  /** Chame após mudar o estado: salva, confere conquistas e avisa as telas abertas. */
  change(tag) { if (!G.s) return; for (const a of checkAchievements(G.s)) { toast(`Conquista: ${a.nome}! +${a.premio} moedas`, a.icone, a.cor); audio.sfx('conquista'); } dirty = true; clearTimeout(timer); timer = setTimeout(G.flush, 250); for (const f of [...subs]) f(tag); },
  flush() { if (G.s && dirty) { dirty = false; if (!save(G.s)) toast('Não foi possível salvar: o armazenamento do navegador está cheio ou bloqueado.', 'bolt', '#d8263f'); } },
  levelUp(n) { if (!n) return; audio.sfx('vitoria'); modal({ title: 'Você subiu de nível!', icon: 'crown', body: [h('p.big', LEVELS[n - 1].nome), h('p', 'Nível ' + n + ' de reputação'), LEVEL_PERKS[n] && h('p.note', 'Desbloqueado: ' + LEVEL_PERKS[n])], ok: 'Arrasou!' }); },
};
addEventListener('pagehide', () => G.flush()); addEventListener('visibilitychange', () => document.hidden && G.flush());

const avisos = []; let mostrando = false;
/** Avisos: uma fila, mostrados um por vez na barra de baixo para nunca cobrir textos, botões ou a personagem. */
export function toast(t, icon = 'heart', cor = '#ff69b4') { if (avisos.at(-1)?.t === t) return; avisos.push({ t, icon, cor }); if (avisos.length > 6) avisos.shift(); if (!mostrando) proximo(); }
function proximo() { const a = avisos[0]; if (!a) { mostrando = false; return; } mostrando = true; let b = document.querySelector('.toasts'); if (!b) stage().append(b = h('div.toasts', { role: 'status' })); const e = h('div.toast', bmp(a.icon, a.cor, 24), h('span', a.t)); b.replaceChildren(e); setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); avisos.shift(); proximo(); }, 250); }, avisos.length > 1 ? 1500 : 3000); }
/** Janela de diálogo. Devolve uma promessa com true/false. */
export function modal({ title, body, ok = 'OK', cancel, icon = 'heart', cls = '' }) {
  return new Promise(res => {
    const prev = document.activeElement, end = v => { m.remove(); prev?.focus?.({ preventScroll: true }); res(v); }, b = btn(ok, () => end(true), 'pink');
    const m = h('div.modal', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onkeydown: e => { if (e.key === 'Escape') { e.stopPropagation(); end(false); } } }, h('div.win.dialog' + (cls ? '.' + cls : ''), h('div.bar', bmp(icon, '#fff', 18), h('b', title)), h('div.dbody', body, h('div.row.center', cancel && btn(cancel, () => end(false)), b))));
    stage().append(m); b.focus({ preventScroll: true });
  });
}
export const ask = (title, text, ok, cancel = 'Cancelar') => modal({ title, body: h('p', text), ok, cancel });

let larg = 0;
/**
 * Ajusta o palco à tela. No computador ele tem 1280x720 e só muda de escala.
 * No celular isso deixaria tudo minúsculo: o palco assume o formato da tela (em pé ou deitado) e src/celular.css rearruma as janelas.
 */
export function fit() {
  const e = stage(), w = document.body.clientWidth, a = document.body.clientHeight, pc = Math.min(w / 1280, a / 720), compacto = pc < (matchMedia('(pointer: coarse)').matches ? 1 : .62), emPe = a > w, campo = document.activeElement;
  if (compacto && w === larg && campo?.matches('input:not([type=range]):not([type=checkbox]),textarea')) { // só o teclado do celular abriu: mantém o tamanho e deixa o campo à vista
    const r = campo.getBoundingClientRect(), p = e.getBoundingClientRect(), topo = Math.min(0, Math.max(a - p.height, p.top + a / 2 - r.top - r.height / 2)); e.style.marginTop = topo - (a - p.height) / 2 + 'px'; return;
  }
  larg = w; e.style.marginTop = ''; const k = !compacto ? pc : emPe ? Math.min(w / 420, a / 720) : Math.min(a / 400, w / 800), mudou = compacto !== G.compacto; G.scale = k; G.compacto = compacto;
  e.classList.toggle('cel', compacto); e.classList.toggle('empe', compacto && emPe); e.classList.toggle('deitado', compacto && !emPe);
  Object.assign(e.style, { width: compacto ? w / k + 'px' : '', height: compacto ? a / k + 'px' : '', transform: `translate(-50%,-50%) scale(${k})` });
  if (mudou && G.s) for (const f of [...subs]) f('tela');
}
/** O iPhone não deixa páginas ocuparem a tela cheia: nele o botão não aparece. */
export const temTelaCheia = () => !!document.fullscreenEnabled;
export function toggleFullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => toast('Tela cheia não disponível neste navegador.')); }
/** Converte um evento de ponteiro para coordenadas do palco (desfaz a escala). */
export const stageXY = e => { const r = stage().getBoundingClientRect(); return [(e.clientX - r.left) / G.scale, (e.clientY - r.top) / G.scale]; };
export function show(el) { clear(stage(), el); return el; }
