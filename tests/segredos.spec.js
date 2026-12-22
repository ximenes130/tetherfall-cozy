const { test, expect } = require('@playwright/test');
const { boot, startGame } = require('./helpers');

// Segredos do cinturão (docs/segredos.md): sorteio pela semente, corpos nos blocos, recompensas e armadilhas.

// Troca a semente até achar um segredo do tipo k e o guarda em window.__sg (cada teste começa com o jogo novo).
const find = (page, k) => page.evaluate(k => {
  const BT = TF.BT;
  for (let s = 0; s < 500; s++) {
    BT.seed = 'sg' + s; TF.REG.length = 0;
    for (let i = 0; i < TF.regN(); i++) { const o = TF.sgOf(i).find(q => q.k === k); if (o) { window.__sg = o; return o; } }
  }
  return null;
}, k);

// Leva a nave para longe da doca (senão a carga presa é entregue no quadro seguinte) e põe o corpo do segredo ao lado, preso ao cabo se hk.
const near = (page, hk) => page.evaluate(hk => {
  const G = TF.G, s = G.ship, b = TF.sgBody(window.__sg);
  s.x = TF.C.dock.x + 3000; s.y = TF.C.dock.y; s.vx = s.vy = 0; G.inDock = false;
  b.x = s.x + 60; b.y = s.y; b.vx = b.vy = 0; G.bodies.push(b);
  if (hk) { b.hk = true; G.hooked.push(b); TF.sgHook(b); }
  window.__b = b; return b.id;
}, hk);

// Quebra o corpo do segredo e conta só os pedaços novos do material dado. Com massa abaixo de 8 a rocha não solta
// fragmentos comuns nem veio (sorteados com Math.random e de material pela riqueza), então sobram só os pedaços do segredo.
const quebra = (page, mat) => page.evaluate(mat => {
  const G = TF.G, b = window.__b, antes = new Set(G.bodies); b.m = 5; TF.shatter(b, false);
  return { R: b.R, n: G.bodies.filter(q => !antes.has(q) && q.mat === mat && q.rev).length };
}, mat);


test('sorteio: mesma semente, mesmos segredos; o primeiro trecho não tem nenhum e os distantes têm mais', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, all = () => { TF.REG.length = 0; return JSON.stringify(Array.from({ length: TF.regN() }, (_, i) => TF.sgOf(i))); };
    BT.seed = 'segredos-a'; const a = all(), b = all();
    let near = 0, far = 0, first = 0;
    for (let s = 0; s < 10; s++) { BT.seed = 'segredos' + s; TF.REG.length = 0; first += TF.sgOf(0).length; near += TF.sgOf(1).length; far += TF.sgOf(TF.regN() - 1).length; }
    return { same: a === b, n: JSON.parse(a).flat().length, first, near, far };
  });
  expect(r.same).toBe(true);
  expect(r.n).toBeGreaterThan(10);
  expect(r.first).toBe(0);
  expect(r.far).toBeGreaterThan(r.near);
});

test('bloco: o segredo entra só no bloco dele e não muda os corpos da semente', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const o = await find(page, 'geodo');
  expect(o).not.toBeNull();
  const r = await page.evaluate(() => {
    const o = window.__sg, cx = Math.floor(o.x / TF.BS), cy = Math.floor(o.y / TF.BS);
    const sig = L => L.filter(b => !b.sg).map(b => [b.mat, b.v.length].join(':')).join('|');
    const g = TF.chGen(cx, cy), m = TF.chMake(cx, cy);
    TF.S.f.segredos = false; const off = TF.chMake(cx, cy); TF.S.f.segredos = true;
    return { gen: sig(g), make: sig(m), has: m.filter(b => b.sg === o.id).length, n: m.length - g.length, off: off.some(b => b.sg) };
  });
  expect(r.make).toBe(r.gen);
  expect(r.has).toBe(1);
  expect(r.n).toBe(1);
  expect(r.off).toBe(false);
});

test('save compacto guarda o segredo, e a nave abandonada continua inquebrável', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'nave')).not.toBeNull();
  const r = await page.evaluate(() => { const b = TF.chUnpack(TF.chPack(TF.sgBody(window.__sg))); return { sg: b.sg, id: window.__sg.id, hp: b.hp, mat: b.mat }; });
  expect(r.sg).toBe(r.id);
  expect(r.hp).toBe(1e9);
  expect(r.mat).toBe('wreck');
});

test('geodo: quebrar no lugar solta um núcleo de cristal', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'geodo')).not.toBeNull();
  await near(page, false);
  const r = await page.evaluate(() => {
    const G = TF.G, o = window.__sg, b = window.__b; TF.shatter(b, false);
    const cry = G.bodies.filter(q => q.mat === 'cry' && q.rev && Math.hypot(q.x - b.x, q.y - b.y) < 5);
    return { cry: cry.length, m: cry[0] && cry[0].m, exp: 12 + 2 * o.i, st: TF.BT.sg[o.id] };
  });
  expect(r.cry).toBe(1);
  expect(Math.abs(r.m - r.exp)).toBeLessThan(r.exp * 0.45);
  expect(r.st).toEqual({ f: 1, d: 1 });
});

test('contêiner falso: solto a tempo desarma e rende sucata; preso, explode sem tocar no estoque', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'falso')).not.toBeNull();
  await near(page, true);
  const a = await page.evaluate(() => {
    const G = TF.G, M = TF.M, o = window.__sg, b = window.__b, h0 = G.ship.hull, s0 = M.inv.suc || 0, fuse = b.fuse;
    TF.release();
    return { fuse, hull: G.ship.hull - h0, suc: (M.inv.suc || 0) - s0, exp: 5 + 2 * o.i, gone: !G.bodies.includes(b), d: TF.BT.sg[o.id].d };
  });
  expect(a.fuse).toBeGreaterThan(2.5);
  expect(a.hull).toBe(0);
  expect(a.suc).toBe(a.exp);
  expect(a.gone).toBe(true);
  expect(a.d).toBe(1);
  await near(page, true);
  const b = await page.evaluate(() => {
    const G = TF.G, M = TF.M, b = window.__b; G.shield = 0; const h0 = G.ship.hull, w0 = JSON.stringify({ cr: M.cr, inv: M.inv });
    TF.stepSecrets(1, G.ship); const mid = G.bodies.includes(b);
    TF.stepSecrets(2.1, G.ship);
    return { mid, gone: !G.bodies.includes(b), hooked: G.hooked.includes(b), hull: G.ship.hull - h0, same: w0 === JSON.stringify({ cr: M.cr, inv: M.inv }) };
  });
  expect(b.mid).toBe(true);
  expect(b.gone).toBe(true);
  expect(b.hooked).toBe(false);
  expect(b.hull).toBeLessThan(0);
  expect(b.same).toBe(true);
});

test('rocha instável: no cabo conta 6 s e explode; quebrada no lugar solta irídio', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'instavel')).not.toBeNull();
  await near(page, true);
  const a = await page.evaluate(() => { const G = TF.G, b = window.__b, f = b.fuse; TF.stepSecrets(6.1, G.ship); return { f, gone: !G.bodies.includes(b) }; });
  expect(a.f).toBeGreaterThan(5.5);
  expect(a.gone).toBe(true);
  await near(page, false);
  const b = await page.evaluate(() => { const G = TF.G, b = window.__b; TF.shatter(b, false); return G.bodies.filter(q => q.mat === 'iri' && q.rev && Math.hypot(q.x - b.x, q.y - b.y) < 5).length; });
  expect(b).toBe(1);
});

test('constelação: acender as quatro boias abre um contêiner', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'boias')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg, n = [];
    for (const [x, y] of o.pt) { s.x = x; s.y = y; s.vx = s.vy = 0; TF.stepSecrets(0.016, s); n.push(TF.BT.sg[o.id].n); }
    return { n, d: TF.BT.sg[o.id].d, seq: !!G.luckSeq && G.luckSeq.box };
  });
  expect(r.n[3]).toBe(15);
  expect(r.d).toBe(1);
  expect(r.seq).toBe(true);
});

test('fonte termal: devagar dentro dela, a nave reabastece', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'termal')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg; s.x = o.x; s.y = o.y; s.vx = s.vy = 0; s.fuel = 10;
    TF.stepSecrets(1, s); return { fuel: s.fuel, f: TF.BT.sg[o.id].f };
  });
  expect(r.fuel).toBeGreaterThan(35);
  expect(r.f).toBe(1);
});

test('sinal falso: chegar perto arma uma emboscada que paga em dobro', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'isca')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg; s.x = o.x + 100; s.y = o.y; G.pending = null;
    TF.stepSecrets(0.016, s); const amb = G.pending && G.pending.amb;
    TF.spawnWave(); const all = G.pirates.length > 0 && G.pirates.every(p => p.amb);
    G.pirates.length = 0;
    return { amb, all, d: TF.BT.sg[o.id].d };
  });
  expect(r.amb).toBe(true);
  expect(r.all).toBe(true);
  expect(r.d).toBe(1);
});

test('fenda: leva a nave longe, a um bloco ainda não visitado', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'fenda')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg; s.x = o.x + 20; s.y = o.y; s.vx = s.vy = 0;
    const seen = new Set(Object.keys(TF.BT.p));
    TF.stepSecrets(0.016, s);
    const k = Math.floor(s.x / TF.BS) + ',' + Math.floor(s.y / TF.BS);
    return { far: Math.hypot(s.x - o.x, s.y - o.y), fresh: !seen.has(k), d: TF.BT.sg[o.id].d };
  });
  expect(r.far).toBeGreaterThan(1000);
  expect(r.fresh).toBe(true);
  expect(r.d).toBe(1);
});

test('nave abandonada na doca: sucata, créditos e uma carta com os segredos de outro trecho', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'nave')).not.toBeNull();
  await near(page, true);
  const r = await page.evaluate(() => {
    const M = TF.M, o = window.__sg, b = window.__b, s0 = M.inv.suc || 0, c0 = M.cr;
    TF.sgIn(b);
    return { suc: (M.inv.suc || 0) - s0, cr: M.cr - c0, i: o.i, cartas: Object.keys(TF.BT.sgC || {}).length, legend: TF.sgTxt(+Object.keys(TF.BT.sgC)[0], false) };
  });
  expect(r.suc).toBe(15 + 4 * r.i);
  expect(r.cr).toBeGreaterThan(0);
  expect(r.cartas).toBe(1);
  expect(r.legend).toContain('carta');
});

test('diário: achar todos os segredos de um trecho paga uma vez e põe o selo', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, M = TF.M; BT.seed = 'diario'; TF.REG.length = 0;
    const i = 3, L = TF.sgOf(i), c0 = M.cr;
    L.forEach(o => TF.sgFound(o));
    const c1 = M.cr; L.forEach(o => TF.sgFound(o));
    return { n: L.length, got: c1 - c0, again: M.cr - c1, sel: !!BT.sgM[i], txt: TF.sgTxt(i, true) };
  });
  expect(r.n).toBeGreaterThan(0);
  expect(r.got).toBe(400);
  expect(r.again).toBe(0);
  expect(r.sel).toBe(true);
  expect(r.txt).toContain(`segredos ${r.n} de ${r.n} ★`);
});

// Fase 4: segundo lote de segredos, Detector de anomalias e Varredura longa nível 3.

test('segundo lote: não muda os segredos do primeiro', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const BT = TF.BT, S = TF.S, all = () => { TF.REG.length = 0; return Array.from({ length: TF.regN() }, (_, i) => TF.sgOf(i)); };
    BT.seed = 'lote'; S.r.sgN2 = 0; const a = all(); S.r.sgN2 = 1; const b = all();
    const novos = ['eco', 'cometa', 'minas', 'colosso', 'nuvem', 'parasita'];
    return { prefix: a.every((L, i) => JSON.stringify(L) === JSON.stringify(b[i].slice(0, L.length))), novosA: a.flat().some(o => novos.includes(o.k)), mais: b.flat().length > a.flat().length };
  });
  expect(r.prefix).toBe(true);
  expect(r.novosA).toBe(false);
  expect(r.mais).toBe(true);
});

test('cometa: quebrado solta três pedaços de gelo; inteiro na doca rende gelo', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'cometa')).not.toBeNull();
  await near(page, false);
  expect((await quebra(page, 'ice')).n).toBe(3);
  await page.evaluate(() => { delete TF.BT.sg[window.__sg.id]; });
  await near(page, true);
  const b = await page.evaluate(() => { const M = TF.M, i0 = M.inv.ice || 0; TF.sgIn(window.__b); return { ice: (M.inv.ice || 0) - i0, exp: 20 + 5 * window.__sg.i }; });
  expect(b.ice).toBe(b.exp);
});

test('colosso: quebrado solta quatro pedaços de irídio', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'colosso')).not.toBeNull();
  await near(page, false);
  const r = await quebra(page, 'iri');
  expect(r.R).toBeGreaterThan(100);
  expect(r.n).toBe(4);
});

test('parasita: enganchar dobra o gasto de combustível até ancorar', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'parasita')).not.toBeNull();
  await near(page, true);
  const r = await page.evaluate(() => {
    const G = TF.G, k = G.fuelK, d = TF.BT.sg[window.__sg.id].d;
    TF.release(); const s = G.ship; s.x = TF.C.dock.x; s.y = TF.C.dock.y; s.vx = s.vy = 0; G.inDock = true; TF.anchor();
    return { k, d, after: G.fuelK };
  });
  expect(r.k).toBe(2);
  expect(r.d).toBe(1);
  expect(r.after).toBe(1);
});

test('campo minado: cada mina explode uma vez ao chegar perto', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'minas')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg; G.shield = 0; s.hullMax = s.hull = 1e6;
    const [x, y] = o.pt[0]; s.x = x; s.y = y; s.vx = s.vy = 0; const h0 = s.hull;
    TF.stepSecrets(0.016, s); const h1 = s.hull; TF.stepSecrets(0.016, s);
    for (const [px, py] of o.pt) { s.x = px; s.y = py; TF.stepSecrets(0.016, s); }
    return { first: h0 - h1, again: h1 - s.hull, n: o.pt.length, bits: TF.BT.sg[o.id].n, d: TF.BT.sg[o.id].d };
  });
  expect(r.first).toBeGreaterThan(0);
  expect(r.bits).toBe((1 << r.n) - 1);
  expect(r.d).toBe(1);
});

test('nuvem corrosiva: dentro tira casco e deixa um contêiner no centro', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'nuvem')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg; G.shield = 0; s.x = o.x + 100; s.y = o.y; s.vx = s.vy = 0; const h0 = s.hull;
    TF.stepSecrets(1, s); TF.stepSecrets(1, s);
    return { dano: h0 - s.hull, box: G.bodies.filter(b => b.mat === 'box' && Math.hypot(b.x - o.x, b.y - o.y) < 50).length, f: TF.BT.sg[o.id].f };
  });
  expect(r.dano).toBeGreaterThan(5);
  expect(r.box).toBe(1);
  expect(r.f).toBe(1);
});

test('eco fantasma: parece contêiner no radar; o Detector nível 2 o desmascara; de perto some', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'eco')).not.toBeNull();
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, o = window.__sg, P = G.P; s.x = o.x + 600; s.y = o.y;
    const mk = () => TF.sgMarks(s, 2000).filter(m => m.x === o.x && m.y === o.y);
    P.mapB = 0; P.det = 0; const none = mk().length; P.mapB = 1; const fake = mk()[0]; P.det = 2; const real = mk()[0];
    s.x = o.x + 50; TF.stepSecrets(0.016, s);
    return { none, fake: fake && fake.box, real: real && real.box, d: TF.BT.sg[o.id].d, after: mk().length };
  });
  expect(r.none).toBe(0);
  expect(r.fake).toBe(true);
  expect(r.real).toBe(false);
  expect(r.d).toBe(1);
  expect(r.after).toBe(0);
});

test('Detector: nível 1 marca segredos por perto; nível 2 pinta as armadilhas de vermelho', async ({ page }) => {
  await boot(page);
  await startGame(page);
  expect(await find(page, 'falso')).not.toBeNull();
  await near(page, false);
  const r = await page.evaluate(() => {
    const G = TF.G, s = G.ship, b = window.__b, P = G.P, at = () => TF.sgMarks(s, 2000).find(m => m.x === b.x && m.y === b.y);
    const of = TF.OF.find(o => o.id === 'detector'), Q = {}; of.f(Q, 2);
    P.det = 0; const zero = !!at(); P.det = 1; const one = at(); P.det = 2; const two = at();
    return { req: of.req, max: of.max, q: Q.det, zero, one: one && one.c, two: two && two.c };
  });
  expect(r.req).toBe('radar');
  expect(r.max).toBe(2);
  expect(r.q).toBe(2);
  expect(r.zero).toBe(false);
  expect(r.one).toBe('#fff3c4');
  expect(r.two).toBe('#ff5a4f');
});

test('Varredura longa: a Vespa compra até o nível 3', async ({ page }) => {
  await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => { const n = TF.SHIPS.vespa.tree.flatMap(t => t.nodes).find(q => q.id === 'varre'); return n && { max: n.max, info: n.info(3) }; });
  expect(r.max).toBe(3);
  expect(r.info).toContain('segredos');
});
