---
name: Korney Kolokolnikov portfolio
description: December 2026 redesign — condensed display type, four colour tones, square geometry; the KK mark, the roaming cat and the sound feedback are kept.
colors:
  ink: "#0b0c0e"
  chalk: "#f4f2ec"
  paper: "#eceae3"
  blue: "#4aafff"
  lime: "#b1ed45"
  orange: "#ff9549"
  carbon-bg: "#0b0c0e"
  carbon-surface: "#15171a"
  carbon-surface-2: "#1e2125"
  carbon-text: "#f4f2ec"
  carbon-muted: "#ebe9e3"
  carbon-soft: "#e8e6e0"
  carbon-faint: "#8a8e94"
  paper-bg: "#eceae3"
  paper-surface: "#e8e6de"
  paper-surface-2: "#dedcd3"
  paper-text: "#0b0c0e"
  paper-soft: "#1b1d20"
  paper-faint: "#6f737a"
  paper-accent: "#0a62e0"
  paper-accent-bright: "#002f7e"
  blue-bright: "#a9d9ff"
  blue-text: "#d7edff"
  lime-bright: "#daff98"
  orange-bright: "#ffd0a9"
  orange-text: "#ffe6d3"
typography:
  display:
    fontFamily: "'Sofia Sans XC' (Sofia Sans Extra Condensed, variable), 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(88px, min(16.4vw, 26.2svh), 340px)"
    fontWeight: 900
    lineHeight: 0.8
    textTransform: uppercase
  headline:
    fontFamily: "'Sofia Sans XC'"
    fontSize: "clamp(56px, 11vw, 190px)"
    fontWeight: 800
    lineHeight: 1
    textTransform: uppercase
  title:
    fontFamily: "'Sofia Sans XC'"
    fontSize: "clamp(30px, 3.2vw, 52px)"
    fontWeight: 800
    lineHeight: 0.92
    textTransform: uppercase
  body:
    fontFamily: "'Golos Text', system-ui, Arial, sans-serif"
    fontSize: "16px"
    lineHeight: 1.6
  copy:
    fontFamily: "'Golos Text'"
    fontSize: "15px"
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: ".06em"
    textTransform: uppercase
rounded:
  all: "2px"
spacing:
  gutter: "clamp(18px, 4.4vw, 64px)"
  section: "clamp(76px, 10.5vw, 176px)"
  wrap: "1760px"
  header: "68px"
components:
  button-primary:
    backgroundColor: "var(--btn-bg)"
    textColor: "var(--btn-ink)"
    rounded: "{rounded.all}"
    minHeight: "54px"
    fontSize: "15px"
  button-outline:
    borderColor: "var(--line-strong)"
    textColor: "var(--text)"
  tag:
    backgroundColor: "var(--tag-bg)"
    textColor: "var(--tag-ink)"
    fontSize: "12px"
  filter-active:
    backgroundColor: "var(--text)"
    textColor: "var(--bg)"
---

# Design System: Korney Kolokolnikov portfolio

## Overview

**Creative North Star: "Идея. Форма. Движение."**

The December 2026 redesign replaced the serif-and-pills look with an editorial poster language: very large condensed uppercase type, flat colour blocks, square corners, monospace labelling and hairline rules. Colour lives in whole sections and in small solid marks; text stays neutral. The KK mark, the Russian copy, the roaming cat and the sound feedback (the voice on «Связаться», the meow) are unchanged.

**Key characteristics**

- Type is the main image: headings run to the full column width, a heavy line followed by a light one (`<em>` inside `h1`–`h3` = weight 300).
- Four tones — carbon, paper, lime, orange — each a full-bleed block with its own neutrals.
- No gradients, glows, pills or glass. Labels over pictures are solid tags.
- Motion is functional: reveals, the lit manifest words, the marquee, the dealt decks; all of it stops for reduced motion.

## Colors and tones

`public/styles.css` owns every token. A tone is set with `data-tone="dark|paper|lime|orange"` on a section; the attribute repaints the box and re-declares all neutrals (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--soft`, `--faint`, `--line*`, `--btn-*`, `--tag-*`), so components inside need no overrides. `data-accent="blue|lime|orange"` chooses the accent family on carbon.

- **Carbon** (default): hero, works, 3D, video, about, footer, every inner page.
- **Paper**: manifest, engineering, brands, decks. The accent there is one deep blue (`#0a62e0`, text `#002f7e` / `#04122e`).
- **Lime**: the client demo block. **Orange**: contact. On both, ink is the only text colour and buttons and tags are ink.
- The home order alternates tones so two loud blocks never touch: hero → manifest (paper) → marquee → works → engineering (paper) → 3D → video → brands (paper) → decks (paper) → demos (lime) → about → contact (orange) → footer.

**The Semantic Color Rule.** Blue is exploration, lime is the client space, orange is starting a conversation. The header takes the tone of the block under it (`public/app.js`), and the brand mark switches to the matching SVG (`public/theme.js`).

**Never put `data-tone` on an overlay.** The attribute paints a background; the cat overlay stores the tone it sits on as `data-ground` instead.

## Contrast — APCA

The site follows APCA Bronze Simple Mode (algorithm 0.0.98G-4g, `scripts/apca.mjs`). Sizes are corrected by x-height against the 0.52 reference: Golos Text 0.53, JetBrains Mono 0.55, Sofia Sans Extra Condensed 0.50.

- `--text` and `--muted` hold Lc 90 on `--bg` and `--surface` of their tone: any text from 12px.
- `--soft` is the paragraph colour: Lc 90 on `--bg` (copy that wraps to three or more lines, from 14px), Lc 75 on raised surfaces.
- `--faint` is spot text only (numbering, copyright).
- On paper `--surface-2` is a pressed/hover fill and carries 15px+ copy only.
- Lime holds Lc 84 with ink, so text there starts at 15px; orange holds Lc 61, so text there starts at 24px. Anything smaller on those blocks sits on an ink tag or an ink button (chalk on ink, Lc 90+).
- Labels over photos, video and WebGL are opaque tags (`.tag`, `.media-flag`, `.bento-caption`, `.lab-tool`), never text on a scrim.
- Type floor 12px (`--fs-min`); captions that can wrap are 14px sans, not 12px mono.

Checks: `npm run check:apca` (80 token checks for the four tones plus the 12px floor; part of `npm run check` and `prebuild`) and the rendered-page audit `scripts/apca-audit.mjs` — with the dev server running, `(await import('/@fs/<project>/scripts/apca-audit.mjs')).auditDocument()` in the page. The audit measures every visible text run; after the redesign it reports no failures on the home page, all case and video pages, the hubs, brand, demos and showcase at 390 and 1440px.

## Typography

Three OFL families, self-hosted as variable WOFF2 in `public/assets/fonts` (licences in `public/assets/licenses`):

- **Sofia Sans Extra Condensed** (`'Sofia Sans XC'`) — display, always uppercase, weights 800/900 with a 300 counter-line.
- **Golos Text** — reading text and buttons.
- **JetBrains Mono** — labels, numbering, metadata, uppercase with open tracking.

Headings are sized against the viewport so a line fills the column: hero `clamp(88px, min(16.4vw, 26.2svh), 340px)` (≤760px: `clamp(64px, min(22.6vw, 15.5svh), 150px)`), section `h2` `clamp(56px, 11vw, 190px)`, inner-page `h1` `clamp(56px, 11.5vw, 200px)`. The footer wordmark is computed from the glyph width so «Kolokolnikov» spans the wrapper exactly.

Because the global `h2` is poster-sized, compact contexts set their own size (`.brand-subhead`, dialogs, viewer header).

## Layout

One wrapper (`.wrap`, 1760px max, fluid gutter). Sections open with `.sec-head`: a hairline, a mono row (`03 / Title` left, tools right), then the poster heading and a short lead in a narrow right column. Breakpoints: 1100px, 760px, 480px. The header is 68px, hides on scroll down and returns on scroll up.

The hero is a single screen: three heading lines, the WebGL KK mark, one line of description, the reel button and a mono footer row. The mark takes the largest free area beside or above the heading and never covers text (`src/hero-scene.js`).

## Shapes and depth

Radius is 2px everywhere. Depth comes from overlap and scale, not from shadows: shadows are kept for things that really float (the lime demo preview, the index hover preview, the showcase frame, dialogs). Preserve the four original KK contours (`scripts/brand.mjs`).

## Components

- **Buttons.** 54px, square, Golos 15px/600. Primary uses `--btn-bg`/`--btn-ink` (chalk on carbon, ink on light tones); outline uses `--line-strong`. `.nav-contact` is a primary button with an orange arrow chip — its colour must not be overridden by the `aria-current` nav rule.
- **Tags** (`.tag`, `.media-flag`): inverted mono labels, the only way to label media.
- **Filters**: square mono buttons; the active one is inverted.
- **Project index**: full-width rows with a number, a display name, type, tags, status and an arrow; hover inverts the row and shows a floating preview (`visibility: hidden` at rest).
- **Bento captions**: a "folder tab" — the title is a tag sized to its text, the note opens under it as a full-width strip on hover.
- **Engineering lab**: dark WebGL stage (`data-tone="dark"`) on the paper block with a grid-paper background; tabs, assembly slider, cut, shell modes.
- **Decks**: cards dealt from a stack while the shelf rises into view; complete once its centre reaches mid-screen.
- **Inner pages** (`scripts/build-seo.mjs` templates, `brand.html`, `demos/`, `project.html`, `video.html`): sticky `.simple-header` with the mark and one back link, `.page-intro` with a poster `h1`, hairline metadata, square media.
- **Showcase viewer** (`showcase.css`): 72px header, mono segmented controls, accent-filled active device, square dialogs.
- **Link previews** (`scripts/build-og.mjs` → `public/assets/og/`): 1200×630 cards that load the site's own `styles.css`, so they share its fonts and tokens. Home: the name as a heavy and a light line between two mono bars. Case: brand sign and tags in the top bar, type tag, the name fitted to the column, the summary, and the screenshot flush to the right and bottom edges. Re-run `npm run build:og` after a change of fonts or tokens; the cards are committed.

**Hero mark** (`src/hero-scene.js`, built by `npm run build:hero`). The four brand contours as a poster object, and the heading acted out. *Идея*: the contours are drawn as chalk lines, with the control points of their curves in the accent. *Форма*: the drawing lifts into a wireframe and a cutting plane fills it in. *Движение*: the mark sways, follows the cursor, the blade strikes now and then, and every 13 s a band of drawing travels across it and leaves the next accent behind (blue → lime → orange).
- Colour is flat, straight from the tokens: faces are chalk and the accent, walls are three darker steps of the same colour chosen by their direction, a cut shows the bright accent. No reflections, no shadows, no gradients, hard edges.
- The leg and the blade of the second K share one edge (`JOINT_HEEL`, `JOINT_TOE`): the brand paths draw that edge twice, a unit apart, which shows as a slit in a solid. Keep both contours on the same two points; the two joint walls are drawn only while the parts are apart.
- It can be handled: the cursor turns into a hand over it, a drag turns it (it swings back like a damped pendulum, a flick takes it over the top), a click or a tap knocks the parts out of their seats and they land back. A knock plays `assets/hero/knock-*.wav`, the landing `latch-*.wav` (synthesised by `npm run build:sounds`, played through `voice.js`). Nothing sounds without a press.
- It is fitted, not placed: the largest size at which no point of the silhouette touches a heading line, the description, the buttons or the label rows (`fit()`), on a phone as on a wide screen. The title is never under the mark at rest.
- «Анимация» and reduced motion show the finished mark at rest (`setPaused(true, { settle: true })`); off screen it only waits. The SVG picture shows only without scripts, or when WebGL fails or its context is lost (`.scene-failed`).

**Roaming cat.** The exact black cat with white outlines from the six-panel reference (`public/assets/cat/reference.jpg`, isolated in `public/cat-drawings.js`); do not redraw it. It peeks from behind real elements (`.project-image-link`, `.motion-stage`, `.expertise-list`, `.reel-button`, `.lab-stage`, `.pano`, `.client-preview`), lounges on top edges, occasionally glides down an empty side corridor, can be carried by the scruff and dropped onto a surface, and meows when clicked. Scrolling hides it; up to three paw prints lead to the next spot before it appears. Text and controls stay clear; with no safe spot it stays hidden. Paw prints, the landing mark and the focus glow follow the tone under them through `data-ground`: chalk-blue on carbon, ink on paper, lime and orange. Reduced motion shows a static cat and no prints.

**Sound.** `voice.js` / `contact-voice.js` play the voice line when `.nav-contact` is pressed; `cat-meow.js` answers a click on the cat. Both are part of the brief and must survive any restyle.

## Do's and Don'ts

### Do

- **Do** keep colour in blocks and marks; keep small text neutral.
- **Do** label media with solid tags.
- **Do** run `npm run check` and the rendered APCA audit after any palette or type change.
- **Do** keep the cat, its sounds and the contact voice working after layout changes (anchor selectors live at the top of `public/scroll-cat.js`).

### Don't

- **Don't** add gradients, glows, glass or rounded pills.
- **Don't** set small text directly on lime or orange.
- **Don't** put `data-tone` on fixed overlays.
- **Don't** cover text or controls with decorative elements.
