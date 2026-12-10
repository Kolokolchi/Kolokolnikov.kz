// Static APCA gate for the portfolio stylesheets (Bronze Simple Mode, see scripts/apca.mjs).
//   npm run check:apca
// 1. Colour tokens: every text/fill/line token is measured against the surfaces of its own tone.
//    The page is built from four tones (carbon, paper, lime, orange); each re-declares the neutrals.
// 2. Type floor: no font-size below the content minimum (12px) in any stylesheet.
// The rendered-page audit (scripts/apca-audit.mjs) covers composition: overlays and media.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { lc } from './apca.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (file) => readFile(path.join(root, file), 'utf8');

function tokens(css, selector) {
  const start = css.indexOf(selector + '{');
  if (start < 0) throw new Error(`Missing ${selector} in stylesheet`);
  const body = css.slice(start + selector.length + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+)/g)].map((m) => [m[1], m[2].trim()]));
}

const failures = [];
const report = [];
function expect(label, value, min) {
  const ok = value >= min;
  report.push(`${ok ? 'ok  ' : 'FAIL'} ${label}: Lc ${value.toFixed(1)} (min ${min})`);
  if (!ok) failures.push(label);
}
// Absolute Lc of a (possibly translucent) colour over an opaque background.
const text = (color, bg) => Math.abs(lc(color, bg));

// --- 1. Tokens -------------------------------------------------------------------------------
const styles = await read('public/styles.css');
const base = tokens(styles, ':root');
const tone = (name) => ({ ...base, ...tokens(styles, `[data-tone="${name}"]`) });
const SURFACES = ['bg', 'surface', 'surface-2'];

// Carbon (default) and paper carry running text: --text/--muted at 12–14px; --soft is the paragraph
// colour (Lc 90 on the block itself, Lc 75 on raised surfaces).
// Paper's --surface-2 is the pressed/hover fill: too dark for Lc 90, so it carries 15px+ copy only.
const carbon = tone('dark');
const paper = { ...tone('paper'), ...tokens(styles, '[data-tone="paper"] [data-accent="blue"]') };
const smallText = (name, surface) => !(name === 'paper' && surface === 'surface-2');
for (const [name, t] of [['carbon', carbon], ['paper', paper]]) {
  for (const surface of SURFACES) {
    if (smallText(name, surface)) {
      expect(`${name}: --text on --${surface} (any size)`, text(t.text, t[surface]), 90);
      expect(`${name}: --muted on --${surface} (12–14px text)`, text(t.muted, t[surface]), 90);
    } else {
      expect(`${name}: --text on --${surface} (15px+ copy only)`, text(t.text, t[surface]), 75);
    }
    expect(`${name}: --soft on --${surface} (${surface === 'bg' ? 'paragraphs from 14px' : '15px+ copy'})`, text(t.soft, t[surface]), surface === 'bg' ? 90 : 75);
    expect(`${name}: --faint on --${surface} (spot text)`, text(t.faint, t[surface]), 30);
  }
  expect(`${name}: --line-strong on --bg (outlines, Lc 15)`, text(t['line-strong'], t.bg), 15);
  expect(`${name}: --line-input on --bg (field borders)`, text(t['line-input'], t.bg), 30);
  expect(`${name}: --btn-ink on --btn-bg (button labels)`, text(t['btn-ink'], t['btn-bg']), 90);
  expect(`${name}: --tag-ink on --tag-bg (12px tags)`, text(t['tag-ink'], t['tag-bg']), 90);
}

// Accents on carbon: three hues, each with a text pair, a ring colour and a fill for ink labels.
for (const accent of ['blue', 'lime', 'orange']) {
  const t = { ...carbon, ...tokens(styles, `[data-accent="${accent}"]`) };
  for (const surface of SURFACES) {
    expect(`carbon/${accent}: --accent-text on --${surface} (12–14px)`, text(t['accent-text'], t[surface]), 90);
    expect(`carbon/${accent}: --accent-bright on --${surface} (15px+)`, text(t['accent-bright'], t[surface]), 75);
  }
  expect(`carbon/${accent}: --accent on --bg (2px focus ring, fine non-text)`, text(t.accent, t.bg), 45);
  expect(`carbon/${accent}: ink on --accent-fill (15px+ labels)`, text(base.ink, t['accent-fill']), 75);
  expect(`carbon/${accent}: ink on --accent (arrow in the hover chip, fine non-text)`, text(base.ink, t.accent), 45);
}

// Accent on paper: one deep blue family.
for (const surface of SURFACES) {
  if (smallText('paper', surface)) expect(`paper/blue: --accent-text on --${surface} (12–14px)`, text(paper['accent-text'], paper[surface]), 90);
  expect(`paper/blue: --accent-bright on --${surface} (15px+)`, text(paper['accent-bright'], paper[surface]), 75);
}
expect('paper/blue: --accent on --bg (2px focus ring, marks)', text(paper.accent, paper.bg), 45);
expect('paper/blue: ink on --accent-fill (15px+ labels)', text(base.ink, paper['accent-fill']), 75);

// Colour blocks. Ink is the only text colour; the block decides the smallest size it may carry:
// lime holds Lc 75 (15px+), orange holds Lc 60 (24px+). Anything smaller sits on an ink tag or button.
for (const [name, min, size] of [['lime', 75, '15px+'], ['orange', 60, '24px+']]) {
  const t = tone(name);
  for (const role of ['text', 'muted', 'soft', 'faint', 'accent-text', 'accent-bright']) {
    if (t[role] === base.ink) continue;
    failures.push(`${name}: --${role} must be ink`);
    report.push(`FAIL ${name}: --${role} is ${t[role]}, expected ink ${base.ink}`);
  }
  expect(`${name}: ink on --bg (${size} text)`, text(t.text, t.bg), min);
  expect(`${name}: ink on --surface-2 (${size} text)`, text(t.text, t['surface-2']), min);
  expect(`${name}: --line-strong on --bg (outlines, Lc 15)`, text(t['line-strong'], t.bg), 15);
  expect(`${name}: --line-input on --bg (field borders)`, text(t['line-input'], t.bg), 30);
  expect(`${name}: --btn-ink on --btn-bg (button labels)`, text(t['btn-ink'], t['btn-bg']), 90);
  expect(`${name}: --tag-ink on --tag-bg (12px tags)`, text(t['tag-ink'], t['tag-bg']), 90);
  expect(`${name}: block colour on ink (icons inside ink buttons, fine non-text)`, text(t.bg, base.ink), 45);
}

// --- 2. Type floor ---------------------------------------------------------------------------
const files = ['public/styles.css', 'public/wild.css', 'public/work.css', 'public/video.css', 'public/showcase.css',
  'public/project-assembly.css', 'public/scroll-cat.css', 'app/globals.css'];
let sizes = 0;
for (const file of files) {
  const css = (await read(file)).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].trim();
    for (const fs of m[2].matchAll(/font-size:\s*([\d.]+)px/g)) {
      sizes++;
      const px = parseFloat(fs[1]);
      if (px >= 12) continue;
      failures.push(`${file}: ${selector} font-size ${px}px < 12px`);
      report.push(`FAIL ${file}: "${selector}" uses ${px}px (content text minimum is 12px)`);
    }
  }
}
report.push(`ok   type floor: ${sizes} px font sizes in ${files.length} stylesheets, none below 12px`);

console.log(report.join('\n'));
if (failures.length) {
  console.error(`\nAPCA check failed: ${failures.length} problem(s).`);
  process.exit(1);
}
console.log(`\nAPCA check passed (${report.length} checks).`);
