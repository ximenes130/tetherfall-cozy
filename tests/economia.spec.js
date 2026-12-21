const { test, expect } = require('@playwright/test');
const { boot, startGame, toDock, rich } = require('./helpers');

test('entrega: rocha vira créditos, gelo vai para o estoque', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const G = TF.G, b = G.bodies.find(b => b.mat === 'rock'), i = G.bodies.find(b => b.mat === 'ice');
    b.hk = i.hk = true; G.hooked = [b, i];
    const cr0 = TF.M.cr, ice0 = TF.M.inv.ice; TF.deliver();
    return { cr: TF.M.cr - cr0, ice: TF.M.inv.ice - ice0 };
  });
  expect(r.cr).toBeGreaterThan(0);
  expect(r.ice).toBeGreaterThan(0);
});

test('Oficina pela doca: abre no ramo Frota, comprar desconta o custo e melhora a nave', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  const f0 = await page.evaluate(() => TF.G.P.fuelMax);
  await page.click('#bDkOf');
  expect(await page.evaluate(() => document.querySelector('#treeTabs .pcol.on b').textContent)).toBe('Frota');
  await page.click('#treeBox [data-id="tanque"]');
  await page.click('#bTreeBuy');
  const r = await page.evaluate(() => ({ f: TF.G.P.fuelMax, lv: TF.M.up.tanque, cr: TF.M.cr }));
  expect(r.f).toBe(f0 + 28);
  expect(r.lv).toBe(1);
  expect(r.cr).toBeLessThan(100000);
});

test('Hangar: sobe nível, desbloqueia e troca de nave sem perder o cinturão', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await rich(page);
  await page.evaluate(() => { TF.M.s.pardal.lv = 3; TF.rebuildShip(); });
  await toDock(page);
  const ids0 = await page.evaluate(() => TF.G.bodies.map(b => b.id).sort().join());
  await page.click('#bDkHangar');
  await page.click('#hgUp');
  expect(await page.evaluate(() => [TF.M.s.pardal.lv, TF.G.shipLv])).toEqual([4, 4]);
  await page.click('#hgNext');
  await expect(page.locator('#hgUp')).toHaveText('Desbloquear');
  await page.click('#hgUp');
  await page.click('#hgGo');
  const r = await page.evaluate(() => ({ id: TF.G.shipId, sel: TF.M.sel, ids: TF.G.bodies.map(b => b.id).sort().join() }));
  expect(r.id).toBe('mula');
  expect(r.sel).toBe('mula');
  expect(r.ids).toBe(ids0);
  expect(errors).toEqual([]);
});

test('árvore: instalar paga créditos e o minério do ramo', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await page.click('#bDkHangar');
  await page.click('#hgTreeB');
  await page.click('#bTreeBuy');
  await page.click('#bTreeBack');
  const r = await page.evaluate(() => ({ cr: TF.M.cr, tree: TF.M.s.pardal.tree.length, g: TF.G.tree.length }));
  expect(r.tree).toBe(1);
  expect(r.g).toBe(1);
  expect(r.cr).toBeLessThan(100000);
});

test('progresso persiste ao recarregar a página', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await page.evaluate(() => { TF.M.cr = 777; });
  await toDock(page);
  await page.reload();
  await page.waitForFunction(() => window.TF && window.TF.GEN);
  expect(await page.evaluate(() => TF.M.cr)).toBe(777);
  await expect(page.locator('#bPlay')).toHaveText('Continuar');
});

test('casco destruído: volta à doca sem custo e a carga fica no espaço', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const id = await page.evaluate(() => {
    const G = TF.G, b = G.bodies.find(b => b.mat === 'rock' && b.m < 40);
    b.hk = true; G.hooked = [b]; G.ship.x = b.x + 60; G.ship.y = b.y; G.ship.hull = -1; TF.M.cr = 50; return b.id;
  });
  await page.waitForTimeout(2500);
  const r = await page.evaluate(id => ({ cr: TF.M.cr, kept: TF.G.bodies.some(b => b.id === id), hooked: TF.G.hooked.length }), id);
  expect(r).toEqual({ cr: 50, kept: true, hooked: 0 });
});
