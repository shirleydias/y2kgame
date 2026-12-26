// ESTADO DO JOGO: um único objeto com todas as variáveis que precisam ser salvas.
import { byId, CLOTHES } from '../data/clothing.js';
import { charById, CHARACTERS } from '../data/characters.js';
import { DEFAULT_ROOM, FURNITURE } from '../data/world.js';
const START = ['regata-basica', 'saia-jeans', 'jeans-boca-de-sino', 'tenis-plataforma-branco', 'colar-coracao', 'argolas-prata', 'pulseira-silicone', 'bolsa-urso'];

export function newState(nome = 'Shirley', char = 'shirley') {
  const c = charById(char), inv = [...new Set([...c.starter, ...START])];
  const s = {
    v: 1, nome, char, coins: 1000, xp: 0, modo: 'historia', inv, fav: [], outfit: {}, livre: {}, look: {}, pose: 'charme', looks: [], conquistas: [], stats: {}, melhores: {},
    capitulo: 0, campanhaFim: false, convites: ['volta-as-aulas', 'shopping-amigas'], cupom: 0, amizade: Object.fromEntries(CHARACTERS.filter(x => x.id !== char).map(x => [x.id, 1])), contatos: [], conversas: {}, enviadas: [], turno: 0,
    quarto: { moveis: DEFAULT_ROOM.map(m => ({ ...m })), donos: FURNITURE.filter(f => !f.preco).map(f => f.id), parede: 'rosa' },
    perfil: { frase: 'moda, glitter e internet discada', fundo: '#ffd3ec', adesivos: [], foto: null, comunidades: ['Fashion Girls'], posts: [], depos: [] },
    config: { musica: 60, efeitos: 80, particulas: true, tempo: true, flashes: true }, dicas: {}, criado: Date.now(),
  };
  for (const id of c.starter) { const i = byId.get(id); s.outfit[i.slot] = id; } return s;
}
/** Completa campos que faltam em saves antigos ou importados e descarta dados inválidos. */
export function normalize(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.inv) || !CHARACTERS.some(c => c.id === o.char)) return null;
  const b = newState('', o.char), s = { ...b, ...o };
  for (const k of ['quarto', 'perfil', 'config', 'stats', 'amizade']) s[k] = { ...b[k], ...(o[k] || {}) };
  s.nome = String(o.nome || 'Shirley').slice(0, 14); s.inv = [...new Set(s.inv.filter(i => byId.has(i)))]; s.fav = (s.fav || []).filter(i => byId.has(i));
  for (const k of ['outfit', 'livre']) s[k] = Object.fromEntries(Object.entries(s[k] || {}).filter(([slot, i]) => byId.get(i)?.slot === slot));
  s.perfil.comunidades = (s.perfil.comunidades || []).map(c => c.replace('2006', '2005')); // saves antigos
  s.coins = Math.max(0, Math.floor(+s.coins || 0)); s.xp = Math.max(0, Math.floor(+s.xp || 0)); return s;
}
export const outfitKey = s => s.modo === 'livre' ? 'livre' : 'outfit';
export const currentItems = s => Object.values(s[outfitKey(s)]).map(i => byId.get(i)).filter(Boolean);
export const available = s => s.modo === 'livre' ? CLOTHES : s.inv.map(i => byId.get(i));
