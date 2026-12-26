// Com o Vite em execução: node tests/audio.mjs http://localhost:5173/
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

import { newState } from '../src/core/GameState.js';
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(state => {
    if (!localStorage.getItem('fashion.exe/save')) localStorage.setItem('fashion.exe/save', JSON.stringify(state));
  }, newState('Teste', 'shirley'));
  await page.goto(process.argv[2] || 'http://localhost:5173/');
  await page.locator('.boot').click({ timeout: 3000 }).catch(() => {});
  await page.locator('.tpanel').waitFor();
  await page.mouse.click(5, 5);
  const result = await page.evaluate(async () => {
    const { audio } = await import(performance.getEntriesByType('resource').find(e => e.name.includes('/src/systems/AudioManager.js')).name);
    const { mesa, RECEITAS } = await import('/src/systems/Efeitos.js');
    const { trilhas, partitura } = await import('/src/systems/Trilhas.js');
    const espera = ms => new Promise(resolve => setTimeout(resolve, ms));
    const pico = dados => dados.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
    const validar = (nome, valor) => {
      if (!(valor > .001 && valor < 1)) throw Error(nome + ' pico ' + valor);
    };
    const efeitos = {};
    for (const [nome, tocar] of Object.entries(RECEITAS)) {
      const c = new OfflineAudioContext(1, 48000, 32000);
      tocar(mesa(c, c.destination, 0, true));
      efeitos[nome] = pico((await c.startRendering()).getChannelData(0));
      validar(nome, efeitos[nome]);
    }
    const c = audio.ligar();
    const medir = node => {
      const a = c.createAnalyser();
      a.fftSize = 4096;
      node.connect(a);
      const dados = new Float32Array(a.fftSize);
      return () => { a.getFloatTimeDomainData(dados); return pico(dados); };
    };
    const musica = medir(audio.fundo), sfx = medir(audio.saida);
    audio.setVolumes(60, 0);
    const faixas = {};
    for (const nome of Object.keys(trilhas)) {
      for (const bpm of nome === 'danca' ? [100, 122, 140] : [undefined]) {
        const taxa = 16000, segundos = trilhas[nome][1].split(" ").length * 8 * 30 / (bpm || trilhas[nome][0]);
        const offline = new OfflineAudioContext(1, Math.ceil(taxa * (segundos + .5)), taxa);
        const { tocar, passo, tamanho } = partitura(offline, offline.destination, nome, bpm);
        for (let i = 0; i <= tamanho; i++) tocar(i, passo * i);
        const dados = (await offline.startRendering()).getChannelData(0);
        const key = nome + (bpm || '');
        validar(key, faixas[key] = pico(dados));
        for (let i = 0; i <= tamanho; i += 8) {
          const inicio = Math.floor(i * passo * taxa);
          validar(key + ' compasso ' + i / 8, pico(dados.subarray(inicio, inicio + taxa / 2)));
        }

      }
    }
    audio.play('shopping');
    audio.sfx('conquista');
    let max = 0;
    for (let i = 0; i < 12; i++) { await espera(60); max = Math.max(max, musica()); }
    validar('música', musica());
    if (sfx() > .0001) throw Error('efeitos sem mute');
    audio.setVolumes(0, 80);
    await espera(350);
    audio.sfx('conquista');
    await espera(120);
    validar('efeitos', sfx());
    if (musica() > .0001) throw Error('música sem mute');
    return { efeitos: Object.keys(efeitos).length, pico: Math.max(...Object.values(efeitos)), faixas };
  });
  await page.getByRole('button', { name: /Continuar como/ }).click();
  const app = text => page.locator('.dicon', { hasText: text }).first().click();
  const faixa = async nome => {
    const atual = await page.evaluate(async () => (await import(performance.getEntriesByType('resource').find(e => e.name.includes('/src/systems/AudioManager.js')).name)).audio.nome);
    assert.equal(atual, nome);
  };
  await app('Meu Quarto');
  await faixa('quarto');
  await page.locator('.dicon', { hasText: 'Meu Closet' }).first().dispatchEvent('click');
  await faixa('closet');
  await page.locator('.app-closet .wb.x').click();
  await faixa('quarto');
  await page.locator('.app-quarto .wb.x').click();
  await faixa('menu');
  await app('Minijogos');
  await faixa('jogos');
  for (const [titulo, id] of [
    ['Lanchonete da Praça', 'caixa'], ['Bubble Gum', 'bolhas'], ['Cobrinha', 'cobrinha'],
    ['Campo Minado Rosa', 'campo'], ['Stylist Emergency', 'estilista'], ['Pink Racer', 'corrida'],
  ]) {
    await page.locator('.mgcard', { hasText: titulo }).click();
    await page.getByRole('button', { name: 'Jogar!' }).click();
    if (id === 'corrida') await page.getByRole('button', { name: 'Carro rosa' }).click();
    await faixa(id);
    await page.locator('.mgtop').getByRole('button', { name: 'Sair' }).click();
    await faixa('jogos');
  }
  await page.locator('.mgcard', { hasText: 'Dance Star' }).click();
  await page.getByRole('button', { name: 'Jogar!' }).click();
  await page.locator('.gfaixa').nth(1).click();
  await faixa('danca');
  await page.locator('.app-jogos .wb.x').click();
  await faixa('menu');
  await app('Configurações');
  await page.locator('.sets input[type=range]').nth(0).fill('24');
  await page.locator('.sets input[type=range]').nth(1).fill('49');
  await page.waitForFunction(() => {
    const config = JSON.parse(localStorage.getItem('fashion.exe/save')).config;
    return config.musica === 24 && config.efeitos === 49;
  });
  await page.reload();
  await page.locator('.tpanel').waitFor();
  const volumes = await page.evaluate(async () => (await import(performance.getEntriesByType('resource').find(e => e.name.includes('/src/systems/AudioManager.js')).name)).audio.vol);
  assert.deepEqual(volumes, { musica: .24, efeitos: .49 });
  assert.deepEqual(errors, []);
  console.log(result);
} finally {
  await browser.close();
}
