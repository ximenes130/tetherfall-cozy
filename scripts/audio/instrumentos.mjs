// Instrumentos sintetizados. Cada um recebe frequência (Hz), duração da nota (s), velocidade (0..1)
// e devolve a nota com a cauda de soltura incluída.
import { SR, TAU, buf, sec, filt, sweep, noise, mtof } from './dsp.mjs';

// Envelope de nota: ataque linear, decaimento exponencial enquanto segura, soltura exponencial depois.
function env(i, a, k, nOff, rel) {
  const t = i / SR, na = a * SR;
  let v = (i < na ? i / na : 1) * Math.exp(-t * k);
  if (i > nOff) v *= Math.exp(-(i - nOff) / (rel * SR) * 5);
  return v;
}

// Rhodes: FM 1:1 com índice que cai (o "latido" do ataque) e clique de tine em 14:1.
export function rhodes(f, dur, vel = 0.8, o = {}) {
  const rel = o.rel ?? 0.35, n = sec(dur + rel), x = buf(n), nOff = sec(dur);
  const k = 0.6 + f / 900, I0 = (o.bark ?? 1.1) * (0.4 + vel * 0.9);
  for (let i = 0; i < n; i++) {
    const t = i / SR, I = I0 * Math.exp(-t * 6) + 0.18, ph = TAU * f * t;
    const tine = Math.sin(ph * 14.02) * Math.exp(-t * 90) * 0.12 * vel;
    x[i] = (Math.sin(ph + I * Math.sin(ph)) + tine + 0.18 * Math.sin(ph * 2) * Math.exp(-t * 3)) * env(i, 0.003, k, nOff, rel) * vel;
  }
  return filt(x, 'lp', 2600 + vel * 2200);
}

// Piano de feltro: parciais levemente inarmônicas, duas cordas desafinadas e martelo abafado.
export function feltro(f, dur, vel = 0.8, o = {}) {
  const rel = o.rel ?? 0.5, n = sec(dur + rel), x = buf(n), nOff = sec(dur), B = 0.0004, det = o.det ?? 1.8;
  for (let p = 1; p <= 8; p++) {
    const fp = f * p * Math.sqrt(1 + B * p * p); if (fp > SR * 0.45) break;
    const a = 1 / p ** 1.6, kp = 0.7 + p * 0.55 + f / 1200;
    for (const d of [-det, det]) {
      const fd = fp * 2 ** (d / 1200);
      for (let i = 0; i < n; i++) x[i] += Math.sin(TAU * fd * i / SR) * a * 0.5 * env(i, 0.004, kp, nOff, rel);
    }
  }
  for (let i = 0; i < n; i++) x[i] *= vel;
  return filt(x, 'lp', 1400 + vel * 1600);
}

// Baixo acústico: fundamental e segundo harmônico com batida de dedo grave.
export function baixo(f, dur, vel = 0.8, o = {}) {
  const rel = o.rel ?? 0.12, n = sec(dur + rel), x = buf(n), nOff = sec(dur), r = o.r;
  for (let i = 0; i < n; i++) {
    const t = i / SR, ph = TAU * f * t;
    x[i] = (Math.sin(ph) + 0.32 * Math.sin(2 * ph) * Math.exp(-t * 4) + 0.08 * Math.sin(3 * ph) * Math.exp(-t * 8)) * env(i, 0.006, 1.1, nOff, rel);
  }
  if (r) { const th = filt(noise(sec(0.03), r), 'lp', 400); for (let i = 0; i < th.length; i++) x[i] += th[i] * 0.5 * (1 - i / th.length); }
  for (let i = 0; i < n; i++) x[i] *= vel;
  return filt(x, 'lp', 900);
}

// Baixo sintético com portamento: serra com polyBLEP e passa-baixas que abre no ataque.
const blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
export function sintBaixo(f, dur, vel = 0.8, o = {}) {
  const rel = o.rel ?? 0.08, n = sec(dur + rel), x = buf(n), nOff = sec(dur), f0 = o.from ?? f, gl = o.glide ?? 0.06;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, fr = t < gl ? f0 * (f / f0) ** (t / gl) : f, dt = fr / SR;
    ph += dt; if (ph >= 1) ph -= 1;
    x[i] = (2 * ph - 1 - blep(ph, dt)) * env(i, 0.004, 0.6, nOff, rel);
  }
  sweep(x, 'lp', t => 250 + 1300 * Math.exp(-t * 9) * vel, 1.4);
  for (let i = 0; i < n; i++) x[i] *= vel * 1.4;
  return x;
}

// Serras desafinadas (pad e "aah").
function saws(fs, n, det, voices = 3) {
  const x = buf(n);
  for (const f of fs) for (let v = 0; v < voices; v++) {
    const fd = f * 2 ** (((v - (voices - 1) / 2) * det) / 1200), dt = fd / SR; let ph = v / voices;
    for (let i = 0; i < n; i++) { ph += dt; if (ph >= 1) ph -= 1; x[i] += (2 * ph - 1 - blep(ph, dt)) / voices; }
  }
  return x;
}

// Pad quente: acorde inteiro de uma vez, ataque e soltura lentos.
export function pad(fs, dur, vel = 0.6, o = {}) {
  const a = o.a ?? 0.6, rel = o.rel ?? 1.2, n = sec(dur + rel), x = saws(fs, n, o.det ?? 9), nOff = sec(dur);
  for (let i = 0; i < n; i++) {
    const t = i / SR; let v = Math.min(1, t / a);
    if (i > nOff) v *= Math.exp(-(i - nOff) / (rel * SR) * 4);
    x[i] *= v * vel / Math.sqrt(fs.length);
  }
  filt(x, 'lp', o.lp ?? 1200, 0.6);
  return filt(x, 'lp', o.lp ?? 1200, 0.6);
}

// Lead de sintetizador: duas serras desafinadas e seno sub, filtro que abre no ataque, vibrato tardio
// e portamento a partir de o.from (nota ligada).
export function lead(f, dur, vel = 0.7, o = {}) {
  const rel = o.rel ?? 0.25, n = sec(dur + rel), nOff = sec(dur), x = buf(n), f0 = o.from ?? f, gl = o.glide ?? 0.05, det = 2 ** (6 / 1200);
  let p1 = 0, p2 = 0.37, ps = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, vib = 1 + 0.005 * Math.sin(TAU * 5.3 * t) * Math.min(1, Math.max(0, t - 0.3) / 0.4);
    const fr = (t < gl ? f0 * (f / f0) ** (t / gl) : f) * vib, d1 = fr * det / SR, d2 = fr / det / SR;
    p1 += d1; if (p1 >= 1) p1 -= 1; p2 += d2; if (p2 >= 1) p2 -= 1; ps += fr / SR; if (ps >= 1) ps -= 1;
    let v = Math.min(1, t / (o.a ?? 0.012)); if (i > nOff) v *= Math.exp(-(i - nOff) / (rel * SR) * 5);
    x[i] = ((2 * p1 - 1 - blep(p1, d1)) + (2 * p2 - 1 - blep(p2, d2)) + 0.6 * Math.sin(TAU * ps)) * 0.4 * v * vel;
  }
  return sweep(x, 'lp', t => (o.lp ?? 1800) * (1 + 1.6 * Math.exp(-t * 6) * vel), 1.1);
}

// Pluck de arpejo: serra curta com filtro que fecha rápido; o.lp abre ou fecha o timbre.
export function pluck(f, dur, vel = 0.7, o = {}) {
  const n = sec(dur + 0.15), nOff = sec(dur), x = buf(n), dt = f / SR, lp = o.lp ?? 2400;
  let ph = 0;
  for (let i = 0; i < n; i++) { ph += dt; if (ph >= 1) ph -= 1; x[i] = (2 * ph - 1 - blep(ph, dt)) * env(i, 0.002, 7, nOff, 0.08) * vel; }
  return sweep(x, 'lp', t => 300 + lp * Math.exp(-t * 16), 1.6);
}

// "Aah" formante: serra com vibrato por dois filtros de formante (a aberto).
export function aah(f, dur, vel = 0.7, o = {}) {
  const rel = o.rel ?? 0.5, n = sec(dur + rel), nOff = sec(dur), x = buf(n), a = 0.12;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, vib = 1 + 0.004 * Math.sin(TAU * 5.2 * t) * Math.min(1, t / 0.4), dt = f * vib / SR;
    ph += dt; if (ph >= 1) ph -= 1;
    let v = Math.min(1, t / a); if (i > nOff) v *= Math.exp(-(i - nOff) / (rel * SR) * 4);
    x[i] = (2 * ph - 1 - blep(ph, dt)) * v;
  }
  const f1 = filt(Float32Array.from(x), 'bp', 750, 4), f2 = filt(Float32Array.from(x), 'bp', 1150, 5), f3 = filt(x, 'bp', 2500, 6);
  for (let i = 0; i < n; i++) x[i] = (f1[i] + f2[i] * 0.6 + f3[i] * 0.2) * vel * 2.2;
  return x;
}

// Karplus-Strong: corda dedilhada. mute abafa (guitarra com palma da mão).
export function corda(f, dur, vel = 0.8, o = {}) {
  const r = o.r, rel = o.rel ?? 0.06, n = sec(dur + rel), nOff = sec(dur), L = Math.max(2, Math.round(SR / f)), d = new Float32Array(L);
  const burst = filt(noise(L, r), 'lp', 1500 + vel * 2500);
  for (let i = 0; i < L; i++) d[i] = burst[i];
  const fb = o.mute ? 0.985 : 0.997, x = buf(n); let j = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const cur = d[j], y = (cur + prev) * 0.5 * fb; prev = cur; d[j] = y; j = j + 1 === L ? 0 : j + 1;
    x[i] = cur * (i > nOff ? Math.exp(-(i - nOff) / (rel * SR) * 5) : 1) * vel;
  }
  return filt(x, 'lp', o.mute ? 1800 : 3500);
}

// Sino FM (caixinha de música, celesta, sinos de vento): razão inarmônica, brilho que cai rápido.
export function sino(f, dur, vel = 0.7, o = {}) {
  const ratio = o.ratio ?? 3.5, I0 = o.I ?? 1.6, k = o.k ?? (1.2 + f / 1500), n = sec(dur + (o.tail ?? 1.2)), x = buf(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, I = I0 * Math.exp(-t * 7), ph = TAU * f * t;
    x[i] = Math.sin(ph + I * Math.sin(ph * ratio)) * Math.exp(-t * k) * Math.min(1, i / 30) * vel;
  }
  return filt(x, 'lp', 6500);
}

// Marimba: parciais 1, 3,9 e 9,2 com decaimento curto.
export function marimba(f, dur, vel = 0.8) {
  const n = sec(Math.max(dur, 0.6) + 0.2), x = buf(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, ph = TAU * f * t;
    x[i] = (Math.sin(ph) * Math.exp(-t * (4 + f / 400)) + 0.25 * Math.sin(ph * 3.9) * Math.exp(-t * 18) + 0.08 * Math.sin(ph * 9.2) * Math.exp(-t * 40)) * Math.min(1, i / 25) * vel;
  }
  return x;
}

// Vibrafone: barra com trêmolo de motor.
export function vibra(f, dur, vel = 0.7, o = {}) {
  const rel = o.rel ?? 0.4, n = sec(dur + rel), nOff = sec(dur), x = buf(n), tr = o.trem ?? 5.5;
  for (let i = 0; i < n; i++) {
    const t = i / SR, ph = TAU * f * t;
    let v = Math.exp(-t * (0.7 + f / 1500)) * Math.min(1, i / 20); if (i > nOff) v *= Math.exp(-(i - nOff) / (rel * SR) * 5);
    x[i] = (Math.sin(ph) + 0.22 * Math.sin(ph * 4) * Math.exp(-t * 9) + 0.05 * Math.sin(ph * 10) * Math.exp(-t * 30)) * v * (1 - 0.3 * (0.5 + 0.5 * Math.sin(TAU * tr * t))) * vel;
  }
  return x;
}

// Flauta: seno com vibrato que chega devagar e sopro filtrado na frequência da nota.
export function flauta(f, dur, vel = 0.7, o = {}) {
  const r = o.r, rel = o.rel ?? 0.25, n = sec(dur + rel), nOff = sec(dur), x = buf(n), br = filt(noise(n, r), 'bp', f * 1.5, 2);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, vib = 1 + 0.006 * Math.sin(TAU * 5 * t) * Math.min(1, Math.max(0, t - 0.25) / 0.4);
    ph += TAU * f * vib / SR;
    let v = Math.min(1, t / 0.08); if (i > nOff) v *= Math.exp(-(i - nOff) / (rel * SR) * 5);
    x[i] = (Math.sin(ph) + 0.12 * Math.sin(2 * ph) + br[i] * 0.25) * v * vel;
  }
  return x;
}

// Bateria.
export function bumbo(vel = 1, o = {}) {
  const n = sec(o.len ?? 0.45), x = buf(n), f1 = o.f1 ?? 46, f0 = o.f0 ?? 120, kd = o.k ?? 7;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, fr = f1 + (f0 - f1) * Math.exp(-t * 28); ph += TAU * fr / SR;
    x[i] = Math.sin(ph) * Math.exp(-t * kd) * Math.min(1, i / 15);
  }
  if (o.r) { const c = filt(noise(sec(0.004), o.r), 'lp', 3000); for (let i = 0; i < c.length; i++) x[i] += c[i] * 0.3; }
  for (let i = 0; i < n; i++) x[i] *= vel;
  return x;
}
export function caixa(vel = 1, o = {}) {
  const r = o.r, n = sec(o.len ?? 0.28), nz = filt(noise(n, r), 'bp', o.bp ?? 1900, 0.8), x = buf(n);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] = (nz[i] * 1.4 * Math.exp(-t * (o.k ?? 16)) + Math.sin(TAU * 185 * t) * 0.6 * Math.exp(-t * 28)) * vel; }
  return filt(x, 'lp', 5000);
}
// Caixa com reverb fechado (gated): corpo da caixa e cauda de ruído que segura e corta seco.
export function caixaGate(vel = 1, o = {}) {
  const r = o.r, hold = o.hold ?? 0.18, x = caixa(1, { r, k: 22, len: hold + 0.04 }), tl = filt(noise(x.length, r), 'bp', o.bp ?? 1700, 0.5);
  filt(tl, 'lp', 4500);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = (x[i] + tl[i] * 0.55 * Math.min(1, t / 0.006) * Math.exp(-t * 4) * (t < hold ? 1 : Math.max(0, 1 - (t - hold) / 0.03))) * vel; }
  return x;
}
// Palmas: três rajadas de ruído em 22 ms, a última com cauda.
export function palmas(vel = 1, o = {}) {
  const n = sec(0.2), x = filt(noise(n, o.r), 'bp', 1200, 1.4);
  for (let i = 0; i < n; i++) { const t = i / SR; let e = 0; for (const d of [0, 0.011, 0.022]) if (t >= d) e = Math.max(e, Math.exp(-(t - d) * (d < 0.02 ? 180 : 26))); x[i] *= e * vel * 1.6; }
  return x;
}
export function aro(vel = 1, o = {}) {
  const r = o.r, n = sec(0.09), nz = filt(noise(n, r), 'bp', 2400, 3), x = buf(n);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] = (Math.sin(TAU * 1650 * t) * 0.5 + Math.sin(TAU * 520 * t) * 0.5 + nz[i] * 1.5) * Math.exp(-t * 55) * vel; }
  return x;
}
export function vassoura(vel = 1, o = {}) {
  const r = o.r, n = sec(0.26), x = filt(noise(n, r), 'lp', 3800);
  filt(x, 'hp', 900);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.02) * Math.exp(-t * 11) * vel * 1.3; }
  return x;
}
export function chimbal(vel = 1, o = {}) {
  const r = o.r, open = o.open, n = sec(open ? 0.5 : 0.09), x = noise(n, r);
  filt(x, 'hp', o.dark ? 4200 : 6200); if (o.dark) filt(x, 'lp', 6500);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.exp(-t * (open ? 7 : 55)) * vel; }
  return x;
}
export function chocalho(vel = 1, o = {}) {
  const r = o.r, n = sec(0.1), x = filt(noise(n, r), 'bp', 5500, 1.2);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.012) * Math.exp(-t * 45) * vel * 1.4; }
  return x;
}
// Tom: drop é a queda de afinação no ataque (0,25 acústico; maior soa eletrônico).
export function tom(f = 110, vel = 1, drop = 0.25) {
  const n = sec(0.5), x = buf(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * f * (1 + drop * Math.exp(-t * 20)) / SR; x[i] = Math.sin(ph) * Math.exp(-t * 6) * Math.min(1, i / 20) * vel; }
  return x;
}
// Prato invertido: ruído brilhante que cresce até o tempo 1 e corta.
export function pratoInv(dur, vel = 1, o = {}) {
  const r = o.r, n = sec(dur), x = filt(noise(n, r), 'hp', 3500);
  filt(x, 'lp', 8000);
  for (let i = 0; i < n; i++) { const p = i / n; x[i] *= p ** 3 * vel; }
  return x;
}

export const midiHz = mtof;
