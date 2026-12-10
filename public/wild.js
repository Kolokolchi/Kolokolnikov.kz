import { createVoice } from './voice.js';

// Decorative motion is optional: the complete page remains readable without JS.
// three.js (~600 KB) loads on demand, so reveals and the video preview never wait for it.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealItems = [...document.querySelectorAll('[data-reveal]')];
const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.remove('reveal-pending');
    revealObserver.unobserve(entry.target);
  }
}, { threshold: 0.12 });
if (!reducedMotion.matches) {
  for (const item of revealItems) {
    if (item.getBoundingClientRect().top < window.innerHeight) continue;
    item.classList.add('reveal-pending');
    revealObserver.observe(item);
  }
}

// Manifest: the words light up as the heading travels through the viewport (complete without JS).
const litHeading = document.querySelector('[data-lit]');
if (litHeading) {
  const words = litHeading.textContent.trim().split(/\s+/);
  litHeading.setAttribute('aria-label', litHeading.textContent.trim());
  litHeading.replaceChildren(...words.flatMap((word, index) => {
    const span = document.createElement('span');
    span.className = 'lit-word';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = word;
    return index ? [' ', span] : [span];
  }));
  const spans = [...litHeading.querySelectorAll('.lit-word')];
  let litFrame = 0;
  const light = () => {
    litFrame = 0;
    const rect = litHeading.getBoundingClientRect();
    const start = window.innerHeight * .88, end = window.innerHeight * .36;
    const progress = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, (start - rect.top) / (start - end + rect.height * .5)));
    const lit = Math.round(progress * spans.length);
    spans.forEach((span, index) => span.classList.toggle('is-lit', index < lit));
  };
  const scheduleLight = () => { if (!litFrame) litFrame = requestAnimationFrame(light); };
  litHeading.classList.add('lit-ready');
  light();
  window.addEventListener('scroll', scheduleLight, { passive: true });
  window.addEventListener('resize', scheduleLight);
  reducedMotion.addEventListener('change', light);
}

// Local time of the studio: Kazakhstan keeps a fixed UTC+5 all year.
const clock = document.querySelector('[data-clock]');
if (clock) {
  const tick = () => {
    const now = new Date(Date.now() + 5 * 3600e3);
    clock.textContent = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} UTC+5`;
  };
  tick();
  setInterval(tick, 15e3);
}

const hero = document.querySelector('.hero');
let heroScene = null;
// A knock on the mark answers with metal: the blow, then the parts landing back in their seats.
// Both sets are synthesised by scripts/build-hero-sounds.mjs; see assets/hero/SOURCE.txt.
let heroKnock = null;
let heroLatch = null;
const heroSounds = (name, count) => Array.from({ length: count }, (_, index) =>
  new URL(`./assets/hero/${name}-${index + 1}.wav`, import.meta.url).href);
import('./hero-scene.js').then(({ createHeroScene }) => {
  heroScene = createHeroScene(document.querySelector('[data-hero-scene]'), {
    hero,
    onHit: () => heroKnock?.play(),
    onLatch: () => heroLatch?.play(),
  });
  if (heroScene) {
    heroKnock = createVoice(heroSounds('knock', 3), { volume: .5 });
    heroLatch = createVoice(heroSounds('latch', 3), { volume: .42 });
  } else hero.classList.add('scene-failed');
  syncHeroMotion();
}).catch(() => {
  // The static mark stays as the hero picture.
  hero.classList.add('scene-failed');
});
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  heroKnock?.destroy();
  heroLatch?.destroy();
});
const heroMotionToggle = document.querySelector('[data-hero-motion-toggle]');
let heroMotionUserPaused = false;
let heroVisible = true;
function syncHeroMotion() {
  // Paused by choice, the mark comes to rest as a finished object; off screen it only waits.
  const still = heroMotionUserPaused || reducedMotion.matches;
  hero.classList.toggle('motion-paused', still);
  heroScene?.setPaused(still || !heroVisible || document.hidden, { settle: still });
  if (!heroMotionToggle) return;
  const label = heroMotionUserPaused ? 'Продолжить анимацию' : 'Приостановить анимацию';
  heroMotionToggle.hidden = reducedMotion.matches || !heroScene;
  heroMotionToggle.setAttribute('aria-pressed', String(heroMotionUserPaused));
  heroMotionToggle.setAttribute('aria-label', label);
  heroMotionToggle.title = label;
}
heroMotionToggle?.addEventListener('click', () => {
  heroMotionUserPaused = !heroMotionUserPaused;
  syncHeroMotion();
});
syncHeroMotion();
new IntersectionObserver(entries => {
  heroVisible = entries[0].isIntersecting;
  hero.classList.toggle('ambient-paused', !heroVisible || document.hidden);
  syncHeroMotion();
}).observe(hero);

const preview = document.querySelector('#motion-preview');
const toggle = document.querySelector('.motion-toggle');
let previewVisible = false;
let userPaused = false;
let userRequestedPlay = false;
function reflectPlayback() {
  const playing = !preview.paused;
  toggle.setAttribute('aria-pressed', String(playing));
  toggle.setAttribute('aria-label', playing ? 'Приостановить превью' : 'Воспроизвести превью');
}
async function syncPlayback() {
  if (previewVisible && !document.hidden && !userPaused && (!reducedMotion.matches || userRequestedPlay)) {
    try { await preview.play(); } catch { /* The poster remains usable when autoplay is blocked. */ }
  } else preview.pause();
  reflectPlayback();
}
new IntersectionObserver(entries => {
  previewVisible = entries[0].isIntersecting;
  syncPlayback();
}, { threshold: 0.2 }).observe(preview);
toggle.addEventListener('click', () => {
  userPaused = !preview.paused;
  userRequestedPlay = !userPaused;
  syncPlayback();
});
preview.addEventListener('play', reflectPlayback);
preview.addEventListener('pause', reflectPlayback);
document.addEventListener('visibilitychange', () => {
  hero.classList.toggle('ambient-paused', !heroVisible || document.hidden);
  syncHeroMotion();
  syncPlayback();
});
reducedMotion.addEventListener('change', () => {
  syncHeroMotion();
  if (reducedMotion.matches) {
    revealObserver.disconnect();
    revealItems.forEach(item => item.classList.remove('reveal-pending'));
    userRequestedPlay = false;
  }
  syncPlayback();
});
