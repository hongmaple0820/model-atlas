# Design system / 设计系统 — Edition 4 “Archival Atelier”

ModelAtlas is an editorial atelier & archive of AI works, not a SaaS dashboard. Building on Edition 3’s warm paper / night-screening charcoal foundation, Edition 4 adds tactile interactive depth: architectural blueprint card plates, a top reading-progress vermillion hairline, a Quick-Peek slide-over drawer, a 1000×1320 Canvas Archival Share Poster studio with scannable QR codes, Grid/Ledger dual views with keyboard navigation, and a dedicated Agent & Static API Hub (`/agents.html`).

## Direction (decided with `impeccable` + `ui-ux-pro-max` guidance)
- Swiss/editorial grid, high contrast, generous whitespace; content leads, chrome recedes.
- No kicker/eyebrow labels above headings (hidden globally), no gradient text, no decorative glass blur, no heavy drop shadows, no emoji icons.
- Type-as-hero: Playfair Display (serif, Latin display) + system CJK serif fallback (Songti/Noto Serif SC) for headlines; Inter for UI/body; JetBrains Mono for metadata, counters and labels.

## Tokens (`docs/assets/css/tokens.css`)
| Role | Light (“Reading room”) | Dark (“Night screening”) |
| --- | --- | --- |
| background | `#f3efe5` paper (subtle 32px ruled lines) | `#0d0d0f` charcoal |
| surface | `#fbf8f1` | `#151518` |
| text / muted | `#141310` / `#6e675a` | `#efeae0` / `#989083` |
| lines | `#d8d1c1` / `#b9af9b` | `rgba(239,234,224,.12/.26)` |
| accent (vermillion) | `#b8321c` on-accent `#fff7ee` | `#ff6b4a` / `#ff5b39` on-accent `#1a0b07` |
| status | ok `#2c6642`, warn `#8a5a00` | ok `#77d09b`, warn `#e7b264` |
- Radius scale: 2 / 4 / 6 / 10 px (sharp, print-like); pills reserved for tags only via 2px rectangles.
- Shadows: offset + soft blur only for floating elements (dialogs, hover cards).

## Typography
- Self-hosted Latin subsets in `docs/assets/fonts/` (OFL 1.1, licences in `licenses/`): Inter 400–800, Playfair Display 500–800 + italic, JetBrains Mono 400–600 (total ~153 KB woff2, loaded via `fonts.css`, zero third-party requests).
- CJK falls back to system serif (Songti/Noto Serif SC/SimSun) for display and PingFang/YaHei for body.
- Display sizes: hero `clamp(44px, 6.6vw, 92px)` Playfair with tight tracking; page titles `clamp(42px, 5.6vw, 72px)`; section titles 28–44px; work-title 40–78px.
- Metadata is mono uppercase with wide tracking (`0.08–0.16em`), 8.5–10px.

## Components
- **Masthead**: solid paper/charcoal header with hairline rule; serif wordmark + mono tagline; mono uppercase nav with 2px vermillion underline for active; search trigger is a bordered mono chip (⌘K).
- **Brand mark**: ink tile, cream chevron-M, vermillion dot (favicon + runtime SVG share the same geometry).
- **Hero**: two-column editorial spread — headline (ink + vermillion), lede, search, quick links on the left; an “INDEX / VOL. 2026” ledger with ruled rows and Playfair numerals on the right (`hero-ledger`).
- **Work card**: flat paper card, 4px radius, no shadow at rest; cover = **archival duotone plate** (10 curated muted pairs) with grid, italic Playfair initial and “No. xxx” catalogue number; small square mode chip; square share/favorite buttons; mono chips; serif title; ruled footer.
- **Rails**: horizontal tracks with square ink outline arrow buttons; model rail on home uses outlined 2px pills with mono counts.
- **Works toolbar**: full-width search line + second row of mono-labelled selects; active filters are outlined vermillion chips; no rounded pill filters.
- **Work detail**: magazine article layout — breadcrumb, badges, huge serif title, ruled meta band, action buttons, experience panel with duotone cover, manuscript-style prompt block on tinted paper, link cards, ruled side ledger panels (creator, evidence, stats, version).
- **CTA banner**: solid ink block with paper text and inverted buttons.
- **Footer colophon**: ink top rule, serif wordmark, mono column headings and legal line.
- **Overlays**: command palette (serif search input), mobile filter sheet, lightbox, toast (mono, 3px radius), theater chrome (square buttons, mono labels).
- **Mobile dock**: paper surface, mono 8.5px labels, active top rule in vermillion, safe-area padding.

## Motion & loading
- Boot overlay: theme-coloured, new monogram, serif wordmark, 1px vermillion rail, phase squares; skippable, ≤900ms, skipped for reduced-motion/return visits/`?noboot=1`.
- Skeleton shells match final geometry; cover images fade in on load; reveal rises 10px with stagger.
- Cross-document View Transitions (`@view-transition`) fade between pages; reduced-motion disables all of it.

## Accessibility
Contrast AA on paper/charcoal pairs; visible focus rings; native dialog focus handling; aria-live for counts/toasts; iframe titles; keyboard palette; reduced-motion respected everywhere.
