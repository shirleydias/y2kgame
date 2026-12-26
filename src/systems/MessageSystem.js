// FASHION MESSENGER (regras): fila de mensagens por nível e efeitos das respostas.
import { MESSAGES } from '../data/world.js';
import { CHARACTERS } from '../data/characters.js';
import { levelOf, gainXp } from './ProgressionSystem.js';
export const friendIds = s => CHARACTERS.filter(c => c.id !== s.char).map(c => c.id);
export const senderOf = (s, m) => typeof m.de === 'number' ? friendIds(s)[m.de] : m.de;
/** Entrega a próxima mensagem inédita permitida pelo nível. Devolve {m, de} ou null. */
export function deliverNext(s) {
  const nv = levelOf(s.xp).n, m = MESSAGES.find(x => x.nv <= nv && !s.enviadas.includes(x.id)); if (!m) return null;
  const de = senderOf(s, m); s.enviadas.push(m.id); if (!friendIds(s).includes(de) && !s.contatos.includes(de)) s.contatos.push(de); if (!(de in s.amizade)) s.amizade[de] = 1;
  const c = (s.conversas[de] ||= { log: [], pend: null, nova: 0 }); for (const t of m.txt) c.log.push({ de, t }); c.pend = m.id; c.nova++; return { m, de };
}
export function answer(s, de, i) {
  const c = s.conversas[de], m = MESSAGES.find(x => x.id === c?.pend), r = m?.r[i]; if (!r) return null;
  const [txt, ef, volta] = r; c.log.push({ de: 'eu', t: txt }, { de, t: volta }); c.pend = null; c.log = c.log.slice(-60);
  s.amizade[de] = Math.min(20, (s.amizade[de] || 0) + (ef.am || 0)); if (ef.coins) s.coins = Math.max(0, s.coins + ef.coins); if (ef.cupom) s.cupom = Math.max(s.cupom, ef.cupom);
  if (ef.convite && !s.convites.includes(ef.convite)) s.convites.push(ef.convite); if (ef.item && !s.inv.includes(ef.item)) s.inv.push(ef.item); if (ef.contato && !s.contatos.includes(ef.contato)) { s.contatos.push(ef.contato); s.amizade[ef.contato] ||= 1; }
  return { ef, nivel: gainXp(s, 6) };
}
export const unread = s => Object.values(s.conversas).reduce((a, c) => a + (c.nova || 0), 0);
