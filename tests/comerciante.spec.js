const { test, expect } = require('@playwright/test');
const { boot, startGame, toDock, rich } = require('./helpers');

// Comerciante itinerante (docs/cinturao.md, "Comerciante"): paradas pela semente e pelo tempo de voo, loja e boato.

// Põe a nave parada dentro do raio do comerciante e roda um passo, para marcar visto e o alcance.
const atMc = page => page.evaluate(() => {
  const G = TF.G, s = G.ship, m = TF.mcSync();
  s.x = m.x + 40; s.y = m.y; s.vx = s.vy = 0; G.inDock = false; TF.step(0.01, { x: 0, y: 0, m: 0 });
  return { inMc: G.inMc, seen: TF.mcSeen() };
});

test('paradas: mesma semente, mesmo trecho e ponto; sempre nos trechos do meio e sem repetir trecho seguido', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, S = TF.S, out = { same: true, range: true, rep: 0 };
    for (const seed of ['mc-a', 'mc-b', 'mc-c']) {
      BT.seed = seed; TF.REG.length = 0;
      const a = JSON.stringify(Array.from({ length: 30 }, (_, n) => TF.mcStop(n)));
      TF.REG.length = 0;
      const b = JSON.stringify(Array.from({ length: 30 }, (_, n) => TF.mcStop(n)));
      if (a !== b) out.same = false;
      let prev = -1;
      for (let n = 0; n < 100; n++) {
        const p = TF.mcStop(n);
        if (p.i < S.r.mcLo - 1 || p.i > S.r.mcHi - 1) out.range = false;
        if (p.i === prev) out.rep++;
        prev = p.i;
      }
    }
    return out;
  });
  expect(r).toEqual({ same: true, range: true, rep: 0 });
  expect(errors).toEqual([]);
});

test('salto: o tempo de voo troca a parada; ancorar não troca', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const a = await page.evaluate(() => { TF.BT.mc = null; return TF.mcSync().n; });
  await toDock(page);
  const b = await page.evaluate(() => TF.mcSync().n);
  expect(b).toBe(a);
  const c = await page.evaluate(() => { TF.voa(TF.S.r.mcT); const m = TF.mcSync(); return { n: m.n, it: m.it.length, s: m.s }; });
  expect(c.n).toBe(a + 1);
  expect(c.it).toBe(5);
  expect(c.s).toBe(0);
});

test('loja: comprar e vender minério, vaga vendida não repete e sem saldo nada muda', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const M = TF.M, m = TF.mcSync(), o = {};
    m.it = [{ k: 'venda', m: 'iri', q: 10, cr: 130 }, { k: 'compra', m: 'ice', q: 20, cr: 80 }, { k: 'caixa', cr: 200 }]; m.s = 0;
    M.cr = 1000; Object.assign(M.inv, { ice: 50, iri: 0 });
    o.venda = !!TF.mcBuy(0); o.cr1 = M.cr; o.iri = M.inv.iri;
    o.again = TF.mcBuy(0);
    o.compra = !!TF.mcBuy(1); o.cr2 = M.cr; o.ice = M.inv.ice;
    M.cr = 10; o.caixa = TF.mcBuy(2); o.cr3 = M.cr; o.s = m.s;
    o.orig = TF.BT.st.o.comerciante; o.gasto = TF.BT.st.s.comerciante; o.trip = TF.G.trip.cr || 0;
    return o;
  });
  expect(r.venda).toBe(true);
  expect(r.cr1).toBe(870);
  expect(r.iri).toBe(10);
  expect(r.again).toBeNull();
  expect(r.compra).toBe(true);
  expect(r.cr2).toBe(950);
  expect(r.ice).toBe(30);
  expect(r.caixa).toBeNull();
  expect(r.cr3).toBe(10);
  expect(r.s).toBe(3);
  expect([r.orig.cr, r.orig.iri]).toEqual([80, 10]);
  expect([r.gasto.cr, r.gasto.ice]).toEqual([130, 20]);
  expect(r.trip).toBe(0);
  expect(errors).toEqual([]);
});

test('peça com desconto: instala o nível na Doca 7 e recusa se já foi comprado', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  const r = await page.evaluate(() => {
    const m = TF.mcSync(), o = TF.OF.find(q => TF.ofOn(q) && TF.ofLv(q.id) < 1), c = TF.ofC(o), d = {};
    for (const x in c) d[x] = x === 'cr' ? Math.max(5, Math.round(c[x] * 0.75 / 5) * 5) : Math.max(1, Math.ceil(c[x] * 0.75));
    m.it = [{ k: 'peca', id: o.id, fr: true, sh: TF.G.shipId, lv: 1, nm: o.n, c: d }, { k: 'peca', id: o.id, fr: true, sh: TF.G.shipId, lv: 1, nm: o.n, c: d }]; m.s = 0;
    const cr = TF.M.cr, a = !!TF.mcBuy(0), lv = TF.ofLv(o.id), paid = cr - TF.M.cr, b = TF.mcBuy(1);
    return { a, lv, paid, full: c.cr, b };
  });
  expect(r.a).toBe(true);
  expect(r.lv).toBe(1);
  expect(r.paid).toBeLessThan(r.full);
  expect(r.b).toBeNull();
});

test('negociar: no raio, o botão vira NEGOCIAR e abre a loja; visto, aparece no mapa', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const v = await atMc(page);
  expect(v).toEqual({ inMc: true, seen: true });
  await expect(page.locator('#bDock b')).toHaveText('NEGOCIAR');
  await page.evaluate(() => TF.anchor());
  await page.waitForFunction(() => TF.mode === 'mc');
  await expect(page.locator('#mcIt .enr')).toHaveCount(5);
  await page.click('#bMcBack');
  await page.waitForFunction(() => TF.mode === 'play');
  const leg = await page.evaluate(() => { TF.openMap(); return document.getElementById('mpLeg').textContent; });
  expect(leg.includes('Comerciante')).toBe(true);
  expect(errors).toEqual([]);
});

test('boato no mapa; não visto, o mapa não mostra o ponto do comerciante; com a flag desligada, nada', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await page.evaluate(() => { TF.BT.mc = null; TF.mcSync(); });
  await toDock(page);
  const i = await page.evaluate(() => TF.BT.mc.i + 1);
  const mp = await page.evaluate(() => { TF.openMap(); return { bo: document.getElementById('mpMc').textContent, leg: document.getElementById('mpLeg').textContent, dk: !!document.getElementById('dkMc') }; });
  expect(mp.bo.includes(`trecho ${i}`)).toBe(true);
  expect(mp.leg.includes('Comerciante')).toBe(false);
  expect(mp.dk).toBe(false);
  const dsp = await page.evaluate(() => { TF.S.f.mc = false; TF.openMap(); return document.getElementById('mpMc').style.display; });
  expect(dsp).toBe('none');
  const r = await page.evaluate(() => { const G = TF.G, s = G.ship; s.x = TF.BT.mc.x; s.y = TF.BT.mc.y; s.vx = s.vy = 0; G.inDock = false; TF.step(0.01, { x: 0, y: 0, m: 0 }); return G.inMc; });
  expect(r).toBe(false);
});
