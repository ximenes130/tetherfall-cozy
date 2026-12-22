const { test, expect } = require('@playwright/test');
const { boot, startGame } = require('./helpers');

// Escada de perigo, prêmio pela distância e névoa do mapa (docs/cinturao.md, "Exploração").

test('escada: perigo nunca cai de um trecho para o seguinte, e o primeiro é calmo', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, seed0 = BT.seed, out = [];
    for (let k = 0; k < 12; k++) {
      BT.seed = 'escada' + k;
      out.push(Array.from({ length: TF.regN() }, (_, i) => { const g = TF.mkRegion(i); return [g.dz, g.per, g.met, g.rich]; }));
    }
    BT.seed = seed0;
    return { dz: BT.dz, out };
  });
  expect(r.dz).toBe(4);
  for (const L of r.out) {
    expect(L[0]).toEqual([0, 0, 0, 0]);
    expect(L[L.length - 1][0]).toBe(r.dz);
    L.forEach(([dz, per, met, rich], i) => {
      expect(per + met).toBe(dz);
      expect(per).toBeLessThanOrEqual(2);
      expect(met).toBeLessThanOrEqual(2);
      if (i) { expect(dz).toBeGreaterThanOrEqual(L[i - 1][0]); expect(rich).toBeGreaterThanOrEqual(L[i - 1][3]); }
    });
  }
});

test('cinturão sem escada (save antigo) mantém o sorteio e o contêiner de antes', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, dz = BT.dz; BT.dz = 0;
    const L = Array.from({ length: TF.regN() }, (_, i) => TF.mkRegion(i));
    BT.dz = dz;
    return { calm: L[0].per + L[0].met, ok: L.every(g => g.bxK === 1 + g.per && g.dz === g.per + g.met) };
  });
  expect(r.calm).toBe(0);
  expect(r.ok).toBe(true);
});

test('piratas dos trechos distantes têm mais vida', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, rw = TF.BT.rw * TF.BS, x0 = s.x, hp = x => { s.x = x; G.pending = ['laser']; G.pendingN = 1; TF.spawnWave(); return G.pirates[G.pirates.length - 1].hpMax; };
    const a = hp(rw / 2), b = hp(rw * (TF.regN() - 0.5));
    G.pirates.length = 0; s.x = x0;
    return { a, b };
  });
  expect(r.b).toBeGreaterThan(r.a);
});

test('frete de fronteira: posto distante paga mais e conta na origem fronteira', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const C = TF.C, d0 = C.dock, rw = TF.BT.rw * TF.BS;
    const home = TF.frete({ cr: 100 });
    C.dock = { x: rw * 7.5, y: d0.y, r: 120 };
    const o0 = ((TF.BT.st.o.fronteira || {}).cr) || 0, g = { cr: 100, iri: 10 }, k = TF.frete(g);
    C.dock = d0;
    return { home, k, g, o: TF.BT.st.o.fronteira.cr - o0 };
  });
  expect(r.home).toBe(0);
  expect(r.k).toBeCloseTo(0.42, 5);
  expect(r.g.cr).toBeCloseTo(142, 5);
  expect(r.g.iri).toBeCloseTo(14.2, 5);
  expect(r.o).toBeCloseTo(42, 5);
});

test('contêiner de trecho distante rende mais prêmios em média', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const avg = ri => { let s = 0; for (let i = 0; i < 6000; i++) s += TF.prizeCount(ri); return s / 6000; };
    return { near: avg(0), far: avg(7) };
  });
  expect(r.far).toBeGreaterThan(r.near + 0.4);
});

test('descoberta: primeira entrada no trecho paga uma vez só', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const M = TF.M, BT = TF.BT, was = !!BT.dsc[5], c0 = M.cr;
    TF.regFind(5); const c1 = M.cr; TF.regFind(5); const c2 = M.cr;
    return { was, got: c1 - c0, again: c2 - c1, exp: TF.dscG(5).cr, now: !!BT.dsc[5] };
  });
  expect(r.was).toBe(false);
  expect(r.now).toBe(true);
  expect(r.got).toBe(r.exp);
  expect(r.again).toBe(0);
});

test('névoa: trecho não explorado mostra só o perigo no mapa', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, n = TF.regN(), seen = () => Array.from({ length: n }, (_, i) => TF.regSeen(i)).filter(Boolean).length;
    TF.openMap();
    const fog = [...document.querySelectorAll('#mpLeg .mpr')].filter(e => e.textContent.includes('???')).length, s0 = seen();
    for (let i = 0; i < n; i++) BT.dsc[i] = 1;
    TF.openMap();
    const fog2 = [...document.querySelectorAll('#mpLeg .mpr')].filter(e => e.textContent.includes('???')).length;
    return { n, fog, s0, fog2, perigo: document.querySelector('#mpLeg .mpr:last-child').textContent };
  });
  expect(r.fog).toBe(r.n - r.s0);
  expect(r.fog).toBeGreaterThan(0);
  expect(r.fog2).toBe(0);
  expect(r.perigo).toContain('perigo 4 de 4');
});
