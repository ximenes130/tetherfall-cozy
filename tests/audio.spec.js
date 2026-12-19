const { test, expect } = require('@playwright/test');
const { boot, startGame, toDock } = require('./helpers');

// Os arquivos vêm de scripts/gerar-audio.mjs (npm run audio); o teste confere só o cabeçalho de cada um.
test('cada faixa e cada efeito existe como WAV 22.050 Hz mono 16 bit', async ({ page }) => {
  await boot(page);
  const bad = await page.evaluate(async () => {
    const head = async u => {
      const r = await fetch(u); if (!r.ok) return u + ': ' + r.status;
      const rd = r.body.getReader(); let b = new Uint8Array(0);
      while (b.length < 44) { const { value, done } = await rd.read(); if (done) break; const n = new Uint8Array(b.length + value.length); n.set(b); n.set(value, b.length); b = n; }
      rd.cancel(); const v = new DataView(b.buffer), s = (o, l) => String.fromCharCode(...b.slice(o, o + l));
      if (s(0, 4) !== 'RIFF' || s(8, 4) !== 'WAVE') return u + ': não é WAV';
      if (v.getUint16(22, true) !== 1 || v.getUint32(24, true) !== 22050 || v.getUint16(34, true) !== 16) return u + ': formato errado';
      return null;
    };
    const urls = [...Object.keys(TF.MUS).map(id => `audio/musica/${id}.wav`), ...Object.keys(TF.SFXL).map(id => `audio/sfx/${id}.wav`)];
    return (await Promise.all(urls.map(head))).filter(Boolean);
  });
  expect(bad).toEqual([]);
});

test('música: doca nos menus, bioma no voo, chuva e piratas no perigo', async ({ page }) => {
  const errors = await boot(page);
  expect(await page.evaluate(() => TF.musWant().id)).toBe('doca');
  await startGame(page);
  const r = await page.evaluate(() => {
    const G = TF.G, S = TF.S, fake = { flee: false, gone: false, toll: false }, sh = G.sh.on, pend = G.pending, o = {};
    G.sh.on = false; G.pending = null; const pir = G.pirates.splice(0);
    o.bio = TF.musWant().id; o.bk = G.sec.vis.bk;
    G.sh.on = true; o.chuva = TF.musWant().id;
    G.pirates.push(fake); o.ambos = TF.musWant().id;
    G.sh.on = false; o.pir = TF.musWant().id; G.pirates.pop();
    G.pending = [1]; o.aviso = TF.musWant().id; G.pending = null;
    G.pirates.push({ ...fake, toll: true }); o.cobrador = TF.musWant().id; G.pirates.pop();
    S.f.musPerigo = false; G.sh.on = true; const w = TF.musWant(); o.off = w.id; o.offLp = w.lp; S.f.musPerigo = true;
    G.sh.on = sh; G.pending = pend; G.pirates.push(...pir);
    return o;
  });
  expect(r.bio).toBe(r.bk);
  expect(r.chuva).toBe('chuva');
  expect(r.ambos).toBe('piratas');
  expect(r.pir).toBe('piratas');
  expect(r.aviso).toBe('piratas');
  expect(r.cobrador).toBe(r.bk);
  expect(r.off).toBe(r.bk);
  expect(r.offLp).toBe(1800);
  await toDock(page);
  expect(await page.evaluate(() => TF.musWant().id)).toBe('doca');
  expect(errors).toEqual([]);
});

test('música: histerese ao trocar de trecho e ao sair do perigo; pausa abafa', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const A = TF.AUD, G = TF.G, cur = A.cur, sh = G.sh.on, pend = G.pending, pir = G.pirates.splice(0), o = {};
    G.sh.on = false; G.pending = null;
    A.cur = { id: 'doca' }; o.daDoca = TF.musWant().hold;
    A.cur = { id: G.sec.vis.bk === 'gelo' ? 'vazio' : 'gelo' }; o.outroBioma = TF.musWant().hold;
    A.cur = { id: 'piratas' }; o.fimPerigo = TF.musWant().hold;
    G.sh.on = true; A.cur = { id: G.sec.vis.bk }; o.entraPerigo = TF.musWant(); G.sh.on = false;
    A.cur = cur; G.sh.on = sh; G.pending = pend; G.pirates.push(...pir);
    return o;
  });
  expect(r.daDoca).toBe(0);
  expect(r.outroBioma).toBe(2);
  expect(r.fimPerigo).toBe(4);
  expect(r.entraPerigo.hold).toBe(0);
  expect(r.entraPerigo.fade).toBe(1.5);
  await page.evaluate(() => { TF.AUD.want = null; TF.musSync(0.5); TF.musSync(0.7); });
  expect(await page.evaluate(() => TF.AUD.since)).toBeGreaterThan(0.6);
  await page.click('#bPause');
  const p = await page.evaluate(() => TF.musWant());
  expect(p.lp).toBe(600);
  expect(p.vol).toBe(0.4);
  expect(errors).toEqual([]);
});

test('efeitos: som desligado não toca; nenhum id quebra o jogo', async ({ page }) => {
  const errors = await boot(page);
  await startGame(page);
  const r = await page.evaluate(() => {
    const S = TF.S; S.sound = false; const off = Object.keys(TF.SFXL).map(id => TF.sfx(id));
    S.sound = true; for (const id of Object.keys(TF.SFXL)) TF.sfx(id, { rate: 1.1, v: 0.5 });
    return off.filter(Boolean).length;
  });
  expect(r).toBe(0);
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});
