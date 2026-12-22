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

// Posto 2 no meio do trecho 2, sem pagar: abre as encomendas entre estações.
const post2 = page => page.evaluate(() => { const B = TF.BT; B.docks.push({ x: Math.round(1.5 * B.rw * TF.BS), y: Math.round(B.ny * TF.BS / 2), r: 120, n: 'Posto 2' }); TF.S.r.encXP = 0; });

test('encomenda: só abre com um posto em outro trecho', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await toDock(page);
  expect(await page.evaluate(() => TF.encOf(0).length)).toBe(0);
  expect(await page.evaluate(() => document.querySelector('#dkEnc').textContent.includes('Construa um posto'))).toBe(true);
  await post2(page);
  const r = await page.evaluate(() => ({ n: TF.encOf(0).length, e: TF.encGen(0, 0, 0), same: JSON.stringify(TF.encGen(0, 0, 0)) === JSON.stringify(TF.encGen(0, 0, 0)) }));
  expect(r.n).toBe(3);
  expect(r.e.o).toBe(0);
  expect(r.e.d).toBe(1);
  expect(['ice', 'iri', 'cry']).toContain(r.e.m);
  expect(r.e.q).toBeGreaterThan(0);
  expect(r.e.cr).toBeGreaterThan(0);
  expect(r.same).toBe(true);
  expect(errors).toEqual([]);
});

test('encomenda: carrega a caixa no cabo, não entrega na origem nem viaja, e paga no destino', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post2(page);
  await page.evaluate(() => TF.openDock());
  const e = await page.evaluate(() => TF.encOf(0)[0]);
  const q0 = await page.evaluate(m => TF.M.inv[m], e.m);
  await page.click('#dkEnc [data-v="0"]');
  const a = await page.evaluate(m => { const G = TF.G, b = G.hooked.find(h => h.pk); return { q: TF.M.inv[m], n: TF.BT.encA.length, pk: b ? b.pk : 0, rota: !!TF.encOf(0)[0].a, desistir: !!document.querySelector('#dkEnc [data-x]') }; }, e.m);
  expect(a.q).toBe(q0 - e.q);
  expect(a.n).toBe(1);
  expect(a.pk).toBeGreaterThan(0);
  expect(a.rota).toBe(true);
  expect(a.desistir).toBe(true);
  const o = await page.evaluate(() => { const cr = TF.M.cr, x = TF.G.ship.x; TF.deliver(); return { d: TF.M.cr - cr, hk: TF.G.hooked.filter(h => h.pk).length, tr: TF.travelTo(TF.BT.docks[1]), moved: TF.G.ship.x !== x }; });
  expect(o.d).toBe(0);
  expect(o.hk).toBe(1);
  expect(o.tr).toBe(false);
  expect(o.moved).toBe(false);
  const r = await page.evaluate(() => {
    const G = TF.G, d = TF.BT.docks[1], s = G.ship, cr = TF.M.cr, trip = JSON.stringify(G.trip);
    s.x = d.x; s.y = d.y; for (const h of G.hooked) { h.x = d.x + 60; h.y = d.y; } TF.C.dock = d; TF.deliver();
    return { d: TF.M.cr - cr, trip: JSON.stringify(G.trip) === trip, hk: G.hooked.length, n: TF.BT.encA.length, w: TF.encOf(0)[0].w, o: TF.BT.st.o.encomenda.cr, box: G.bodies.some(b => b.pk) };
  });
  expect(r.d).toBe(e.cr);
  expect(r.trip).toBe(true);
  expect(r.hk).toBe(0);
  expect(r.n).toBe(0);
  expect(r.w).toBeGreaterThan(0);
  expect(r.o).toBe(e.cr);
  expect(r.box).toBe(false);
  expect(errors).toEqual([]);
});

test('encomenda sem estoque: nada muda', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await toDock(page);
  await post2(page);
  const r = await page.evaluate(() => { Object.assign(TF.M.inv, { ice: 0, iri: 0, cry: 0 }); const cr = TF.M.cr; return { ok: TF.encTake(0, 0), d: TF.M.cr - cr, n: (TF.BT.encA || []).length, box: TF.G.bodies.some(b => b.pk) }; });
  expect(r).toEqual({ ok: null, d: 0, n: 0, box: false });
});

test('encomenda: a caixa trinca e paga menos, mas não se parte', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post2(page);
  const r = await page.evaluate(() => {
    const G = TF.G, a = TF.encTake(0, 0), b = G.bodies.find(b => b.pk === a.id); G.insure = 0;
    for (let k = 0; k < TF.S.r.crackMax + 2; k++) { b.cc = 0; TF.crack(b); }
    const d = TF.BT.docks[1], cr = TF.M.cr; G.ship.x = d.x; G.ship.y = d.y; TF.C.dock = d; TF.deliver();
    return { c: b.cracks, max: TF.S.r.crackMax, d: TF.M.cr - cr, cr: a.cr, k: Math.pow(1 - TF.S.r.crackLoss / 100, b.cracks) };
  });
  expect(r.c).toBe(r.max - 1);
  expect(r.d).toBe(Math.max(5, Math.round(r.cr * r.k / 5) * 5));
  expect(r.d).toBeLessThan(r.cr);
});

test('encomenda: o save do bloco guarda a caixa; desistir a tira de lá e devolve o minério', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post2(page);
  const r = await page.evaluate(() => {
    const G = TF.G, a = TF.encTake(0, 0), b = G.bodies.find(b => b.pk === a.id), q0 = TF.M.inv[a.m], o = TF.chPack(b), u = TF.chUnpack(o);
    TF.release(); G.bodies.splice(G.bodies.indexOf(b), 1); const k = '9,0'; TF.BT.ch[k] = (TF.BT.ch[k] || []).concat([o]);
    const x = TF.encDrop(a.id);
    return { pk: o.pk === a.id && u.pk === a.id, q: TF.M.inv[a.m] - q0, qa: a.q, inCh: TF.BT.ch[k].some(o => o.pk), n: TF.BT.encA.length, w: TF.encOf(0)[0].w > 0, ok: !!x };
  });
  expect(r.pk).toBe(true);
  expect(r.q).toBe(r.qa);
  expect(r.inCh).toBe(false);
  expect(r.n).toBe(0);
  expect(r.w).toBe(true);
  expect(r.ok).toBe(true);
});

// Posto 8, no último trecho (sempre com piratas pela escada), e só o modificador x ligado, com chance de 100%.
const post8 = (page, x) => page.evaluate(x => {
  const B = TF.BT; B.docks.push({ x: Math.round(7.5 * B.rw * TF.BS), y: Math.round(B.ny * TF.BS / 2), r: 120, n: 'Posto 8' });
  TF.S.r.encXP = 100; for (const k in TF.ENX) TF.S.f[TF.ENX[k].f] = k === x;
}, x);
// Leva a nave à estação do destino e entrega o que está no cabo; devolve os créditos ganhos.
const atDest = page => page.evaluate(() => { const G = TF.G, d = TF.BT.docks[1], cr = TF.M.cr; G.ship.x = d.x; G.ship.y = d.y; TF.C.dock = d; TF.deliver(); return TF.M.cr - cr; });

test('encomenda com modificador: sai pela semente, só entre os ligados, e paga mais', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await post8(page, 'fra');
  const r = await page.evaluate(() => {
    const S = TF.S, out = {}; S.r.encXP = 0; const e0 = TF.encGen(0, 0, 0); S.r.encXP = 100;
    for (const x in TF.ENX) { for (const k in TF.ENX) S.f[TF.ENX[k].f] = k === x; const e = TF.encGen(0, 0, 0); out[x] = { x: e.x, more: e.cr > e0.cr, same: JSON.stringify(e) === JSON.stringify(TF.encGen(0, 0, 0)), ax: e.ax }; }
    const v = out.vis, d = TF.BT.docks, far = Math.min(...d.map(q => Math.abs(q.x - v.ax)));
    for (const k in TF.ENX) S.f[TF.ENX[k].f] = false;
    return { out, none: e0.x === undefined, off: TF.encGen(0, 0, 0).x === undefined, per: TF.regAt(v.ax).per, far };
  });
  for (const x of ['urg', 'fra', 'vis', 'pes']) { expect(r.out[x].x).toBe(x); expect(r.out[x].same).toBe(true); }
  for (const x of ['fra', 'vis', 'pes']) expect(r.out[x].more).toBe(true);
  expect(r.none).toBe(true);
  expect(r.off).toBe(true);
  expect(r.per).toBeGreaterThan(0);
  expect(r.far).toBeGreaterThan(1500);
});

test('encomenda urgente: o bônus cai com o tempo de voo até zerar', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post8(page, 'urg');
  await page.evaluate(() => TF.openDock());
  const txt = await page.evaluate(() => document.querySelector('#dkEnc').textContent);
  expect(txt.includes('Urgente: +60% na saída, caindo a zero em 7 min de voo')).toBe(true);
  expect(txt.includes('undefined')).toBe(false);
  const a = await page.evaluate(() => TF.encTake(0, 0));
  await page.evaluate(() => TF.openDock());
  const rota = await page.evaluate(() => document.querySelector('#dkEnc').textContent);
  expect(rota.includes('Urgente: +60% se entregar agora')).toBe(true);
  expect(rota.includes('Posto 8')).toBe(true);
  expect(a.x).toBe('urg');
  expect(await atDest(page)).toBe(Math.max(5, Math.round(a.cr * (1 + 0.6) / 5) * 5));
  const b = await page.evaluate(() => { const b = TF.encTake(0, 1); TF.BT.st.t[0] = (TF.BT.st.t[0] || 0) + b.ut / 2; return { b, k: TF.encUrgK(b) }; });
  expect(b.k).toBeCloseTo(0.3, 2);
  await page.evaluate(() => { TF.BT.st.t[0] += 1e4; });
  expect(await atDest(page)).toBe(b.b.cr);
});

test('encomenda frágil: cada trinca tira mais do frete', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post8(page, 'fra');
  const a = await page.evaluate(() => { const a = TF.encTake(0, 0), b = TF.G.bodies.find(b => b.pk === a.id); TF.G.insure = 0; b.cc = 0; TF.crack(b); return a; });
  expect(a.x).toBe('fra');
  expect(await atDest(page)).toBe(Math.max(5, Math.round(a.cr * 0.75 / 5) * 5));
});

test('encomenda pesada: caixa maior no cabo, mantida no save do bloco', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post8(page, 'pes');
  const r = await page.evaluate(() => {
    const a = TF.encTake(0, 0), b = TF.G.bodies.find(b => b.pk === a.id), n = TF.mkBox(0, 0, 0, 0, 0, 0), u = TF.chUnpack(TF.chPack(b));
    return { x: a.x, k: b.m / n.m, hk: b.hk, u: u.m / b.m, pk: u.pk === a.id };
  });
  expect(r.x).toBe('pes');
  expect(r.k).toBeCloseTo(2.5, 1);
  expect(r.hk).toBe(true);
  expect(r.u).toBeCloseTo(1, 1);
  expect(r.pk).toBe(true);
});

test('encomenda visada: a emboscada vem uma vez, ao passar do ponto marcado', async ({ page }) => {
  await boot(page);
  await startGame(page);
  await rich(page);
  await toDock(page);
  await post8(page, 'vis');
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, a = TF.encTake(0, 0); G.pending = null; TF.stepEnc(0, s); const before = !!G.pending;
    s.x = a.ax + 10; TF.stepEnc(0, s); const amb = !!(G.pending && G.pending.amb), n = G.pendingN;
    G.pending = null; TF.stepEnc(0, s);
    return { x: a.x, before, amb, n, mark: a.amb, again: !!G.pending };
  });
  expect(r.x).toBe('vis');
  expect(r.before).toBe(false);
  expect(r.amb).toBe(true);
  expect(r.n).toBeGreaterThan(1);
  expect(r.mark).toBe(1);
  expect(r.again).toBe(false);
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
