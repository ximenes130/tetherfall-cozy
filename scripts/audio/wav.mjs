// Leitura e gravação de WAV PCM 16 bit mono, com dither TPDF determinístico.
import { writeFileSync, readFileSync } from 'node:fs';
import { SR, rng } from './dsp.mjs';

export function wavBytes(x, sr = SR, seed = 'dither') {
  const r = rng(seed), n = x.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.round(x[i] * 32767 + (r() - r()));
    b.writeInt16LE(Math.max(-32768, Math.min(32767, v)), 44 + i * 2);
  }
  return b;
}
export const writeWav = (path, x, sr = SR, seed = path) => writeFileSync(path, wavBytes(x, sr, seed));

// Lê o cabeçalho e as amostras (para --verificar).
export function readWav(path) {
  const b = readFileSync(path);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error(path + ': não é WAV');
  let p = 12, fmt = null, data = null;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4), sz = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { fmt: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') data = [p + 8, sz];
    p += 8 + sz + (sz & 1);
  }
  const n = data[1] / 2, x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = b.readInt16LE(data[0] + i * 2) / 32768;
  return { ...fmt, x, bytes: b.length };
}
