// CLOTHING ITEM: transforma uma linha do catálogo no objeto completo da peça.
import { colorFamily, RARITIES } from '../data/styles.js';
import { CHARACTERS } from '../data/characters.js';

// molde -> categoria mostrada no closet e "slot" (só uma peça por slot)
const MOLDES = {
  blusa: ['blusas', 'blusa', 35], calca: ['calcas', 'baixo', 30], saia: ['saias', 'baixo', 32], vestido: ['vestidos', 'vestido', 38], casaco: ['casacos', 'casaco', 45], meia: ['meias', 'meia', 20], sapato: ['calcados', 'sapato', 25],
  bolsa: ['bolsas', 'bolsa', 58], oculos: ['oculos', 'oculos', 74], colar: ['joias', 'colar', 42], pulseira: ['joias', 'pulso', 56], cinto: ['cintos', 'cinto', 40], brinco: ['joias', 'brinco', 72], cabeca: ['cabeca', 'cabeca', 76], mao: ['objetos', 'mao', 60], asas: ['magia', 'costas', 0], efeito: ['magia', 'efeito', 80],
};
export const CATEGORIES = { blusas: 'Blusas', calcas: 'Calças', saias: 'Saias', vestidos: 'Vestidos', casacos: 'Casacos', calcados: 'Calçados', meias: 'Meias', bolsas: 'Bolsas', joias: 'Joias', cintos: 'Cintos', oculos: 'Óculos', cabeca: 'Cabeça', objetos: 'Objetos', magia: 'Asas e auras' };
export const CLOTHING_CATS = ['blusas', 'calcas', 'saias', 'vestidos', 'casacos', 'calcados', 'meias'];
export const isAccessory = i => !CLOTHING_CATS.includes(i.categoria);

// afinidade de cada estilo com os atributos: [elegância, criatividade, glamour, conforto, originalidade]
const TRAITS = { barbiecore: [7, 5, 9, 5, 5], mcbling: [7, 5, 10, 5, 5], y2k: [4, 7, 6, 7, 6], lolita: [9, 8, 7, 3, 9], emo: [3, 8, 4, 7, 8], kawaii: [5, 7, 5, 8, 6], fairy: [7, 8, 6, 6, 8], magical: [8, 9, 9, 4, 9], street: [2, 5, 3, 10, 5], aero: [5, 8, 6, 7, 8], preppy: [8, 4, 5, 7, 3], rock: [4, 7, 7, 5, 7] };
export const ATTRS = ['elegancia', 'criatividade', 'glamour', 'conforto', 'originalidade'];

const parseMat = s => { const [c, fin = '', pat = '', c2, c3] = s.split('|'); return { c, fin, pat, c2: c2 || undefined, c3: c3 || undefined }; };

export function makeItem([id, nome, molde, p, mats, estilos, raridade, descricao, preco]) {
  const M = mats.map(parseMat), st = estilos.split(','), [categoria, slot, camada] = MOLDES[molde], n = RARITIES[raridade].n;
  const cores = [...new Set(M.flatMap(m => [m.c, m.c2]).filter(Boolean).map(colorFamily))];
  const it = { id, nome, descricao, molde, p, mats: M, categoria, slot, camada, preco, estilos: st, raridade, cor: cores[0], coresSecundarias: cores.slice(1),
    imagem: `procedural:${molde}`, personagens: CHARACTERS.map(c => c.id),
    // compatibilidade: vestido ocupa o lugar de blusa + parte de baixo
    incompativel: molde === 'vestido' ? ['blusa', 'baixo'] : slot === 'blusa' || slot === 'baixo' ? ['vestido'] : [] };
  ATTRS.forEach((a, i) => { const media = st.reduce((s, e) => s + TRAITS[e][i], 0) / st.length; it[a] = Math.min(10, Math.max(1, Math.round(media + (i === 3 ? -n * .4 : n * .45)))); });
  return it;
}
