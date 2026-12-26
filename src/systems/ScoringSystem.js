// AVALIAÇÃO DE LOOKS (0 a 100). Nada aqui é sorteado: mesmo look + mesmo desafio = mesma nota.
import { styleAffinity, colorAffinity, NEUTRAL, STYLES, RARITIES, COLORS } from '../data/styles.js';
import { isAccessory, CATEGORIES } from '../fashion/ClothingItem.js';
import { JUDGES } from '../data/world.js';

export const MAX = { tema: 30, cores: 20, compat: 15, criatividade: 15, acessorios: 10, orcamento: 10 };
export const PART_NAMES = { tema: 'Adequação ao tema', cores: 'Harmonia de cores', compat: 'Compatibilidade das peças', criatividade: 'Criatividade', acessorios: 'Uso de acessórios', orcamento: 'Respeito ao orçamento' };
const media = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Transforma x em 0..1: abaixo de "lo" vale 0, acima de "hi" vale 1. */
const faixa = (x, lo, hi) => clamp((x - lo) / (hi - lo));
// peso visual de cada peça (roupas aparecem mais que brincos) para as médias ponderadas
const PESO = { vestido: 5, blusa: 3, baixo: 3, casaco: 3, sapato: 1.5, meia: 1, bolsa: 1.2, cabeca: 1, costas: 1.2 };
const peso = i => PESO[i.slot] || .7;
const mediaP = (itens, f) => { let s = 0, w = 0; for (const i of itens) { s += f(i) * peso(i); w += peso(i); } return w ? s / w : 0; };

const SLOT_NAMES = { sapato: 'um calçado', colar: 'um colar ou gargantilha', bolsa: 'uma bolsa', brinco: 'brincos', oculos: 'óculos', casaco: 'um casaco', cabeca: 'um acessório de cabeça', mao: 'um objeto na mão', cinto: 'um cinto' };
export function describeReq(r) { const [t, a, n] = r.split(':'); return t === 'slot' ? 'Usar ' + (SLOT_NAMES[a] || a) : t === 'cat' ? 'Usar uma peça de ' + CATEGORIES[a].toLowerCase() : t === 'cor' ? 'Ter a cor ' + a : t === 'estilo' ? `Usar ${n} peças ${STYLES[a].nome}` : `Usar ${a} peças raras ou superiores`; }
export function checkReq(r, itens) {
  const [t, a, n] = r.split(':');
  if (t === 'slot') return itens.some(i => i.slot === a); if (t === 'cat') return itens.some(i => i.categoria === a);
  if (t === 'cor') return itens.some(i => i.cor === a || i.coresSecundarias.includes(a)); if (t === 'estilo') return itens.filter(i => i.estilos.includes(a)).length >= +n;
  return itens.filter(i => RARITIES[i.raridade].n >= 2).length >= +a;
}
export const outfitPrice = itens => itens.reduce((s, i) => s + i.preco, 0);

export function scoreLook(itens, ch) {
  const c = [], p = { tema: 0, cores: 0, compat: 0, criatividade: 0, acessorios: 0, orcamento: 0 };
  if (!itens.length) return { total: 0, partes: p, notas: ['Monte um look antes de entrar na passarela!'], classe: rank(0), juradas: judge(p, itens, ch), preco: 0 };
  // 1) TEMA: afinidade de cada peça com o melhor estilo pedido (matriz de estilos) + cores + requisitos
  const estilo = mediaP(itens, i => Math.max(...ch.estilos.flatMap(e => i.estilos.map(s => styleAffinity(e, s)))));
  const corTema = mediaP(itens, i => ch.cores.includes(i.cor) ? 1 : i.coresSecundarias.some(x => ch.cores.includes(x)) ? .8 : NEUTRAL.has(i.cor) ? .55 : .15);
  const falta = ch.requisitos.filter(r => !checkReq(r, itens));
  p.tema = 21 * faixa(estilo, .66, .98) + 9 * faixa(corTema, .35, .9) - falta.length * 6;
  if (falta.length) c.push('Faltou cumprir: ' + falta.map(describeReq).join('; ').toLowerCase() + '.'); 
  c.push(estilo > .9 ? 'As peças traduziram o tema com perfeição!' : estilo > .8 ? 'O look conversa bem com o tema.' : `Uma peça mais ${STYLES[ch.estilos[0]].nome} poderia melhorar sua nota.`);
  // 2) CORES: média da matriz de compatibilidade para todos os pares de peças (combinações 2 a 2)
  let soma = 0, w = 0; const g = itens.filter(i => i.slot !== 'efeito');
  for (let a = 0; a < g.length; a++) for (let b = a + 1; b < g.length; b++) { const k = Math.sqrt(peso(g[a]) * peso(g[b])); soma += colorAffinity(g[a].cor, g[b].cor) * k; w += k; }
  const harmonia = w ? soma / w : .7, cores = new Set(g.map(i => i.cor).filter(x => !NEUTRAL.has(x)));
  p.cores = 20 * faixa(harmonia, .74, .965) - Math.max(0, cores.size - 3) * 2.5;
  c.push(p.cores >= 18 ? (cores.size <= 1 ? 'O monocromático ficou elegante e proposital!' : 'A combinação de cores ficou perfeita!') : p.cores >= 12 ? 'As cores funcionam bem juntas.' : 'Algumas cores estão brigando. Um tom neutro ajudaria.');
  // 3) COMPATIBILIDADE: look completo + estilos que combinam entre si
  const vest = itens.some(i => i.slot === 'vestido'), completo = vest || (itens.some(i => i.slot === 'blusa') && itens.some(i => i.slot === 'baixo')), pes = itens.some(i => i.slot === 'sapato');
  const par = []; for (let a = 0; a < itens.length; a++) for (let b = a + 1; b < itens.length; b++) par.push(Math.max(...itens[a].estilos.flatMap(x => itens[b].estilos.map(y => styleAffinity(x, y)))));
  p.compat = (completo ? 5 : 0) + (pes ? 3 : 0) + 7 * faixa(media(par), .6, .93);
  if (!completo) c.push('O look está incompleto: falta a parte de cima ou de baixo.'); if (!pes) c.push('Você esqueceu os sapatos!');
  // 4) CRIATIVIDADE: atributos das peças + mistura de estilos + variedade de texturas/estampas
  const attr = mediaP(itens, i => (i.criatividade + i.originalidade) / 2), cont = {}; for (const i of itens) for (const e of i.estilos) cont[e] = (cont[e] || 0) + 1;
  const mistura = Object.values(cont).filter(n => n >= 2).length, tex = new Set(itens.flatMap(i => i.mats.map(m => m.pat || m.fin || 'liso'))).size;
  p.criatividade = 6 * faixa(attr, 4.6, 7.2) + 5 * faixa(mistura, 0, 4) + 4 * faixa(tex, 1, 6);
  c.push(p.criatividade >= 12 ? 'Seu look apresentou uma mistura criativa de estilos.' : p.criatividade >= 8 ? 'Boa dose de personalidade.' : 'Que tal ousar com uma textura ou estampa diferente?');
  // 5) ACESSÓRIOS: de 3 a 6 é o ideal, e devem combinar com o tema
  const ac = itens.filter(isAccessory), adeq = media(ac.map(i => Math.max(...ch.estilos.flatMap(e => i.estilos.map(s => styleAffinity(e, s))))));
  p.acessorios = 6 * faixa(ac.length, 0, 4) - Math.max(0, ac.length - 6) * 1.5 + (ac.length ? 4 * faixa(adeq, .6, .95) : 0);
  c.push(!ac.length ? 'Nenhum acessório! Um colar ou uma bolsa mudaria tudo.' : ac.length > 6 ? 'Muitos acessórios ao mesmo tempo: menos pode ser mais.' : adeq > .75 ? 'Os acessórios combinaram com o tema.' : 'Acessórios presentes, mas um pouco fora do tema.');
  // 6) ORÇAMENTO: dentro = 10; passar 50% do valor zera
  const preco = outfitPrice(itens); p.orcamento = preco <= ch.orcamento ? 10 : 10 * (1 - faixa(preco / ch.orcamento, 1, 1.5));
  if (preco > ch.orcamento) c.push(`O look passou ${preco - ch.orcamento} moedas do orçamento.`);
  for (const k in p) p[k] = Math.round(clamp(p[k], 0, MAX[k]) * 10) / 10;
  let total = Math.round(Object.values(p).reduce((a, b) => a + b, 0)); if (total >= 96 && !falta.length) total = 100;  // look excelente em tudo vira nota 100
  return { total, partes: p, notas: c, classe: rank(total), juradas: judge(p, itens, ch), preco, falta };
}
export function rank(n) { return n >= 100 ? 'Fashion Legend' : n >= 90 ? 'Style Queen' : n >= 75 ? 'Fashion Icon' : n >= 60 ? 'Fashion Girl' : n >= 40 ? 'Look promissor' : 'Continue tentando'; }

/** Cada jurada usa as MESMAS partes, com pesos próprios (média ponderada). A nota oficial é a total. */
function judge(p, itens, ch) {
  return JUDGES.map(j => {
    let s = 0, w = 0; for (const k in MAX) { s += p[k] / MAX[k] * MAX[k] * j.pesos[k]; w += MAX[k] * j.pesos[k]; }
    const nota = Math.round(s / w * 100) / 10, amado = itens.slice().sort((a, b) => fit(b, j) - fit(a, j))[0], fraco = Object.keys(MAX).sort((a, b) => p[a] / MAX[a] - p[b] / MAX[b])[0], forte = Object.keys(MAX).filter(k => k !== 'orcamento').sort((a, b) => p[b] / MAX[b] * j.pesos[b] - p[a] / MAX[a] * j.pesos[a])[0];
    return { id: j.id, nome: j.nome, cor: j.cor, nota, fala: amado ? frase(j.id, nota, amado, forte, fraco) : 'Cadê o look?' };
  });
}
const fit = (i, j) => (i.estilos.some(e => j.estilos.includes(e)) ? 12 : 0) + i[j.attrs[0]] + i[j.attrs[1]];
const ELOGIO = { tiffany: { tema: 'Você entendeu a ocasião, querida.', cores: 'Paleta de quem frequenta camarote.', compat: 'Tudo no lugar, impecável.', criatividade: 'Ousado, porém chique.', acessorios: 'Os acessórios são o verdadeiro luxo.' }, raven: { tema: 'Captou o clima sem ser óbvia.', cores: 'As cores têm intenção.', compat: 'Coerente. Raro hoje em dia.', criatividade: 'Finalmente algo que eu não vi ontem.', acessorios: 'Detalhes que contam uma história.' }, yumi: { tema: 'Tema na medida, adorei!', cores: 'Que harmonia de cores linda!', compat: 'As peças são melhores amigas!', criatividade: 'Isso vai virar tendência, anota!', acessorios: 'Os acessórios estão uma fofura!' } };
const DICA = { tema: 'Volte ao convite e releia o tema', cores: 'Revise a paleta', compat: 'Complete e alinhe melhor as peças', criatividade: 'Arrisque mais', acessorios: 'Cuide melhor dos acessórios', orcamento: 'Olho no orçamento' };
function frase(id, nota, item, forte, fraco) {
  const n = item.nome; const abre = { tiffany: nota >= 8.5 ? `${n}? Divino!` : nota >= 6 ? `Gosto da escolha: ${n}.` : `${n} merecia companhia melhor.`, raven: nota >= 8.5 ? `${n}. Respeito.` : nota >= 6 ? `${n} tem potencial.` : `Só ${n} me prendeu.`, yumi: nota >= 8.5 ? `Aaah, ${n}!!` : nota >= 6 ? `Que gracinha: ${n}!` : `${n} é lindo, mas ficou sozinho.` }[id];
  return `${abre} ${nota >= 6 ? ELOGIO[id][forte] : ''} ${nota < 9 ? DICA[fraco] + '.' : ''}`.replace(/\s+/g, ' ').trim();
}
