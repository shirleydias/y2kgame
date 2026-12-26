import { ACHIEVEMENTS } from '../data/world.js';
import { byId } from '../data/clothing.js';
import { itemsOf } from './InventorySystem.js';
import { levelOf } from './ProgressionSystem.js';
/** Verifica todas as conquistas ainda fechadas e devolve as novas (laço + condição). */
export function checkAchievements(s) {
  if (s.modo === 'livre') return [];
  const d = { byId, outfit: itemsOf(s.outfit), nivel: levelOf(s.xp).n }, novas = [];
  for (const a of ACHIEVEMENTS) if (!s.conquistas.includes(a.id) && a.teste(s, d)) { s.conquistas.push(a.id); s.coins += a.premio; novas.push(a); }
  return novas;
}
