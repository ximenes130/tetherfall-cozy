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

test('Oficina pela doca: abre na Ferramenta; o tanque do Motor paga gelo e melhora a nave na hora', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  const f0 = await page.evaluate(() => TF.G.P.fuelMax);
  await page.click('#bDkOf');
  expect(await page.evaluate(() => document.querySelector('#treeTags .btag.on').textContent)).toBe('Ferramenta');
  const t = await page.evaluate(() => [...document.querySelectorAll('#treeTabs [data-tab]')].find(b => b.textContent.includes('Motor')).dataset.tab);
  await page.click(`#treeTabs [data-tab="${t}"]`);
  await page.click('#treeBox [data-id="tanque"]');
  await page.click('#bTreeBuy');
  const r = await page.evaluate(() => ({ f: TF.G.P.fuelMax, tree: TF.M.s.pardal.tree.join(), cr: TF.M.cr, ice: TF.M.inv.ice, iri: TF.M.inv.iri }));
  expect(r.f).toBe(f0 + 28);
  expect(r.tree).toBe('tanque');
  expect(r.cr).toBe(100000 - 100);
  expect(r.ice).toBe(9999 - 25);
  expect(r.iri).toBe(9999);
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

test('árvore: instalar paga créditos e o material da peça', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await page.click('#bDkHangar');
  await page.click('#hgTreeB');
  await page.click('#bTreeBuy');
  await page.click('#bTreeBack');
  const r = await page.evaluate(() => ({ cr: TF.M.cr, tree: TF.M.s.pardal.tree.join(), g: TF.G.tree.length, iri: TF.M.inv.iri }));
  expect(r.tree).toBe('cad1');
  expect(r.g).toBe(1);
  expect(r.cr).toBe(100000 - 60);
  expect(r.iri).toBe(9999 - 6);
});

test('encomenda da doca: troca minério do estoque por créditos e fecha a vaga', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  const e = await page.evaluate(() => TF.encOf(0)[0]);
  expect(['ice', 'iri', 'cry']).toContain(e.m);
  expect(e.q).toBeGreaterThan(0);
  expect(e.cr).toBeGreaterThan(0);
  expect(await page.evaluate(() => JSON.stringify(TF.encGen(0, 0, 0)) === JSON.stringify(TF.encGen(0, 0, 0)))).toBe(true);
  const before = await page.evaluate(m => ({ cr: TF.M.cr, q: TF.M.inv[m], trip: JSON.stringify(TF.G.trip) }), e.m);
  await page.click('#dkEnc [data-v="0"]');
  const r = await page.evaluate(m => ({ cr: TF.M.cr, q: TF.M.inv[m], trip: JSON.stringify(TF.G.trip), w: TF.encOf(0)[0].w, o: TF.BT.st.o.encomenda }), e.m);
  expect(r.cr).toBe(before.cr + e.cr);
  expect(r.q).toBe(before.q - e.q);
  expect(r.trip).toBe(before.trip);
  expect(r.w).toBeGreaterThan(0);
  expect(r.o.cr).toBe(e.cr);
  await expect(page.locator('#dkEnc .enr.off')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('encomenda sem estoque: nada muda', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await toDock(page);
  const r = await page.evaluate(() => { Object.assign(TF.M.inv, { ice: 0, iri: 0, cry: 0 }); const cr = TF.M.cr; return { ok: TF.encDo(0, 0), d: TF.M.cr - cr, w: TF.encOf(0)[0].w }; });
  expect(r).toEqual({ ok: null, d: 0, w: undefined });
});

test('robôs de reparo da Doca 7: consertam parte do casco de graça ao ancorar; no nível 3, tudo', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const set = L => page.evaluate(L => { TF.M.up = TF.M.up || {}; TF.M.up.robos = L; const s = TF.G.ship; s.hull = TF.G.P.hullMax - 50; return TF.M.cr; }, L);
  const cr0 = await set(1);
  await toDock(page);
  const r1 = await page.evaluate(() => ({ miss: TF.G.P.hullMax - TF.G.ship.hull, cr: TF.M.cr }));
  expect(r1).toEqual({ miss: 30, cr: cr0 });
  await page.evaluate(() => TF.playGame());
  await page.waitForFunction(() => TF.mode === 'play');
  const cr1 = await set(3);
  await toDock(page);
  const r3 = await page.evaluate(() => ({ miss: TF.G.P.hullMax - TF.G.ship.hull, cr: TF.M.cr }));
  expect(r3).toEqual({ miss: 0, cr: cr1 });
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
