// Teoria musical do gerador: notas, cifras, voicings com condução de vozes, swing, linha de baixo e melodia por motivo.
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const pc = s => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;
export const nm = s => { const m = s.match(/^([A-G][b#]?)(-?\d)$/); return pc(m[1]) + 12 * (+m[2] + 1); };

// Intervalos de cada qualidade de acorde, em ordem: 3ª, 5ª, 7ª e extensões depois da fundamental.
const Q = {
  '': [0, 4, 7],
  'm': [0, 3, 7],
  '6': [0, 4, 7, 9],
  'maj7': [0, 4, 7, 11],
  'maj9': [0, 4, 7, 11, 14],
  'maj7#11': [0, 4, 7, 11, 18],
  '7': [0, 4, 7, 10],
  '9': [0, 4, 7, 10, 14],
  '13': [0, 4, 7, 10, 14, 21],
  '7b9': [0, 4, 7, 10, 13],
  '7sus4': [0, 5, 7, 10],
  '9sus4': [0, 5, 7, 10, 14],
  '13sus4': [0, 5, 7, 10, 14, 21],
  'm7': [0, 3, 7, 10],
  'm9': [0, 3, 7, 10, 14],
  'm11': [0, 3, 7, 10, 14, 17],
  'sus2': [0, 2, 7],
  'sus4': [0, 5, 7],
  'm(add9)': [0, 3, 7, 14],
  '(add9)': [0, 4, 7, 14],
};

// "Am11", "Fmaj7/E", "D/F#", "Em(add9)".
export function chord(sym) {
  const m = sym.match(/^([A-G][b#]?)([^/]*)(?:\/([A-G][b#]?))?$/);
  if (!m || !(m[2] in Q)) throw new Error('cifra desconhecida: ' + sym);
  const root = pc(m[1]), iv = Q[m[2]];
  return { sym, root, iv, pcs: iv.map(i => (root + i) % 12), bass: m[3] ? pc(m[3]) : root, slash: !!m[3] };
}

// Notas que o teclado toca: sem fundamental nos acordes de 4+ sons (o baixo faz),
// sem a 5ª quando sobram mais de 4; em acorde com baixo pedal a fundamental fica.
export function keyTones(c) {
  let iv = c.iv.slice();
  if (!c.slash && iv.length >= 4) iv = iv.slice(1);
  while (iv.length > 4) { const k = iv.indexOf(7); iv.splice(k >= 0 ? k : iv.length - 1, 1); }
  return iv.map(i => (c.root + i) % 12);
}

// Escolhe a inversão e a oitava mais próximas do voicing anterior (condução de vozes).
export function voice(pcs, prev, lo = 50, hi = 74) {
  let best = null, bc = 1e9;
  for (let r = 0; r < pcs.length; r++) {
    const rot = pcs.slice(r).concat(pcs.slice(0, r));
    for (let base = lo; base < lo + 12; base++) {
      if (base % 12 !== rot[0]) continue;
      const v = [base];
      for (let k = 1; k < rot.length; k++) { let p = v[k - 1] + 1; while (p % 12 !== rot[k]) p++; v.push(p); }
      if (v.at(-1) > hi) continue;
      const mean = v.reduce((a, b) => a + b, 0) / v.length;
      let cost = prev ? (prev.length === v.length ? v.reduce((s, p, i) => s + Math.abs(p - prev[i]), 0) : Math.abs(mean - prev.reduce((a, b) => a + b, 0) / prev.length) * v.length) : Math.abs(mean - 62);
      if (v.at(-1) - v[0] > 14) cost += 4;
      if (cost < bc) { bc = cost; best = v; }
    }
  }
  return best;
}

// Nota do baixo mais próxima da anterior, entre E1 e A2.
export function bassNote(p, prev = 36, lo = 28, hi = 45) {
  let best = null;
  for (let m = lo; m <= hi; m++) if (m % 12 === p && (best === null || Math.abs(m - prev) < Math.abs(best - prev))) best = m;
  return best;
}

// Tempo (s) de uma semicolcheia s dentro do compasso b, com swing nas semicolcheias ímpares.
export function grid(bpm, swing = 0.57) {
  const six = 60 / bpm / 4, bar = six * 16;
  const at = (b, s) => b * bar + (s - (s % 2) + (s % 2 ? 2 * swing : 0)) * six;
  return { six, bar, at };
}

// Escalas por modo, em semitons a partir da tônica.
export const MODES = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], dorico: [0, 2, 3, 5, 7, 9, 10], frigio: [0, 1, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10] };
export const PENTA_C = [0, 2, 4, 7, 9];

// Ritmo de motivo de 2 compassos (32 semicolcheias): onsets com peso nos tempos, respiro no fim.
// reto: só colcheias, notas ligadas até a seguinte e a última com pelo menos 2 tempos (lead de synthwave).
export function motifRhythm(r, n = 6, swingy = true, reto = false) {
  if (reto) {
    const on = new Set([r.p([0, 2])]);
    let guard = 0;
    while (on.size < n && guard++ < 500) { const s = 2 * r.i(0, 12); if (r() * 5 < (s % 4 === 0 ? 5 : 3)) on.add(s); }
    const arr = [...on].sort((a, b) => a - b);
    return arr.map((s, i) => ({ s, len: Math.min(i + 1 < arr.length ? arr[i + 1] - s : 32 - s, 8) }));
  }
  const w = s => s % 4 === 0 ? 5 : s % 2 === 0 ? 3 : swingy ? 1 : 0.2;
  const on = new Set([r.p([0, 2, 4])]);
  let guard = 0;
  while (on.size < n && guard++ < 500) { const s = r.i(0, 25); if (r() * 5 < w(s) && ![...on].some(o => Math.abs(o - s) < 2)) on.add(s); }
  const arr = [...on].sort((a, b) => a - b);
  return arr.map((s, i) => ({ s, len: Math.min(i + 1 < arr.length ? arr[i + 1] - s : 32 - s, i + 1 === arr.length ? 8 : 6) }));
}

// Melodia sobre uma sequência de compassos. chordAt(bar, s) devolve o acorde que soa.
// Tempos fortes pegam nota do acorde; fracos andam pela escala. Cada bloco de 4 compassos
// é pergunta (termina na 5ª ou 9ª) e resposta (termina na fundamental ou 3ª, segurada).
// hook: o primeiro motivo é o gancho; os seguintes repetem as mesmas alturas, reencaixadas no acorde que soa.
// penta: tempos fracos andam pela pentatônica do tom (maior ou menor, conforme a 3ª do modo).
export function melody(r, { bars, chordAt, scale, tonic, lo, hi, rhythm, vel = 0.8, hook = false, penta = false }) {
  const sc = scale.map(i => (tonic + i) % 12), ev = [];
  const pn = (scale.includes(4) ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10]).map(i => (tonic + i) % 12), weak = penta ? sc.filter(p => pn.includes(p)) : sc;
  const inRange = p => p >= lo && p <= hi;
  const scaleNotes = []; for (let p = lo; p <= hi; p++) if (sc.includes(p % 12)) scaleNotes.push(p);
  let cur = scaleNotes[Math.floor(scaleNotes.length / 2)], shape = null;
  for (let b0 = 0; b0 < bars; b0 += 2) {
    const answer = (b0 / 2) % 2 === 1, last = rhythm.length - 1, rep = hook && shape, sh = hook && !shape ? (shape = []) : null;
    rhythm.forEach((nt, k) => {
      const bar = b0 + Math.floor(nt.s / 16), s = nt.s % 16; if (bar >= bars) return;
      const c = chordAt(bar, s), strong = s % 4 === 0;
      let pool;
      if (k === last) pool = (answer ? [c.root, c.pcs[1]] : [c.pcs[2], (c.root + 2) % 12]);
      else pool = strong ? c.pcs : weak;
      const cand = []; for (let p = lo; p <= hi; p++) if (pool.includes(p % 12)) cand.push(p);
      let p;
      if (rep && shape[k] != null) { const tg = shape[k]; cand.sort((a, b) => Math.abs(a - tg) - Math.abs(b - tg)); p = cand[0] ?? cur; }
      else {
        const dir = r() < 0.5 ? -1 : 1, target = cur + dir * r.i(1, strong ? 4 : 3);
        cand.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
        p = cand[r() < 0.75 ? 0 : Math.min(1, cand.length - 1)] ?? cur;
      }
      if (!inRange(p)) return;
      cur = p; if (sh) sh[k] = p;
      ev.push({ bar, s, len: k === last && answer ? nt.len + 4 : nt.len, midi: p, vel: vel * (strong ? 1 : 0.82) * (0.9 + r() * 0.2) });
    });
  }
  return ev;
}
