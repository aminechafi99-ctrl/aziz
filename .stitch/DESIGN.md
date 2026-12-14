# Design System — Aziz Chafi (+100K après la RP · Executive Advisory)

## 1. Visual North Star & Atmosphere
**Concept**: *Boreal Executive Advisory* — A sovereign North American private-wealth and executive career positioning platform engineered for senior international professionals targeting permanent residency and `$100K–$250K+ CAD` roles in Canada.

**Atmosphere & Restraint**:
- **High-Contrast Editorial Rhythm**: Alternates between Gallery Porcelain (`#FAFAF8`) daylight reading surfaces and Deep Boreal Ink (`#0D171A`) architectural showcase stages.
- **Anti-Slop Purity**: Zero floating purple/neon-indigo gradients, zero eyebrow kickers (`text-xs` labels stacked above `<h1>`/`<h2>`), zero decorative star/emoji pills, zero nested card-in-card border cages, and zero `01`/`02` non-sequential section numbers.
- **Architectural Framing**: Full-bleed dark Boreal hero bleeding flush to `y = 0` beneath an adaptive borderless navigation header. All structural separations rely on crisp `1px` hairlines (`#E2E5E9` on light, `rgba(255,255,255,0.12)` on dark) and generous vertical breathing room.

---

## 2. Color Tokens & Semantic Roles

### Light Surfaces (Daylight Editorial & Workbenches)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#FAFAF8` | Primary page background (Gallery Porcelain) |
| `--bg-surface` | `#FFFFFF` | Elevated editorial cards, tables, modals, workbench panels |
| `--bg-subtle` | `#F2F3F5` | Secondary warm stone bands, footer, table headers, input wells |
| `--border-hairline` | `#E2E5E9` | 1px structural dividers and hairline borders |
| `--text-primary` | `#0D171A` | Primary headings and body ink (Deep Boreal Charcoal) |
| `--text-secondary` | `#3F4A50` | Body copy, descriptions, secondary table data (>= 7:1 contrast on `#FAFAF8`) |
| `--text-muted` | `#5C676E` | Captions, table column headers, subtle metadata (>= 4.7:1 contrast on `#FAFAF8`) |

### Dark Surfaces (Executive Stages & Contrasts)
| Token | Hex | Role |
|---|---|---|
| `--bg-ink` | `#0D171A` | Hero full-bleed stage, outcomes stage, closing banner |
| `--bg-ink-elevated` | `#142126` | Interactive showcase cards and workbench panels on dark background |
| `--border-ink` | `rgba(255, 255, 255, 0.14)` | 1px dark-mode structural hairline |
| `--text-ink-primary` | `#F7F8F7` | Primary text on dark ink |
| `--text-ink-muted` | `#B8C3C8` | Secondary copy on dark ink (>= 7:1 contrast on `#0D171A`) |

### Brand Accents & Semantic Status
| Token | Hex | Role |
|---|---|---|
| `--accent-primary` | `#1D4ED8` | Primary Cobalt action fill (buttons, active indicators, key metrics) |
| `--accent-primary-hover` | `#1E40AF` | Interactive hover/focus state for Cobalt CTAs |
| `--accent-on-dark` | `#93C5FD` | Readable Sky Cobalt accent for highlights & active states on `#0D171A` |
| `--status-success` | `#0F766E` | Verified outcomes, PR approvals, Canadian market-ready emerald |
| `--status-success-dark` | `#5EEAD4` | Verified emerald accent on dark surfaces |
| `--status-warning` | `#B45309` | Pending verification / Interac transfer state |
| `--status-danger` | `#BE123C` | Validation errors, destructive actions, declined payments |

---

## 3. Typography & Hierarchy (Strict 2-Font Ceiling)
Two intentional typefaces only — zero 3rd monospace font family:

1. **Display Serif — `Fraunces`** (`400, 500, 600, 700`)
   - Reserved for page `<h1>` hero titles, `<h2>` architectural chapter headings, pull quotes, and editorial KPI callouts.
   - Tight display tracking: `-0.025em` on `<h1>`/`<h2>`, `line-height: 0.96` on hero display titles (`clamp(3.15rem, 6.4vw, 5.75rem)`).
2. **Geometric Body & Numeric Sans — `Plus Jakarta Sans`** (`400, 500, 600, 700`)
   - Used for all navigation, body paragraphs, UI buttons, forms, data tables, and financial figures.
   - **Tabular Figures (`font-variant-numeric: tabular-nums`)**: Applied across all prices (`$150 CAD`, `$100K–$250K`), countdown timers, CRS scores, and revenue tables instead of a separate monospace font.

### Vertical Scale Below Hero (Strict 3-Step Body Hierarchy)
- **Heading / Card Title**: `1.125rem` (`18px`) – `1.25rem` (`20px`)
- **Standard Body Copy**: `0.9375rem` (`15px`) – `1rem` (`16px`)
- **UI Controls & Captions**: `0.8125rem` (`13px`) – `0.875rem` (`14px`) (minimum `13px` across above-the-fold UI)

---

## 4. Layout Grid, Elevation & Geometry
- **Max Container Width**: `max-w-7xl` (`80rem`) with `px-6 lg:px-10`.
- **Single-Row Adaptive Navigation**: `h-16` (`64px`) single bar with 3 zones (Wordmark · 5 concise `whitespace-nowrap` links · Language toggle + Cart action). Transparent on scroll `y = 0` over dark-bleed pages, transitioning to `#FAFAF8/95` + hairline border on scroll.
- **Border Radius**: `16px` (`rounded-2xl`) for flagship stages/drawers, `12px` (`rounded-xl`) for cards/panels, `8px` (`rounded-lg`) for form inputs, full pill (`rounded-full`) reserved exclusively for actionable CTA buttons (`<= 2` per card/section).
- **Elevation**: Flat architectural planes separated by `1px` borders; single crisp subtle shadow (`0 1px 2px rgba(13, 23, 26, 0.05), 0 10px 28px -14px rgba(13, 23, 26, 0.12)`) used sparingly on interactive workbenches and active dialogs.

---

## 5. Interactive Standards & Modern Web Accessibility
- **Native Modal Architecture**: All overlays (`CartDrawer`, `BookingModal`, Customer Drawer, Receipt/Email Previews) use semantic `<dialog>` with `.showModal()`, `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`, `aria-labelledby`, Escape key cancellation, and focus return.
- **Motion Discipline (`WCAG 2.2.2` & Opt-In Motion)**:
  - Continuous marquees (`ScrollVelocityRibbon`) and auto-advancing testimonial strips provide visible keyboard-accessible **Pause / Play** buttons (`type="button"` without `aria-pressed` on toggling action labels).
  - Infinite atmospheric drifts and marquees execute strictly inside `@media (prefers-reduced-motion: no-preference)`.
  - Above-the-fold hero headings render visibly at immediate paint (`opacity: 1`).
- **Accessible Forms & Tables**:
  - Every `<input>`, `<select>`, and `<textarea>` has a paired `<label htmlFor>` (or screen-reader accessible label where visually compact), explicit `name`, and `autoComplete` (`name`, `email`, `country-name`).
  - Related option groups use `<fieldset>` + `<legend>`.
  - Tables include semantic `<caption>` and `<th scope="col">`.
- **Heading & Landmark Integrity**: Single `<main id="main-content" tabIndex={-1}>` reachable via keyboard skip link; strict `<h1>` -> `<h2>` -> `<h3>` order on every public and portal view.
