const { test, expect } = require('@playwright/test');
const { boot, startGame } = require('./helpers');

// Peça quadrada de lado l pelo formato compacto do save.
const SQ = l => [-l / 2, -l / 2, l / 2, -l / 2, l / 2, l / 2, -l / 2, l / 2];

test('evoluções: peça com mais de 3 níveis vira cadeia, com os mesmos encaixes e custos', async ({ page }) => {
  const errors = await boot(page);
  const r = await page.evaluate(() => {
    const out = [];
    for (const id of Object.keys(TF.SHIPS)) {
      const ns = TF.SHIPS[id].tree.flatMap(b => b.nodes), f = k => ns.find(n => n.id === k);
      for (const b of ns.filter(n => !n.fr && !n.o0 && n.evN)) {
        const ch = []; let n = b; while (n) { ch.push(n); n = n.evN && f(n.evN); }
        const max = ch.reduce((a, n) => a + n.max, 0), lvs = ch.flatMap(n => n.lvs), cs = ch.flatMap(n => n.cs), c = TF.PEC[b.id].c;
        out.push({ id, k: b.id, max: ch.map(n => n.max),
          ok: ch.every(n => n.max <= 3) && ch.slice(1).every((n, i) => n.req === ch[i].id && n.lv === n.lvs[0] && n.o0 === ch.slice(0, i + 1).reduce((a, x) => a + x.max, 0)),
          lvs: JSON.stringify(lvs) === JSON.stringify(TF.pLvs(b.lv, max)), cs: cs.every((x, i) => x === Math.round(c * Math.pow(1.45, i))) });
      }
    }
    return out;
  });
  expect(r.length).toBeGreaterThan(10);
  for (const x of r) expect(x, `${x.id} ${x.k}`).toMatchObject({ ok: true, lvs: true, cs: true });
  expect(r.find(x => x.id === 'ariete' && x.k === 'blind').max).toEqual([3, 2, 2]);
  expect(r.find(x => x.id === 'cargueiro' && x.k === 'porao').max).toEqual([3, 3]);
  expect(r.find(x => x.id === 'vespa' && x.k === 'escudo').max).toEqual([3, 2]);
  expect(errors).toEqual([]);
});

test('peças de ponta: uma no fim de cada ramo, nível 9 ou mais, e somem com a flag', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const o = {};
    for (const id of Object.keys(TF.SHIPS)) {
      const t = TF.SHIPS[id].tree, ns = t.flatMap(b => b.nodes);
      o[id] = t.filter(b => !b.fr).map(b => {
        const p = b.nodes.filter(n => n.pt), q = p[0] && ns.find(n => n.id === p[0].req);
        return p.length === 1 && p[0].lv >= 9 && !!q && !q.evN;
      });
    }
    const S = TF.S, on = TF.shipP('pardal', ['nanot']).ropeX; S.f.ponta = false; const off = TF.shipP('pardal', ['nanot']).ropeX, base = TF.shipP('pardal', []).ropeX;
    TF.openTree('pardal', 'Reboque', 'hangar'); const hid = !document.querySelector('#treeBox [data-id="nanot"]');
    S.f.ponta = true; TF.openTree('pardal', 'Reboque', 'hangar'); const el = document.querySelector('#treeBox [data-id="nanot"]');
    return { o, on, off, base, hid, tile: !!el && el.classList.contains('ponta') };
  });
  for (const id in r.o) expect(r.o[id], id).toEqual([true, true, true, true, true]);
  expect(r.on).toBeCloseTo(r.base * 1.5, 5);
  expect(r.off).toBe(r.base);
  expect(r.hid).toBe(true);
  expect(r.tile).toBe(true);
  expect(errors).toEqual([]);
});

test('save de antes das evoluções: níveis a mais passam para a evolução sem mudar a nave', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const M = TF.M; M.s.mula.un = 1; M.s.mula.tree = ['porao', 'porao', 'porao', 'porao', 'porao'];
    const cap0 = TF.shipP('mula', M.s.mula.tree.slice()).cap; TF.evFix('mula');
    const tr = M.s.mula.tree, n = k => tr.filter(x => x === k).length;
    return { cap0, cap1: TF.shipP('mula', tr).cap, porao: n('porao'), porao2: n('porao2') };
  });
  expect(r.cap1).toBe(r.cap0);
  expect([r.porao, r.porao2]).toEqual([3, 2]);
  expect(errors).toEqual([]);
});

test('Cabo de nanotubo: entrega intacta paga o bônus a mais', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(sq => {
    const G = TF.G, d = TF.C.dock;
    const run = ib => {
      G.P.intB = ib; G.tripCracks = 0; const i0 = TF.M.inv.ice || 0;
      G.hooked = [0, 1].map(k => { const b = TF.chUnpack({ v: sq, x: d.x + k * 30, y: d.y, a: 0, m: 'ice', r: 1 }); b.hk = true; G.bodies.push(b); return b; });
      TF.deliver(); return (TF.M.inv.ice || 0) - i0;
    };
    TF.S.f.damp = true; const a = run(0), b = run(15);
    return { a, b, k: TF.S.r.intact };
  }, SQ(20));
  expect(r.a).toBeGreaterThan(0);
  expect(r.b / r.a).toBeCloseTo((1 + (r.k + 15) / 100) / (1 + r.k / 100), 3);
  expect(errors).toEqual([]);
});
