const { test, expect } = require('@playwright/test');
const { BIOMAS, boot, startGame, showSector, biomeSeeds } = require('./helpers');

test('os 7 biomas rodam sem erro', async ({ page }, info) => {
  const errors = await boot(page);
  const seeds = await biomeSeeds(page);
  expect(Object.keys(seeds).sort()).toEqual([...BIOMAS].sort());
  await startGame(page);
  for (const bio of BIOMAS) {
    await showSector(page, seeds[bio]);
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => TF.G.sec.vis.bk)).toBe(bio);
    await info.attach(`bioma-${bio}`, { body: await page.screenshot(), contentType: 'image/png' });
  }
  expect(errors).toEqual([]);
});

test('astros variam por setor (paleta, fase e luas)', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(() => {
    const hues = new Set(), lz = new Set(); let moons = 0;
    for (let i = 0; i < 200; i++) { const v = TF.mkSector('a' + i).vis; hues.add(v.ap.hue.toFixed(1)); lz.add(v.ap.lz.toFixed(3)); moons += v.ap.mo.length; }
    return { hues: hues.size, lz: lz.size, moons };
  });
  expect(r.hues).toBeGreaterThan(150);
  expect(r.lz).toBeGreaterThan(150);
  expect(r.moons).toBeGreaterThan(20);
});

test('cenário desligado volta à nebulosa antiga', async ({ page }) => {
  const errors = await boot(page);
  await page.evaluate(() => { TF.S.f.scene = false; TF.S.f.ambient = false; });
  await startGame(page);
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});
