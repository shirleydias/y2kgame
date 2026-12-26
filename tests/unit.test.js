import test from 'node:test'; import assert from 'node:assert/strict';
import { CLOTHES, byId } from '../src/data/clothing.js'; import { CHARACTERS } from '../src/data/characters.js'; import { CHALLENGES, CAMPAIGN, challengeById, randomChallenge } from '../src/data/challenges.js';
import * as ST from '../src/data/styles.js'; import { SHOPS, shopOf, ACHIEVEMENTS, FURNITURE, DEFAULT_ROOM } from '../src/data/world.js';
import { equip, filterItems, randomOutfit, itemsOf, mergeSort } from '../src/systems/InventorySystem.js'; import { checkout, applyDiscount, earn, lockedLevel } from '../src/systems/EconomySystem.js';
import { scoreLook, MAX } from '../src/systems/ScoringSystem.js'; import { searchOutfit, seeded, finishChallenge, makeRivals, rankAll } from '../src/systems/ChallengeSystem.js';
import { newState, normalize } from '../src/core/GameState.js'; import { levelOf, isUnlocked } from '../src/systems/ProgressionSystem.js'; import { deliverNext, answer } from '../src/systems/MessageSystem.js'; import { checkAchievements } from '../src/systems/AchievementSystem.js';

test('catálogo: 150+ peças, ids únicos, preço dentro da faixa e loja definida', () => {
  assert.ok(CLOTHES.length >= 150); assert.equal(byId.size, CLOTHES.length);
  for (const i of CLOTHES) { const r = ST.RARITIES[i.raridade]; assert.ok(i.preco >= r.min && i.preco <= r.max, `${i.id} ${i.preco} ${i.raridade}`); assert.ok(shopOf(i), i.id); assert.ok(i.estilos.every(e => ST.STYLES[e]), i.id); assert.ok(ST.COLORS[i.cor], i.id); }
  for (const s of SHOPS) assert.ok(CLOTHES.filter(i => shopOf(i) === s).length >= 8, s.id);
});
test('matrizes simétricas 12x12', () => { for (const M of [ST.STYLE_MATRIX, ST.COLOR_MATRIX]) { assert.equal(M.length, 12); M.forEach((l, i) => { assert.equal(l.length, 12); l.forEach((v, j) => assert.equal(v, M[j][i], `${i},${j}`)); }); } });
test('personagens têm peças iniciais válidas', () => { for (const c of CHARACTERS) for (const i of c.starter) assert.ok(byId.has(i), i); });
test('vestido substitui blusa e saia, e vice-versa', () => {
  let o = equip(equip({}, 'baby-tee-branca'), 'saia-jeans'); o = equip(o, 'vestido-floral'); assert.deepEqual(o, { vestido: 'vestido-floral' });
  o = equip(o, 'saia-jeans'); assert.deepEqual(o, { baixo: 'saia-jeans' });
  const r = seeded(4); for (let k = 0; k < 500; k++) { const x = randomOutfit(CLOTHES, r); assert.ok(!(x.vestido && (x.blusa || x.baixo))); assert.ok(x.vestido || (x.blusa && x.baixo)); }
});
test('compra: desconta certo, não repete cobrança, nunca fica negativo', () => {
  const s = newState('T', 'gabi'); let r = checkout(s, ['jaqueta-jeans', 'jaqueta-jeans']); assert.ok(r.ok); assert.equal(s.coins, 930);
  r = checkout(s, ['jaqueta-jeans']); assert.ok(!r.ok); assert.equal(s.coins, 930); s.xp = 9999; s.coins = 10; assert.ok(!checkout(s, ['vestido-princesa']).ok); assert.equal(s.coins, 10);
  assert.equal(applyDiscount(199, 15), 169); earn(s, -500); assert.equal(s.coins, 0);
  const n = newState('T', 'gabi'); assert.ok(!checkout(n, ['asas-anjo']).ok, 'épica bloqueada no nível 1');
});
test('filtros e ordenação', () => {
  const v = filterItems(CLOTHES, { cat: 'saias', ordem: 'preco' }); assert.ok(v.length > 10 && v.every((x, i) => !i || v[i - 1].preco <= x.preco));
  assert.ok(filterItems(CLOTHES, { texto: 'calca' }).length); assert.deepEqual(mergeSort([3, 1, 2], (a, b) => a - b), [1, 2, 3]);
});
test('nota: determinística, 0-100, soma dos máximos = 100 e look barato pode vencer caro inadequado', () => {
  assert.equal(Object.values(MAX).reduce((a, b) => a + b), 100); const c = challengeById('volta-as-aulas'), g = l => l.map(i => byId.get(i));
  const barato = g(['baby-tee-branca', 'saia-colegial', 'meia-branca', 'tenis-azul', 'mochila-escolar', 'argolas-prata', 'pulseira-silicone', 'presilha-borboleta']), caro = g(['vestido-gotico', 'asas-anjo', 'coroa-rainha', 'sandalia-gladiadora']);
  const a = scoreLook(barato, c), b = scoreLook(caro, c); assert.deepEqual(a, scoreLook(barato, c)); assert.ok(a.total >= 75, 'barato ' + a.total); assert.ok(a.total > b.total + 20); assert.equal(scoreLook([], c).total, 0);
  const r = seeded(9); for (let k = 0; k < 400; k++) { const x = scoreLook(itemsOf(randomOutfit(CLOTHES, r)), CHALLENGES[k % 30]); assert.ok(x.total >= 0 && x.total <= 100); for (const j of x.juradas) assert.ok(j.nota >= 0 && j.nota <= 10 && j.fala.length > 8); }
});
test('os 30 desafios podem ser vencidos (75+) dentro do orçamento e com peças liberadas no nível', () => {
  assert.equal(CHALLENGES.length, 30); const out = [];
  for (const c of CHALLENGES) { const lista = CLOTHES.filter(i => lockedLevel(i) <= Math.max(c.nivel, 1)), b = searchOutfit(c, 2500, seeded(c.id.length * 77), lista, 1); out.push(`${c.id}:${b.r.total}`); assert.ok(b.r.total >= 75 && b.r.preco <= c.orcamento, `${c.id} ${b.r.total} R$${b.r.preco}/${c.orcamento}`); }
  console.log(out.join(' '));
});
test('nota 100 é alcançável', () => { let m = 0; for (const c of CHALLENGES.slice(0, 12)) m = Math.max(m, searchOutfit(c, 5000, seeded(3)).r.total); assert.equal(m, 100); });
test('desafios aleatórios são válidos e possíveis', () => { const r = seeded(21); for (let k = 0; k < 25; k++) { const c = randomChallenge(1 + k % 10, r, ST, ST.colorAffinity, ST.styleAffinity), lista = CLOTHES.filter(i => lockedLevel(i) <= 1); assert.ok(searchOutfit(c, 900, r, lista).r.total >= 60, c.nome); } });
test('campanha completa é possível e libera o fim', () => { const s = newState('T', 'deb'); for (const c of CAMPAIGN) { const d = challengeById(c.ch); assert.ok(isUnlocked(s, d), c.ch); finishChallenge(s, d, searchOutfit(d, 3000, seeded(8)).r); } assert.ok(s.campanhaFim, 'parou no capítulo ' + s.capitulo); assert.ok(levelOf(s.xp).n >= 4); });
test('adversárias usam o mesmo algoritmo', () => { const s = newState('T', 'gabi'), c = CHALLENGES[8], r = makeRivals(s, c, 3, seeded(5)); assert.equal(new Set(r.map(x => x.char)).size, 3); for (const x of r) assert.deepEqual(x.r, scoreLook(x.itens, c)); const k = rankAll(r); assert.ok(k[0].r.total >= k[2].r.total); });
test('mensagens entregam eventos e respostas aplicam efeitos', () => { const s = newState('T', 'maisa'), a = deliverNext(s); assert.ok(a && s.conversas[a.de].pend); answer(s, a.de, 0); assert.ok(s.amizade[a.de] > 1); const b = deliverNext(s); answer(s, b.de, 0); assert.equal(s.cupom, 15); s.xp = 5000; for (let i = 0; i < 20; i++) { const m = deliverNext(s); if (m) answer(s, m.de, i % 2); } assert.ok(s.convites.includes('fashion-week')); });
test('save antigo de 2006 abre com tudo no lugar', () => { const s = newState('Ana', 'carol'); s.inv.push('camiseta-2006'); s.perfil.comunidades = ['Emo desde 2006']; const n = normalize(JSON.parse(JSON.stringify(s))); assert.ok(n.inv.includes('camiseta-2006')); assert.deepEqual(n.perfil.comunidades, ['Emo desde 2005']); });
test('save: normalização recupera, rejeita lixo e preserva dados', () => { const s = newState('Ana', 'carol'); s.inv.push('nao-existe'); s.coins = -5; const n = normalize(JSON.parse(JSON.stringify(s))); assert.ok(!n.inv.includes('nao-existe')); assert.equal(n.coins, 0); assert.equal(n.nome, 'Ana'); assert.equal(normalize({ a: 1 }), null); assert.equal(normalize(null), null); });
test('conquistas: 20, sem repetir e sem pagar no modo livre', () => { assert.equal(ACHIEVEMENTS.length, 20); const s = newState('T', 'gabi'); s.stats.compras = 1; assert.equal(checkAchievements(s).length, 1); assert.equal(checkAchievements(s).length, 0); s.modo = 'livre'; s.stats.melhor = 100; assert.equal(checkAchievements(s).length, 0); });
test('quarto inicial usa móveis existentes', () => { for (const m of DEFAULT_ROOM) assert.ok(FURNITURE.some(f => f.id === m.id)); });
