// Faixas da trilha: uma por linha. Progressões de 4 compassos; "Am11 D9" divide o compasso ao meio.
// keys: teclado que segura os acordes; lead: voz da melodia; drums: estilo da bateria; bass: baixo;
// tex: textura (vento, rádio, estática); lo/hi: âmbito da melodia; dens: notas por motivo de 2 compassos;
// wow: desvio da fita em cents; rev: reverb (sala e mistura); echo: eco da melodia (em tempos).
export const FAIXAS = [
  { id: 'doca', bpm: 72, bars: 32, tonic: 'C', mode: 'maior', A: ['Fmaj9', 'Em7', 'Dm9', 'G13sus4 G13'], B: ['Am9', 'D9', 'Fmaj7', 'G7sus4'], keys: 'rhodes', lead: 'rhodes', drums: 'vassoura', bass: 'baixo', lo: 'E4', hi: 'A5', dens: 6, wow: 4, rev: [0.6, 0.22], comp: [10] },
  { id: 'gelo', bpm: 78, bars: 32, tonic: 'G', mode: 'maior', A: ['Cmaj9', 'Bm7', 'Em9', 'Am11 D9'], B: ['Cmaj7', 'D6', 'Bm7', 'Em9'], keys: 'rhodes', lead: 'caixinha', drums: 'boombap', bass: 'baixo', tex: 'vento', lo: 'G5', hi: 'D7', dens: 7, wow: 4, rev: [0.7, 0.28], echo: 0.75 },
  { id: 'nebulosa', bpm: 70, bars: 32, tonic: 'D', mode: 'dorico', A: ['Dm9', 'G13', 'Dm9', 'Fmaj7 Em7'], B: ['Bbmaj7', 'Am7', 'Gm9', 'C9sus4'], keys: 'rhodes+pad', lead: 'aah', drums: 'boombap', bass: 'baixo', lo: 'A3', hi: 'D5', dens: 4, wow: 5, rev: [0.8, 0.34] },
  { id: 'ferro', bpm: 84, bars: 32, tonic: 'A', mode: 'menor', A: ['Am9', 'Fmaj7', 'Dm9', 'E7b9'], B: ['Cmaj7', 'G6', 'Fmaj7', 'E7sus4 E7'], keys: 'rhodes', lead: 'guitarra', drums: 'boombap', bass: 'baixo', lo: 'A3', hi: 'E5', dens: 7, wow: 3, rev: [0.5, 0.18], kick: 1.15 },
  { id: 'cemiterio', bpm: 68, bars: 32, tonic: 'E', mode: 'menor', A: ['Em9', 'Cmaj7', 'Am9', 'B7sus4 B7'], B: ['Gmaj7', 'D/F#', 'Cmaj7', 'B7'], keys: 'feltro', lead: 'feltro', drums: 'boombap', bass: 'baixo', tex: 'radio', lo: 'B4', hi: 'E6', dens: 5, wow: 9, rev: [0.7, 0.3] },
  { id: 'gigante', bpm: 66, bars: 32, tonic: 'F', mode: 'maior', A: ['Fmaj9', 'Am7', 'Bbmaj7', 'C9sus4'], B: ['Dm9', 'Gm7', 'Bbmaj7', 'C13'], keys: 'rhodes+pad', lead: 'flauta', drums: 'meio', bass: 'baixo', lo: 'C5', hi: 'F6', dens: 4, wow: 4, rev: [0.85, 0.32] },
  { id: 'vazio', bpm: 60, bars: 32, tonic: 'A', mode: 'menor', A: ['Am(add9)', 'Fmaj7#11', 'Am(add9)', 'Em7'], B: ['Dm9', 'Fmaj7', 'Em7', 'Am(add9)'], keys: 'pad', lead: 'sino', drums: 'esparso', bass: 'sub', lo: 'E5', hi: 'A6', dens: 3, wow: 4, rev: [0.92, 0.42], echo: 1.5 },
  { id: 'ions', bpm: 88, bars: 32, tonic: 'D', mode: 'menor', A: ['Dm9', 'Bbmaj7', 'Gm9', 'A7sus4 A7'], B: ['Fmaj7', 'C9', 'Bbmaj7', 'A7'], keys: 'rhodes', lead: 'vibra', drums: 'agitado', bass: 'baixo', lo: 'D5', hi: 'A6', dens: 7, wow: 3, rev: [0.6, 0.24], comp: [6, 10] },
  { id: 'piratas', bpm: 92, bars: 16, tonic: 'E', mode: 'frigio', A: ['Em(add9)/E', 'Fmaj7/E', 'Em9/E', 'Dsus2/E'], keys: 'rhodes-drive', lead: 'rhodes-drive', drums: 'piratas', bass: 'sint', lo: 'B4', hi: 'E6', dens: 7, wow: 3, rev: [0.5, 0.18], pedal: true },
  { id: 'chuva', bpm: 80, bars: 16, tonic: 'G', mode: 'mixo', A: ['Gsus2/G', 'F/G', 'Cmaj7/G', 'Fmaj7/G'], keys: 'pad', lead: 'sinos-vento', drums: 'chuva', bass: 'baixo', tex: 'estatica', lo: 'G5', hi: 'E7', dens: 4, wow: 4, rev: [0.8, 0.3], pedal: true, arp: true, echo: 0.75 },
];

// Níveis de mixagem (dBFS de RMS ativo por barramento) antes do master.
export const MIX = { kick: -15, snare: -20, hats: -29, perc: -26, bass: -17, keys: -19, pad: -24, lead: -19, arp: -22, tex: -33 };
