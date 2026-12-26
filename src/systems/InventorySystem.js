// INVENTÁRIO E ROUPAS: equipar, remover, filtrar e ordenar.
import { byId } from '../data/clothing.js';
import { RARITIES } from '../data/styles.js';

/** Equipa uma peça em um look {slot: id} e devolve um NOVO look, já sem peças incompatíveis. */
export function equip(outfit, id) {
  const item = byId.get(id), novo = { ...outfit };
  for (const slot of item.incompativel) delete novo[slot];   // vestido x blusa/saia
  novo[item.slot] = id;                                      // só uma peça por encaixe
  return novo;
}
export function unequip(outfit, slot) { const novo = { ...outfit }; delete novo[slot]; return novo; }
export const toggle = (outfit, id) => outfit[byId.get(id).slot] === id ? unequip(outfit, byId.get(id).slot) : equip(outfit, id);
export const itemsOf = outfit => Object.values(outfit).map(i => byId.get(i)).filter(Boolean);

const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Busca linear com vários filtros + ordenação. */
export function filterItems(list, { cat, estilo, cor, texto, fav, favs = [], loja, ordem = 'nome' } = {}) {
  const t = texto && semAcento(texto);
  const r = list.filter(i => (!cat || i.categoria === cat) && (!estilo || i.estilos.includes(estilo)) && (!cor || i.cor === cor || i.coresSecundarias.includes(cor)) && (!t || semAcento(i.nome + ' ' + i.descricao).includes(t)) && (!fav || favs.includes(i.id)) && (!loja || loja(i)));
  const cmp = { nome: (a, b) => a.nome.localeCompare(b.nome, 'pt'), preco: (a, b) => a.preco - b.preco, precoDesc: (a, b) => b.preco - a.preco, raridade: (a, b) => RARITIES[b.raridade].n - RARITIES[a.raridade].n || b.preco - a.preco };
  return mergeSort(r, cmp[ordem] || cmp.nome);
}
/** Merge sort: divide a lista ao meio, ordena cada metade e intercala. O(n log n). */
export function mergeSort(v, cmp) {
  if (v.length < 2) return v;
  const meio = v.length >> 1, a = mergeSort(v.slice(0, meio), cmp), b = mergeSort(v.slice(meio), cmp), r = [];
  let i = 0, j = 0; while (i < a.length && j < b.length) r.push(cmp(a[i], b[j]) <= 0 ? a[i++] : b[j++]);
  while (i < a.length) r.push(a[i++]); while (j < b.length) r.push(b[j++]); return r;
}
/** Look aleatório válido (vestido OU blusa + parte de baixo) a partir de uma lista. */
export function randomOutfit(list, rng = Math.random, prefer = null) {
  const by = {}; for (const i of list) (by[i.slot] ||= []).push(i);
  const pick = s => { const l = by[s]; if (!l) return null; if (prefer) { const p = l.filter(prefer); if (p.length && rng() < .85) return p[Math.floor(rng() * p.length)]; } return l[Math.floor(rng() * l.length)]; };
  let o = {}; const add = i => { if (i) o = equip(o, i.id); };
  if (by.vestido && (rng() < .35 || !by.blusa || !by.baixo)) add(pick('vestido')); else { add(pick('blusa')); add(pick('baixo')); }
  add(pick('sapato')); for (const [s, p] of [['casaco', .3], ['meia', .3], ['bolsa', .5], ['colar', .55], ['brinco', .5], ['cabeca', .5], ['oculos', .2], ['cinto', .2], ['pulso', .35], ['mao', .2], ['costas', .08], ['efeito', .06]]) if (rng() < p) add(pick(s));
  return o;
}
