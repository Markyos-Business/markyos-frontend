# Markyos UI — rules for Claude Code

> **Design source (since 25 Dec 2026): the designer's Stitch export**, `stitch_complete_system_interface_design/` in the workspace
> (63 screens plus `markyos_design_system.md`). It replaces the Oct 2026 dark/blue direction for the whole app.
> **The live token values are in `tailwind/tokens.js`**; this file states the rules. Where an older section below still
> describes the dark/blue kit (blue accent, underline fields, 500 maximum weight, measured spacing, Line Awesome), the
> Stitch rules in §1 and the tables marked *Stitch* win.
> The comps set the **look**. Built behaviour stays: where a comp shows a feature we don't have or removed (the Strategy
> "talk with Nabeeh" box, a credits label on AI buttons, voice tone sliders, a compliance %), keep the product as built.
> The comps are Arabic only: English mirrors them. The logo is always the real Markyos mark.

---

## 0. What Markyos is

Markyos is a SaaS **digital asset management and brand governance** platform for the MENA market and
globally minded design studios. It has native **Arabic/English bidirectional** support: every asset, field, review
step and layout works in RTL and LTR from one build.

There are two visual layers. Keep them separate:

| Layer | Use for | Token prefix | Fonts |
|---|---|---|---|
| **Product UI** (dark) | The app: dashboards, asset library, review, billing | `--primary`, `--text-*`, `--space-*`… | Inter (+ IBM Plex Sans Arabic for Arabic) |
| **Markyos Light** (marketing identity) | Website, social, campaigns, decks | `--mk-*` | Inter display / Bricolage Grotesque for brand; Thmanya Sans for Arabic |

Bricolage Grotesque is the **brand** face (wordmark, marketing display). Never use it in product chrome.

---

## 1. Hard rules (read before writing any UI) — *Stitch, 25 Dec 2026*

1. **Use tokens, never raw hexes.** Every colour, size, radius and duration comes from `tailwind/tokens.js` through the Tailwind names.
2. **Light is the default theme**; dark is a full theme of its own. Both must work. The pre-paint script and `ThemeProvider` start on light; "System" follows the device.
3. **Neutral ink accent.** The accent is near-black ink `#111318` in light (white `#FFFFFF` on `#111` ink in dark). Colour is for status only (approved green, review violet, expiring amber, rejected red, info blue) and for Nabeeh (`#0099FF → #0055FF`, its own tokens).
4. **Surfaces** (updated 28 Dec 2026: a bordered card is `bg-card`, white in light and `#191919` in dark, one step off the page panel): a `#F7F7F8` canvas and rail with white cards, `#EFEFF1` / `#E6E7EA` fills inside a card, and `#E5E7EB` hairlines. Dark: canvas `#141414`, stage `#111`, rail `#191919`, raised `#202020`, hairline `#2C2C2C`.
5. **Real 1px borders** (`border-hairline`) on cards and controls. Shadows only on menus, popovers and dialogs.
6. **Fields are boxed:** a 1px `--control-border` box with the 6px control corner on a white (`--control-bg`) ground. Focus: accent border plus a 3px `--accent-ring`. Error, success and warning colour the border. Read-only is a dashed border.
7. **Type:** IBM Plex Sans Arabic for Arabic, Inter for Latin, IBM Plex Mono for code and keys. **Body is 500, labels and headings 600–700.** The smallest text is 13px.
8. **Spacing is a 4/8 grid.** The `space-*` names stay and snap to it (4, 4, 8, 8, 12, 16, 16, 24, 24, 32, 40).
9. **Radius:** 6px controls (`rounded-control`, `rounded-md`), 8px cards, panels and menus (`rounded-card`, `rounded-lg`; `rounded-card` reads `--card-radius`, which is 12px inside `.mk-large-cards` and 16px inside `.mk-first-run`), 12px dialogs and large frames (`rounded-frame`), full for chips and status pills.
10. **Focus** is visible on every control: the field's ring, or `outline: 2px solid var(--accent); outline-offset: 2px` elsewhere.
11. **Motion** stays as §13 (100 / 150 / 200 / 280ms; the design's 120 / 240 / 160 are within it).
12. **Icons:** Material Symbols Outlined, weight 400 (the official drawings, Apache 2.0, as masks in `tailwind/icons.js`; the old `la-*` names are kept, so §4's Line Awesome names still work). Sizes 16 / 18 / 20 / 24. A new icon: add its Material Symbols drawing under an `la-*` name, never an SVG in a component.
13. **Author in LTR and mirror with `dir="rtl"`.** Logical properties only. Never let layout depend on string length.
14. **No emoji**, no text over imagery, no blur or glass in product UI.
15. **Kit components only** (`src/components/ui/registry.ts`); extend with a prop, never copy. One Button. No buttons in table rows (one ⋯ menu). Destructive actions confirm.

**Field border contrast (decided by the owner, 25 Dec 2026):** the designer's control border `#E5E7EB` stays as drawn, although it is about 1.2:1 against white, under WCAG 1.4.11's advised 3:1. The contrast audit reports it as WARN, not a failure; the label and the box identify each field. Don't darken it.

---

## 2. Tokens (paste into `src/styles/tokens.css`)

```css
/* ───────── Fonts ───────── */
@import url("https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&family=Lato:wght@300;400;700;900&family=Source+Sans+3:wght@400;600&display=swap");
@import url("https://cdn.jsdelivr.net/gh/icons8/line-awesome@1.3.0/dist/line-awesome/css/line-awesome.min.css");
/* Bricolage Grotesque (300–800 + Condensed 700) and Thmanya Sans (300/400/500/700/900)
   ship as local files in assets/fonts/ — declare @font-face for them. */

:root{
  /* ── Brand ── */
  --brand-black:#000000;
  --brand-white:#FFFFFF;
  --brand-blue:#0099FF;
  --brand-blue-deep:#0055FF;
  --on-accent:#FFFFFF;              /* text, glyphs, knobs on coloured fills */

  /* ── Base ramp (kit names, dark values) ── */
  --primary:#0099FF;                /* actions, focus, active, chart series 1 */
  --primary-deep:#0055FF;           /* pressed, glow falloff */
  --primary-dark:#FFFFFF;           /* the ink — white on black */
  --primary-grey:rgba(255,255,255,.6); /* secondary text */
  --secondary-indigo:#8A58FF;
  --secondary-cyan:#00CCFF;
  --secondary-cyan-alt:#22DDDD;
  --secondary-red:#FF0066;
  --secondary-green:#00DE68;
  --secondary-green-light:#4CD963;
  --secondary-yellow:#FFBB00;
  --secondary-violet:#9900FF;
  --indigo-ink:#A98BFF;

  /* ── Surfaces / lines ── */
  --white:#111111;                  /* card / panel surface (kit name kept) */
  --bg-light:#1A1A1A;               /* raised fill: inputs, table heads, resting tabs */
  --off-white:#161616;              /* unread / highlighted row */
  --outline:rgba(255,255,255,.10);
  --outline-resting:rgba(255,255,255,.10);
  --grey-200:rgba(255,255,255,.20);
  --grey-400:#333333;
  --grey-500:rgba(255,255,255,.4);

  /* ── Text ladder (hierarchy by opacity, never by hue) ── */
  --text-100:#FFFFFF;
  --text-80:rgba(255,255,255,.8);
  --text-60:rgba(255,255,255,.6);
  --text-40:rgba(255,255,255,.4);

  /* ── Tints: accent at ~14% on black ── */
  --primary-10:rgba(0,153,255,.14);
  --red-10:rgba(255,0,102,.14);
  --green-10:rgba(0,222,104,.14);
  --yellow-10:rgba(255,187,0,.14);
  --cyan-10:rgba(0,204,255,.14);
  --indigo-10:rgba(138,88,255,.16);
  --ink-10:rgba(255,255,255,.10);
  --ink-35:rgba(0,0,0,.35);         /* hover / press scrim */
  --bg-light-40:rgba(255,255,255,.04);

  /* ── Light (glow) ── */
  --glow-primary:0 0 6px #0099FF,0 0 24px rgba(0,153,255,.6),0 0 64px rgba(0,85,255,.4);
  --glow-soft:0 0 18px rgba(0,153,255,.35);
  --glow-line:drop-shadow(0 0 6px rgba(0,153,255,.8)) drop-shadow(0 0 18px rgba(0,85,255,.5));

  /* ── Semantic aliases — PREFER THESE in components ── */
  --text-heading:var(--primary-dark);
  --text-body:var(--text-80);
  --text-muted:var(--primary-grey);
  --text-inverted:#000000;
  --text-link:var(--primary);
  --text-on-primary:var(--on-accent);
  --surface-page:#000000;
  --surface-card:var(--white);
  --surface-panel:var(--white);
  --surface-sunken:var(--bg-light-40);
  --surface-inverted:#FFFFFF;
  --border-subtle:rgba(255,255,255,.05);
  --border-default:var(--outline-resting);
  --border-strong:var(--grey-200);
  --border-focus:var(--primary);
  --action-primary:var(--primary);
  --action-primary-scrim:var(--ink-35);
  --action-ghost-bg:var(--primary-10);
  --status-success:var(--secondary-green);
  --status-warning:var(--secondary-yellow);
  --status-danger:var(--secondary-red);
  --status-info:var(--secondary-cyan);
  --status-neutral:var(--primary-grey);
  --success-soft:var(--green-10);
  --warning-soft:var(--yellow-10);
  --danger-soft:var(--red-10);
  --info-soft:var(--cyan-10);

  /* ── Typography ── */
  --font-brand:"Bricolage Grotesque","Thmanya Sans","Lato",system-ui,sans-serif;
  --font-brand-condensed:"Bricolage Grotesque Condensed","Bricolage Grotesque","Thmanya Sans",system-ui,sans-serif;
  --font-ui:"Inter","Thmanya Sans","Lato",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --font-alt:"Source Sans 3","Source Sans Pro","Thmanya Sans",-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  --font-arabic:"Thmanya Sans",system-ui,sans-serif;
  --font-features:"cv01","cv05","cv09","cv11";
  --font-icon:"Line Awesome Free","la-solid-900",sans-serif;
  --weight-light:300;
  --weight-regular:400;
  --weight-bold:500;                /* no bold — 500 is the heaviest UI weight */
  --weight-black:500;
  --size-h1:32px;  --lh-h1:48px;
  --size-h2:26px;  --lh-h2:40px;
  --size-h3:20px;  --lh-h3:32px;
  --size-h4:18px;  --lh-h4:27px;
  --size-h5:16px;  --lh-h5:24px;
  --size-body:14px;      --lh-body:21px;
  --size-secondary:12px; --lh-secondary:18px;
  --type-h1:var(--weight-bold) var(--size-h1)/var(--lh-h1) var(--font-ui);
  --type-h2:var(--weight-bold) var(--size-h2)/var(--lh-h2) var(--font-ui);
  --type-h3:var(--weight-bold) var(--size-h3)/var(--lh-h3) var(--font-ui);
  --type-h4:var(--weight-bold) var(--size-h4)/var(--lh-h4) var(--font-ui);
  --type-h5:var(--weight-bold) var(--size-h5)/var(--lh-h5) var(--font-ui);
  --type-body:var(--weight-regular) var(--size-body)/var(--lh-body) var(--font-ui);
  --type-body-bold:var(--weight-bold) var(--size-body)/var(--lh-body) var(--font-ui);
  --type-secondary:var(--weight-regular) var(--size-secondary)/var(--lh-secondary) var(--font-ui);
  --type-secondary-bold:var(--weight-bold) var(--size-secondary)/var(--lh-secondary) var(--font-ui);
  --type-button:var(--weight-bold) var(--size-body)/1 var(--font-ui);
  --type-overline:var(--weight-black) var(--size-secondary)/1 var(--font-ui);
  --overline-transform:uppercase;

  /* ── Spacing (measured, NOT a 4/8 grid) ── */
  --space-1:4px;  --space-2:5px;  --space-3:8px;  --space-4:10px;
  --space-5:14px; --space-6:18px; --space-7:19px; --space-8:25px;
  --space-9:26px; --space-10:32px; --space-11:40px;

  /* ── Component metrics ── */
  --control-h:46px;      /* plain & icon buttons */
  --control-h-sm:40px;   /* tabs, pagination cells */
  --field-h:72px;        /* input block incl. title + underline */
  --tag-h:36px;
  --status-tag-h:28px;
  --badge-h:24px;
  --rail-w:84px;
  --rail-item-h:64px;
  --rail-item-box:48px;
  --topbar-h:84px;
  --widget-row-h:72px;

  /* ── Shape ── */
  --radius-xs:1px;
  --radius-sm:4px;       /* checkbox, rail tile, chip */
  --radius-md:6px;       /* pagination cell, status tag */
  --radius-lg:8px;       /* buttons, tags, icon tiles */
  --radius-widget:15px;  /* widget rows */
  --radius-card:15px;    /* cards, counters */
  --radius-feature:25px; /* marketing feature cards */
  --radius-switch:12px;
  --radius-pill:100px;   /* radio, presence dots */
  --border-hairline:1px;
  --inset-primary:inset 0 0 0 1px #0099FF;
  --inset-outline:inset 0 0 0 1px rgba(255,255,255,.10);
  --inset-subtle:inset 0 0 0 1px rgba(255,255,255,.10);
  --shadow-card:0 0 0 1px rgba(255,255,255,.10);
  --shadow-soft:0 0 0 1px rgba(255,255,255,.08);
  --shadow-raised:0 0 0 1px rgba(255,255,255,.10),0 20px 40px rgba(0,0,0,.6); /* menus/overlays only */
  --ring-status:0 0 0 2px #111111;  /* presence-dot halo matches card */

  /* ── Motion ── */
  /* Motion — the full set lives in tailwind/motion.js (§13) */
  --duration-instant:100ms; --duration-fast:150ms; --duration-base:200ms; --duration-slow:280ms;
  --ease-standard:cubic-bezier(.4,0,.2,1); --ease-out:cubic-bezier(.16,1,.3,1); --ease-in:cubic-bezier(.4,0,1,1);
  --distance-sm:4px; --distance-md:8px; --distance-lg:16px;
  --transition-state:background-color var(--duration-instant) var(--ease-standard),
                     color var(--duration-fast) var(--ease-standard),
                     box-shadow var(--duration-fast) var(--ease-standard),
                     opacity var(--duration-fast) var(--ease-standard);
}
html{color-scheme:dark}
body{margin:0;background:var(--surface-page);color:var(--text-body);
     font:var(--type-body);font-feature-settings:var(--font-features);
     -webkit-font-smoothing:antialiased}
[lang="ar"],[dir="rtl"]{font-family:var(--font-arabic)}
```

### 2.1 Interactions (paste into `src/styles/interactions.css`)

```css
.mk-btn{position:relative;-webkit-tap-highlight-color:transparent}
.mk-btn::after{content:"";position:absolute;inset:0;border-radius:inherit;
  background:var(--ink-35);opacity:0;pointer-events:none;
  transition:opacity var(--duration-fast) var(--ease-standard)}
.mk-btn:hover:not(:disabled)::after,
.mk-btn:active:not(:disabled)::after,
.mk-btn.is-active::after{opacity:1}
.mk-btn:disabled::after{opacity:0}
.mk-btn:focus-visible{outline:2px solid var(--primary);outline-offset:2px}
.mk-linkbtn:hover{color:var(--primary)}
.mk-linkbtn:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
a{color:var(--text-link);text-decoration:none}
a:hover{color:var(--primary-deep);text-decoration:underline}
```

### 2.2 The tint rule
Every soft fill is **its hue at ~14% over black**: ghost buttons, tag backgrounds, badges, icon tiles and the active rail item.
Use `--primary-10`, `--green-10`, `--red-10`, `--yellow-10`, `--cyan-10` and `--indigo-10`. Never invent "light blue" hexes.
Widget rows and sunken areas use `--surface-sunken` (white at 4%).

### 2.3 Colour roles at a glance

| Role | Token | Value |
|---|---|---|
| Page canvas | `--surface-page` | `#000000` |
| Card / panel | `--surface-card` | `#111111` |
| Raised fill (inputs, table head, resting tab) | `--bg-light` | `#1A1A1A` |
| Heading ink | `--text-heading` | `#FFFFFF` |
| Body | `--text-body` | white 80% |
| Secondary / muted | `--text-muted` | white 60% |
| Disabled / placeholder | `--text-40` | white 40% |
| Hairline | `--border-default` | white 10% |
| Accent | `--primary` | `#0099FF` |
| Success / warning / danger / info | `--status-*` | `#00DE68` / `#FFBB00` / `#FF0066` / `#00CCFF` |
| Chart-only extras | `--secondary-indigo`, `--secondary-violet`, `--secondary-cyan-alt` | — |

### 2.4 Spacing use
- Card padding is `--space-10` (32px) on view cards and `--space-8` (25px) on widgets.
- Gaps between stacked cards are 20px. Grid gaps for help articles and kanban columns are 20px.
- Row internal padding is `--space-6` horizontally (18px), and rows are `--widget-row-h` tall (72px).

### 2.5 Radius by component

| Radius | Components |
|---|---|
| 4px | checkbox, rail tile |
| 6px | pagination cell, status tag |
| 8px | buttons, tags, icon tiles |
| 10px | spark counter |
| 15px | cards, counters, widget rows |
| 12px | switch |
| pill | radio, presence dots |
| 12px oval (`rounded-badge`) | badge |

**In code** every corner is one of the named utilities: `rounded-sm` (4), `rounded-md` (6), `rounded-lg` (8), `rounded-card` (15), `rounded-badge`, `rounded-switch`, `rounded-spark`, `rounded-full`.
The rule of thumb: a surface on the page (card, panel, dialog, menu) and the rows and tiles inside it are `card`; controls (buttons, fields, tags, icon tiles) are `lg`; tiny marks are `sm`/`md`. Only circles are `full` (avatars, dots, the floating action button, switches, radios; since 2026-11-22 an icon button takes the control corner like every other button): **a button, tab or chip with text is never a pill**, it is `lg` (or `md` for a small status label). **Choose-one controls (decided 2026-11-25, replacing the pill exception of 2026-11-20):** every "choose one" control — mode, language, Edit/Read, canvas width, All/Unread, weights, status — is shaped like the buttons beside it: a track with a secondary button's fill (`--ink-soft`), hairline edge and 8px control corner, holding 6px segments, the chosen one raised: in light on `--surface-0` in the accent; in dark on `--segment-on` (12% white, because `--surface-0` is darker than the track there and read as pressed in) with a white label (`--segment-on-text`), because the accent on that wash misses dark's 7:1 for small type (decided 2026-11-29). Share · Edit/Read · More read as one row. They all draw from `src/components/ui/choice/pill-segments.ts` (`SegmentedToggle`, `SegmentedControl`, `LangToggle`, `ThemeToggle`); never style one by hand. Nothing with text is a pill any more, except what the Stitch comps draw as one: status pills, the Beta tag, choice chips (`ChipSelector`) and the ownership filter on Brands (`scripts/radius-audit.mjs` lists them).
Tailwind's `xl`/`2xl`/`3xl` and arbitrary `rounded-[…]` values are refused by `scripts/radius-audit.mjs` (in `npm run check`). The guideline-site templates are exempt: they follow the client brand's own `--g-radius-*` theme.


### 2.6 Form controls (decided 2026-11-21, UX-CON-001; boxed and 6px since the Stitch design, 25 Dec 2026)

Every input, select, textarea, combobox, date picker and button reads one token set from `tailwind/tokens.js`. Controls of the same size share a height, a corner and a focus treatment, so a search field, a sort select and a button in one row line up.

| Token | Dark | Light | Tailwind |
|---|---|---|---|
| `--control-radius` | 6px | 6px | `rounded-control` |
| `--control-border-width` / `-focus` | 1px / 2px | 1px / 2px | — |
| `--control-border` (the underline) | white 40% (3.8:1 on `#111`) | ink 50% (3.7:1 on white) | — |
| `--control-border-hover` | white 56% | ink 64% | — |
| `--control-border-focus` / `-error` / `-success` / `-warning` | `--accent` / `--danger` / `--success` / `--warning` | same | — |
| `--control-bg` | `--ink-soft` (white 10%) | `--ink-soft` (ink 6%) | — |
| `--control-bg-hover` | `--ink-soft` mixed with 6% `--text` | same | — |
| `--control-bg-disabled` | white 4% | ink 3% | — |
| `--control-height-xs` / `-sm` / `-md` / `-lg` | 28 / 32 / 38 / 42px (Stitch, 28 Dec 2026); on a touch screen `sm` and `md` are 44px and `xs` buttons get a 44px target | same | `h-ctl-xs` … `h-ctl-lg` |
| `--control-padding-x-sm` / `-md` / `-lg` | 10 / 16 / 24px | same | `px-ctl-px-sm` … |
| `--focus-ring-width` / `-offset` / `-color` | 2px / 2px / `--accent` | same | — |
| Compact field value | 12.5px | same | `text-control-sm` |
| `--control-gap` (icon to label inside a control) | 6px | same | `gap-ctl-icon` |
| `--control-padding-y-sm` / `-md` (fields) | 5 / 7px | same | `py-ctl-py-*` |
| `--field-label-gap` / `-sm` (label and note to field) | 5 / 4px | same | `gap-field-label`, `gap-field-label-sm` |
| `--control-row-gap` (controls side by side) | 8px | same | `gap-ctl-row` |
| `--field-stack-gap` / `-compact` (fields in a form; dense panels) | 18 / 8px | same | `gap-field-stack`, `gap-field-stack-compact` |
| `--form-column-gap` / `--form-section-gap` | 25 / 25px | same | `gap-x-form-col`, `gap-form-section` |

- **Fields** (text, email, password, number, search, textarea, select, combobox, date) are boxed (*Stitch, 25 Dec 2026*): the `--control-bg` ground, a 1px `--control-border` on every side and the 6px `--control-radius` all round. State is the border: hover, focus (accent border + 3px `--accent-ring`), error, success, warning; read-only is dashed. This replaces the underline shape of §6.5.
- **Fields you edit in place are fields** (decided 2026-11-22): click-to-edit text (`EditableField`), the rich-text editor (`RichTextEditor`, `RichTextField`), auto-growing textareas and grid-cell editors all take `.mk-field` (`mk-field-sm` in dense grids), in their read state too, so anything you can type into has the field's ground, top corners and underline. The only typing surfaces drawn otherwise are canvas and document content: the builder canvas, moodboard notes and the Overview document.
- **Buttons** keep their variant fills and take `--control-radius` and the same heights (`xs` is the dense in-row size, buttons only). No button is round except the floating action button. They show focus with the ring (§1.7); fields show it on the underline. Focus never changes a control's corners.
- **Toolbar selects** (`SortControl`, `FilterSelectField`) are fields too, not boxes; an active filter takes the accent tint and an accent underline.
- **Border contrast:** `--control-border` replaces `--border-strong` (white 20%, 1.84:1) as the underline, because WCAG 1.4.11 asks 3:1 of a control's boundary. `scripts/contrast-audit.mjs` holds both themes at 3:1 on every card surface. Card edges (`--hairline-strong`) are not controls and stay as they are.
- **Spacing around controls** comes from the rows above, all steps of the §2.4 scale: one gap inside controls, one between controls in a row, and two between fields (`FormGrid` and `Fieldset` take `density="compact"` for dense panels). Card padding, page margins and section spacing outside forms are not part of this set.
- **Enforced** by `scripts/control-audit.mjs` (in `npm run check`, or `npm run lint:controls`): on native and kit controls it refuses arbitrary corner, border, background, shadow, height and padding values, fixed inline styles, Tailwind number heights and number gaps in rows of controls. The baseline (`scripts/control-audit.baseline.json`) is empty since 2026-11-21: every case is on the tokens or marked in place. A deliberate exception — canvas content that scales with zoom, image tiles, a mark inside another control — carries `ctl-audit-ignore: <reason>` on its tag.
- **Exempt:** guideline-site templates and the public questionnaire follow the client brand's own theme (`--g-*`, `--f-*`).

---

## 3. Typography

> **Stitch scale (28 Dec 2026) — wins over the older sizes below:** h1 28/38, h2 22/32, h3 18/26, h4 and h5 16/24, body 14/22, caption 13. Body is 500; labels and headings 600–700.

- **Product UI** uses **Inter** with `font-feature-settings: "cv01","cv05","cv09","cv11"`. Arabic falls through to **IBM Plex Sans Arabic** (decided 2026-11-19; it replaces Thmanya Sans in the product, loaded with `next/font` in `src/app/fonts.ts`). The `--font-*` values in §2 still show the original export; `tailwind/tokens.js` holds the live stacks.
- Weights are **400** for body and secondary text and **500** for every heading, value, label and button. Nothing heavier.
- The scale is fixed: **32 / 26 / 20 / 18 / 16** for headings, **14** for body and **12** for secondary, with the hard-coded line heights from §2.
- **Overline** (`--type-overline` + `text-transform: uppercase`) is the only place caps appear: tab labels (`LIST`, `GRID`), `SORT:`, `PREV`, `NEXT` and `VIEW ALL`. **Never type copy in caps.**
- **Values are weight 500 and units are 400:** `<b>42.6</b> Gb uploaded`, `<b>SAR 84,500</b>`.
- **Never track Arabic** (letter-spacing breaks joins). Arabic display line height is 1.3.

---

## 4. Icons

```html
<!-- Line Awesome: las = solid, lar = regular, lab = brands -->
<i class="las la-folder-open" style="font-size:18px;color:var(--primary)" aria-hidden="true"></i>
```

- **Sizes:** 16 for tabs, tag close and small meta. 18 for buttons, list rows and link buttons. 22 for the nav rail and top bar.
- **Colour:** `--text-muted` at rest, `--primary` when active or on a tint, `--on-accent` on primary fills, and the semantic hue for status glyphs.
- **Icon tile:** the glyph is centred on a 38–46px square with an 8px radius, filled with its hue's `*-10` tint.
- Directional glyphs (arrows, chevrons, sort, next/prev) **flip in RTL**. Logos and media controls never flip.
- If a glyph isn't in Line Awesome, **ask before drawing one.**

Common names include `tachometer-alt`, `briefcase`, `folder-open`, `images`, `search`, `bell`, `plus`, `plus-circle`, `filter`,
`ellipsis-h`, `arrow-right`, `angle-left`, `angle-right`, `list`, `th-large`, `cloud-upload-alt`, `language`, `check-circle`,
`calendar`, `file-invoice`, `cog`, `question-circle` and `envelope`.

---

## 5. App shell layout

> **Stitch shell (c0, 25 Dec 2026) — wins over the older diagram below.** The sidebar sits on the canvas with no edge: 240px open, 64px as a rail. On top, the Markyos lockup (links to Brands) and the collapse control (`la-sidebar`, `[`); then the brand in a white box with a hairline (24px tile: letters on the accent, or the brand's logo), its plan, and the switcher. Rows are 36px with a 20px icon and the label; the page you're on is a white row with a hairline; counts sit at the row's end. Group headings are small and muted. Team and Settings are rows pinned to the bottom over a rule. The page is a framed card beside it (8px in, hairline, `rounded-frame`); on a phone it fills the screen and the sidebar is a drawer. In the admin area each page's title and actions sit in the top bar itself (`HeaderSlotContext`; `PageHeader` and `DashboardHeader` draw there when a shell provides it), and its sections are tabs under it. The top bar is 56px at the top of the frame with a hairline under it: the breadcrumb at the start; help, the bell and the account chip (avatar + first name, a pill) at the end. Nabeeh's launcher is a white pill with a hairline in the bottom corner (end side). No hover tint in the chrome still applies.

```
┌──────┬───────────────────────────────────────────────────────────────┐
│ Rail │ TopBar (84px, transparent over #000)  title · search ⌘K · acts │
│ 84px ├───────────────────────────────────────────────────────────────┤
│ #000 │ [optional secondary panel ~600px, #111, own 84px header]       │
│      │ ┌─ SurfaceCard (#111, 15px radius, hairline) ───────────────┐ │
│ icons│ │ toolbar (tabs · sort · actions)                           │ │
│ 22px │ │ column header (12px muted, #1A1A1A or hairline below)      │ │
│      │ │ body (rows 72px / grid cards)                              │ │
│      │ │ pagination (flush to card padding)                         │ │
│      │ └───────────────────────────────────────────────────────────┘ │
└──────┴───────────────────────────────────────────────────────────────┘
Design width 1680×1020. One SurfaceCard per view.
```

- **Rail:** 84px wide, sticky and full height, with a 1px white-10% separator on the inline-end side. The logo mark sits at the top and the avatar at the bottom.
  - The active item is a 48px rounded square in `--primary-10`, plus a 2px `--primary` bar (with glow) on the rail's inline-end edge.
  - `expanded` turns it into a 300px sidebar (layout of 20 Nov 2026, order of 21 Nov 2026): the brand's mark, name and plan with a switch-brand control; 36px rows with 28px icon tiles (the active one solid accent); and a bottom bar with the signed-in person (opens the account menu) and icon links for Notifications, Team, Settings and Help.
  - **Brand order (decided 2026-11-21)** follows the work. Top, unlabelled: Overview, Drafts (one review queue, with its count). **Discover and think** / اكتشف وفكّر: Discovery (tabs Questionnaire, Call notes, Analysis), Strategy, Moodboard. **Build and deliver** / ابنِ وسلّم: Assets, Visual identity (Type lab is a tab beside Typography), Guideline site (opens the editor; a green dot when live, and a small arrow that opens the public site). **Run** / أدِر: Departments, Check. Version history is Settings → Activity. The group names show as small headings (`AppSidebar headings`); the collapsed rail keeps a rule instead. New features join a stage, never a new group: Mockups in Build and deliver; Initiatives, Kit and Brand health in Run. Studio and company brands use the same order.
- **TopBar:** 84px tall and transparent, holding the breadcrumb and title, a search field with a ⌘K hint, 22px icon actions and an initials avatar chip.
- **Responsive:** below about 1024px the secondary panel collapses. Below about 720px the rail becomes a bottom bar or drawer, toolbars wrap, and wide tables scroll inside an `overflow-x:auto` box.

> **Two layouts of their own (28 Dec 2026).** Onboarding and first-run pages sit in `.mk-first-run`: larger controls, 16px cards, a 22px title. The moodboard's canvas (c15) fills the page panel edge to edge: a vertical tool rail at the start, the zoom box in the bottom start corner, the board's name and view switch floating on top.

---

## 6. Components — specs and reference markup

> If the codebase ships the React components (`window.MarkyosDesignSystem_93001f` or `components/**`), **import them; don't
> recreate them.** Prop contracts are listed below. Otherwise build them with the markup here.

### 6.1 SurfaceCard
`#111` with a 15px radius and a hairline drawn as an inset shadow, with no drop shadow. There is one per view; nest lists, tables and grids inside it.
```html
<section class="mk-card">…</section>
<style>.mk-card{background:var(--surface-card);border-radius:var(--radius-card);
  box-shadow:var(--inset-subtle);padding:var(--space-10)}</style>
```
Props: `padding?: number|string`

### 6.2 Button
46px tall with an 8px radius and a 14px label at weight 500. The icon is optional, 18px, and placed before the label.

> **Sizes (2026-11-21, §2.6):** 46px is the `lg` size. Buttons share their heights with fields — sm 32, md 40, lg 46 (sm and md 44 on touch); xs 28 is for icon-only buttons in dense rows.
>
> **Variants (decided 2026-11-22, review item 3):** four, replacing nine. The table below is the product; the full rules (one primary per area, states, icon-only buttons, the lint rule) are in `docs/MARKYOS_COMPONENTS.md`.

| variant | Fill | Label |
|---|---|---|
| `primary` | `--primary` | `--on-accent` |
| `secondary` | `--ink-10` + `--inset-outline` | `--text-heading` |
| `ghost` | transparent (`--ink-10` on hover) | `--text-heading` (icons `--text-muted`) |
| `danger` | `--status-danger` | `--on-accent` |
| `light` (marketing CTA only) | `#FFF` | `#000` |
| disabled | the variant's own fill and label at 45% opacity, no hover | — |

```html
<button class="mk-btn mk-button mk-button--primary"><i class="las la-plus" aria-hidden="true"></i>Add asset</button>
<style>
.mk-button{display:inline-flex;align-items:center;gap:var(--space-4);height:var(--control-h);
  padding-inline:var(--space-8);border:0;border-radius:var(--radius-lg);font:var(--type-button);
  cursor:pointer;transition:var(--transition-state)}
.mk-button i{font-size:18px}
.mk-button--primary{background:var(--primary);color:var(--on-accent)}
.mk-button--secondary{background:var(--ink-10);color:var(--text-heading);box-shadow:var(--inset-outline)}
.mk-button--ghost{background:transparent;color:var(--text-heading)}
.mk-button--ghost:hover{background:var(--ink-10)}
.mk-button--danger{background:var(--status-danger);color:var(--on-accent)}
.mk-button:disabled{opacity:.45;cursor:not-allowed}
</style>
```
Props: `variant?: 'primary'|'secondary'|'ghost'|'danger'`, `size?: 'sm'|'md'|'lg'` (`xs` icon-only), `icon?`, `disabled?` / `disabledReason?`, `loading?`, `active?` (permanent scrim), `block?`, `href?`

### 6.3 ArrowButton
A 46×46 icon-only button for next/prev, add and toolbar affordances. It **must** have an `aria-label`.
Props: `variant?: 'primary'|'secondary'`, `icon?` (default `arrow-right`), `disabled?`

### 6.4 LinkButton
A text-only action at 12px, weight 500 and uppercase, in `--text-muted` (or `--primary` for `tone="primary"`), with an optional 18px icon. Use it for `PREV`, `NEXT` and `VIEW ALL`.
Props: `icon?`, `tone?: 'muted'|'primary'`

### 6.5 Input (the only text-field shape)
There is **no box and no fill outside the dark field**. The block is 72px: a 12px muted title, a value at 14px weight 500, and a **1px underline**.
State is expressed **only by the underline colour**: default `--border-strong`, focus `--primary` (plus `--glow-soft`), error `--status-danger`, success `--status-success`.
An optional 18px icon sits on the left or right, and the hint text is 12px in the state colour.
```html
<label class="mk-field">
  <span class="mk-field__title">Project name</span>
  <input class="mk-field__input" placeholder="Start typing…">
</label>
<style>
.mk-field{display:flex;flex-direction:column;gap:var(--space-2);min-height:var(--field-h)}
.mk-field__title{font:var(--type-secondary);color:var(--text-muted)}
.mk-field__input{all:unset;font:var(--type-body-bold);color:var(--text-heading);
  padding-block:var(--space-3);border-bottom:1px solid var(--border-strong);transition:var(--transition-state)}
.mk-field__input::placeholder{color:var(--text-40);font-weight:400}
.mk-field__input:focus{border-bottom-color:var(--primary)}
.mk-field[data-state=error] .mk-field__input{border-bottom-color:var(--status-danger)}
.mk-field[data-state=success] .mk-field__input{border-bottom-color:var(--status-success)}
</style>
```
Props: `label?`, `state?: 'default'|'error'|'success'|'focus'`, `icon?`, `iconSide?: 'left'|'right'`, `hint?`, `disabled?`
Placeholders use the real ellipsis character: `Start typing…`

The compact size (`size="sm"`) keeps the underline with a 12.5px value, for inspectors and dense rows.

> **Since 2026-11-21 (§2.6):** the underline is `--control-border` (3:1), the field takes the 8px control corner on its top edge, focus is a 2px accent underline, and the control heights are 40 (md) and 32 (sm).

**Dropdowns are drawn by the kit, never the browser.** `SelectField`, `SelectInput`, `FilterSelectField`, `SortControl` and `Combobox` all open the same floating panel (`DropdownPanel`): the card surface with `shadow-edge-pop`, 40px option rows with a tick on the chosen one, rendered in a portal above dialogs (`z-popover`) so a scrolling drawer never clips it. Keyboard: arrows, Home/End, type-ahead, Enter/Space to pick, Escape/Tab to close.

### 6.6 Checkbox / Radio / Switch
- **Checkbox:** 20×20 with a 4px radius. The label goes from muted to heading when checked. States are default, error and success.
- **Radio:** a 20×20 pill with the same states.
- **Switch:** 40×22. Off is a `--grey-400` track with a muted knob. On is a `--primary` track with an `--on-accent` knob. The knob moves in 180ms.
- Always use real `<input type="checkbox|radio">` elements with a `<label>`.

### 6.7 Tag
36px tall with an 8px radius and a 12–14px label at weight 500. **Only `primary` (solid `--primary`) and `grey` (solid `--bg-light`) are solid.**
Every other tone is its `*-10` tint with full-strength hue text. `removable` adds a 16px `times` glyph.
Props: `tone?: 'primary'|'grey'|'blue'|'lightblue'|'green'|'red'|'yellow'`, `removable?`, `onRemove?`

### 6.8 StatusTag
> **Status pills (decided by the owner, 26 Dec 2026, from the Stitch comps):** a status is a tinted pill: its tone's soft fill, the tone as ink, a faint edge in the same colour, full rounding, and a 6px dot kept so it doesn't rely on hue alone (`Badge dot`). This replaces the grey tag below.

A 28px `--bg-light` pill with a 6px radius. **The text stays muted, and only the 8px dot carries colour.**
The status colours are: online green, busy red, away yellow, offline `--text-40`.
Props: `status?: 'online'|'busy'|'away'|'offline'`

### 6.9 Badge
24px tall and 30px wide, used for counts beside titles and nav labels. `oval` has a 12px radius and `round` has a 3px radius. The fill is a tint and the text is the hue.
Props: `shape?: 'oval'|'round'`, `tone?: 'green'|'red'|'yellow'|'primary'|'grey'`

### 6.10 ProgressBar
The track is 6px standalone and 4px inside counter cards, on `--ink-10`. The tone derives from the value: low is danger, medium is warning, high or full is success, and primary is `--primary`.
Props: `value 0–100`, `tone?`, `height?`

### 6.11 Tabs
- Tabs that navigate are tabs (below). A control that picks one value is a "choose one" control (§2.5), not a tab.
- `text`: the active tab is a `--bg-light` pill with an `--inset-outline`.
- `icon`: the active tab is solid `--primary` with an uppercase overline label.
- Tabs are 40px tall.

Props: `items: {id,label,icon?}[]`, `value`, `onChange`, `variant?: 'text'|'icon'`

### 6.12 Pagination
40px cells with a 6px radius, placed inside the card and flush to its padding.
- `primary`: the active cell is solid `--primary`, with `PREV` and `NEXT` link buttons.
- `boxed`: `--bg-light` cells with arrows only.

Props: `page`, `pages`, `onChange`, `variant?: 'primary'|'boxed'|'fullsize'`

### 6.13 NavRail / TopBar
See §5.
- **NavRail props:** `items: ({id,icon,label,dot?,count?}|{section})[]`, `value`, `onChange`, `expanded?`, `logo?`, `footer?`. The logo is `assets/markyos-mark.svg`.
- **TopBar props:** `title?`, `breadcrumb?`, `onMenu?`, `search?: string|false`, `searchPlaceholder?` (`Search assets…`), `actions?: {icon,label,onClick?,dot?}[]`, `avatar?` (initials)

### 6.14 Widgets
- **ActivityRow:** a 72px row with an icon tile (tinted), a title in 14px weight 500, and right-aligned meta in 12px weight 500 (`10m`, `1hr`, `2d`). Props: `icon`, `title`, `meta`, `media?`, `tone?`
- **MessageRow:** an avatar with a presence dot (`--ring-status` halo), the name, a one-line excerpt and the time. Props: `name`, `excerpt`, `time`, `avatar?`, `status?`
- **MetricCounter:** a KPI card with a title, a description, a large value, a trend arrow and a 4px progress rule. Props: `title`, `description`, `value`, `trend?: 'up'|'down'`, `progress?`, `tone?`
- **NotificationItem:** an icon tile, title, description, time and unread dot. An unread row uses `--off-white`, a weight-500 title and a primary dot. Optional inline actions are allowed. Props: `icon`, `tone?`, `title`, `description?`, `time?`, `unread?`, `actions?`

### 6.15 Charts and tables
Charts **emit light**: glowing lines (`filter: var(--glow-line)`), bars that fade from blue to deep blue, and area fills that fade to black.
- **SparkCounter:** 98px tall with a 10px radius and a 178×48 sparkline. Props: `title`, `value`, `data[]`, `tone?`
- **BarGraph:** paired bars per column, primary against the comparison bar, on the sunken surface. Props: `title`, `description`, `series: [n,n][]`, `action?`
- **LineGraph:** a filled area curve, the widest widget on a report screen. Props: `title`, `description`, `data[]`, `labels[]`, `tabs?`, `tone?: 'primary'|'green'|'cyan'`
- **DonutChart:** 3–4 slices maximum, with the total large in the hole. Props: `title`, `total`, `slices: {label,value,display?,color?}[]`
- **TableWidget:** a `--bg-light` column header in 12px muted text; the first cell is weight 500. Props: `title`, `columns: {label,w?,align?}[]`, `rows`, `tabs?`, `footer?`, `total?`

Chart series order is primary `#0099FF`, then green `#00DE68`, yellow `#FFBB00`, red `#FF0066`, cyan `#00CCFF` and indigo `#8A58FF`.

**Row actions (decided 2026-11-21).** Tables and lists of records have no buttons, icon buttons or action links in their rows or cells. Each row's actions sit in one icon-only ⋯ menu (`ActionsDropdown iconOnly`, or `DataTable rowActions`) at the row's end: the right in English, the left in Arabic. Its accessible name is "<item> actions" / «إجراءات <item>». The menu takes arrow keys, Home/End, Enter and Escape, and focus returns to the ⋯. Clicking the row (or its title, which stretches over the row) opens the item; a row with no detail page isn't clickable. Bulk actions appear only after rows are selected, in a bar above the table. Delete, Remove, Revoke, Reject and Sign out always ask first. A row with nothing to do shows no ⋯. Links that only open the item, such as its name, stay links. Card grids (assets, brands, moodboards, board cards, templates) are not rows and keep their own controls.

### 6.16 Modules
- **CalendarMonth:** a Gregorian month grid with tinted event chips. `locale="ar"` gives RTL with Arabic-Indic digits. Props: `year`, `month (0–11)`, `events`, `selected`, `weekStart: 0|1|6`, `locale`, `maxPerDay`
- **KanbanColumn:** an accent-topped header, task cards (tag, title, progress, due date, comments, up to 3 assignee initials) and a dashed add button. Lay columns out with `gap: 20px`.
- **HelpCenterArticle:** an icon tile, a category overline, a title, a 3-line clamped excerpt and a read link. Use a 3-column grid with `gap: 20px`.

---

## 7. Content and voice

- **Voice** is plain, operational and declarative. Name the thing and stop: "Asset Library", "Rights expiring", "Needs Arabic", "Awaiting council".
  Don't use marketing verbs in the product, exclamation marks or personality tics.
- **Person:** labels, not sentences. Ownership is second-person possessive: "My assets", "Shared with me", "Your tickets".
  Never use "I" or "we" in the app.
- **Casing** is sentence case everywhere: "Asset details", "Add asset", "New invoice". Caps come only from the overline style.
- **Length:** field titles and buttons are 1–3 words, and buttons are verb-first ("Add task", "Mark all reviewed").
  Panel nav items get a title plus one clause: "Rights expiring" / "Licences ending in 30 days".
- **Empty and error states** are one sentence with no apology: `No topics match "rights".` Empty states use type and an icon, with no illustration.
- **Numbers:** relative time is `10m`, `1hr`, `2d`. Dates are `12 Sep` and `31 Dec 2026`, never US order. Currency looks like `SAR 84,500`. Show locales in full (`ar-SA`, `en-US`), never as flags.
- **Bilingual:** every user-facing string exists in `en` and `ar`. Arabic is written natively, not transliterated, and may be shorter.
- **Product name (decided 2026-11-29):** the logo, the browser tab title and the email sender are always the wordmark "Markyos". Inside a sentence the name is written in the sentence's language: "Markyos" in English, «ماركيوس» in Arabic. System labels (scopes, statuses, defaults) are translated at display, never stored as English text.
- **Publish states (decided 2026-11-29):** a brand or page is "Draft" / «مسودة» until published, then "Published" / «منشور». A brand with a published guideline link carries "Shared" / «مشاركة». Don't use "Live", "Unpublished" or "Not published" as a state name.
- Use realistic MENA sample data: Riyadh, Dubai, Cairo, SAR, and names like Nour Haddad and Omar Aziz. Never use lorem ipsum.

---

## 8. RTL checklist

- [ ] Put `dir` and `lang` on `<html>` (or on a container) and use only logical properties (`inline-start/end`, `padding-inline`, `inset-inline`).
- [ ] Directional icons (arrows, angles, sign-out, undo) mirror on their own: `tailwind/icons.js` flips them with `:dir(rtl)`. Write each in its English direction, never `rtl:-scale-x-100` or a name swapped by language. `scripts/rtl-audit.mjs` (in `npm run check`) refuses both, and any physical class without an `rtl:`/`ltr:` counterpart.
- [ ] Keep logos, media controls and charts' time axes unflipped.
- [ ] Don't use `letter-spacing` on Arabic. Arabic display line height is 1.3.
- [ ] Use Western numerals unless the customer asks otherwise. CalendarMonth `locale="ar"` uses Arabic-Indic digits.
- [ ] Check that layouts survive strings that are 30% shorter or longer.

---

## 9. Marketing identity (Markyos Light) — only for website, social and campaigns

```css
:root{
  --mk-canvas:#000; --mk-panel-1:#111; --mk-panel-2:#1A1A1A; --mk-panel-3:#242424;
  --mk-text-1:#FFF; --mk-text-2:rgba(255,255,255,.8); --mk-text-3:rgba(255,255,255,.6); --mk-text-4:rgba(255,255,255,.4);
  --mk-line-strong:rgba(255,255,255,.2); --mk-line:rgba(255,255,255,.1); --mk-line-subtle:rgba(255,255,255,.05);
  --mk-fill-2:rgba(255,255,255,.1); --mk-fill-2-hover:rgba(255,255,255,.16);
  --mk-glass:rgba(255,255,255,.16); --mk-glass-blur:blur(12px);
  --mk-blue:#0099FF; --mk-blue-deep:#0055FF; --mk-blue-edge:#33B5FF;
  --mk-glow:0 0 6px #0099FF,0 0 24px rgba(0,153,255,.65),0 0 64px rgba(0,85,255,.4);
  --mk-glow-inset:inset 0 0 12px rgba(0,153,255,.5);
  --mk-glow-text:0 0 8px rgba(0,153,255,.9),0 0 28px rgba(0,85,255,.6);
  --mk-light-pool:radial-gradient(45% 45% at 50% 50%,rgba(0,85,255,.32) 0%,rgba(0,0,0,0) 70%);
  --mk-beam:0 0 12px #0099FF,0 0 40px #0055FF;
  --mk-data-bar:linear-gradient(90deg,#0099FF,#0055FF 45%,#000);
  --mk-state-approved:#00DE68; --mk-state-review:#8A58FF; --mk-state-rejected:#FF0066; --mk-state-info:#00CCFF;
  --mk-font-display:"Inter","Thmanya Sans",system-ui,sans-serif;
  --mk-font-text:"Inter","Thmanya Sans",system-ui,sans-serif;
  --mk-font-arabic:"Thmanya Sans",system-ui,sans-serif;
  --mk-weight-display:500; --mk-weight-text:400; --mk-weight-social:700;
  --mk-track-display:-0.04em; --mk-track-display-ar:0;
  --mk-lh-display:1.0; --mk-lh-display-2:1.1; --mk-lh-display-ar:1.3;
  --mk-d1:54px; --mk-d2:44px; --mk-d3:28px; --mk-d1-mobile:36px; --mk-d2-mobile:28px;
  --mk-t-lead:18px; --mk-t-caption:15px; --mk-t-ui:14px; --mk-t-meta:12px;
  --mk-r-chip:4px; --mk-r-button:8px; --mk-r-ui:15px; --mk-r-blog:20px; --mk-r-feature:25px; --mk-r-pill:999px;
  --mk-container:1100px; --mk-gutter:20px; --mk-section-y:100px; --mk-stack:60px; --mk-card-pad:25px;
  --mk-fade-bottom:linear-gradient(#000 55%,transparent 100%);
  --mk-fade-band:linear-gradient(transparent 0%,#000 25% 72%,transparent 100%);
  --mk-fade-end:linear-gradient(90deg,#000 60%,transparent 100%);
}
```
- Display text is weight 500, tracked −0.04em in Latin and 0 in Arabic. Sizes are 54/44/28 on desktop and 36/28 on mobile. **There is no bold on the website**; 700–900 is for social covers only.
- Use glow, neon edges and light pools as highlights only, on about 2% of the layout. Glass blur exists **only** in the marketing layer.
- State accents (approved, review, rejected, info) are for dots, tags and chart series, never for layout chrome.
- **Logos:** `markyos-wordmark.svg` (type only), `markyos-lockup.svg` (mark and type), `markyos-mark.svg` (rail and favicon).
  On a light ground, use `filter: invert(1)`. No other marks exist.

---

## 10. Don'ts (quick scan)

✗ Raw hex in a component · ✗ `font-weight: 600/700` in the product · ✗ `border: 1px solid` (use an inset shadow) ·
✗ Drop shadows on cards · ✗ Gradients or blur in product chrome · ✗ Emoji or SVG icons · ✗ Icon sizes other than 16/18/22 ·
✗ Rounding spacing to 8 · ✗ Bordered or filled input boxes outside the spec · ✗ Typed ALL-CAPS copy ·
✗ `margin-left`/`right` (use logical properties) · ✗ Bounce, spring or anything over 300ms · ✗ Text over images ·
✗ Lorem ipsum · ✗ US date order · ✗ Bricolage Grotesque in the app UI · ✗ CraftUI or kit-author branding

---

## 11. Prompt recipe — how to ask Claude for a new screen

```
Build the <Screen name> screen following @MARKYOS_UI.md.
- Shell: NavRail (active: <id>) + TopBar title "<Title>" + one SurfaceCard.
- Card content: <toolbar: Tabs LIST/GRID, SORT>, <table columns …>, <pagination>.
- Optional secondary panel with nav items: <title / one-clause description / count>.
- Data: realistic MENA sample data, en + ar strings.
- Must work in dir="rtl". Tokens only. No new colours, sizes or icons.
```

## 12. Definition of done (Claude checks before finishing UI work)

- [ ] Only tokens from §2 are used; `grep -E '#[0-9a-fA-F]{3,6}'` finds nothing in component files.
- [ ] Heights, radii and icon sizes match §1.12, §2.5 and §4.
- [ ] Hover, press and focus use `.mk-btn` and the focus outline; every duration and curve is a motion token (§13), never a raw `ms` or `cubic-bezier`.
- [ ] Controls are real `<button>`, `<a>` and `<input>` elements with labels, and icon-only buttons have an `aria-label`.
- [ ] Text contrast is at least 4.5:1 (white 60% on `#111` passes; white 40% is for placeholders and disabled states only).
- [ ] The screen renders correctly with `dir="rtl" lang="ar"`.
- [ ] Copy follows §7: sentence case, no emoji, `10m`-style times and `12 Sep` dates.

---

## 13. Motion

Smooth, calm and fast. The one source is `tailwind/motion.js`: the CSS
tokens, the Tailwind utilities (`duration-instant|fast|base|slow`,
`ease-standard|out|in`, `animate-*`) and the numbers JS waits on
(`src/lib/motion.ts`). Components never write a raw `ms` or `cubic-bezier`.

### Tokens

| Token | Value | For |
|---|---|---|
| `--duration-instant` | 100ms | hover, press, colour changes; every small exit |
| `--duration-fast` | 150ms | tooltips, dropdowns, small UI; field focus |
| `--duration-base` | 200ms | cards, tabs, page content, collapsibles |
| `--duration-slow` | 280ms | sidebar, sheets, dialogs |
| `--duration-chart` | 500ms | a chart drawing itself, once |
| `--ease-standard` | `cubic-bezier(.4,0,.2,1)` | most transitions |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)` | things entering |
| `--ease-in` | `cubic-bezier(.4,0,1,1)` | things leaving (one duration step quicker) |
| `--distance-sm/md/lg` | 4 / 8 / 16px | nudges, fade-ups, toasts |
| `--stagger-step` | 40ms | between items of a group, first six only |
| `--delay-tooltip` | 300ms | hover before a tooltip shows (focus shows at once) |

### What animates

| Element | Enter | Exit | Where |
|---|---|---|---|
| Sidebar (desktop) | width 240↔84px, `slow`, standard; labels slide in 4px (`fast`) on expand; chevron turns 180° (`base`) | labels go at once, width follows | `AppSidebar`, pre-paint script `lib/sidebarRails.ts` |
| Sidebar (phone) | slides from the reading start (`slow`, out) over a fading scrim | slides back (`base`, in) | `SidebarDrawer` |
| Page | old page fades out (`instant`); new one fades up 8px (`base`, out) — content area only | — | `PageTransition` (React `<ViewTransition>`), each area's `template.tsx` |
| Cards and grids | fade up 8px (`base`, out), stagger 40ms × 6 | — | `FadeIn`, `Stagger`, `StatGrid` |
| Skeleton → content, empty, error | crossfade (`base`) | — | `AsyncStateView` |
| Alerts, FAQ, bulk bar | grid rows 0fr→1fr + opacity (`base`) | same, reversed | `.mk-collapse` |
| Menu, dropdown, popover | zoom 0.96→1 + 4px from the trigger side (`fast`, out) | zoom out (`instant`, in) | `DropdownPanel`, `Popover` |
| Tooltip | fade (`fast`) after 300ms hover | fade | `Tooltip` |
| Dialog | scrim fade (`base`); panel zoom 0.96→1 (`slow`, out) | panel `fast`, scrim `instant` | `DialogHost`, `Dialog`, `FormDialog`, feature modals |
| Sheet / drawer | slide from its edge (`slow`, out), mirrored in Arabic | `base`, in | `FormDialog variant="sheet"`, `Drawer`, `DownloadPanel` |
| Action sheet (phone menus, under 640px) | up from the bottom (`slow`, out) over a fading scrim; title, one full-width row per action (destructive in danger red), Cancel | down (`base`, in) | `ActionSheet`, opened by `ActionsDropdown` |
| Toast | slide from the bottom-end corner + fade (`base`, out); swipe to dismiss | fade (`instant`) | `Toast` |
| Tabs | the active pill slides (`base`, standard) | — | `Tabs` |
| Buttons, rows, nav items | colour/background/shadow `instant`; primary press scale .98 | — | `tailwind/base.js`, `Button` |
| Fields | underline colour + focus glow `fast` | — | `.mk-field` |
| Table | rows crossfade on sort/page/page size (`fast`); new rows fade in; sort arrow turns | — | `DataTable` |
| Chart | bars grow / lines draw once (`chart`, out); later data crossfades | — | `Chart`, `SignupsChart` |
| Numbers | crossfade on change; never count up | — | `StatTile` |
| Theme switch | instant swap (transitions paused two frames); the icon turns and scales (`base`) | — | `ThemeProvider` |
| Avatars | fade in once loaded | — | `Avatar` |

Nothing animates on first load: a remembered collapsed sidebar is drawn
collapsed before paint, cards that mount with an arriving page ride the page's
own transition instead of animating twice, and the theme never transitions.

### Reduced motion

`prefers-reduced-motion: reduce` swaps the tokens: every distance and zoom
collapses (`0px`, scale 1), staggers and chart draws go to 0, durations drop
to 100ms. The same animations therefore become plain opacity fades of 100ms or
less, with no extra code; transitions (the sliding tab pill, the sidebar width)
and loops (skeleton shimmer) stop. Focus is never lost to an animation, and no
animation delays keyboard or screen-reader use.

### Rules

- Only `transform` and `opacity` move (plus `.mk-collapse` grid rows and the desktop sidebar width).
- Horizontal slides use `--dir-sign`, so every one mirrors with `dir="rtl"`.
- No bounce, spring overshoot or parallax; nothing over 300ms except a chart draw.
- Reuse, don't copy: `variants` / `motionClass` from `lib/motion.ts`, `FadeIn`, `Stagger`, `usePresence(open, EXIT.x)`, `usePrefersReducedMotion`.
- See every transition live at `/dev/motion` (with a reduced-motion switch).

