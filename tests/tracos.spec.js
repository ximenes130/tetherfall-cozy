const { test, expect } = require('@playwright/test');
const { boot, startGame } = require('./helpers');

// Traços de trecho (docs/segredos.md, fase 3): correnteza, tempestade solar e nebulosa espessa.

// Troca a semente até o trecho i ter o traço k; devolve o x do meio do trecho.
const find = (page, k) => page.evaluate(k => {
  const BT = TF.BT;
  for (let s = 0; s < 300; s++) {
    BT.seed = 'tr' + s; TF.REG.length = 0;
    for (let i = 2; i < TF.regN(); i++) { const t = TF.trOf(i); if (t.k === k) return { i, x: (i + 0.5) * BT.rw * TF.BS, t }; }
  }
  return null;
}, k);

test('traços: nenhum nos dois primeiros trechos, um em cada trecho depois, mais forte quanto mais longe', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, out = [];
    for (let s = 0; s < 8; s++) { BT.seed = 'traco' + s; TF.REG.length = 0; out.push(Array.from({ length: TF.regN() }, (_, i) => TF.trOf(i))); }
    BT.seed = 'traco0'; TF.REG.length = 0; const again = JSON.stringify(Array.from({ length: TF.regN() }, (_, i) => TF.trOf(i)));
    return { out, again, kinds: Object.keys(TF.TRC) };
  });
  expect(r.again).toBe(JSON.stringify(r.out[0]));
  const seen = new Set();
  for (const L of r.out) {
    expect(L[0]).toBe(null);
    expect(L[1]).toBe(null);
    L.slice(2).forEach((t, j) => { expect(r.kinds).toContain(t.k); seen.add(t.k); if (j) expect(t.tk).toBeGreaterThan(L[j + 1].tk); });
  }
  expect(seen.size).toBe(r.kinds.length);
});

test('correnteza: empurra a nave longe da doca, e a flag desliga', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const f = await find(page, 'corr');
  expect(f).not.toBeNull();
  const r = await page.evaluate(f => {
    const G = TF.G, s = G.ship, push = () => { s.x = f.x; s.y = TF.C.WH / 2 + 700; s.vx = s.vy = 0; G.inDock = false; TF.stepTraits(1, s); return { vx: s.vx, vy: s.vy }; };
    const on = push(); TF.S.f.trCorr = false; const off = push(); TF.S.f.trCorr = true;
    return { on, off, exp: TF.TRC.corr.v * f.t.tk, a: f.t.a };
  }, f);
  expect(Math.hypot(r.on.vx, r.on.vy)).toBeCloseTo(r.exp, 3);
  expect(Math.atan2(r.on.vy, r.on.vx)).toBeCloseTo(Math.atan2(Math.sin(r.a), Math.cos(r.a)), 3);
  expect(r.off).toEqual({ vx: 0, vy: 0 });
});

test('tempestade solar: avisa, derruba o radar por alguns segundos e volta', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const f = await find(page, 'sol');
  expect(f).not.toBeNull();
  const r = await page.evaluate(f => {
    const G = TF.G, s = G.ship; s.x = f.x; s.y = TF.C.WH / 2 + 700; s.vx = s.vy = 0;
    G.stN = G.t + 1; G.stW = 0; G.storm = 0; TF.stepTraits(0.01, s); const warn = G.stW;
    G.stN = G.t; TF.stepTraits(0.01, s); const dur = G.storm, next = G.stN - G.t;
    TF.stepTraits(dur + 0.1, s);
    return { warn, dur, next, after: G.storm };
  }, f);
  expect(r.warn).toBe(1);
  expect(r.dur).toBeGreaterThan(5);
  expect(r.dur).toBeLessThan(10.01);
  expect(r.next).toBeGreaterThan(r.dur + 10);
  expect(r.after).toBe(0);
});

test('mapa e briefing mostram o traço do trecho', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const f = await find(page, 'neb');
  expect(f).not.toBeNull();
  const r = await page.evaluate(f => {
    TF.BT.dsc[f.i] = 1; TF.openMap();
    return { map: document.querySelectorAll('#mpLeg .mpr')[f.i].textContent, txt: TF.trTxt(f.i) };
  }, f);
  expect(r.txt).toBe(' · Nebulosa espessa');
  expect(r.map).toContain('Nebulosa espessa');
});
