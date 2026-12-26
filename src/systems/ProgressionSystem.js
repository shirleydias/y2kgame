// PROGRESSÃO: experiência -> nível de reputação; campanha.
import { LEVELS } from '../data/world.js';
import { CAMPAIGN } from '../data/challenges.js';
/** Percorre os níveis de trás para a frente e para no primeiro que a experiência alcança. */
export function levelOf(xp) { for (let i = LEVELS.length - 1; i >= 0; i--) if (xp >= LEVELS[i].xp) return LEVELS[i]; return LEVELS[0]; }
export function levelProgress(xp) { const a = levelOf(xp), b = LEVELS[a.n]; return b ? (xp - a.xp) / (b.xp - a.xp) : 1; }
export function gainXp(s, n) { const antes = levelOf(s.xp).n; s.xp += Math.max(0, Math.round(n)); const depois = levelOf(s.xp).n; return depois > antes ? depois : 0; }
export const chapter = s => CAMPAIGN[s.capitulo] || null;
export function advanceCampaign(s, challengeId, nota) {
  const c = chapter(s); if (!c || c.ch !== challengeId || nota < c.min) return null;
  s.capitulo++; if (s.capitulo >= CAMPAIGN.length) s.campanhaFim = true; else if (!s.convites.includes(CAMPAIGN[s.capitulo].ch)) s.convites.push(CAMPAIGN[s.capitulo].ch); return c;
}
/** Um desafio abre pelo nível, por convite ou pela campanha. */
export const isUnlocked = (s, c) => levelOf(s.xp).n >= c.nivel || s.convites.includes(c.id) || chapter(s)?.ch === c.id;
