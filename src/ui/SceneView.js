import { h } from '../core/dom.js'; import { G } from '../core/Game.js'; import { scene, particles, W, H } from '../render/scenes.js'; import { makeCanvas } from '../render/pixel.js';
/** Cenário + partículas em um elemento do tamanho pedido. Devolve {el, stop}. */
export function sceneView(name, w = 1280, hh = 720, parts = name) {
  const a = makeCanvas(W, H), b = makeCanvas(W, H); a.getContext('2d').drawImage(scene(name), 0, 0); const k = Math.max(w / W, hh / H), st = `width:${W * k}px;height:${H * k}px;left:${(w - W * k) / 2}px;top:${(hh - H * k) / 2}px`; a.className = b.className = 'px scn'; a.style.cssText = b.style.cssText = st;
  const stop = particles(b, parts, () => G.s?.config.particulas !== false); return { el: h('div.scene', { style: { width: w + 'px', height: hh + 'px' } }, a, b), stop };
}
