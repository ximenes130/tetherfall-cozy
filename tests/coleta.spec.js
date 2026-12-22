const { test, expect } = require('@playwright/test');
const { boot, startGame, toDock, rich } = require('./helpers');

// Leva a nave (e a câmera) a um ponto e roda o carregamento de blocos na hora.
const teleport = (page, x, y) => page.evaluate(([x, y]) => {
  const s = TF.G.ship; s.x = x; s.y = y; s.vx = s.vy = 0; TF.G.wT = 0; TF.stepWorld(0);
}, [x, y]);

// Peça quadrada de lado l (massa l²/100) pelo formato compacto do save; r: revelada (peça solta).
const SQ = l => [-l / 2, -l / 2, l / 2, -l / 2, l / 2, l / 2, -l / 2, l / 2];

test('sem compra, nada muda: valores de hoje e nenhuma coleta automática', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(sq => {
    const G = TF.G, P = G.P, d = TF.C.dock;
    const b = TF.chUnpack({ v: sq, x: d.x + d.r + 120, y: d.y, a: 0, m: 'ice', r: 1 }); G.bodies.push(b);
    G.bin = { cr: 100 }; G.binT = 40; const sent = TF.nanoSend(); G.bin = {}; G.binT = 0;
    TF.BT.ch['6,1'] = [TF.chPack(TF.chUnpack({ v: sq, x: 6 * TF.BS + 300, y: TF.BS + 300, a: 0, m: 'ice', r: 1 }))];
    TF.stepRota(TF.S.r.rotaCd);
    return { cap: P.cap, slots: P.slots, frag: P.maxFrag, ck: P.cargoK, cd: G.cd.length, sent, rota: TF.BT.ch['6,1'].length, id: b.id };
  }, SQ(30));
  expect(r.cap).toBe(150);
  expect(r.slots).toBe(3);
  expect(r.frag).toBe(70);
  expect(r.ck).toBe(1);
  expect(r.cd).toBe(0);
  expect(r.sent).toBe(false);
  expect(r.rota).toBe(1);
  await page.waitForTimeout(1500);
  const kept = await page.evaluate(id => ({ in: TF.G.bodies.some(b => b.id === id), o: !!TF.BT.st.o.trator }), r.id);
  expect(kept).toEqual({ in: true, o: false });
  expect(errors).toEqual([]);
});

// Abre a Oficina pela doca e vai ao ramo pelo nome (Reboque, Doca 7...). A etiqueta do blueprint tem o nome inteiro; a coluna, o curto.
const toRamo = async (page, nome) => {
  await page.click('#bDkOf');
  const t = await page.evaluate(n => [...document.querySelectorAll('#treeTags [data-tab]')].find(b => b.textContent === n).dataset.tab, nome);
  await page.click(`#treeTabs [data-tab="${t}"]`);
};

test('Oficina, ramo Reboque: porão ampliado fica na nave, paga irídio e some com a flag desligada', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await toRamo(page, 'Reboque');
  await page.click('#treeBox [data-id="porao"]');
  const det = await page.evaluate(() => document.querySelector('#treeDet').textContent);
  expect(det).toContain('Capacidade 150 t → 180 t');
  await page.click('#bTreeBuy');
  const a = await page.evaluate(() => ({ cap: TF.G.P.cap, tree: TF.M.s.pardal.tree, up: TF.M.up.porao || 0, iri: TF.M.inv.iri, ice: TF.M.inv.ice }));
  expect(a).toEqual({ cap: 180, tree: ['porao'], up: 0, iri: 9999 - 12, ice: 9999 });
  const b = await page.evaluate(() => { TF.S.f.colCarga = false; TF.rebuildShip(); TF.openTree(TF.G.shipId, 'Reboque', 'dock'); return { cap: TF.G.P.cap, shown: !!document.querySelector('#treeBox [data-id="porao"]') }; });
  expect(b).toEqual({ cap: 150, shown: false });
});

test('estabilizador: com carga, a nave acelera mais depois da compra', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const v = await page.evaluate(sq => {
    const G = TF.G, s = G.ship, run = () => {
      Object.assign(s, { x: 3000, y: 3000, vx: 0, vy: 0, fuel: 999 });
      const b = TF.chUnpack({ v: sq, x: 3130, y: 3000, a: 0, m: 'rock' }); b.hk = true; G.bodies.push(b); G.hooked = [b];
      for (let i = 0; i < 10; i++) TF.step(0.02, { m: 1, x: 0, y: 1, ax: 0, ay: 0 });
      const vy = s.vy; G.hooked = []; G.bodies.splice(G.bodies.indexOf(b), 1); return vy;
    };
    const v0 = run(); TF.instala('estab', 3); const v1 = run();
    return { v0, v1, ck: G.P.cargoK };
  }, SQ(100));
  expect(Math.round(v.ck * 100)).toBe(40);
  expect(v.v1).toBeGreaterThan(v.v0 * 1.2);
});

// Nave parada longe da doca, com o compartimento vazio e o courier já em volta dela.
const longe = () => { const G = TF.G, s = G.ship, d = TF.C.dock; Object.assign(s, { x: d.x + 1500, y: d.y, vx: 0, vy: 0 }); G.inDock = false; G.bin = {}; G.binT = 0; TF.stepCour(1, s, G.P); };

test('drone courier: leva o compartimento à doca sem perda e volta', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(longe => {
    const G = TF.G, M = TF.M, s = G.ship; TF.instala('capsula'); eval(longe)();
    const cr0 = M.cr, ice0 = M.inv.ice || 0; G.bin = { cr: 100, ice: 10 }; G.binT = 40;
    const a = TF.nanoSend(), mid = { cr: M.cr - cr0, binT: G.binT, st: G.cour[0].st };
    G.bin = { cr: 100 }; G.binT = 20; const b = TF.nanoSend(); G.bin = {}; G.binT = 0;
    let n = 0; while (G.cour[0].st === 1 && n++ < 3000) TF.stepCour(1 / 30, s, G.P);
    const got = { cr: M.cr - cr0, ice: (M.inv.ice || 0) - ice0 }, st = G.cour[0].st, tt = n / 30;
    while (G.cour[0].st === 2 && n++ < 6000) TF.stepCour(1 / 30, s, G.P);
    return { a, b, mid, got, st, tt, back: G.cour[0].st, o: TF.BT.st.o.capsula.cr };
  }, longe.toString());
  expect(r.a).toBe(true);
  expect(r.b).toBe(false);
  expect(r.mid).toEqual({ cr: 0, binT: 0, st: 1 });
  expect(Math.round(r.got.cr)).toBe(100);
  expect(Math.round(r.got.ice)).toBe(10);
  expect(r.st).toBe(2);
  expect(r.tt).toBeGreaterThan(4);
  expect(r.back).toBe(0);
  expect(Math.round(r.o)).toBe(100);
});

test('drone courier: parte com carga para encher, leva só a capacidade; nível e Enxame-rainha', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(longe => {
    const G = TF.G, s = G.ship; TF.instala('ima', 3); TF.instala('capsula'); eval(longe)();
    const c1 = TF.courC(1), cap = TF.binCap();
    G.bin = { cr: 50 }; G.binT = c1 - 5; TF.stepCour(1 / 60, s, G.P); const wait = G.cour[0].st;
    G.bin = { cr: 100 }; G.binT = c1 + 20; TF.stepCour(1 / 60, s, G.P);
    const go = G.cour[0].st, left = G.binT, took = G.cour[0].t;
    TF.instala('rainha');
    return { c1, cap, wait, go, left, took, n: G.cour.length, v1: TF.courV(1), v3: TF.courV(3), c3: TF.courC(3) };
  }, longe.toString());
  expect(r.cap).toBeGreaterThan(r.c1 + 20);
  expect(r.wait).toBe(0);
  expect(r.go).toBe(1);
  expect(r.took).toBe(r.c1);
  expect(r.left).toBe(20);
  expect(r.n).toBe(2);
  expect(r.v3).toBeGreaterThan(r.v1);
  expect(r.c3).toBeGreaterThan(r.c1);
});

test('drone coletor: busca a peça solta e põe no compartimento', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await teleport(page, 3200, 3000);
  const id = await page.evaluate(sq => {
    const G = TF.G, s = G.ship; TF.instala('dcol'); G.bin = {}; G.binT = 0;
    for (const b of G.bodies.slice()) if (Math.hypot(b.x - s.x, b.y - s.y) < 500) G.bodies.splice(G.bodies.indexOf(b), 1);
    const b = TF.chUnpack({ v: sq, x: s.x + 200, y: s.y, a: 0, m: 'ice', r: 1 }); G.bodies.push(b); return b.id;
  }, SQ(30));
  expect(await page.evaluate(() => [TF.G.cd.length, TF.binCap()])).toEqual([1, 30]);
  await page.waitForFunction(id => !TF.G.bodies.some(b => b.id === id) && TF.G.stats.cdGet >= 1, id, { timeout: 10000 });
  expect(await page.evaluate(() => TF.G.binT)).toBeGreaterThan(8);
});

test('raio trator: puxa e entrega peça solta quebrada, deixa a intacta', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const d0 = await page.evaluate(() => TF.BT.docks[0]);
  await teleport(page, d0.x, d0.y);
  const ids = await page.evaluate(sq => {
    const G = TF.G, d = TF.C.dock; TF.M.up.trator = 1; TF.rebuildShip();
    const a = TF.chUnpack({ v: sq, x: d.x + d.r + 150, y: d.y, a: 0, m: 'ice', r: 1 }), b = TF.chUnpack({ v: sq, x: d.x - d.r - 150, y: d.y, a: 0, m: 'rock' });
    G.bodies.push(a, b); return [a.id, b.id];
  }, SQ(30));
  await page.waitForFunction(id => !TF.G.bodies.some(b => b.id === id) && TF.BT.st.o.trator, ids[0], { timeout: 10000 });
  expect(await page.evaluate(id => TF.G.bodies.some(b => b.id === id), ids[1])).toBe(true);
  expect(await page.evaluate(() => TF.BT.st.o.trator.ice)).toBeGreaterThan(8);
});

test('raio trator: puxa só as N mais próximas do nível e entrega sem orbitar', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const d0 = await page.evaluate(() => TF.BT.docks[0]);
  await teleport(page, d0.x, d0.y);
  const r = await page.evaluate(sq => {
    const G = TF.G, d = TF.C.dock; TF.M.up.trator = 1; TF.rebuildShip();
    // 4 peças no alcance; as 2 mais próximas com velocidade lateral forte (antes, isso as fazia orbitar a doca)
    const L = [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2, q = d.r + 100 + 40 * i, b = TF.chUnpack({ v: sq, x: d.x + Math.cos(a) * q, y: d.y + Math.sin(a) * q, a: 0, m: 'ice', r: 1 }); if (i < 2) { b.vx = -Math.sin(a) * 200; b.vy = Math.cos(a) * 200; } G.bodies.push(b); return b; });
    TF.stepCollect(1 / 60, G.ship, G.P, G.bodies);
    return { ids: L.map(b => b.id), pulled: L.map(b => b.trk === G.t), n: TF.TRN[1] };
  }, SQ(30));
  expect(r.n).toBe(2);
  expect(r.pulled).toEqual([true, true, false, false]);
  // as 2 primeiras chegam logo; as outras 2 entram no raio quando as primeiras são entregues
  await page.waitForFunction(ids => ids.slice(0, 2).every(id => !TF.G.bodies.some(b => b.id === id)), r.ids, { timeout: 5000 });
  await page.waitForFunction(ids => ids.every(id => !TF.G.bodies.some(b => b.id === id)), r.ids, { timeout: 8000 });
});

test('raio trator nível 1: pega a carga solta em movimento; a pesada demais fica e avisa', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const d0 = await page.evaluate(() => TF.BT.docks[0]);
  await teleport(page, d0.x, d0.y);
  const r = await page.evaluate(([a, b]) => {
    const G = TF.G, d = TF.C.dock; TF.M.up.trator = 1; TF.rebuildShip();
    // solta como o release faz: andando de lado, sem rumo à doca, marcada como arremessada
    const p = TF.chUnpack({ v: a, x: d.x, y: d.y - d.r - 150, a: 0, m: 'ice', r: 1 }); p.vx = 150; p.vy = 0; p.thrown = 4;
    const h = TF.chUnpack({ v: b, x: d.x, y: d.y + d.r + 150, a: 0, m: 'ice', r: 1 });
    G.bodies.push(p, h); return { p: p.id, h: h.id, mp: p.m, mh: h.m };
  }, [SQ(50), SQ(64)]);
  expect(r.mp).toBeGreaterThan(20);
  expect(r.mh).toBeGreaterThan(30);
  await page.waitForFunction(id => !TF.G.bodies.some(b => b.id === id), r.p, { timeout: 6000 });
  expect(await page.evaluate(id => { const b = TF.G.bodies.find(b => b.id === id); return !!(b && b.trw); }, r.h)).toBe(true);
});

test('rota comercial: recolhe peças soltas do trecho comprado e só dele', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(sq => {
    const BT = TF.BT, BS = TF.BS, mk = (cx, m, rev) => TF.chPack(TF.chUnpack({ v: sq, x: cx * BS + 300 + Math.random() * 900, y: BS + 300, a: 0, m, r: rev ? 1 : 0 }));
    const fill = cx => { const k = cx + ',1'; BT.ch[k] = [mk(cx, 'ice', 1), mk(cx, 'rock', 1), mk(cx, 'rock', 0)]; BT.m0[k] = 30; BT.p[k] = 0; return k; };
    const k2 = fill(6), k3 = fill(11); TF.M.up.rota = 1;
    TF.stepRota(TF.S.r.rotaCd);
    return { t2: BT.ch[k2].length, left: BT.ch[k2][0].r || 0, t3: BT.ch[k3].length, rt: BT.st.rt[1], o: !!BT.st.o.rota, p: BT.p[k2], tr: TF.rotaTr() };
  }, SQ(30));
  expect(r.tr).toEqual([1]);
  expect(r.t2).toBe(1);
  expect(r.left).toBe(0);
  expect(r.t3).toBe(3);
  expect(r.rt).toBeGreaterThan(17);
  expect(r.o).toBe(true);
  expect(r.p).toBeGreaterThan(0.5);
  const off = await page.evaluate(sq => {
    const BT = TF.BT; BT.ch['7,1'] = [TF.chPack(TF.chUnpack({ v: sq, x: 7 * TF.BS + 400, y: TF.BS + 400, a: 0, m: 'ice', r: 1 }))];
    TF.S.f.colRota = false; TF.stepRota(TF.S.r.rotaCd); return BT.ch['7,1'].length;
  }, SQ(30));
  expect(off).toBe(1);
});

test('rota comercial não mexe em bloco carregado perto da nave', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await teleport(page, 6.5 * 1600, 1.5 * 1600);
  const r = await page.evaluate(sq => {
    const G = TF.G, s = G.ship; TF.M.up.rota = 1;
    const b = TF.chUnpack({ v: sq, x: s.x + 300, y: s.y + 300, a: 0, m: 'ice', r: 1 }); G.bodies.push(b);
    TF.stepRota(TF.S.r.rotaCd); return { in: G.bodies.some(q => q.id === b.id), loaded: !!TF.CHL['6,1'] };
  }, SQ(30));
  expect(r).toEqual({ in: true, loaded: true });
});

test('Doca 7 vale para todas as naves; peça da nave fica só nela', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await toRamo(page, 'Doca 7');
  await page.click('#treeBox [data-id="radar"]');
  await page.click('#bTreeBuy');
  await page.click('#bTreeBack');
  const r = await page.evaluate(() => {
    const M = TF.M; TF.instala('porao'); const cp = TF.G.P.cap;
    M.s.mula.un = 1; M.sel = 'mula'; TF.rebuildShip(); const cm = TF.G.P.cap, c0 = TF.shipP('mula', []).cap;
    TF.openTree('mula', 'Doca 7', 'dock');
    const el = document.querySelector('#treeBox [data-id="radar"]');
    return { id: TF.G.shipId, map: TF.G.P.mapE, up: M.up.radar, own: el.classList.contains('own'), pardal: cp, mula: cm - c0, mt: M.s.mula.tree.length };
  });
  expect(r).toEqual({ id: 'mula', map: 1, up: 1, own: true, pardal: 180, mula: 0, mt: 0 });
  expect(errors).toEqual([]);
});

test('cada nave tem os 6 ramos e a Doca 7; a classe decide os níveis', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(() => {
    const o = {};
    for (const id of Object.keys(TF.SHIPS)) {
      // níveis da peça somados às evoluções dela (porao + porao2)
      const t = TF.SHIPS[id].tree, f = k => t.flatMap(b => b.nodes).find(n => n.id === k), tot = k => { let n = f(k), s = 0; while (n) { s += n.max || 1; n = n.evN && f(n.evN); } return s; };
      o[id] = { br: t.map(b => b.b).join(), porao: tot('porao'), escudo: tot('escudo'), ids: new Set(t.flatMap(b => b.nodes.map(n => n.id))).size === t.flatMap(b => b.nodes).length };
    }
    return o;
  });
  for (const id in r) {
    expect(r[id].br).toBe('Ferramenta,Fluxo,Reboque,Casco,Motor,Prospecção,Doca 7');
    expect(r[id].ids).toBe(true);
  }
  expect(r.cargueiro.porao).toBe(6);
  expect(r.vespa.porao).toBe(2);
  expect(r.vespa.escudo).toBe(5);
  expect(r.mula.escudo).toBe(1);
});
