const { test, expect } = require('@playwright/test');
const { boot, startGame, toDock } = require('./helpers');

test('carrega, começa o jogo e roda sem fim de partida', async ({ page }) => {
  const errors = await boot(page);
  await expect(page.locator('#bPlay')).toHaveText('Começar');
  await startGame(page);
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => TF.mode)).toBe('play');
  expect(errors).toEqual([]);
});

test('todos os arquivos locais carregam e os ganchos de teste existem', async ({ page }) => {
  const bad = [];
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) bad.push(`${r.status()} ${r.url()}`); });
  page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) bad.push(`falhou ${r.url()}`); });
  const errors = await boot(page);
  const keys = await page.evaluate(() => Object.keys(window.TF));
  for (const k of ['GEN', 'R3', 'BIO', 'mkSector', 'startWorld', 'rebuildShip', 'openHangar', 'openDock', 'anchor', 'spawnWave', 'G', 'M', 'S', 'C', 'mode']) expect(keys).toContain(k);
  expect(bad).toEqual([]);
  expect(errors).toEqual([]);
});

test('save usa o prefixo do jogo e do ambiente', async ({ page }) => {
  await boot(page);
  const env = await page.evaluate(() => window.TF_ENV);
  await startGame(page);
  await toDock(page);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  expect(keys).toContain('tfc_' + env.prefix + 'tf_meta');
  expect(keys).not.toContain('tf_meta');
});

test('Three.js carrega do vendor e o 3D liga', async ({ page }) => {
  const errors = await boot(page);
  const cdn = [];
  page.on('request', r => { if (r.url().includes('cdnjs')) cdn.push(r.url()); });
  await startGame(page);
  await page.waitForFunction(() => TF.R3.ok || TF.R3.fail, null, { timeout: 30_000 });
  expect(await page.evaluate(() => TF.R3.ok)).toBe(true);
  expect(cdn).toEqual([]);
  expect(errors).toEqual([]);
});

test('ciclo: jogar, ancorar, Hangar, Oficina e partir de novo', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await page.waitForTimeout(1000);
  await toDock(page);
  await page.click('#bDkHangar');
  await page.waitForFunction(() => TF.mode === 'hangar');
  await page.click('#hgBack');
  await page.click('#bDkOf');
  await page.waitForFunction(() => TF.mode === 'tree');
  await page.click('#bTreeBack');
  await page.waitForFunction(() => TF.mode === 'dock');
  await page.click('#bSkip');
  await page.waitForFunction(() => TF.mode === 'play');
  expect(errors).toEqual([]);
});
