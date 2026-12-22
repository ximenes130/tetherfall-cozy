// Receitas dos efeitos sonoros (um por linha na tabela SFX). Timbres redondos, notas tonais na pentatônica de Dó.
import { SR, TAU, buf, sec, add, filt, sweep, noise, brown, envExp, reverb, mtof } from './dsp.mjs';
import { rhodes, baixo, corda, sino, marimba, vibra, pad, bumbo, caixa, chimbal, tom } from './instrumentos.mjs';
import { nm } from './teoria.mjs';

const H = s => mtof(nm(s));

// Junta pedaços [tempo (s), sinal, ganho] num buffer do tamanho certo.
function mix(...parts) {
  const n = Math.max(...parts.map(([t, x]) => sec(t) + x.length)), o = buf(n);
  for (const [t, x, g = 1] of parts) add(o, x, sec(t), g);
  return o;
}
// Sequência de notas com o mesmo instrumento.
const seq = (notes, gap, f) => mix(...notes.map((n, i) => [i * gap, f(H(n), i)]));

// Tom com glissando exponencial (o "pew"), seno ou triângulo.
function glide(f0, f1, dur, { k = 0, tri = false, a = 0.002 } = {}) {
  const n = sec(dur), x = buf(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, p = t / dur, f = f0 * (f1 / f0) ** p; ph += f / SR;
    const w = tri ? 1 - 4 * Math.abs((ph % 1) - 0.5) : Math.sin(TAU * ph);
    x[i] = w * Math.min(1, t / a) * (k ? Math.exp(-t * k) : (1 - p) ** 1.5);
  }
  return x;
}
// Sopro: ruído em passa-faixa que varre de f0 a f1.
function sopro(r, f0, f1, dur, q = 1.5, shape = p => Math.sin(Math.PI * p)) {
  const n = sec(dur), x = noise(n, r);
  sweep(x, 'bp', t => f0 * (f1 / f0) ** Math.min(1, t / dur), q);
  for (let i = 0; i < n; i++) x[i] *= shape(i / n) * 1.6;
  return x;
}
// Estalos curtos (gelo trincando, chuva no casco).
function estalos(r, n, dur, f = 3000) {
  const x = buf(sec(dur + 0.05));
  for (let k = 0; k < n; k++) {
    const t0 = sec(dur * (k / n) ** 1.3 + r.f(0, 0.01)), L = r.i(60, 160), b = filt(noise(L, r), 'bp', f * r.f(0.7, 1.4), 2);
    for (let i = 0; i < L; i++) x[t0 + i] += b[i] * Math.exp(-i / (L / 4)) * (1 - k / n * 0.6);
  }
  return x;
}
// Fita desacelerando: lê o sinal com velocidade que cai de 1 até vEnd.
function desacelera(x, vEnd = 0.3) {
  const o = buf(x.length * 1.6); let p = 0;
  for (let i = 0; i < o.length; i++) { const k = Math.floor(p); if (k + 1 >= x.length) break; o[i] = x[k] + (x[k + 1] - x[k]) * (p - k); p += 1 - (1 - vEnd) * Math.min(1, i / o.length * 1.4); }
  return o;
}
const baque = (r, f0 = 90, k = 12) => mix([0, bumbo(1, { f0, f1: 38, k, len: 0.4, r })], [0, envExp(filt(brown(sec(0.25), r), 'lp', 700), 14), 0.6]);
const clique = (r, f = 3000) => envExp(filt(noise(sec(0.02), r), 'bp', f, 2), 160);
const sala = (x, wet = 0.3, room = 0.6) => reverb(mix([0, x], [0, buf(sec(0.8))]), { room, wet, damp: 0.5 });

// Acordes do stinger de fim: IV, V, I em Dó.
function stingerFim(r) {
  const ch = [['F3', 'A3', 'C4', 'E4', 'G4'], ['G3', 'C4', 'D4', 'F4', 'A4'], ['C4', 'E4', 'G4', 'B4', 'D5']], bs = ['F2', 'G2', 'C2'], d = [0.65, 0.65, 2.6];
  const parts = []; let t = 0;
  ch.forEach((c, i) => {
    c.forEach((n, k) => parts.push([t + k * 0.018, rhodes(H(n), d[i], 0.7)]));
    parts.push([t, baixo(H(bs[i]), d[i], 0.9, { r })]);
    parts.push([t, bumbo(0.9, { r })]);
    if (i === 1) parts.push([t + 0.33, caixa(0.7, { r }), 0.6]);
    parts.push([t + 0.33, chimbal(0.5, { r }), 0.4]);
    t += d[i];
  });
  parts.push([t - d[2] + 0.4, sino(H('E6'), 0.4, 0.5, { ratio: 4, I: 1, tail: 2 }), 0.5]);
  return sala(mix(...parts), 0.35, 0.7);
}

export const SFX = {
  // Interface
  ui_toque: r => rhodes(H('G5'), 0.05, 0.55, { rel: 0.15 }),
  ui_confirma: r => seq(['C5', 'G5'], 0.07, f => rhodes(f, 0.08, 0.7, { rel: 0.25 })),
  ui_negado: r => filt(seq(['E4', 'C4'], 0.08, f => rhodes(f, 0.07, 0.8, { rel: 0.12, bark: 0.5 })), 'lp', 1200),
  ui_abre: r => mix(...['G4', 'C5', 'E5'].map((n, i) => [i * 0.025, rhodes(H(n), 0.22, 0.6, { rel: 0.3 })])),
  ui_volta: r => rhodes(H('C4'), 0.08, 0.5, { rel: 0.18, bark: 0.6 }),
  compra: r => mix([0, marimba(H('C5'), 0.15, 0.8)], [0.08, marimba(H('G5'), 0.2, 0.8)], [0.08, sino(H('C6'), 0.1, 0.35, { ratio: 4, I: 0.8, tail: 0.6 })]),
  // Reboque
  gancho: r => mix([0, clique(r, 3200), 0.6], [0.005, sino(H('E5'), 0.05, 0.6, { ratio: 2.01, I: 1.2, k: 10, tail: 0.25 })]),
  gancho_extra: r => mix([0, clique(r, 3600), 0.5], [0.005, sino(H('G5'), 0.05, 0.55, { ratio: 2.01, I: 1.2, k: 10, tail: 0.25 })]),
  soltar: r => mix([0, sopro(r, 2000, 600, 0.22), 0.35], [0.02, sino(H('A4'), 0.05, 0.4, { ratio: 2.01, I: 0.6, k: 9, tail: 0.25 })]),
  trinca: r => mix([0, estalos(r, 7, 0.12, 3200), 0.9], [0, baque(r, 140, 22), 0.4]),
  cabo_rompe: r => mix([0, estalos(r, 3, 0.03, 2500), 0.8], [0.01, corda(H('E2'), 0.4, 0.9, { r, rel: 0.2 })], [0.01, glide(500, 180, 0.25, { k: 10, tri: true }), 0.3]),
  entrega: r => seq(['C5', 'E5', 'G5'], 0.08, f => marimba(f, 0.3, 0.8)),
  entrega_rara: r => mix([0, seq(['C5', 'E5', 'G5', 'A5', 'C6'], 0.07, f => marimba(f, 0.3, 0.8))], [0.3, sino(H('E6'), 0.3, 0.4, { ratio: 4, I: 1, tail: 1 }), 0.6]),
  ancora: r => mix([0, tom(70, 0.8), 0.6], [0.04, rhodes(H('C4'), 0.3, 0.6)], [0.04, rhodes(H('G4'), 0.3, 0.55)]),
  capsula: r => mix([0, sopro(r, 500, 3000, 0.35), 0.4], [0.25, sino(H('E6'), 0.1, 0.4, { ratio: 4, I: 0.8, tail: 0.6 })]),
  nano_descarga: r => mix([0, seq(['G5', 'C6'], 0.06, f => marimba(f, 0.2, 0.7))], [0.1, sino(H('G6'), 0.1, 0.25, { ratio: 4, I: 0.7, tail: 0.5 })]),
  ima: r => envExp(glide(H('E6'), H('A6'), 0.07, { k: 0 }), 20),
  // Nave
  impacto: r => mix([0, baque(r, 100, 14)], [0, clique(r, 1500), 0.4]),
  dano: r => mix([0, baque(r, 130, 18), 0.8], [0, filt(glide(400, 200, 0.12, { tri: true }), 'lp', 1500), 0.3]),
  combustivel1: r => seq(['E5', 'C5'], 0.14, f => marimba(f, 0.15, 0.7)),
  combustivel2: r => seq(['A5', 'E5'], 0.1, f => mix([0, marimba(f, 0.15, 0.8)], [0, vibra(f, 0.1, 0.4, { rel: 0.2 }), 0.5])),
  reparo: r => mix([0, seq(['C5', 'E5', 'G5'], 0.05, f => rhodes(f, 0.12, 0.6, { rel: 0.25 }))], [0.1, sopro(r, 3000, 6000, 0.3, 4), 0.15]),
  nave_destruida: r => sala(mix([0, desacelera(mix(...['C4', 'E4', 'G4', 'C5'].map(n => [0, rhodes(H(n), 0.9, 0.7)])), 0.25)], [0, baque(r, 70, 5)], [0, envExp(filt(brown(sec(1.2), r), 'lp', 400), 3), 0.6]), 0.35),
  // Armas
  tiro: r => mix([0, glide(900, 360, 0.09, { k: 0 })], [0, envExp(filt(noise(sec(0.03), r), 'hp', 2500), 90), 0.15]),
  tiro_arpao: r => mix([0, glide(420, 200, 0.1, { k: 0, tri: true })], [0, clique(r, 2400), 0.5]),
  tiro_drone: r => glide(1400, 950, 0.035, { k: 0 }),
  missil: r => mix([0, glide(300, 620, 0.12, { k: 0, tri: true }), 0.6], [0, sopro(r, 900, 2200, 0.15), 0.5]),
  critico: r => seq(['C6', 'E6'], 0.04, f => sino(f, 0.06, 0.6, { ratio: 4, I: 1.2, tail: 0.4 })),
  feixe: r => { const x = buf(sec(0.06)); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = Math.sin(TAU * 165 * t + 1.5 * Math.sin(TAU * 330 * t)) * Math.sin(Math.PI * i / x.length); } return filt(x, 'lp', 1600); },
  pulso: r => mix([0, glide(90, 50, 0.3, { k: 0 })], [0, sopro(r, 300, 1200, 0.3, 1), 0.4]),
  investida: r => mix([0, sopro(r, 300, 2000, 0.25, 1.2), 0.7], [0, glide(160, 320, 0.2, { k: 0, tri: true }), 0.4]),
  golpe: r => mix([0, baque(r, 110, 16)], [0, clique(r, 2000), 0.5]),
  quebra: r => mix([0, envExp(filt(brown(sec(0.3), r), 'lp', 1500), 12)], [0, estalos(r, 5, 0.08, 2200), 0.6], [0, tom(95, 0.5), 0.5]),
  quebra_suja: r => mix([0, envExp(filt(brown(sec(0.3), r), 'lp', 800), 12)], [0, estalos(r, 4, 0.08, 1400), 0.5], [0, tom(80, 0.5), 0.5]),
  fluxo: r => sweep(pad(['C4', 'E4', 'G4', 'D5'].map(H), 0.5, 0.9, { a: 0.15, rel: 0.4, lp: 4000 }), 'lp', t => 400 * 2 ** (t * 6), 1.5),
  bloqueio: r => seq(['G5', 'C6'], 0.05, f => sino(f, 0.08, 0.6, { ratio: 3.01, I: 1.4, tail: 0.5 })),
  // Piratas
  alerta_onda: r => seq(['A4', 'A4', 'E4'], 0.22, (f, i) => vibra(f, i === 2 ? 0.35 : 0.15, 0.8, { rel: 0.3 })),
  tiro_pirata: r => filt(glide(560, 300, 0.06, { k: 0, tri: true }), 'lp', 2000),
  missil_pirata: r => mix([0, glide(240, 540, 0.3, { k: 0, tri: true }), 0.5], [0, sopro(r, 800, 1500, 0.3), 0.5]),
  laser_carga: r => { const x = glide(300, 800, 0.9, { k: 0 }); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= Math.min(1, t * 3) * (1 - 0.5 * (0.5 + 0.5 * Math.sin(TAU * (6 + t * 20) * t))); } return x; },
  laser_dispara: r => mix([0, filt(envExp(Float32Array.from({ length: sec(0.35) }, (_, i) => ((i * 160 / SR) % 1) * 2 - 1), 6), 'lp', 1200)], [0, envExp(filt(noise(sec(0.3), r), 'bp', 1200, 1), 8), 0.4]),
  pirata_cai: r => mix([0, sala(mix([0, envExp(filt(brown(sec(0.5), r), 'lp', 1200), 6)], [0, baque(r, 80, 8)]), 0.3)], [0.05, glide(300, 80, 0.5, { k: 0, tri: true }), 0.3]),
  explosao: r => sala(mix([0, envExp(filt(brown(sec(0.6), r), 'lp', 1000), 6)], [0, baque(r, 60, 7), 0.8]), 0.35),
  cabo_cortado: r => mix([0, estalos(r, 3, 0.03, 3000), 0.8], [0.01, corda(H('A2'), 0.3, 0.8, { r, rel: 0.2 })], [0.05, seq(['E5', 'C5'], 0.08, f => sino(f, 0.08, 0.4, { ratio: 2.01, I: 0.8, tail: 0.3 })), 0.6]),
  // Mundo
  chuva_inicio: r => sala(mix([0, envExp(filt(brown(sec(1.4), r), 'lp', 300), 2.5, 0.4), 1.4], [0.1, tom(55, 0.6), 0.4]), 0.3, 0.8),
  meteoro: r => mix([0, baque(r, 90, 10)], [0, estalos(r, 6, 0.2, 1800), 0.5]),
  meteorito: r => seq(['E5', 'A5'], 0.06, f => sino(f, 0.1, 0.5, { ratio: 3.5, I: 1.2, tail: 0.6 })),
  trecho_novo: r => sweep(pad(['C4', 'G4', 'A4', 'E5'].map(H), 0.8, 0.8, { a: 0.3, rel: 0.8, lp: 5000 }), 'lp', t => 500 + 2500 * Math.min(1, t / 0.9), 1.2),
  // Segredos: achado (sino subindo), armadilha (alerta grave) e a baliza falsa, de propósito desafinada (fora da pentatônica)
  segredo: r => seq(['E5', 'A5', 'D6', 'G6'], 0.09, f => sino(f, 0.16, 0.6, { ratio: 3, I: 0.8, tail: 1 })),
  armadilha: r => seq(['E4', 'C4', 'E4'], 0.16, (f, i) => vibra(f, i === 2 ? 0.3 : 0.14, 0.8, { rel: 0.25 })),
  isca: r => mix(...[1.04, 0.95, 1.06].map((k, i) => [i * 0.15, vibra(H(['E5', 'G5', 'D5'][i]) * k, 0.12, 0.5, { rel: 0.1 })])),
  // Sorte e prêmios (as notas antigas eram A5 E6; E5 A5 C6 E6; C5 E5 G5 C6 E6 G6)
  sorte1: r => seq(['A5', 'E6'], 0.07, f => sino(f, 0.15, 0.6, { ratio: 4, I: 1, tail: 0.8 })),
  sorte2: r => seq(['E5', 'A5', 'C6', 'E6'], 0.07, f => sino(f, 0.18, 0.6, { ratio: 4, I: 1, tail: 0.9 })),
  sorte3: r => sala(mix([0, seq(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.07, f => sino(f, 0.2, 0.6, { ratio: 4, I: 1, tail: 1 }))], [0.42, sino(H('C7'), 0.5, 0.4, { ratio: 4, I: 0.8, tail: 2 }), 0.7]), 0.3),
  caixa_abre: r => mix([0, clique(r, 2000), 0.6], [0.02, sopro(r, 400, 2400, 0.45), 0.4], [0.3, sino(H('G5'), 0.15, 0.4, { ratio: 4, I: 1, tail: 0.6 })]),
  premio: r => mix([0, rhodes(H('D5'), 0.12, 0.7, { rel: 0.25 })], [0, sino(H('D6'), 0.1, 0.25, { ratio: 4, I: 0.8, tail: 0.4 })]),
  iridio: r => seq(['G5', 'C6'], 0.06, f => sino(f, 0.12, 0.55, { ratio: 3.01, I: 1.2, tail: 0.6 })),
  // Telas
  anuncio_pronto: r => rhodes(H('A5'), 0.1, 0.6, { rel: 0.3 }),
  anuncio_ok: r => mix([0, seq(['C5', 'E5', 'G5'], 0.06, f => rhodes(f, 0.12, 0.7, { rel: 0.3 }))], [0.18, sino(H('C6'), 0.1, 0.35, { ratio: 4, I: 0.8, tail: 0.6 })]),
  posto: r => mix([0, tom(80, 0.7), 0.5], [0.15, tom(80, 0.7), 0.5], [0.3, mix(...['C4', 'E4', 'G4', 'C5'].map((n, i) => [i * 0.03, rhodes(H(n), 0.4, 0.6)]))], [0.45, sino(H('E6'), 0.2, 0.35, { ratio: 4, I: 1, tail: 1 })]),
  comerciante: r => mix([0, sino(H('A5'), 0.12, 0.5, { ratio: 3, I: 1, tail: 0.6 })], [0.1, sino(H('E5'), 0.12, 0.45, { ratio: 3, I: 1, tail: 0.6 })], [0.2, rhodes(H('C#6'), 0.25, 0.6, { rel: 0.4 })]),
  viagem: r => mix([0, sopro(r, 400, 2500, 0.6, 1.2), 0.6], [0.45, sino(H('G5'), 0.15, 0.45, { ratio: 3.5, I: 1, tail: 0.8 })]),
  cinturao_fim: stingerFim,
};

// Pós-produção comum: passa-baixas em 7 kHz, ataque e saída sem estalo (feito no gerador).
export const SFX_LP = 7000;
