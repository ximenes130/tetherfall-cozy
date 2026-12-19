const { test, expect } = require('@playwright/test');
const { boot, startGame } = require('./helpers');

test('abertura cozy: logo, cena de reboque e nada de piratas', async ({ page }) => {
  const errors = await boot(page);
  await expect(page.locator('.logo')).toHaveText('Tetherfall');
  await page.waitForTimeout(1500);
  const st = await page.evaluate(() => ({ t: ATR.t, ph: ATR.q.ph, pir: typeof atrPir, bg: !!ATR.bg }));
  expect(st.t).toBeGreaterThan(1);
  expect(['out', 'hook', 'tow', 'give', 'rest']).toContain(st.ph);
  expect(st.pir).toBe('undefined');
  expect(st.bg).toBe(true);
  expect(errors).toEqual([]);
});

test('começar: a câmera desce até a nave e a transição termina', async ({ page }) => {
  const errors = await boot(page);
  const rm = await page.evaluate(() => RM);
  await startGame(page);
  if (!rm) {
    const I = await page.evaluate(() => TF.G.intro);
    expect(!!I).toBe(true);
    await page.waitForFunction(() => TF.G.intro === null, null, { timeout: 8000 });
  }
  expect(await page.evaluate(() => Math.abs(cam.y - TF.G.ship.y))).toBeLessThan(200);
  expect(errors).toEqual([]);
});

test('sem a flag ou ao voltar ao cinturão, não há transição', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => { TF.S.f.intro = false; });
  await startGame(page);
  expect(await page.evaluate(() => TF.G.intro || null)).toBe(null);
  await page.evaluate(() => { TF.S.f.intro = true; setMode('start'); });
  await expect(page.locator('#bPlay')).toHaveText('Voltar ao cinturão');
  await page.click('#bPlay');
  expect(await page.evaluate(() => TF.G.intro || null)).toBe(null);
});
