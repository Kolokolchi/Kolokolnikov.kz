// The two sounds of the hero mark, synthesised here: no recordings, no third-party material.
// `knock` is the blow (a click, a low thud and a short ring of inharmonic partials, like a steel
// block struck with a tool); `latch` is the parts landing back in their seats (two dry ticks).
// Three variants of each, so repeated knocks do not sound copied. The output is deterministic:
// re-run with `npm run build:sounds` after changing a number and commit the files.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const RATE = 32000;
const directory = fileURLToPath(new URL('../public/assets/hero/', import.meta.url));

// mulberry32: a small seeded generator, so every build writes the same bytes.
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function render(seconds, voices) {
  const samples = new Float64Array(Math.round(seconds * RATE));
  for (const voice of voices) voice(samples);
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  const fadeIn = 8;
  const fadeOut = Math.round(0.008 * RATE);
  return samples.map((value, index) => {
    const edge = Math.min(1, index / fadeIn, (samples.length - 1 - index) / fadeOut);
    return value / peak * 0.86 * edge;
  });
}

// A burst of bright noise: the contact itself.
const click = (at, level, decay, next) => samples => {
  let previous = 0;
  for (let index = Math.round(at * RATE); index < samples.length; index += 1) {
    const time = index / RATE - at;
    const noise = next() * 2 - 1;
    // First difference: keeps the top of the spectrum, drops the rumble.
    samples[index] += (noise - previous * 0.82) * level * Math.exp(-time / decay);
    previous = noise;
  }
};

// The weight behind the blow: a sine that drops in pitch and dies quickly.
const thud = (at, level, from, to, decay) => samples => {
  let phase = 0;
  for (let index = Math.round(at * RATE); index < samples.length; index += 1) {
    const time = index / RATE - at;
    phase += 2 * Math.PI * (to + (from - to) * Math.exp(-time / 0.03)) / RATE;
    samples[index] += Math.sin(phase) * level * Math.exp(-time / decay);
  }
};

// The ring: partials that are not multiples of one another (that is what makes it metal), each
// doubled by a slightly detuned twin, higher ones dying sooner.
const ring = (at, base, partials, next) => samples => {
  for (const [ratio, level, decay] of partials) {
    for (const [detune, share] of [[1, 1], [1.007, 0.4]]) {
      const frequency = base * ratio * detune;
      const offset = next() * Math.PI * 2;
      for (let index = Math.round(at * RATE); index < samples.length; index += 1) {
        const time = index / RATE - at;
        samples[index] += Math.sin(2 * Math.PI * frequency * time + offset) * level * share * Math.exp(-time / decay);
      }
    }
  }
};

const BLOCK = [[1, 0.42, 0.11], [1.83, 0.3, 0.085], [2.76, 0.26, 0.07], [3.64, 0.18, 0.05], [5.4, 0.14, 0.04], [6.7, 0.09, 0.03], [8.93, 0.06, 0.022]];
const SEAT = [[1, 0.4, 0.035], [2.3, 0.3, 0.025], [3.9, 0.2, 0.018], [6.2, 0.1, 0.012]];

function knock(base, seed) {
  const next = random(seed);
  return render(0.42, [click(0, 0.55, 0.0025, next), thud(0, 0.7, 210, 120, 0.05), ring(0, base, BLOCK, next)]);
}

function latch(base, gap, seed) {
  const next = random(seed);
  return render(0.2, [
    click(0, 0.5, 0.0012, next), thud(0, 0.45, 160, 120, 0.022), ring(0, base, SEAT, next),
    click(gap, 0.3, 0.0012, next), ring(gap, base * 1.12, SEAT.map(([ratio, level, decay]) => [ratio, level * 0.6, decay]), next),
  ]);
}

function wav(samples) {
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((value, index) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value)) * 32767), 44 + index * 2));
  return data;
}

const files = [
  ['knock-1.wav', knock(720, 11)], ['knock-2.wav', knock(660, 23)], ['knock-3.wav', knock(790, 37)],
  ['latch-1.wav', latch(1500, 0.028, 41)], ['latch-2.wav', latch(1380, 0.034, 53)], ['latch-3.wav', latch(1640, 0.024, 67)],
];
await mkdir(directory, { recursive: true });
let bytes = 0;
for (const [name, samples] of files) {
  const data = wav(samples);
  bytes += data.length;
  await writeFile(directory + name, data);
}
console.log(`Hero sounds: ${files.length} files, ${(bytes / 1024).toFixed(0)} KB, ${RATE / 1000} kHz mono.`);
