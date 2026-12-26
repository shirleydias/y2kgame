import { h, bmp } from '../core/dom.js'; import { charById } from '../data/characters.js';
export const charm = (n, c, s = 30) => bmp(n, c, s);
export const nomeDe = id => ({ tiffany: 'Tiffany', raven: 'Raven', yumi: 'Yumi', kika: 'Kika (Star Avenue)' }[id] || charById(id).name);
export const tabs = (list, cur, on) => h('div.tabs', list.map(([k, t]) => h('button' + (cur === k ? '.on' : ''), { type: 'button', onclick: () => on(k) }, t)));
export const download = (url, name) => { const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); };
