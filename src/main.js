import '@fontsource/lilita-one/index.css'; import '@fontsource/baloo-2/500.css'; import '@fontsource/baloo-2/600.css'; import '@fontsource/baloo-2/800.css'; import '@fontsource/vt323/index.css';
import './style.css'; import './celular.css'; import { fit, G } from './core/Game.js'; import { boot } from './scenes/StartScenes.js'; import { audio } from './systems/AudioManager.js';
addEventListener('resize', fit); fit(); addEventListener('click', e => { if (e.target.closest?.('button') && !e.target.closest('.mcasa,.lmaq,.lcli,.lslot,.gbtn')) audio.sfx('clique'); });
if (import.meta.env.DEV) window.__G = G;
for (const evento of ['pointerdown', 'keydown', 'click']) {
  addEventListener(evento, () => audio.ligar(), { capture: true, once: true });
}
addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || e.buttons) return;
  const b = e.target.closest('button:enabled, [role="button"]');
  if (b && !b.contains(e.relatedTarget) && !b.closest('.mgarea')) audio.sfx('hover');
});
boot();
