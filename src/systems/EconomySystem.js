// ECONOMIA: descontos, total do carrinho e compra sem saldo negativo.
import { byId } from '../data/clothing.js';
import { levelOf } from './ProgressionSystem.js';

export const levelDiscount = xp => { const n = levelOf(xp).n; return n >= 9 ? 15 : n >= 7 ? 10 : n >= 4 ? 5 : 0; };
export const discountOf = s => Math.min(40, levelDiscount(s.xp) + (s.cupom || 0));
/** Porcentagem: preço - preço * d / 100, arredondado para baixo. */
export const applyDiscount = (valor, d) => Math.floor(valor - valor * d / 100);
export function cartTotal(cart, desconto = 0) { let soma = 0; for (const id of cart) soma += byId.get(id).preco; return { bruto: soma, total: applyDiscount(soma, desconto), economia: soma - applyDiscount(soma, desconto) }; }

/** Finaliza a compra. Regras: não cobra item repetido e nunca deixa o saldo negativo. */
export function checkout(s, cart) {
  const novos = [...new Set(cart)].filter(id => byId.has(id) && !s.inv.includes(id));
  if (!novos.length) return { ok: false, motivo: 'Seu carrinho não tem peças novas.' };
  if (novos.some(id => lockedLevel(byId.get(id)) > levelOf(s.xp).n)) return { ok: false, motivo: 'Há uma peça que ainda não foi desbloqueada.' };
  const { total } = cartTotal(novos, discountOf(s));
  if (total > s.coins) return { ok: false, motivo: `Faltam ${total - s.coins} Glam Coins.` };
  s.coins -= total; s.inv.push(...novos); s.cupom = 0; s.stats.compras = (s.stats.compras || 0) + novos.length; s.stats.gasto = (s.stats.gasto || 0) + total;
  return { ok: true, total, novos };
}
export const lockedLevel = i => i.raridade === 'lendaria' ? 5 : i.raridade === 'epica' ? 3 : 1;
export function earn(s, n) { s.coins = Math.max(0, s.coins + Math.round(n)); return s.coins; }
