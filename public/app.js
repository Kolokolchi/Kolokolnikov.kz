import { projects } from './projects.js';
import { createProjectAssembly, mountProjectAssemblies } from './project-assembly.js';

// Home page: featured cases with scroll-assembled previews, the full project index,
// the header (tone follows the section under it, hides on the way down) and the mobile menu.
const FEATURED = 6;
const grid = document.querySelector('#projects-grid');
const indexList = document.querySelector('#projects-index');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let selectedFilter = 'all';
const create = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};
const pad = number => String(number).padStart(2, '0');
const caseHref = project => `projects/${encodeURIComponent(project.id)}/`;

function renderFeatured() {
  grid.replaceChildren(...projects.slice(0, FEATURED).map((project, index) => {
    const article = create('article', 'project-card');
    const link = createProjectAssembly(project);
    const caption = create('div', 'project-caption');
    const meta = create('div', 'project-meta');
    meta.append(create('span', 'project-num', pad(index + 1)), create('span', 'project-type', project.type));
    const titleLink = create('a', 'project-title');
    titleLink.href = link.href;
    titleLink.append(create('h3', '', project.name));
    const tags = create('div', 'project-tags');
    tags.append(...project.tags.map(tag => create('span', '', tag)));
    caption.append(meta, titleLink, create('p', 'project-description', project.summary), tags);
    article.append(link, caption);
    return article;
  }));
  mountProjectAssemblies(grid);
}

function renderIndex() {
  const matching = projects.filter(project => selectedFilter === 'all' || project.category === selectedFilter);
  indexList.replaceChildren(...matching.map(project => {
    const item = create('li', 'index-row');
    const link = create('a');
    link.href = caseHref(project);
    link.dataset.preview = project.image;
    const arrow = create('span', 'index-arrow', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(
      create('span', 'index-num', pad(projects.indexOf(project) + 1)),
      create('span', 'index-name', project.name),
      create('span', 'index-type', project.type),
      create('span', 'index-tags', project.tags.join(' · ')),
      create('span', 'index-status', project.status),
      arrow,
    );
    item.append(link);
    return item;
  }));
}

document.querySelector('#project-count').textContent = projects.length;
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  selectedFilter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  renderIndex();
}));
renderFeatured();
renderIndex();

// A preview of the hovered row follows the pointer (mouse only; rows stay plain links elsewhere).
const preview = document.querySelector('[data-index-preview]');
if (preview) {
  const image = preview.querySelector('img');
  let targetX = 0, targetY = 0, x = 0, y = 0, frame = 0;
  const step = () => {
    x += (targetX - x) * .2;
    y += (targetY - y) * .2;
    preview.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    frame = Math.abs(targetX - x) + Math.abs(targetY - y) > .5 ? requestAnimationFrame(step) : 0;
  };
  const hide = () => preview.classList.remove('is-visible');
  indexList.addEventListener('pointermove', event => {
    if (!finePointer.matches || event.pointerType !== 'mouse') return;
    const link = event.target.closest('a[data-preview]');
    if (!link) { hide(); return; }
    if (image.getAttribute('src') !== link.dataset.preview) image.src = link.dataset.preview;
    const box = indexList.getBoundingClientRect();
    targetX = event.clientX - box.left;
    targetY = event.clientY - box.top;
    if (!preview.classList.contains('is-visible') || reducedMotion.matches) { x = targetX; y = targetY; }
    preview.classList.add('is-visible');
    if (!frame) frame = requestAnimationFrame(step);
  });
  indexList.addEventListener('pointerleave', hide);
  window.addEventListener('scroll', hide, { passive: true });
}

/* ---------- Header ---------- */
const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const toned = [...document.querySelectorAll('main > [data-tone], body > footer[data-tone]')];
let lastY = window.scrollY, headerFrame = 0;
function syncHeader() {
  headerFrame = 0;
  const y = window.scrollY;
  header.classList.toggle('is-top', y < 12);
  if (!nav.classList.contains('open')) {
    if (y > lastY + 4 && y > 480) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= 480) header.classList.remove('is-hidden');
  }
  lastY = y;
  const probe = header.offsetHeight / 2;
  let tone = 'dark';
  for (const section of toned) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= probe && rect.bottom > probe) { tone = section.dataset.tone; break; }
  }
  if (header.dataset.tone !== tone) header.dataset.tone = tone;
}
const scheduleHeader = () => { if (!headerFrame) headerFrame = requestAnimationFrame(syncHeader); };
window.addEventListener('scroll', scheduleHeader, { passive: true });
window.addEventListener('resize', scheduleHeader);
header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
syncHeader();

// The link of the section in view is marked in the navigation; the mark goes out with the section
// (hero, manifest and the blocks without a link of their own carry none).
const navLinks = new Map([...nav.querySelectorAll('a[href^="#"]')].map(link => [link.getAttribute('href').slice(1), link]));
const sectionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const current = navLinks.get(entry.target.id);
    if (!entry.isIntersecting) { current.removeAttribute('aria-current'); continue; }
    navLinks.forEach(link => {
      if (link === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach((link, id) => { const section = document.getElementById(id); if (section) sectionObserver.observe(section); });

/* ---------- Mobile menu ---------- */
function closeMenu(restoreFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Открыть меню');
  nav.classList.remove('open'); document.body.classList.remove('menu-open');
  if (restoreFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open);
  if (open) { header.classList.remove('is-hidden'); nav.querySelector('a').focus(); }
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (!nav.classList.contains('open')) return;
  if (event.key === 'Escape') closeMenu(true);
  if (event.key === 'Tab') {
    const links = [...nav.querySelectorAll('a')];
    if (!event.shiftKey && document.activeElement === links.at(-1)) { event.preventDefault(); menuButton.focus(); }
    else if (event.shiftKey && document.activeElement === menuButton) { event.preventDefault(); links.at(-1).focus(); }
  }
});
window.matchMedia('(min-width:1001px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
