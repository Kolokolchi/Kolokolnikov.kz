// Open Graph cards (1200×630 JPEG) for link previews: public/assets/og/home.jpg and one card per
// case in public/assets/og/projects/<id>.jpg. Run locally after adding or renaming a project, and
// for every card after a change of fonts or colour tokens:
//   node scripts/build-og.mjs [project-id …]
// The cards are committed, so the Pages workflow needs no browser. Playwright is not a dependency
// of this repository: the script uses PLAYWRIGHT_MODULE (path to a project that has it installed)
// or the copy in D:\Anti-Gravity\kinetic-equipment-matrix. build-seo.mjs falls back to the case
// screenshot when a card is missing.

import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './build-seo.mjs';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
// Assets are served from public/ through a routed fake origin (file:// blocks web fonts).
const base = 'https://og.portfolio.invalid/';
const host = process.env.PLAYWRIGHT_MODULE || 'D:/Anti-Gravity/kinetic-equipment-matrix';
const { chromium } = createRequire(path.join(host, 'package.json'))('playwright');

const escapeHtml = value => String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
// The cards take fonts and colour tokens from the site's own stylesheet, so they follow the design system.
const frame = (content, extra = '') => `<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="${base}">
<link rel="stylesheet" href="styles.css"><style>
html,body{width:1200px;height:630px;overflow:hidden}
.card{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--bg);color:var(--text)}
.bar{position:absolute;left:56px;right:56px;display:flex;align-items:center;justify-content:space-between;gap:40px;font-family:var(--mono);font-size:21px;font-weight:500;line-height:1;letter-spacing:.07em;text-transform:uppercase;white-space:nowrap}
.bar-top{top:0;height:88px;border-bottom:1px solid var(--line-strong)}
.bar-bottom{bottom:0;height:80px;border-top:1px solid var(--line-strong)}
.square{display:inline-block;width:13px;height:13px;margin-right:16px;background:var(--accent)}
.sign{display:flex;align-items:center;gap:14px;font-family:var(--display);font-size:33px;font-weight:800;letter-spacing:.01em}
.sign img{width:56px;height:38px;object-fit:contain}
.sign i{font-style:normal;color:var(--accent)}
${extra}
</style></head><body><div class="card">${content}</div></body></html>`;

function homeCard() {
  return frame(`<div class="bar bar-top"><span><span class="square"></span>Независимый дизайнер и разработчик</span><span>Казахстан</span></div>
<h1>Корней<em>Колокольников</em></h1>
<img class="mark" src="assets/brand/mark-blue.svg" alt="">
<div class="bar bar-bottom"><span>Сайты · 3D · Видео · Инженерия</span><span>Портфолио</span></div>`, `
h1{position:absolute;left:48px;top:140px;font-weight:900;font-size:232px;line-height:.79;letter-spacing:-.02em;white-space:nowrap}
h1 em{display:block}
.mark{position:absolute;right:52px;top:102px;width:320px;max-width:none}`);
}

// A name may break after an underscore; a dash stays with the word before it, an ampersand and a short
// Russian preposition with the word after them.
const titleHtml = name => escapeHtml(name).replace(/_/g, '_<wbr>').replace(/ ([—–]) /g, '\u00a0$1 ')
  .replace(/ &amp; /g, ' &amp;\u00a0').replace(/(^| )([а-яё]{1,2}) /giu, '$1$2\u00a0');

function projectCard(project) {
  return frame(`<div class="bar bar-top"><span class="sign"><img src="assets/brand/mark-blue.svg" alt=""><span>Korney Kolokolnikov<i>.</i></span></span><span>${escapeHtml(project.tags.join(' / '))}</span></div>
<div class="copy"><p class="tag">${escapeHtml(project.type)}</p><h1 data-fit>${titleHtml(project.name)}</h1><p class="lead">${escapeHtml(project.summary)}</p></div>
<div class="shot"><img src="${project.image}" alt=""></div>`, `
.copy{position:absolute;left:56px;top:126px;width:468px;height:462px;display:flex;flex-direction:column;align-items:flex-start;overflow:hidden}
.tag{flex:none;padding:8px 12px 7px;font-size:19px}
h1{flex:none;width:100%;margin-top:22px;font-size:168px;line-height:.86;letter-spacing:-.012em;text-wrap:wrap}
.lead{flex:none;margin-top:auto;padding-top:24px;font-size:24px;line-height:1.4;color:var(--soft);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.shot{position:absolute;left:560px;top:88px;right:0;bottom:0;overflow:hidden;border-left:1px solid var(--line-strong);background:var(--surface)}
.shot img{width:100%;height:100%;max-width:none;object-fit:cover;object-position:left top}`);
}

const { projects } = await loadData(publicDir);
const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.route(`${base}**`, route => {
    const file = path.join(publicDir, decodeURIComponent(new URL(route.request().url()).pathname));
    if (!file.startsWith(publicDir)) return route.abort();
    return route.fulfill({ path: file });
  });
  await page.route(url => !url.href.startsWith(base) && url.protocol !== 'data:' && url.href !== 'about:blank', route => route.abort());
  const render = async (html, target) => {
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(async () => {
      const text = document.body.innerText;
      const faces = ['300 40px "Sofia Sans XC"', '800 40px "Sofia Sans XC"', '900 40px "Sofia Sans XC"', '400 20px "Golos Text"', '500 20px "JetBrains Mono"'];
      await Promise.all(faces.map(face => document.fonts.load(face, text)));
      await document.fonts.ready;
      // Shrink a project name until no word overflows, it takes at most three lines and the column fits.
      const title = document.querySelector('h1[data-fit]');
      if (!title) return;
      const copy = title.parentElement;
      for (let size = 168; size >= 56; size -= 4) {
        title.style.fontSize = `${size}px`;
        const lines = Math.round(title.offsetHeight / (size * .86));
        if (title.scrollWidth <= title.clientWidth && lines <= 3 && copy.scrollHeight <= copy.clientHeight) break;
      }
    });
    await mkdir(path.dirname(target), { recursive: true });
    await page.screenshot({ path: target, type: 'jpeg', quality: 86 });
    console.log(path.relative(publicDir, target));
  };
  if (!only.length) await render(homeCard(), path.join(publicDir, 'assets/og/home.jpg'));
  for (const project of projects.filter(item => !only.length || only.includes(item.id))) {
    await render(projectCard(project), path.join(publicDir, `assets/og/projects/${project.id}.jpg`));
  }
} finally {
  await browser.close();
}
