# Design system / 设计系统

Visual language: **gallery × theater (画廊 × 放映厅)** — content-first, dark cinematic surface for experiencing works, warm paper surface for reading and curating. No external fonts, no icon fonts, no heavy gradients except media scrims and the hero accent.

## Themes & tokens
- Source of truth: `docs/assets/css/tokens.css` (`:root` = light gallery, `:root[data-theme='dark']` = dark theater).
- Light: paper `#f7f5ef`, surface `#ffffff`, ink `#15171d`, cobalt accent `#2f49e0`, warm highlight `#d9480f`.
- Dark: base `#0a0b0f`, surface `#14171f`, raised `#1a1e28`, text `#f3f1ea`, periwinkle accent `#aab4ff` (solid `#8b98ff`), warm `#ff8a5b`.
- Default is `system`; `theme-init.js` (classic script in `<head>`) sets `data-theme` before first paint to avoid flash. Toggle cycles system → light → dark; persisted in `modelatlas.v2.theme`.
- Tokens: spacing (4→96), radii (6/10/16/24/pill), shadows, font stacks, durations (120/220/380/600ms), easing `cubic-bezier(.2,.8,.2,1)` and bounce `cubic-bezier(.34,1.4,.64,1)`.

## Typography
- Sans: system UI stack with PingFang SC / HarmonyOS Sans / Noto Sans CJK / Microsoft YaHei fallbacks. Serif accents (cover glyphs, editorial quotes) use system serif. Mono for IDs, metadata, code.
- Fluid display sizes via `clamp()`; Chinese line-height ~1.7; headings tight tracking (-.02 to -.055em).

## Components
- **Work card**: 16:10 cover (real image or deterministic gradient placeholder with mode icon + initial), mode/platform chips, evidence badge, author, prompt/source signals, favorite button.
- **Cover placeholder**: `hsl(var(--h1) 64% 58%) → hsl(var(--h2) 70% 42%)` derived from a hash of the work id; grid texture, large serif initial, mode glyph. Clearly not a screenshot.
- **Buttons**: primary (solid accent), ghost (outlined surface), sizes sm/md/lg; icon buttons 36px.
- **Panels**: surface cards with 24px radius (18 on mobile), eyebrow + title + copy.
- **Command palette**: `<dialog>` with input, grouped results, keyboard navigation, quick links and recent searches.
- **Theater**: chrome-light full-viewport player with back link, title, open-in-new-tab, fullscreen (hosted/embedded only), sandbox note footer.
- **Boot overlay**: home first visit only — brand mark pop, wordmark, indeterminate rail, three phase dots driven by real phases (`catalog → index → render`). Dismisses on `atlas:boot-complete` or after 900ms hard cap; click/key skips; `?noboot=1`, `sessionStorage` repeat visits and `prefers-reduced-motion` skip it.
- **Skeleton screens**: static HTML skeleton shells matching final geometry (zero CLS); replaced when the page module renders. No artificial minimum display time.
- **Iframe loader**: spinner + title + hint + open-in-new-tab; 12s slow note; iframe `load` fades it out.
- **Empty / error states**: consistent icon tile + title + copy + action.

## Motion
- Reveal: `[data-reveal]` fades/rises 10px when intersecting (IntersectionObserver, staggered 36ms). Only enabled when JS adds `.js-reveal` to `<html>`.
- Hover lift on cards (`translateY(-4px)` + shadow), cover image scale 1.04, button press scale .98, favorite bounce.
- Theme switch uses View Transitions API when available.
- All animations are disabled or neutralised under `prefers-reduced-motion: reduce`; the boot overlay is hidden entirely.

## Responsive
- Breakpoints: 1080 (compact nav), 900 (single-column detail), 720 (mobile shell), 420 (small phones).
- ≤720px: bottom dock (发现 / 作品 / 提示词 / 我的盒子 / 搜索), search palette replaces header search, filter selects move into a bottom sheet, detail page shows a fixed bottom action bar (primary experience + favorite) above the dock, inputs use 16px to prevent iOS zoom.
- Safe-area insets respected for dock and theater footer; `100dvh` for theater; horizontal rails use scroll-snap.

## Accessibility
- Skip link, semantic landmarks/headings, visible `:focus-visible` ring, native `<dialog>` focus handling, `aria-live` for counts/toasts, `aria-pressed` on favorites, iframe `title`, labelled form controls.
- Contrast: text/accent pairs chosen for AA; placeholder covers use white on saturated gradients.
- Keyboard: ⌘K / Ctrl+K / `/` open search; arrows + Enter + Esc in palette; native selects and dialogs.
