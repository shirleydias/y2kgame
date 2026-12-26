// INICIALIZAÇÃO, TÍTULO E SELEÇÃO DE PERSONAGEM.
import { h, btn, bmp, doll, face, clear } from '../core/dom.js';
import { G, show, ask, toast, toggleFullscreen, temTelaCheia } from '../core/Game.js';
import { logo } from '../ui/Logo.js'; import { sceneView } from '../ui/SceneView.js';
import { CHARACTERS } from '../data/characters.js'; import { STYLES } from '../data/styles.js'; import { CLOTHES, byId } from '../data/clothing.js';
import { loadCharacterImage } from '../render/head.js'; import { renderItem } from '../render/doll.js'; import { scene } from '../render/scenes.js';
import { newState } from '../core/GameState.js'; import { load, save } from '../systems/SaveManager.js'; import { audio } from '../systems/AudioManager.js'; import { desktop } from './DesktopScene.js';

const pause = () => new Promise(r => { const t = setTimeout(r, 30); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
/** Tela de boot: a barra representa tarefas realmente concluídas. */
export async function boot() {
  const bar = h('div.fill'), msg = h('p.vt', 'Pink BIOS v2.005'), pct = h('span.vt', '0%');
  let skip = false; const el = show(h('div.boot', logo('small'), h('div.pbar', { role: 'progressbar' }, bar), h('div.bootline', msg, pct), h('p.vt.dim', 'Toque ou aperte qualquer tecla para pular a animação')));
  for (let i = 0; i < 18; i++) el.append(h('i.tw', { style: { left: (i * 71) % 100 + '%', top: (i * 37) % 100 + '%', animationDelay: i * .23 + 's' } }, bmp('star4', '#ffd6ec', 18, '#fff', null)));
  const sk = () => { skip = true; }; addEventListener('keydown', sk); el.addEventListener('pointerdown', sk);
  const jobs = [['Ligando o Pink OS 2005...', () => Promise.race([Promise.all(['24px "Lilita One"', '600 16px "Baloo 2"', '800 16px "Baloo 2"', '20px VT323'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3000))])], ['Conectando ao Fashion Messenger...', () => audio.init()], ...CHARACTERS.map(c => [`Chamando ${c.name}...`, () => loadCharacterImage(c)]), ...Array.from({ length: 12 }, (_, i) => [['Carregando seu guarda-roupa...', 'Organizando os acessórios...', 'Aplicando glitter...'][i % 3], () => { const n = Math.ceil(CLOTHES.length / 12); CLOTHES.slice(i * n, i * n + n).forEach(x => renderItem(x, 96)); }]), ['Regando as flores do papel de parede...', () => scene('desktop')], ['Preparando seu desfile...', () => scene('pink')], ['Bem-vinda a 2005!', () => {}]];
  try { for (let i = 0; i < jobs.length; i++) { msg.textContent = jobs[i][0]; await pause(); await jobs[i][1](); const p = Math.round((i + 1) / jobs.length * 100); bar.style.width = pct.textContent = p + '%'; if (!skip) await new Promise(r => setTimeout(r, 70)); } }
  catch (e) { console.error(e); clear(el, logo('small'), h('p.vt', 'Não consegui carregar as personagens (' + e.message + ').'), btn('Tentar de novo', () => location.reload(), 'pink')); return; }
  if (!skip) await new Promise(r => setTimeout(r, 500)); removeEventListener('keydown', sk); title();
}
export function title() {
  const old = load(), sv = sceneView('desktop'); G.s = null; const go = f => () => { sv.stop(); audio.sfx('clique'); f(); };
  // Foto de turma: [personagem, pose, centro x, altura do chão, tamanho]. As três de trás vêm primeiro para ficarem atrás.
  const FOTO = [['dani', 'charme', 196, 146, 350], ['carol', 'charme', 388, 156, 350], ['deb', 'charme', 580, 146, 350], ['cacau', 'oi', 104, 0, 380], ['gabi', 'charme', 292, 0, 380], ['shirley', 'diva', 484, 0, 380], ['maisa', 'solta', 676, 0, 380]];
  const girls = h('div.girls', FOTO.map(([c, pose, x, y, t]) => { const d = doll({ char: c, items: CHARACTERS.find(p => p.id === c).starter.map(k => byId.get(k)), pose }, t); d.style.left = x - t / 2 + 'px'; d.style.bottom = y + 'px'; return d; }));
  show(h('div.title', sv.el, girls, h('div.tpanel', logo(), h('p.slogan', 'Dress Your World'), h('p.sub', 'Your style. Your rules. Your era.'), h('div.menu', old && btn(`Continuar como ${old.nome}`, go(() => { G.s = old; desktop(); }), 'pink'),
    btn('Novo jogo', async () => { if (old && !await ask('Começar de novo?', `O progresso de ${old.nome} será substituído quando você confirmar a nova personagem.`, 'Começar de novo')) return; go(() => select('historia'))(); }, old ? '' : 'pink'),
    btn('Modo livre', go(() => { if (old) { G.s = old; old.modo = 'livre'; desktop(); } else select('livre'); }), 'aqua'), temTelaCheia() && btn('Tela cheia', toggleFullscreen, 'small')), h('p.copy', '(c) 2005 Pink Pixel Software. Jogo fictício, para um jogador, 100% offline.'))));
  if (old) audio.setVolumes(old.config.musica, old.config.efeitos);
  audio.play('menu');
}
export function select(modo) {
  let cur = CHARACTERS.find(c => c.id === 'shirley'), orig = false; const page = h('div.magpage'), nome = h('input.field', { maxLength: 14, value: cur.name, 'aria-label': 'Seu nome' }); let typed = false; nome.addEventListener('input', () => { typed = true; });
  const start = () => { const n = nome.value.trim() || cur.name; G.s = newState(n, cur.id); G.s.modo = modo; if (modo === 'livre') G.s.livre = { ...G.s.outfit }; save(G.s); desktop(true); };
  const draw = () => clear(page, h('div.mleft', h('div.mhead', h('small', 'TESTE DA CAPA · AGOSTO 2005'), h('h1', 'Quem é você hoje?')), h('div.faces', CHARACTERS.map(c => h('button.fcard' + (c === cur ? '.on' : ''), { type: 'button', style: { '--c': c.color }, onclick: () => { cur = c; if (!typed) nome.value = c.name; draw(); } }, face({ char: c.id, items: c.starter.map(i => byId.get(i)) }, 104, 220), h('b', c.name))))),
    h('div.mdoll', { style: { '--c': cur.color } }, doll({ char: cur.id, items: cur.starter.map(i => byId.get(i)), pose: 'charme', original: orig }, 560), h('button.btn.small.swap', { type: 'button', onclick: () => { orig = !orig; draw(); } }, orig ? 'Ver versão de vestir' : 'Ver look original')),
    h('div.mright', h('h2', { style: { color: cur.color } }, cur.name), h('p.quote', cur.desc), h('dl', h('dt', 'Personalidade'), h('dd', cur.pers), h('dt', 'Estilo favorito'), h('dd', STYLES[cur.style].nome), h('dt', 'Cor preferida'), h('dd', h('i.sw', { style: { background: cur.color } }))), h('label.lbl', 'Como quer ser chamada?', nome), btn('Começar minha história', start, 'pink'), btn('Voltar', title, 'small')));
  show(h('div.select', page)); draw();
}
