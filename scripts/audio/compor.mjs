// Compõe e renderiza uma faixa da tabela FAIXAS: forma, bateria, baixo, acordes, melodia, arpejo, texturas, mixagem e master lo-fi.
// O loop não tem emenda: a cauda depois do último compasso volta para o início, e o master roda sobre duas voltas.
import { SR, TAU, rng, buf, sec, add, gain, concat, filt, sweep, noise, sat, reverb, echo, chorus, wow, duckEnv, mul, vinyl, activeRms, todb, toRms, soft, peak, db, toPeak, mtof } from './dsp.mjs';
import * as I from './instrumentos.mjs';
import { chord, keyTones, voice, bassNote, grid, MODES, pc, nm, motifRhythm, melody } from './teoria.mjs';
import { MIX } from './faixas.mjs';

// Padrões de bateria por estilo. Devolve [instrumento, semicolcheia, velocidade, opções].
function drumBar(st, b, sc, last) {
  const h = [], K = (s, v) => h.push(['kick', s, v]), S = (s, v) => h.push(['snare', s, v]), Rm = (s, v) => h.push(['rim', s, v]);
  const Hh = (s, v, o = {}) => h.push(['hat', s, v, o]), Sh = (s, v) => h.push(['shaker', s, v]), Br = (s, v) => h.push(['brush', s, v]), Tm = (s, v, f, d = 0.25) => h.push(['tom', s, v, [f, d]]);
  const Cl = (s, v) => h.push(['clap', s, v]);
  const odd = b % 2, q = b % 4, dark = sc === 'A', brk = sc === 'B' && b % 8 < 4;
  if (st.startsWith('synth')) {
    const meio = st === 'synthMeio', ag = st === 'synthAgit';
    if (ag) { K(0, 1); K(4, 0.9); K(8, 0.95); K(12, 0.9); } else if (meio) { K(0, 1); K(10, 0.75); if (q === 3) K(14, 0.45); } else { K(0, 1); K(6, 0.6); K(8, 0.9); if (q === 3) K(14, 0.5); }
    if (brk) { if (meio) Rm(8, 0.6); else { Rm(4, 0.6); Rm(12, 0.6); } }
    else {
      if (meio) S(8, 1); else { S(4, 1); S(12, 1); Cl(4, 0.7); Cl(12, 0.7); }
      for (let s = 0; s < 16; s += ag ? 1 : 2) Hh(s, s % 4 === 0 ? 0.5 : s % 2 === 0 ? 0.38 : 0.22, { dark });
      if (!ag) Hh(14, 0.32, { open: true, dark });
      if (b % 8 === 7) { Tm(12, 0.8, 150, 0.7); Tm(13, 0.75, 120, 0.7); Tm(14, 0.8, 95, 0.7); Tm(15, 0.9, 75, 0.7); }
    }
  } else if (st === 'boombap' || st === 'agitado') {
    K(0, 1); if (q === 3) { K(9, 0.8); K(14, 0.55); } else { K(7, 0.6); K(9, 0.85); }
    if (st === 'agitado' && odd) K(14, 0.5);
    if (brk) { Rm(4, 0.7); Rm(12, 0.7); }
    else {
      S(4, 1); S(12, 1); S(11, 0.1); if (odd) S(6, 0.16); if (q === 1) S(15, 0.14);
      if (st === 'agitado') for (let s = 0; s < 16; s++) Hh(s, s % 4 === 0 ? 0.6 : s % 2 === 0 ? 0.45 : 0.24, { dark });
      else {
        for (let s = 0; s < 16; s += 2) if (!(q === 3 && s === 14)) Hh(s, s % 4 === 0 ? 0.55 : 0.38, { dark });
        if (odd) { Hh(3, 0.18, { dark }); Hh(11, 0.18, { dark }); }
        if (q === 3) Hh(14, 0.4, { open: true, dark });
      }
    }
  } else if (st === 'vassoura') {
    K(0, 0.75); K(10, 0.55);
    if (brk) Rm(12, 0.5); else { Br(4, 1); Br(12, 1); if (odd) Br(14, 0.35); }
    for (let s = 0; s < 16; s += 2) Hh(s, 0.28, { dark: true });
  } else if (st === 'meio') {
    K(0, 1); K(11, 0.6); if (q === 3) K(14, 0.45);
    if (brk) Rm(8, 0.7); else { S(8, 1); S(14, 0.12); }
    for (let s = 0; s < 16; s += 2) Hh(s, s % 4 === 0 ? 0.42 : 0.3, { dark: true });
  } else if (st === 'esparso') {
    K(0, 0.9); K(9, 0.45);
    for (let s = 0; s < 16; s++) Sh(s, s % 4 === 0 ? 0.5 : s % 2 === 0 ? 0.32 : 0.15);
    if (odd) Rm(12, 0.45);
  } else if (st === 'piratas') {
    K(0, 1); K(3, 0.55); K(10, 0.85); S(8, 1); Rm(4, 0.3); Rm(12, 0.3);
    for (let s = 0; s < 16; s++) Hh(s, s % 4 === 0 ? 0.5 : s % 2 === 0 ? 0.4 : 0.22, { dark });
    if (q === 3) { Tm(12, 0.8, 140); Tm(13, 0.7, 120); Tm(14, 0.8, 100); Tm(15, 0.9, 85); }
  } else if (st === 'chuva') {
    K(0, 0.9); K(10, 0.65); Rm(4, 0.7); Rm(12, 0.7);
    for (let s = 0; s < 16; s += 2) Sh(s, s % 4 === 0 ? 0.5 : 0.3);
  }
  if (last && (st === 'boombap' || st === 'agitado' || st === 'meio')) { S(13, 0.25); S(14, 0.38); S(15, 0.5); }
  return h;
}

// Voz da melodia. o.from: altura da nota anterior ligada (portamento do lead).
function leadNote(kind, f, d, v, r, o = {}) {
  switch (kind) {
    case 'lead': return I.lead(f, d, v * 0.9, o);
    case 'lead-drive': return sat(I.lead(f, d, v, { ...o, lp: 2200 }), 2.2);
    case 'rhodes': return I.rhodes(f, d, v * 0.85);
    case 'rhodes-drive': return I.rhodes(f, d, v, { bark: 1.6 });
    case 'caixinha': return I.sino(f, d, v * 0.7, { ratio: 4, I: 0.8, k: 2.5, tail: 1.2 });
    case 'aah': return I.aah(f, d + 0.15, v);
    case 'guitarra': return I.corda(f, d, v, { r, mute: true });
    case 'feltro': return I.feltro(f, d, v);
    case 'flauta': return I.flauta(f, d, v, { r });
    case 'sino': return I.sino(f, d, v * 0.6, { ratio: 3.5, I: 1, k: 1, tail: 2.5 });
    case 'vibra': return I.vibra(f, d, v);
    case 'sinos-vento': return I.sino(f, 0.1, v * 0.5, { ratio: 4.2, I: 1.1, k: 2, tail: 2 });
  }
  throw new Error('voz desconhecida: ' + kind);
}

export function compor(T) {
  const R = k => rng('faixa|' + T.id + '|' + k), sw = T.swing ?? 0.57, g = grid(T.bpm, sw), syn = T.drums.startsWith('synth');
  const L = Math.round(T.bars * g.bar * SR), N = L + sec(2 * g.bar + 3), loopS = L / SR;
  const bus = {}; for (const k in MIX) bus[k] = buf(N);
  const hum = R('hum'), dr = R('bateria'), kicks = [], hz = sw <= 0.5 ? 0.005 : 0.010;
  const at = (b, s, late = 0) => Math.max(0, g.at(b, s) + late + hum.n() * hz);
  const V = v => Math.max(0.05, v * (1 + hum.n() * 0.12));

  // Forma: 32 compassos = A A' (melodia) B (substituta) A''; 16 compassos = base e melodia.
  const parseBar = s => s.split(' ').map((sym, i, a) => ({ c: chord(sym), s: a.length === 2 ? i * 8 : 0 }));
  const A = T.A.map(parseBar), B = (T.B || T.A).map(parseBar);
  const bars = (T.bars === 32 ? [A, A, A, A, B, B, A, A] : [A, A, A, A]).flat();
  const section = b => T.bars === 32 ? (b < 8 ? 'A' : b < 16 ? 'A1' : b < 24 ? 'B' : 'A2') : (b < 8 ? 'A' : 'A1');
  const chordAt = (b, s) => { const e = bars[((b % T.bars) + T.bars) % T.bars]; let c = e[0].c; for (const x of e) if (x.s <= s) c = x.c; return c; };

  // Bateria.
  for (let b = 0; b < T.bars; b++) {
    for (const [ins, s, v, o] of drumBar(T.drums, b, section(b), b === T.bars - 1)) {
      if (ins === 'kick') { const t = at(b, s); kicks.push(t); add(bus.kick, I.bumbo(V(v) * (T.kick || 1), syn ? { r: dr, f1: 48, f0: 150, k: 8 } : { r: dr, f1: T.kick ? 50 : 46 }), sec(t)); }
      else if (ins === 'snare') add(bus.snare, syn ? I.caixaGate(V(v), { r: dr }) : I.caixa(V(v), { r: dr, k: T.drums === 'piratas' ? 22 : 16 }), sec(at(b, s, syn ? 0.004 : 0.015)));
      else if (ins === 'clap') add(bus.snare, I.palmas(V(v), { r: dr }), sec(at(b, s, 0.006)));
      else if (ins === 'rim') add(bus.perc, I.aro(V(v), { r: dr }), sec(at(b, s, 0.01)));
      else if (ins === 'brush') add(bus.snare, I.vassoura(V(v), { r: dr }), sec(at(b, s, 0.012)));
      else if (ins === 'hat') add(bus.hats, I.chimbal(V(v), { r: dr, ...o }), sec(at(b, s)));
      else if (ins === 'shaker') add(bus.perc, I.chocalho(V(v), { r: dr }), sec(at(b, s)));
      else if (ins === 'tom') add(bus.perc, I.tom(o[0], V(v), o[1]), sec(at(b, s)));
    }
    if (T.prato && (b + 1) % 4 === 0) add(bus.perc, I.pratoInv(g.bar, 0.8, { r: dr }), sec(g.at(b, 0)));
  }

  // Acordes: um toque por acorde, antecipação no "e" do 4 nos compassos ímpares, retoques do comp.
  const hits = [];
  for (let b = 0; b < T.bars; b++) {
    for (const e of bars[b]) hits.push({ b, s: e.s, c: e.c, v: 0.62 });
    if (T.comp && section(b) !== 'A') for (const s of T.comp) if (!bars[b].some(e => e.s === s)) hits.push({ b, s, c: chordAt(b, s), v: 0.4 });
  }
  hits.sort((x, y) => x.b * 16 + x.s - (y.b * 16 + y.s));
  for (const h of hits) if (h.s === 0 && h.b % 2 === 0 && h.b > 0) { const p = hits.find(x => x.b === h.b - 1 && x.s >= 14); if (!p && chordAt(h.b - 1, 15).sym !== h.c.sym) { h.b -= 1; h.s = 14; } }
  hits.sort((x, y) => x.b * 16 + x.s - (y.b * 16 + y.s));
  // Teclado: "pad" e "juno" só pad; "x+pad" e "x+juno" somam pad ao Rhodes ou ao feltro. Juno: pad mais claro, chorus no barramento.
  const [kb, kp] = T.keys.split('+'), juno = { a: 0.25, rel: 0.8, det: 5, lp: 2200 };
  let prev = null;
  hits.forEach((h, i) => {
    const nx = hits[i + 1], t = at(h.b, h.s), tEnd = nx ? g.at(nx.b, nx.s) : T.bars * g.bar, d = Math.max(0.15, tEnd - t - 0.03);
    const v = voice(keyTones(h.c), prev); prev = v;
    const fs = v.map(mtof);
    if (kb === 'pad' || kb === 'juno') { add(bus.keys, I.pad(fs, d, V(0.7), kb === 'juno' ? juno : { a: 0.5, rel: 1 }), sec(t)); return; }
    if (kp) add(bus.pad, I.pad(fs, d, V(0.6), kp === 'juno' ? juno : { a: 0.7, rel: 1.2 }), sec(t));
    fs.forEach((f, k) => {
      const tk = t + k * 0.012, vv = V(h.v);
      const x = kb === 'feltro' ? I.feltro(f, d, vv) : I.rhodes(f, d, T.keys === 'rhodes-drive' ? vv * 1.2 : vv, T.keys === 'rhodes-drive' ? { bark: 1.6 } : {});
      add(bus.keys, x, sec(tk));
    });
  });

  // Baixo.
  const br = R('baixo'); let pb = 36;
  for (let b = 0; b < T.bars; b++) {
    const es = bars[b];
    es.forEach((e, j) => {
      const nxt = j + 1 < es.length ? es[j + 1] : bars[(b + 1) % T.bars][0], lastInBar = j + 1 === es.length;
      if (T.bass === 'sint') {
        const p = bassNote(e.c.bass, pb, 28, 40);
        [[0, 5, p, 1], [6, 2, p + 12, 0.7], [10, 4, p, 0.85]].forEach(([s, len, m, v]) => {
          add(bus.bass, I.sintBaixo(mtof(m), len * g.six, V(v), { from: mtof(pb), glide: 0.05 }), sec(at(b, s))); pb = m;
        });
        return;
      }
      // Colcheias retas: "oitavas" alterna fundamental e oitava; "pulso" fica na fundamental e antecipa o acorde seguinte.
      if (T.bass === 'oitavas' || T.bass === 'pulso') {
        const p = bassNote(e.c.bass, pb, 28, 40), endS = lastInBar ? 16 : nxt.s; pb = p;
        for (let s = e.s; s < endS; s += 2) {
          let m = T.bass === 'oitavas' && (s / 2) % 2 ? p + 12 : p;
          if (T.bass === 'pulso' && lastInBar && s === 14 && !T.pedal) m = bassNote(nxt.c.bass, p, 28, 40);
          add(bus.bass, I.sintBaixo(mtof(m), g.six * 2 - 0.03, V(s % 4 === 0 ? 0.95 : 0.75), { glide: 0 }), sec(at(b, s)));
        }
        return;
      }
      const sub = T.bass === 'sub', p = bassNote(e.c.bass, pb, sub ? 26 : 28, sub ? 38 : 45);
      const endS = lastInBar ? (sub || T.pedal ? 16 : 14) : nxt.s, len = (endS - e.s) * g.six - 0.02;
      add(bus.bass, I.baixo(mtof(p), len, V(0.9), { r: br, rel: sub ? 0.4 : 0.12 }), sec(at(b, e.s)));
      pb = p;
      if (lastInBar && !sub) {
        if (T.pedal) { if (b % 2) add(bus.bass, I.baixo(mtof(p), g.six * 3, V(0.6), { r: br }), sec(at(b, 10))); return; }
        const np = bassNote(nxt.c.bass, p), ap = np === p ? p + 7 - (p + 7 > 45 ? 12 : 0) : br() < 0.5 ? np + (np > p ? -1 : 1) : p + (np > p ? 7 : -5);
        add(bus.bass, I.baixo(mtof(ap), g.six * 2 - 0.02, V(0.7), { r: br }), sec(at(b, 14)));
      }
    });
  }

  // Melodia: motivo de 2 compassos em A' e A'' (deslocado), contramelodia mais grave e esparsa em B.
  // Com gancho (hook): ritmo reto, A'' repete A' dobrada na oitava e, se houver arpejo, B fica só com ele.
  const sc = MODES[T.mode], tonic = pc(T.tonic), lo = nm(T.lo), hi = nm(T.hi), lr = R('voz'), hk = !!T.hook;
  const rh = motifRhythm(R('ritmo'), T.dens, true, hk), rh2 = [...new Map(rh.map(n => [Math.min(30, n.s + 2), { s: Math.min(30, n.s + 2), len: n.len }])).values()];
  const contra = hk && T.arp ? [] : [[16, motifRhythm(R('contra'), Math.max(2, T.dens - 3), true, hk), lo - 5, lo + 7, 0.6]];
  const parts = !T.lead ? [] : T.bars === 32 ? [[8, rh, lo, hi, 0.8], ...contra, ...(hk ? [] : [[24, rh2, lo, hi, 0.8]])] : [[8, rh, lo, hi, 0.85]];
  for (const [b0, rhy, l, h, vel] of parts) {
    const ev = melody(R('mel' + b0), { bars: 8, chordAt: (bb, s) => chordAt(b0 + bb, s), scale: sc, tonic, lo: l, hi: h, rhythm: rhy, vel, hook: hk, penta: !!T.penta });
    const play = (b1, tr, gv) => {
      let pe = null;
      for (const e of ev) {
        const from = pe && pe.bar * 16 + pe.s + pe.len === e.bar * 16 + e.s ? mtof(pe.midi + tr) : undefined; pe = e;
        add(bus.lead, leadNote(T.lead, mtof(e.midi + tr), Math.max(0.12, e.len * g.six), V(e.vel * gv), lr, { from }), sec(at(b1 + e.bar, e.s)));
      }
    };
    play(b0, 0, 1);
    if (hk && T.bars === 32 && b0 === 8) { play(24, 0, 1); play(24, hi >= nm('C6') ? -12 : 12, 0.45); }
    if (T.lead === 'sinos-vento') for (let k = 0; k < 24; k++) { const b = b0 + lr.i(0, 7), s = lr.i(0, 15), c = chordAt(b, s); add(bus.lead, leadNote(T.lead, mtof(nm('C6') + ((c.pcs[lr.i(0, c.pcs.length - 1)] - 0 + 12) % 12)), 0.1, 0.35, lr), sec(at(b, s))); }
  }

  // Arpejo: colcheias (div 8) ou semicolcheias (div 16) subindo e descendo pelo acorde, uma oitava acima.
  // v: corda dedilhada, guitarra abafada ou pluck de sintetizador, cujo filtro abre ao longo de A.
  if (T.arp) {
    const A = T.arp, st = A.div === 16 ? 1 : 2;
    let pv = null;
    for (let b = 0; b < T.bars; b++) for (let s = 0; s < 16; s += st) {
      const c = chordAt(b, s), v = voice(keyTones(c), pv, 62, 86); pv = v;
      const up = v.concat(v.slice(1, -1).reverse()), m = up[(b * 16 / st + s / st) % up.length], f = mtof(m), d = g.six * st, vv = V(s % 4 === 0 ? 0.7 : 0.5);
      const x = A.v === 'pluck' ? I.pluck(f, d, vv, { lp: section(b) === 'A' ? 500 + 2000 * (b * 16 + s) / 128 : 2500 }) : I.corda(f, d, vv, { r: lr, mute: A.v === 'guitarra' });
      add(bus.arp, x, sec(at(b, s)));
    }
  }

  // Texturas.
  const tr = R('textura');
  if (T.tex === 'vento') { const x = noise(N, tr), c = Math.max(1, Math.round(loopS / 9)); sweep(x, 'bp', t => 1500 + 900 * Math.sin(TAU * c * t / loopS), 3); for (let i = 0; i < N; i++) x[i] *= 0.6 + 0.4 * Math.sin(TAU * (c + 1) * i / SR / loopS); add(bus.tex, x); }
  if (T.tex === 'estatica') { const x = filt(noise(N, tr), 'lp', 2500); for (let i = 0; i < N; i++) { x[i] *= 0.3; if (tr() < 25 / SR) for (let k = 0; k < 30 && i + k < N; k++) x[i + k] += tr.n() * Math.exp(-k / 6) * 2; } add(bus.tex, filt(x, 'hp', 400)); }
  if (T.tex === 'radio') { const x = filt(Float32Array.from(bus.lead), 'bp', 1600, 1.2); sat(gain(x, 4), 3); add(bus.tex, x, sec(0.37)); }

  // Processamento por barramento e nível.
  const loopHz = hz => Math.max(1, Math.round(hz * loopS)) / loopS;
  if (T.keys.startsWith('rhodes')) { const fr = T.bpm / 60 * 1.5; for (let i = 0; i < N; i++) bus.keys[i] *= 1 - 0.2 * (0.5 + 0.5 * Math.sin(TAU * fr * i / SR)); }
  if (T.keys === 'rhodes-drive') { toRms(bus.keys, -16); sat(bus.keys, 2.5); }
  if (T.echo) bus.lead = echo(bus.lead, T.echo * 60 / T.bpm, 0.35, 0.35, 2500);
  if (T.arp?.eco) bus.arp = echo(bus.arp, T.arp.eco * 60 / T.bpm, 0.4, 0.45, 2500);
  if (kb === 'juno') bus.keys = chorus(bus.keys, loopHz(0.5)); else if (kp === 'juno') bus.pad = chorus(bus.pad, loopHz(0.5));
  for (const k in bus) if (activeRms(bus[k]) > 1e-6) toRms(bus[k], MIX[k]);
  if (T.arp?.db) gain(bus.arp, db(T.arp.db));
  const duck = duckEnv(N, kicks, T.duck ?? 3, 0.12);
  for (const k of ['keys', 'pad', 'arp', 'tex', ...(T.duck ? ['bass'] : [])]) mul(bus[k], duck);

  // Soma, reverb por envio e volta da cauda para o início.
  const dry = buf(N), send = buf(N), sends = { keys: 0.5, pad: 0.6, lead: 0.8, arp: 0.6, snare: syn ? 0.12 : 0.3, perc: 0.3, hats: 0.1, tex: 0.4 };
  for (const k in bus) { add(dry, bus[k]); if (sends[k]) add(send, bus[k], 0, sends[k]); }
  const wet = reverb(send, { room: T.rev[0], damp: 0.45, wet: 1, dry: 0, pre: 0.012 });
  toRms(wet, todb(activeRms(dry)) + todb(T.rev[1]));
  add(dry, wet);
  const x = dry.slice(0, L); for (let i = L; i < N; i++) x[(i - L) % L] += dry[i];

  // Master lo-fi sobre duas voltas; fica a segunda (filtros e fita já em regime, periódicos no loop).
  let y = concat(x, x);
  filt(y, 'hp', 35);
  toRms(y, -16);
  y = wow(y, loopHz(0.35), T.wow, loopHz(5.5), 1.5);
  sat(y, 1.4);
  filt(y, 'lp', T.lp ?? 5500, 0.6);
  add(y, vinyl(y.length, R('vinil'), -34 + 4 + (T.vin || 0), -48 + 4 + (T.vin || 0)));
  const out = y.slice(L, 2 * L);
  toRms(out, -20); soft(out, -3, -9); if (peak(out) > db(-3)) toPeak(out, -3.05);
  return out;
}
