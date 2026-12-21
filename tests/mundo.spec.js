const { test, expect } = require('@playwright/test');
const { boot, startGame, toDock, rich } = require('./helpers');

// Leva a nave (e a câmera) a um ponto e roda o carregamento de blocos na hora.
const teleport = (page, x, y) => page.evaluate(([x, y]) => {
  const s = TF.G.ship; s.x = x; s.y = y; s.vx = s.vy = 0; TF.G.wT = 0; TF.stepWorld(0);
}, [x, y]);

test('bloco: a mesma semente gera os mesmos corpos', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const sig = L => L.map(b => [b.mat, Math.round(b.x), Math.round(b.y), b.v.length].join(':')).join('|');
    return { a: sig(TF.chGen(3, 1)), b: sig(TF.chGen(3, 1)), c: sig(TF.chGen(4, 1)) };
  });
  expect(r.a.length).toBeGreaterThan(0);
  expect(r.a).toBe(r.b);
  expect(r.a).not.toBe(r.c);
});

test('minerar, sair e voltar: o bloco fica como foi deixado', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await teleport(page, 4000, 2400);
  const r0 = await page.evaluate(() => {
    const G = TF.G, k = TF.chK(2, 1), inK = b => TF.chK(Math.floor(b.x / TF.BS), Math.floor(b.y / TF.BS)) === k;
    const L = G.bodies.filter(b => inK(b) && b.mat !== 'box');
    G.bodies.splice(G.bodies.indexOf(L[0]), 1);
    const c = L[1]; c.cracks = 2; c.ca = [0.5, 1.5]; c.rev = true;
    return { n: G.bodies.filter(inK).length, x: c.x, y: c.y, mat: c.mat };
  });
  await teleport(page, 4000 + 6 * 1600, 2400);
  const away = await page.evaluate(() => ({ saved: !!TF.BT.ch[TF.chK(2, 1)], loaded: TF.G.bodies.some(b => Math.floor(b.x / TF.BS) === 2) }));
  expect(away.saved).toBe(true);
  expect(away.loaded).toBe(false);
  await teleport(page, 4000, 2400);
  const back = await page.evaluate(r0 => {
    const k = TF.chK(2, 1), L = TF.G.bodies.filter(b => TF.chK(Math.floor(b.x / TF.BS), Math.floor(b.y / TF.BS)) === k);
    const c = L.find(b => Math.hypot(b.x - r0.x, b.y - r0.y) < 15);
    return { n: L.length, cracks: c && c.cracks, rev: c && c.rev, mat: c && c.mat };
  }, r0);
  expect(back.n).toBe(r0.n);
  expect(back.cracks).toBe(2);
  expect(back.rev).toBe(true);
  expect(back.mat).toBe(r0.mat);
});

test('bloco sem minério conta como limpo no progresso', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const G = TF.G, k = TF.chK(1, 1);
    for (let i = G.bodies.length - 1; i >= 0; i--) {
      const b = G.bodies[i];
      if (TF.chK(Math.floor(b.x / TF.BS), Math.floor(b.y / TF.BS)) === k && b.mat !== 'box') G.bodies.splice(i, 1);
    }
    G.wT = 0; TF.stepWorld(0);
    return { p: TF.BT.p[k], m0: TF.BT.m0[k] };
  });
  expect(r.m0).toBeGreaterThan(0);
  expect(r.p).toBe(1);
});

test('recarregar retoma o cinturão e a posição da nave', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await teleport(page, 5200, 3100);
  const { seed, sx, sy } = await page.evaluate(() => { TF.saveBT(); return { seed: TF.BT.seed, sx: TF.BT.ship.x, sy: TF.BT.ship.y }; });
  await page.reload();
  await page.waitForFunction(() => window.TF && window.TF.GEN);
  await expect(page.locator('#bPlay')).toHaveText('Continuar');
  await startGame(page);
  const r = await page.evaluate(() => ({ seed: TF.BT.seed, x: TF.G.ship.x, y: TF.G.ship.y }));
  expect(r.seed).toBe(seed);
  expect(Math.abs(sx - 5200)).toBeLessThan(40);
  expect(Math.abs(r.x - sx)).toBeLessThan(10);
  expect(Math.abs(r.y - sy)).toBeLessThan(10);
});

test('recarregar mantém o que os nanorrobôs absorveram', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await teleport(page, 5200, 3100);
  await page.evaluate(() => { const G = TF.G; G.bin = { cr: 120, ice: 7.5 }; G.binT = 18; G.unAcc = { cr: 30 }; TF.saveBT(); });
  await page.reload();
  await page.waitForFunction(() => window.TF && window.TF.GEN);
  await startGame(page);
  const r = await page.evaluate(() => ({ bin: TF.G.bin, binT: TF.G.binT, un: TF.G.unAcc }));
  expect(r.binT).toBe(18);
  expect(r.bin).toEqual({ cr: 120, ice: 7.5 });
  expect(r.un).toEqual({ cr: 30 });
  await page.evaluate(() => { const G = TF.G; G.bin = {}; G.binT = 0; G.unAcc = {}; TF.saveBT(); });
});

test('trechos: o primeiro é calmo e cruzar a fronteira troca o setor', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r0 = await page.evaluate(() => ({ i: TF.G.sec.i, per: TF.G.sec.per, x1: TF.G.sec.x1 }));
  expect(r0.i).toBe(0);
  expect(r0.per).toBe(0);
  await page.evaluate(x => { TF.G.ship.x = x + 1500; }, r0.x1);
  await page.waitForFunction(() => TF.G.sec.i === 1, null, { timeout: 8000 });
  const r1 = await page.evaluate(() => ({ prev: TF.G.secP && TF.G.secP.i, name: TF.G.sec.name }));
  expect(r1.prev).toBe(0);
  expect(r1.name.length).toBeGreaterThan(0);
});

test('trecho calmo não chama piratas, mesmo com carga', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await teleport(page, 6000, 3200);
  await page.evaluate(() => { const G = TF.G; G.waveCd = 0; const b = G.bodies.find(b => b.mat !== 'box'); b.m = 9999; b.hk = true; G.hooked = [b]; });
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => !TF.G.pending && TF.G.pirates.length === 0)).toBe(true);
});

test('mapa: abre da doca, lista os trechos e volta', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await toDock(page);
  await page.click('#bDkMap');
  await page.waitForFunction(() => TF.mode === 'map');
  const n = await page.evaluate(() => Math.ceil(TF.BT.nx / TF.BT.rw));
  await expect(page.locator('#mpLeg .mpr')).toHaveCount(n);
  await page.click('#bMapBack');
  await page.waitForFunction(() => TF.mode === 'dock');
  expect(errors).toEqual([]);
});

test('trinca: perde pouco valor e na última a peça vira fragmentos', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const G = TF.G, S = TF.S, b = G.bodies.find(b => b.mat !== 'box' && b.m > 20);
    b.hk = true; G.hooked = [b]; G.insure = 0;
    const v0 = TF.gainOf(b), k0 = Object.keys(v0)[0];
    TF.crack(b); b.cc = 0;
    const v1 = TF.gainOf(b)[k0] / v0[k0];
    for (let i = 1; i < S.r.crackMax; i++) { TF.crack(b); b.cc = 0; }
    const frags = G.bodies.filter(q => q !== b && q.mat === b.mat && q.rev && Math.hypot(q.x - b.x, q.y - b.y) < b.R + 40);
    return { v1, loss: S.r.crackLoss, gone: !G.bodies.includes(b), frags: frags.length };
  });
  expect(Math.abs(r.v1 - (1 - r.loss / 100))).toBeLessThan(0.001);
  expect(r.gone).toBe(true);
  expect(r.frags).toBeGreaterThan(1);
});

test('trecho sem meteoros não tem chuva', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await page.evaluate(() => { const G = TF.G; G.ship.x = 3000; G.sh.next = G.t; });
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => ({ on: TF.G.sh.on, n: TF.G.meteors.length }))).toEqual({ on: false, n: 0 });
});

test('posto: construir num trecho visitado e viajar até ele pela doca', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await rich(page);
  const x1 = await page.evaluate(() => TF.G.sec.x1);
  await teleport(page, x1 + 2000, 3200);
  await toDock(page);
  await page.click('#bDkMap');
  await page.click('#mpLeg [data-b="1"]');
  const r = await page.evaluate(() => ({ n: TF.BT.docks.length, spent: !!TF.BT.st.s.posto }));
  expect(r).toEqual({ n: 2, spent: true });
  await page.click('#mpLeg [data-t="1"]');
  await page.waitForFunction(() => TF.mode === 'dock');
  const d = await page.evaluate(() => ({ n: TF.C.dock.n, x: TF.G.ship.x, px: TF.postHas(1).x, title: document.getElementById('dkTitle').textContent }));
  expect(d.n).toBe('Posto 2');
  expect(d.x).toBe(d.px);
  expect(d.title).toContain('Posto 2');
  expect(errors).toEqual([]);
});

test('fim: cinturão limpo abre a tela final; o novo cinturão mantém o progresso', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const seed = await page.evaluate(() => {
    const G = TF.G, BT = TF.BT; G.bodies.length = 0;
    for (let x = 0; x < BT.nx; x++) for (let y = 0; y < BT.ny; y++) BT.p[x + ',' + y] = 1;
    TF.M.cr = 777; G.wT = 0; TF.stepWorld(0); return BT.seed;
  });
  await page.waitForFunction(() => TF.mode === 'end');
  await page.click('#bEndNew');
  await page.waitForFunction(() => TF.mode === 'play');
  const r = await page.evaluate(() => ({ seed: TF.BT.seed, cr: TF.M.cr, p: Object.keys(TF.BT.p).length < 20 }));
  expect(r.seed).not.toBe(seed);
  expect(r.cr).toBe(777);
  expect(r.p).toBe(true);
});

test('Varredura longa: contêiner previsto bate com a geração; o mapa só mostra riqueza com a peça', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT; let ok = 0, n = 0, box = 0;
    for (let cx = 3; cx < BT.nx; cx++) for (let cy = 0; cy < BT.ny; cy++) {
      if (BT.ch[cx + ',' + cy] || TF.CHL[cx + ',' + cy]) continue;
      const g = TF.chGen(cx, cy).some(b => b.mat === 'box'), p = TF.chBox(cx, cy); n++; if (g === p) ok++; if (g) box++;
    }
    TF.openMap(); const sem = document.querySelectorAll('#mpLeg .rich').length;
    TF.M.s.vespa.un = 1; TF.M.sel = 'vespa'; TF.rebuildShip(); TF.instala('varre'); TF.openMap(); const com = document.querySelectorAll('#mpLeg .rich').length;
    return { ok, n, box, sem, com, regs: document.querySelectorAll('#mpLeg .mpr').length };
  });
  expect(r.box).toBeGreaterThan(0);
  expect(r.ok).toBeGreaterThanOrEqual(r.n - 1);
  expect(r.sem).toBe(0);
  expect(r.com).toBe(r.regs);
});
