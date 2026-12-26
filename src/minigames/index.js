// REGISTRO DOS MINIJOGOS + moldura comum (instruções, pontos, vitória, recompensa, reinício, saída).
import { h, btn, coin, clear, thumb, bmp } from '../core/dom.js'; import { G } from '../core/Game.js'; import { gainXp } from '../systems/ProgressionSystem.js'; import { byId } from '../data/clothing.js'; import { audio } from '../systems/AudioManager.js';
import { corrida, carro } from './Corrida.js'; import { danca } from './Danca.js'; import { lanchonete } from './Lanchonete.js'; import { bolhas } from './Bolhas.js'; import { cobrinha } from './Cobrinha.js'; import { campo } from './CampoMinado.js'; import { stylist } from './StylistEmergency.js';
const t = id => () => thumb(byId.get(id), 84);
const capa = (n, c, c2) => () => bmp(n, c, 76, c2);
export const GAMES = [
  { id: 'corrida', nome: 'Pink Racer', cor: '#ff4fa8', arte: () => { const c = carro('#ff4fa8', '#ffc4e6'); c.className = 'px'; c.style.width = '132px'; return c; }, desc: 'Corrida de carro na avenida, com turbo.', como: 'São 3 voltas contra 5 rivais. Pegue estrelas para ganhar turbo e desvie das poças de gloss. Termine entre as 3 primeiras.', play: corrida },
  { id: 'danca', nome: 'Dance Star', cor: '#8f5fe0', arte: capa('music', '#a877ec'), desc: 'A máquina de dança do fliperama.', como: 'Aperte as setas no ritmo. Sua personagem dança com o look que está usando. Meta: 65% de precisão.', play: danca },
  { id: 'caixa', nome: 'Lanchonete da Praça', cor: '#ff9a3a', arte: capa('cherry', '#e8304a', '#5cc96a'), desc: 'Atenda a fila da praça de alimentação.', como: 'Prepare os pedidos nas máquinas, monte a bandeja e clique na cliente para entregar. Você tem 90 segundos. Meta: 8 clientes.', play: lanchonete },
  { id: 'bolhas', nome: 'Bubble Gum', cor: '#22b8d8', arte: capa('bubble', '#2fb4ea'), desc: 'Estoure três chicletes da mesma cor.', como: 'Mire, atire e junte 3 ou mais bolhas iguais. O que ficar solto do teto também cai. Limpe o tabuleiro para vencer.', play: bolhas },
  { id: 'cobrinha', nome: 'Cobrinha', cor: '#5cb86a', arte: () => { const c = thumb(byId.get('celular-flip-prata'), 84); return c; }, desc: 'O clássico do celular da sua mãe.', como: 'Coma os corações sem morder o próprio rabo. A cobra atravessa as bordas e fica mais rápida. Meta: 15 corações.', play: cobrinha },
  { id: 'campo', nome: 'Campo Minado Rosa', cor: '#e0a020', arte: capa('flower', '#ff8cc6', '#ffce3a'), desc: 'Lógica pura: não pise no chiclete.', como: 'Abra todas as casas sem chiclete. Os números contam quantos há em volta. O primeiro clique é sempre seguro.', play: campo },
  { id: 'estilista', modo: true, nome: 'Stylist Emergency', cor: '#ff3d9a', arte: t('vestido-floral'), desc: 'Vista uma cliente em apuros, dentro do orçamento dela.', como: 'A cliente diz o que quer. Você tem todas as peças, 3 minutos e o orçamento dela. Meta: 65 pontos.', play: stylist },
];
export function playGame(root, g, back) {
  let kill; const intro = () => clear(root, h('div.mgintro', { style: { '--c': g.cor } }, g.arte(), h('h2', g.nome), h('p', g.como), h('div.row.center', btn('Voltar', sair), btn('Jogar!', start, 'pink big'))));
  const sair = () => { kill?.(); kill = null; back(); }, start = () => { kill?.(); const hud = h('div.hud'), area = h('div.mgarea'); clear(root, h('div.mg.j-' + g.id, { style: { '--c': g.cor } }, h('div.mgtop', h('b', g.nome), hud, btn('Reiniciar', start, 'small'), btn('Sair', sair, 'small')), area)); 
    // Corrida e dança iniciam a música após a seleção do carro ou da faixa.
    const automatica = !['corrida', 'danca'].includes(g.id);
    if (automatica) audio.trilhaDoJogo(g.id);
    const encerrar = g.play(area, { hud: (...x) => clear(hud, x.map(v => h('span', v))), end });
    kill = () => {
      encerrar?.();
      if (automatica) audio.trilhaDoJogo();
    };
  };
  function end({ venceu, pontos, premio, texto }) { kill?.(); kill = null; const s = G.s, livre = s.modo === 'livre', c = Math.round(premio); let nv = 0; if (!livre) { s.coins += c; nv = gainXp(s, venceu ? 18 : 6); s.stats.minijogos = (s.stats.minijogos || 0) + 1; s.turno++; if (venceu) (s.stats.ganhos ||= {})[g.id] = (s.stats.ganhos[g.id] || 0) + 1; G.change('compra'); } audio.sfx(venceu ? 'vitoria' : 'erro'); clear(root, h('div.mgintro', { style: { '--c': g.cor } }, bmp(venceu ? 'crown' : 'heart', venceu ? '#ffce3a' : '#c8a2ff', 80), h('h2', venceu ? 'Você venceu!' : 'Quase lá!'), h('p', texto || `Pontuação: ${pontos}`), livre ? h('p.note', 'No modo livre não há recompensa em moedas.') : h('p.prem', coin(c), h('span', `+${venceu ? 18 : 6} XP`)), h('div.row.center', btn('Voltar ao menu', back), btn('Jogar de novo', start, 'pink')))); G.levelUp(nv); }
  intro(); return () => kill?.();
}
