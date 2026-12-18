// Utilitários dos testes. O jogo expõe ganchos em window.TF (estado G, progresso M, ajustes S, geradores etc.).

const BIOMAS = ['gelo', 'nebulosa', 'ferro', 'cemiterio', 'gigante', 'vazio', 'ions'];

// Carrega o jogo sem fontes externas e devolve a lista de erros de página.
async function boot(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto('/index.html');
  await page.waitForFunction(() => window.TF && window.TF.GEN);
  return errors;
}

// Começa (ou continua) o jogo pela tela inicial e fecha o briefing.
async function startGame(page) {
  await page.click('#bPlay');
  await page.waitForFunction(() => TF.G && TF.G.sec && TF.mode === 'play');
  await page.evaluate(() => { document.getElementById('brief').classList.remove('show'); });
}

// Para a nave na doca e ancora: abre o menu da doca.
async function toDock(page) {
  await page.evaluate(() => { const s = TF.G.ship, d = TF.C.dock; s.x = d.x; s.y = d.y; s.vx = s.vy = 0; TF.G.inDock = true; TF.anchor(); });
  await page.waitForFunction(() => TF.mode === 'dock');
}

// Dá recursos de teste: créditos e minérios de sobra.
async function rich(page) {
  await page.evaluate(() => { TF.M.cr = 100000; Object.assign(TF.M.inv, { ice: 9999, iri: 9999, cry: 9999, suc: 9999 }); });
}

// Troca o setor desenhado pelo de uma semente (bioma, céu, astro), sem mexer no cinturão.
async function showSector(page, seed) {
  await page.evaluate(s => { TF.G.sec = TF.mkSector(s); TF.G.secLock = true; }, seed);
}

// Primeira semente encontrada para cada bioma.
async function biomeSeeds(page) {
  return page.evaluate(B => {
    const o = {};
    for (let i = 0; i < 2000 && Object.keys(o).length < B.length; i++) {
      const s = 'bio' + i, k = TF.mkSector(s).vis.bk;
      if (!o[k]) o[k] = s;
    }
    return o;
  }, BIOMAS);
}

// Quadros por segundo medidos com requestAnimationFrame.
async function fps(page, ms = 1500) {
  return page.evaluate(ms => new Promise(r => {
    let n = 0; const t0 = performance.now();
    const f = () => { n++; performance.now() - t0 < ms ? requestAnimationFrame(f) : r(Math.round(n * 1000 / ms)); };
    requestAnimationFrame(f);
  }), ms);
}

module.exports = { BIOMAS, boot, startGame, toDock, rich, showSector, biomeSeeds, fps };
