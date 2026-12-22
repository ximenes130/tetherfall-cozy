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

test('Oficina abre em toda nave e aba, e toda peça tem ícone', async ({ page }) => {
  const errors = await boot(page);
  const r = await page.evaluate(() => {
    const semIc = [], falhas = [];
    for (const id of Object.keys(TF.SHIPS)) {
      for (const t of TF.SHIPS[id].tree) for (const n of t.nodes) { const m = n.ic ? n : MI(n.mod || n.id); if (!m || !m.ic) semIc.push(`${id} ${n.id}`); }
      Object.assign(TF.M.s[id], { un: 1, lv: 10 });
      for (const t of TF.SHIPS[id].tree) {
        try { TF.openTree(id, t.b, 'hangar'); if (!document.querySelector('#treeBox .tile')) falhas.push(`${id} ${t.b}: vazio`); }
        catch (e) { falhas.push(`${id} ${t.b}: ${e.message}`); }
      }
    }
    return { semIc, falhas };
  });
  expect(r.semIc).toEqual([]);
  expect(r.falhas).toEqual([]);
  expect(errors).toEqual([]);
});

test('peças de ponta: uma no fim de cada ramo, nível 9 ou mais, e somem com a flag', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const o = {};
    for (const id of Object.keys(TF.SHIPS)) {
      const t = TF.SHIPS[id].tree, ns = t.flatMap(b => b.nodes);
      // o ramo Fluxo termina numa escolha 1 de 2, sem peça de ponta
      o[id] = t.filter(b => !b.fr && b.k !== 'flx').map(b => {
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

test('Fluxo: não liga sozinho na quebra, só pelo botão FLUXO com a barra cheia', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(sq => {
    const G = TF.G, P = G.P, d = TF.C.dock;
    G.flux = P.fluxN; G.missSince = 0;
    const b = TF.chUnpack({ v: sq, x: d.x + 300, y: d.y, a: 0, m: 'rock', r: 1 }); G.bodies.push(b); TF.shatter(b, false);
    const auto = G.fluxT, cheia = G.flux;
    G.flux = 1; const vazio = TF.fluxGo(), t0 = G.fluxT;
    G.flux = P.fluxN;
    return { auto, cheia, vazio, t0, slow: P.fluxSlow, n: P.fluxN };
  }, SQ(30));
  expect(r.auto).toBe(0);
  expect(r.cheia).toBe(r.n);
  expect(r.vazio).toBe(false);
  expect(r.t0).toBe(0);
  expect(r.slow).toBe(1);
  await page.waitForFunction(() => document.getElementById('bFlux').classList.contains('rdy'));
  await page.click('#bFlux');
  const s = await page.evaluate(() => ({ t: TF.G.fluxT, f: TF.G.flux, d: TF.G.P.fluxDur }));
  expect(s.t).toBeGreaterThan(s.d - 1);
  expect(s.f).toBe(0);
  await page.waitForFunction(() => document.getElementById('bFlux').classList.contains('act'));
  expect(errors).toEqual([]);
});

test('ramo Fluxo: em toda nave, 4 peças antes da escolha 1 de 2 entre Tempo lento e Sobrecarga', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const o = {};
    for (const id of Object.keys(TF.SHIPS)) { const b = TF.SHIPS[id].tree.find(t => t.k === 'flx'); o[id] = b ? b.nodes.map(n => n.id + (n.alt ? ':' + n.alt : '')).join() : ''; }
    const base = ['flx', 'flx', 'fdur', 'fdur', 'fmul', 'fres'], v = P => [P.fluxN, P.fluxDur, P.fluxMult, P.fluxSlow, P.fluxKeep];
    const sob = v(TF.shipP('pardal', base.concat('fsob'))), len = v(TF.shipP('pardal', base.concat('flen'))), zero = v(TF.shipP('pardal', []));
    TF.M.s.pardal.tree = base.concat('flen'); TF.openTree('pardal', 'Fluxo', 'hangar');
    const box = document.getElementById('treeBox'), tela = { sob: !!box.querySelector('[data-id="fsob"]'), ou: !!box.querySelector('.fork') };
    TF.S.f.fluxo = false; TF.openTree('pardal', 0, 'hangar');
    const sem = [...document.querySelectorAll('#treeTabs [data-tab]')].some(b => b.textContent.includes('Fluxo'));
    TF.S.f.fluxo = true;
    return { o, sob, len, zero, k: TF.S.r.fluxSlow / 100, tela, sem };
  });
  for (const id in r.o) expect(r.o[id], id).toBe('flx,fdur,fmul,fres,flen:fxF,fsob:fxF');
  expect(r.zero).toEqual([6, 6, 1.5, 1, 0]);
  expect(r.len).toEqual([4, 10, 1.75, r.k, 2]);
  expect(r.sob).toEqual([4, 5, 2.25, 1, 2]);
  expect(r.tela).toEqual({ sob: true, ou: true });
  expect(r.sem).toBe(false);
  expect(errors).toEqual([]);
});

test('Fluxo desligado nas configurações: sem botão FLUXO e sem ativação', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  await page.evaluate(() => { TF.S.f.fluxo = false; TF.G.flux = TF.G.P.fluxN; });
  await page.waitForFunction(() => document.getElementById('bFlux').classList.contains('off'));
  const r = await page.evaluate(() => ({ ok: TF.fluxGo(), t: TF.G.fluxT, vis: getComputedStyle(document.getElementById('bFlux')).display }));
  expect(r).toEqual({ ok: false, t: 0, vis: 'none' });
  expect(errors).toEqual([]);
});
