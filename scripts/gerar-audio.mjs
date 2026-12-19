// Gera a trilha lo-fi e os efeitos sonoros em WAV (22.050 Hz, mono, 16 bit) por síntese procedural.
// Uso: node scripts/gerar-audio.mjs [--so <id>] [--verificar] [--out <pasta>]
// Saída: <pasta>/musica/<id>.wav, <pasta>/sfx/<id>.wav e <pasta>/index.html (página para ouvir).
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SR, rng, filt, fade, toPeak, peak, rms, todb } from './audio/dsp.mjs';
import { writeWav, readWav } from './audio/wav.mjs';
import { FAIXAS } from './audio/faixas.mjs';
import { SFX, SFX_LP } from './audio/efeitos.mjs';
import { compor } from './audio/compor.mjs';

const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] ?? true; };
const OUT = arg('--out') || 'audio', SO = arg('--so'), VER = process.argv.includes('--verificar');
const dMus = join(OUT, 'musica'), dSfx = join(OUT, 'sfx');
const loopLen = T => Math.round(T.bars * 4 * 60 / T.bpm * SR);

function gerar() {
  mkdirSync(dMus, { recursive: true }); mkdirSync(dSfx, { recursive: true });
  for (const id in SFX) {
    if (SO && SO !== id) continue;
    const x = SFX[id](rng('sfx|' + id));
    filt(x, 'lp', SFX_LP); fade(x, 0.002, 0.015); toPeak(x, -6);
    writeWav(join(dSfx, id + '.wav'), x);
  }
  for (const T of FAIXAS) {
    if (SO && SO !== T.id) continue;
    const t0 = Date.now(), x = compor(T);
    writeWav(join(dMus, T.id + '.wav'), x);
    console.log(`  ${T.id}: ${(x.length / SR).toFixed(1)} s em ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  writeFileSync(join(OUT, 'index.html'), pagina());
}

// Página de escuta: faixas em loop e botões para tocar cada efeito por cima.
function pagina() {
  const mus = FAIXAS.map(T => `<div class="f"><b>${T.id}</b> <small>${T.tonic} ${T.mode} · ${T.bpm} BPM · ${T.bars} compassos</small><br><audio controls loop preload="none" src="musica/${T.id}.wav"></audio></div>`).join('\n');
  const sfx = Object.keys(SFX).map(id => `<button onclick="new Audio('sfx/${id}.wav').play()">${id}</button>`).join('\n');
  return `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tetherfall Cozy: áudio</title>
<style>body{font:14px system-ui;background:#141018;color:#eee;margin:24px;max-width:900px}.f{margin:10px 0}audio{width:100%}button{margin:3px;padding:6px 10px;background:#2a2333;color:#eee;border:1px solid #554466;border-radius:6px;cursor:pointer}small{color:#aaa}</style>
<h1>Trilha lo-fi e efeitos</h1><p>Gerado por <code>scripts/gerar-audio.mjs</code>. Toque uma faixa e dispare efeitos por cima para conferir afinação e volume.</p>
<h2>Música</h2>${mus}<h2>Efeitos</h2>${sfx}</html>`;
}

// Confere formato, nível, duração e emenda do loop.
function verificar() {
  let ok = true; const err = m => { ok = false; console.error('ERRO ' + m); };
  const chk = (f, kind, T) => {
    if (!existsSync(f)) return err(f + ' não existe');
    const w = readWav(f), p = todb(peak(w.x));
    if (w.fmt !== 1 || w.ch !== 1 || w.sr !== SR || w.bits !== 16) err(`${f}: formato ${w.sr} Hz, ${w.ch} canais, ${w.bits} bit`);
    if (kind === 'mus') {
      if (p > -2.9) err(`${f}: pico ${p.toFixed(1)} dBFS (máximo −3)`);
      if (Math.abs(w.x.length - loopLen(T)) > 1) err(`${f}: ${w.x.length} amostras, esperado ${loopLen(T)}`);
      const d = []; for (let i = 1; i < w.x.length; i++) d.push(Math.abs(w.x[i] - w.x[i - 1])); d.sort((a, b) => a - b);
      const p99 = d[Math.floor(d.length * 0.99)], jump = Math.abs(w.x[0] - w.x.at(-1));
      if (jump > p99) err(`${f}: emenda do loop salta ${jump.toFixed(4)} (p99 das vizinhas ${p99.toFixed(4)})`);
      console.log(`  ${T.id.padEnd(10)} ${(w.x.length / SR).toFixed(1).padStart(6)} s  pico ${p.toFixed(1)} dBFS  RMS ${todb(rms(w.x)).toFixed(1)} dBFS  emenda ${jump.toFixed(4)} (p99 ${p99.toFixed(4)})  ${(w.bytes / 1048576).toFixed(1)} MB`);
    } else if (p > -5.9) err(`${f}: pico ${p.toFixed(1)} dBFS (máximo −6)`);
    return w.bytes;
  };
  let total = 0;
  for (const T of FAIXAS) total += chk(join(dMus, T.id + '.wav'), 'mus', T) || 0;
  let sfx = 0; for (const id in SFX) sfx += chk(join(dSfx, id + '.wav'), 'sfx') || 0;
  console.log(`  música ${(total / 1048576).toFixed(1)} MB, ${Object.keys(SFX).length} efeitos ${(sfx / 1024).toFixed(0)} KB`);
  console.log(ok ? 'ok: áudio confere' : 'falhou');
  process.exit(ok ? 0 : 1);
}

if (VER) verificar(); else { const t0 = Date.now(); gerar(); console.log(`ok: áudio em ${OUT}/ (${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
