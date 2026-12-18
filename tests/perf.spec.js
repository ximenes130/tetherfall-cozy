// Medição informativa: com WebGL por software os números são relativos, não absolutos.
// O resultado fica nas anotações do relatório; o teste só falha se o jogo travar.
const { test, expect } = require('@playwright/test');
const { boot, startGame, showSector, biomeSeeds, fps } = require('./helpers');

test('quadros por segundo com e sem cenário', async ({ page }, info) => {
  await boot(page);
  const seeds = await biomeSeeds(page);
  await startGame(page);
  await showSector(page, seeds.gigante);
  await page.waitForTimeout(800);
  const on = await fps(page);
  await page.evaluate(() => { TF.S.f.scene = false; TF.S.f.ambient = false; });
  await page.waitForTimeout(300);
  const off = await fps(page);
  info.annotations.push({ type: 'fps', description: `cenário ligado ${on} · desligado ${off}` });
  console.log(`[${info.project.name}] fps cenário ligado ${on} · desligado ${off}`);
  expect(on).toBeGreaterThan(3);
});
