// Processamento de sinal do gerador de áudio: sorteio com semente, filtros, reverb, eco, fita, chorus, vinil, sidechain e mixagem.
// Tudo em Float32Array mono a 22.050 Hz.
export const SR = 22050;
export const TAU = Math.PI * 2;

// Sorteio determinístico: hash da string (xmur3) alimenta o mulberry32.
export function rng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); let a = (h ^= h >>> 16) >>> 0;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.f = (lo, hi) => lo + (hi - lo) * r();
  r.i = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.p = a => a[Math.floor(r() * a.length)];
  r.n = () => r() * 2 - 1;
  return r;
}

export const mtof = m => 440 * 2 ** ((m - 69) / 12);
export const db = d => 10 ** (d / 20);
export const sec = s => Math.round(s * SR);
export const buf = n => new Float32Array(Math.max(1, Math.round(n)));

// Soma src em dst a partir da amostra off, com ganho.
export function add(dst, src, off = 0, g = 1) {
  off = Math.round(off);
  const s0 = Math.max(0, -off), n = Math.min(src.length, dst.length - off);
  for (let i = s0; i < n; i++) dst[off + i] += src[i] * g;
  return dst;
}
export function gain(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
export function concat(...xs) { const o = buf(xs.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of xs) { o.set(x, p); p += x.length; } return o; }

// Biquad (RBJ). filt() filtra no lugar; sweep() recalcula a frequência a cada 32 amostras.
function coef(type, f, q, gdb) {
  f = Math.min(Math.max(f, 10), SR * 0.45);
  const w = TAU * f / SR, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
  else if (type === 'bp') { b0 = a; b1 = 0; b2 = -a; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
  else { const A = 10 ** (gdb / 40); b0 = 1 + a * A; b1 = -2 * c; b2 = 1 - a * A; a0 = 1 + a / A; a1 = -2 * c; a2 = 1 - a / A; }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
export function sweep(x, type, fFn, q = 0.707, gdb = 0) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, k = null;
  for (let i = 0; i < x.length; i++) {
    if (i % 32 === 0) k = coef(type, fFn(i / SR), q, gdb);
    const v = x[i], y = k[0] * v + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}
export const filt = (x, type, f, q = 0.707, gdb = 0) => sweep(x, type, () => f, q, gdb);

// Ruídos.
export function noise(n, r) { const o = buf(n); for (let i = 0; i < o.length; i++) o[i] = r.n(); return o; }
export function brown(n, r) { const o = buf(n); let v = 0; for (let i = 0; i < o.length; i++) { v = (v + r.n() * 0.06) * 0.995; o[i] = v * 3; } return o; }

// Envelopes.
export function envExp(x, k, a = 0.002) { const na = sec(a); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= (i < na ? i / na : 1) * Math.exp(-t * k); } return x; }
export function fade(x, fin = 0.002, fout = 0.015) {
  const a = sec(fin), b = sec(fout), n = x.length;
  for (let i = 0; i < a && i < n; i++) x[i] *= i / a;
  for (let i = 0; i < b && i < n; i++) x[n - 1 - i] *= i / b;
  return x;
}

// Saturação de fita (normalizada para não mudar o nível de sinais pequenos).
export function sat(x, drive = 1.4) { const k = Math.tanh(drive); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * drive) / k; return x; }

// Freeverb mono, afinado para 22.050 Hz.
const CMB = [558, 594, 638, 678, 711, 745, 778, 808], APS = [278, 220, 170, 112];
export function reverb(x, { room = 0.7, damp = 0.4, wet = 0.25, dry = 1, pre = 0 } = {}) {
  const fb = room * 0.28 + 0.7, d1 = damp * 0.4, d2 = 1 - d1, P = sec(pre);
  const cb = CMB.map(n => new Float32Array(n)), cs = CMB.map(() => 0), ci = CMB.map(() => 0);
  const ab = APS.map(n => new Float32Array(n)), ai = APS.map(() => 0);
  const o = buf(x.length);
  for (let i = 0; i < x.length; i++) {
    const inp = (i - P >= 0 ? x[i - P] : 0) * 0.015; let s = 0;
    for (let c = 0; c < 8; c++) { const b = cb[c], j = ci[c], y = b[j]; cs[c] = y * d2 + cs[c] * d1; b[j] = inp + cs[c] * fb; ci[c] = j + 1 === b.length ? 0 : j + 1; s += y; }
    for (let a = 0; a < 4; a++) { const b = ab[a], j = ai[a], y = b[j]; const out = -s + y; b[j] = s + y * 0.5; ai[a] = j + 1 === b.length ? 0 : j + 1; s = out; }
    o[i] = x[i] * dry + s * wet * 3;
  }
  return o;
}

// Eco com passa-baixas na realimentação.
export function echo(x, time, fb = 0.35, mix = 0.3, lp = 3000) {
  const n = sec(time), d = new Float32Array(n), o = buf(x.length), a = Math.exp(-TAU * lp / SR);
  let j = 0, z = 0;
  for (let i = 0; i < x.length; i++) { const y = d[j]; z = y * (1 - a) + z * a; d[j] = x[i] + z * fb; j = j + 1 === n ? 0 : j + 1; o[i] = x[i] + y * mix; }
  return o;
}

// Wow e flutter: linha de atraso modulada. Desvio em cents vira amplitude do atraso.
export function wow(x, wHz, wC, fHz, fC, ph = 0) {
  const amp = (hz, c) => hz ? (c * Math.LN2 / 1200) / (TAU * hz) * SR : 0;
  const aw = amp(wHz, wC), af = amp(fHz, fC), D = aw + af + 4, o = buf(x.length);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, dl = D + aw * Math.sin(TAU * wHz * t + ph) + af * Math.sin(TAU * fHz * t + ph * 3);
    const p = i - dl, k = Math.floor(p), f = p - k;
    o[i] = k < 0 ? 0 : x[k] * (1 - f) + (k + 1 < x.length ? x[k + 1] : 0) * f;
  }
  return o;
}

// Chorus de duas vozes (som Juno): atrasos de ~12 ms modulados em fases opostas. hz com ciclos inteiros no loop.
export function chorus(x, hz = 0.5, depth = 0.002, mix = 0.5, base = 0.012) {
  const o = buf(x.length), B = base * SR, A = depth * SR;
  for (let i = 0; i < x.length; i++) {
    const w = TAU * hz * i / SR; let s = 0;
    for (const ph of [0, Math.PI]) { const p = i - (B + A * Math.sin(w + ph)), k = Math.floor(p), f = p - k; if (k >= 0) s += x[k] * (1 - f) + (k + 1 < x.length ? x[k + 1] : 0) * f; }
    o[i] = x[i] * (1 - mix * 0.5) + s * 0.5 * mix;
  }
  return o;
}

// Envelope de sidechain: cai depthDb em cada batida e volta com o release.
export function duckEnv(n, times, depthDb = 3, rel = 0.12) {
  const e = new Float32Array(n).fill(1), g = 1 - db(-depthDb), k = Math.exp(-1 / (rel * SR));
  const ts = times.map(t => Math.round(t * SR)).sort((a, b) => a - b);
  let v = 0, p = 0;
  for (let i = 0; i < n; i++) { while (p < ts.length && ts[p] <= i) { v = 1; p++; } e[i] = 1 - g * v; v *= k; }
  return e;
}
export function mul(x, e) { for (let i = 0; i < x.length; i++) x[i] *= e[i]; return x; }

// Vinil: estalos esparsos e chiado de fundo.
export function vinyl(n, r, crackDb = -34, hissDb = -48, rate = 7) {
  const o = buf(n), cg = db(crackDb), hg = db(hissDb);
  const h = filt(noise(n, r), 'lp', 4000); filt(h, 'hp', 300);
  for (let i = 0; i < n; i++) o[i] = h[i] * hg * 2.2;
  for (let i = 0; i < n; i++) if (r() < rate / SR) {
    const big = r() < 0.12, a = cg * (big ? 3 : r.f(0.4, 1.2)), L = big ? 40 : r.i(4, 12);
    for (let k = 0; k < L && i + k < n; k++) o[i + k] += r.n() * a * Math.exp(-k / (L / 3));
  }
  return filt(o, 'lp', 6000);
}

// Medidas.
export function peak(x) { let m = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } return m; }
export function rms(x) { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / x.length); }
// RMS só dos trechos com som (blocos de 50 ms acima de 5% do bloco mais forte).
export function activeRms(x) {
  const B = sec(0.05), bl = [];
  for (let i = 0; i < x.length; i += B) { let s = 0, n = 0; for (let k = i; k < i + B && k < x.length; k++) { s += x[k] * x[k]; n++; } bl.push(s / n); }
  const mx = Math.max(...bl), on = bl.filter(v => v > mx * 0.0025);
  return Math.sqrt(on.reduce((a, b) => a + b, 0) / Math.max(1, on.length));
}
export const todb = v => 20 * Math.log10(Math.max(v, 1e-9));

// Ajusta o nível RMS ativo para alvo em dBFS.
export function toRms(x, dbfs) { const r = activeRms(x); return r > 0 ? gain(x, db(dbfs) / r) : x; }
// Limitador suave: acima do limiar, comprime com tanh até o teto.
export function soft(x, ceilDb = -3, kneeDb = -9) {
  const c = db(ceilDb), t = db(kneeDb), w = c - t;
  for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > t) x[i] = Math.sign(x[i]) * (t + w * Math.tanh((a - t) / w)); }
  return x;
}
export function toPeak(x, dbfs) { const p = peak(x); return p > 0 ? gain(x, db(dbfs) / p) : x; }
