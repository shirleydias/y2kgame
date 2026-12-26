// DESAFIOS E COMPETIÇÕES: recompensas, adversárias virtuais e classificação.
import { CLOTHES } from '../data/clothing.js';
import { CHARACTERS } from '../data/characters.js';
import { scoreLook, outfitPrice } from './ScoringSystem.js';
import { randomOutfit, itemsOf, mergeSort } from './InventorySystem.js';
import { gainXp, advanceCampaign } from './ProgressionSystem.js';

/** Gerador pseudoaleatório com semente (mulberry32): mesma semente, mesma sequência. */
export function seeded(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Procura um bom look: sorteia "tentativas" looks válidos e fica com o de maior nota. */
export function searchOutfit(ch, tentativas, rng, lista = CLOTHES, limite = 1.1) {
  const pref = i => i.estilos.some(e => ch.estilos.includes(e)); let best = null;
  for (let t = 0; t < tentativas; t++) { const o = randomOutfit(lista, rng, pref), itens = itemsOf(o); if (outfitPrice(itens) > ch.orcamento * limite) continue; const r = scoreLook(itens, ch); if (!best || r.total > best.r.total) best = { outfit: o, itens, r }; }
  return best || { outfit: {}, itens: [], r: scoreLook([], ch) };
}
/** Recompensa proporcional à nota (porcentagem do prêmio). Repetir rende menos. */
export function reward(ch, nota, repetida) { const k = nota >= 90 ? 1.25 : nota >= 75 ? 1 : nota >= 60 ? .75 : nota >= 40 ? .45 : .2; const m = repetida ? .5 : 1; return { coins: Math.round(ch.premio * k * m), xp: Math.round((nota * .55 + ch.dif * 8) * m) }; }

export function finishChallenge(s, ch, res) {
  const anterior = s.melhores[ch.id] || 0, repetida = !ch.aleatorio && anterior >= 60, rw = reward(ch, res.total, repetida);
  s.coins += rw.coins; const nivel = gainXp(s, rw.xp); s.melhores[ch.id] = Math.max(anterior, res.total);
  s.stats.desafios = (s.stats.desafios || 0) + 1; s.stats.melhor = Math.max(s.stats.melhor || 0, res.total); if (res.partes.cores >= 20) s.stats.harmonia = (s.stats.harmonia || 0) + 1; if (res.total >= 75 && res.preco <= 300) s.stats.economica = 1; s.turno++;
  return { ...rw, nivel, capitulo: advanceCampaign(s, ch.id, res.total), recorde: res.total > anterior };
}
/** Três adversárias avaliadas pelo MESMO algoritmo da jogadora. */
export function makeRivals(s, ch, nivel, rng, n = 3) {
  const ids = CHARACTERS.filter(c => c.id !== s.char).map(c => c.id), r = [];
  while (r.length < n) { const id = ids.splice(Math.floor(rng() * ids.length), 1)[0], b = searchOutfit(ch, 1 + Math.floor(nivel * 1.2) + r.length * 2, rng); r.push({ char: id, itens: b.itens, r: b.r }); } return r;
}
export function rankAll(list) { return mergeSort(list, (a, b) => b.r.total - a.r.total || (b.eu ? 1 : 0) - (a.eu ? 1 : 0)); }
export function finishCompetition(s, pos, ch) { const k = [1.6, .9, .5, .25][pos] ?? .2, coins = Math.round(ch.premio * k); s.coins += coins; const nivel = gainXp(s, [90, 55, 35, 20][pos] ?? 15); s.stats.competicoes = (s.stats.competicoes || 0) + 1; if (!pos) s.stats.vitorias = (s.stats.vitorias || 0) + 1; s.turno++; return { coins, nivel }; }
