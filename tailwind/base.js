/**
 * Element defaults and the shared classes the app's markup relies on: what
 * used to be the global stylesheet, in the same order, registered with
 * Tailwind's addBase in tailwind.config.js.
 */
export const baseStyles = [
  /* Tailwind's theme lives in tailwind.config.js; the tokens it names live below. */
  {
    "*": {
      "box-sizing": "border-box",
    },
  },
  {
    "html, body": {
      "height": "100%",
    },
  },
  {
    "body": {
      "background": "var(--canvas)",
      "color": "var(--text)",
      "font-family": "var(--font-sans)",
      // Body text is 500 (Stitch design, 25 Dec 2026).
      "font-weight": "500",
      "-webkit-font-smoothing": "antialiased",
      /* Inter's alternate glyph set, as the design system specifies. Arabic
       * faces simply ignore features they don't ship. */
      "font-feature-settings": "var(--font-features)",
    },
  },
  /*
   * Arabic display type keeps standard tracking. The negative letter-spacing
   * that gives the Latin display face its character pulls Arabic letterforms
   * into each other and breaks the joining behavior the script depends on, so
   * it is switched off wherever text runs right-to-left.
   */
  /*
   * Arabic interface type: Plex Arabic first, so Arabic never borrows a system
   * face, at the designer's sizes: 14px on 22px for body, 13px on 18px for
   * captions (Stitch comps, 27 Dec 2026; it was 15px on 25.6px).
   */
  {
    "html:lang(ar)": {
      "--font-sans": "var(--font-plex-arabic), var(--font-inter), \"Inter\", system-ui, sans-serif",
      "--font-display": "var(--font-plex-arabic), var(--font-inter), \"Inter\", system-ui, sans-serif",
    },
  },
  {
    "[dir=\"rtl\"] :is(h1, h2, h3, h4, h5, h6)": {
      "letter-spacing": "normal",
    },
  },
  // Every other tracking source too: `tracking-*` utilities on overline labels
  // and inline `letter-spacing` from guideline-site themes. `:dir(rtl)` follows
  // the element's resolved direction, so Latin set with `dir="ltr"` or
  // `dir="auto"` (codes, Latin specimens) keeps its tracking. `!important` is
  // what lets a stylesheet beat an inline style.
  {
    ":is([class*=\"tracking-\"], [style*=\"letter-spacing\"]):dir(rtl)": {
      "letter-spacing": "normal !important",
    },
  },
  /*
   * Latin text inside an Arabic page has to be bidi-isolated or the algorithm
   * reorders its trailing punctuation to the wrong edge ("translated." renders
   * as ".translated"). `dir="auto"` picks the base direction from the first
   * strong character, so an untranslated Latin string keeps Latin layout while
   * Arabic content stays RTL.
   */
  {
    "[dir=\"rtl\"] .bidi-auto": {
      "unicode-bidi": "isolate",
    },
  },
  /*
   * A one-line label under `dir="auto"` or in a `<bdi>` (a brand or a person's name) starts
   * where the page does, not where its own script would: an Arabic name in the
   * English interface otherwise jumps to the row's far end, away from its
   * avatar. Chrome and Safari only know the prefixed value. `:where` keeps
   * `text-center` and friends able to override it.
   */
  {
    ":where(.truncate[dir=\"auto\"], bdi.truncate:not([dir]))": {
      "text-align": ["-webkit-match-parent", "match-parent"],
    },
  },
  /*
   * A one-line label in either script (a title, a person's name), ordered by
   * its own first strong character. Its start edge follows its text too, so
   * give it a box sized to its content (`items-start` on the column) and the
   * box sits at the page's start in either direction.
   */
  {
    ".bidi-plain": {
      "unicode-bidi": "plaintext",
    },
  },
  /*
   * Rich-text bodies mix scripts paragraph by paragraph, so each block picks its
   * own base direction from its first strong character instead of inheriting one
   * direction for the whole document. Without this, an English paragraph inside
   * an Arabic brand book renders its full stop on the wrong edge.
   */
  {
    ".overview-editor :is(p, h1, h2, h3, h4, blockquote, li), .vault-overview :is(p, h1, h2, h3, h4, blockquote, li), .docs-overview :is(p, h1, h2, h3, h4, blockquote, li), .studio-overview :is(p, h1, h2, h3, h4, blockquote, li), .signal-overview :is(p, h1, h2, h3, h4, blockquote, li), .atlas-overview :is(p, h1, h2, h3, h4, blockquote, li), .rich-text :is(p, h1, h2, h3, h4, blockquote, li, td, th)": {
      "unicode-bidi": "plaintext",
    },
  },
  /* The overview editor's blocks: the few shapes its toolbar can make. */
  {
    ".overview-editor h2": {
      margin: "0 0 14px",
      "font-family": "var(--font-display)",
      "font-size": "26px",
      "font-weight": "600",
      "line-height": "1.25",
      "letter-spacing": "-0.015em",
    },
    ".overview-editor p": {
      margin: "0 0 16px",
      "font-size": "16px",
      "line-height": "1.7",
      color: "var(--text-secondary)",
    },
    /*
     * The accent bar goes on the side the quote starts on, and the corners
     * follow it. A physical border-left with a physical radius put the bar on
     * the left of an Arabic quote and rounded the wrong two corners.
     */
    ".overview-editor blockquote": {
      margin: "0",
      padding: "16px 20px",
      "border-inline-start": "2px solid var(--accent)",
      background: "var(--surface-2)",
      "border-start-start-radius": "0",
      "border-end-start-radius": "0",
      "border-start-end-radius": "8px",
      "border-end-end-radius": "8px",
      "font-size": "15px",
      "line-height": "1.7",
      color: "var(--text-secondary)",
    },
    ".overview-editor ul": {
      margin: "0 0 16px",
      "padding-inline-start": "22px",
      color: "var(--text-secondary)",
    },
    ".overview-editor a": {
      color: "var(--accent)",
      "text-decoration": "underline",
    },
  },
  /*
   * Rich strategy copy — one stylesheet for the editor, the studio's read view,
   * and the published guideline site, so what a studio proofreads is exactly
   * what a client gets. Colors come from custom properties that each surface
   * already defines (--text-* in the app, --g-text-* on the guideline site),
   * with the guideline overrides applied further down.
   */
  {
    ".rich-text > :first-child": {
      "margin-top": "0",
    },
  },
  {
    ".rich-text > :last-child": {
      "margin-bottom": "0",
    },
  },
  {
    ".rich-text p": {
      "margin": "0 0 12px",
      "line-height": "1.75",
    },
  },
  {
    ".rich-text :is(h1, h2, h3, h4)": {
      "margin": "20px 0 10px",
      "font-family": "var(--font-display)",
      "font-weight": "600",
      "line-height": "1.3",
      "letter-spacing": "-0.01em",
    },
  },
  {
    ".rich-text h1": {
      "font-size": "22px",
    },
  },
  {
    ".rich-text h2": {
      "font-size": "19px",
    },
  },
  {
    ".rich-text :is(h3, h4)": {
      "font-size": "16px",
    },
  },
  {
    ".rich-text :is(ul, ol)": {
      "margin": "0 0 12px",
      "padding-inline-start": "22px",
      "line-height": "1.7",
    },
  },
  {
    ".rich-text li": {
      "margin-bottom": "4px",
    },
  },
  // Tailwind's reset takes list markers off; a list in written content needs
  // them back (fixed 21 Nov 2026: numbered steps showed no numbers).
  {
    ".rich-text ul": {
      "list-style": "disc",
    },
  },
  {
    ".rich-text ol": {
      "list-style": "decimal",
    },
  },
  {
    ".rich-text blockquote": {
      "margin": "0 0 12px",
      "padding": "12px 16px",
      "border-inline-start": "2px solid var(--accent)",
      "background": "var(--surface-2)",
      // On the end side, away from the bar, in either reading direction.
      "border-start-start-radius": "0",
      "border-end-start-radius": "0",
      "border-start-end-radius": "8px",
      "border-end-end-radius": "8px",
      "line-height": "1.7",
    },
  },
  {
    ".rich-text a": {
      "color": "var(--accent)",
      "text-decoration": "underline",
    },
  },
  /* Help Center blocks (HC-EPIC-001): callouts and code (a video stays a link
  here; the website embeds it),
  styled the same in the editor and on the page so a writer sees what a reader will. */
  {
    ".rich-text aside": {
      "margin": "0 0 12px",
      "padding": "12px 16px",
      "border-radius": "8px",
      "line-height": "1.7",
    },
  },
  {
    ".rich-text aside.callout-note": {
      "background": "var(--accent-soft)",
      "box-shadow": "inset 2px 0 0 var(--accent)",
    },
  },
  {
    ".rich-text aside.callout-warning": {
      "background": "var(--warning-soft)",
      "box-shadow": "inset 2px 0 0 var(--warning)",
    },
  },
  {
    "[dir=rtl] .rich-text aside.callout-note, .rich-text[dir=rtl] aside.callout-note": { "box-shadow": "inset -2px 0 0 var(--accent)" },
  },
  {
    "[dir=rtl] .rich-text aside.callout-warning, .rich-text[dir=rtl] aside.callout-warning": { "box-shadow": "inset -2px 0 0 var(--warning)" },
  },
  {
    ".rich-text pre": {
      "margin": "0 0 12px",
      "padding": "12px 16px",
      "border-radius": "8px",
      "background": "var(--surface-2)",
      "box-shadow": "inset 0 0 0 1px var(--hairline)",
      "font-family": "var(--font-mono, ui-monospace, monospace)",
      "font-size": "13px",
      "line-height": "1.6",
      "white-space": "pre-wrap",
      // Code reads left to right in an Arabic article too.
      "direction": "ltr",
      "text-align": "left", // physical-ok: code is always left to right, in an Arabic article too
    },
  },
  {
    ".rich-text strong": {
      "font-weight": "600",
    },
  },
  /* Tables scroll rather than forcing the page to, so a wide comparison never
  breaks the column it sits in. */
  {
    ".rich-text table": {
      "width": "100%",
      "margin": "0 0 14px",
      "border-collapse": "collapse",
      "font-size": "13.5px",
      "display": "block",
      "overflow-x": "auto",
    },
  },
  {
    ".rich-text :is(th, td)": {
      "padding": "9px 12px",
      "text-align": "start",
      "vertical-align": "top",
      "line-height": "1.6",
      "box-shadow": "inset 0 0 0 1px var(--hairline)",
      "min-width": "110px",
    },
  },
  {
    ".rich-text th": {
      "font-weight": "600",
      "background": "var(--surface-2)",
    },
  },
  /*
   * The guideline page is the thing its own breakpoints measure.
   *
   * Every responsive override a studio sets is emitted as
   * `@container g-page (max-width: …)` — see `lib/doc/css/emit.ts` for why it is a
   * container query and not a media query. This is the one declaration that makes
   * those rules resolve, and it has to live on the element both surfaces have: the
   * template root, which is the editor's framed page and the published page alike.
   *
   * `inline-size` and not `size`: the page's height follows its content, and
   * containing that would collapse every section to nothing.
   */
  {
    "[data-guideline-surface]": {
      "container-type": "inline-size",
      "container-name": "g-page",
    },
  },
  /*
   * Headlines on the guideline page wrap by word and stay on the page.
   *
   * A brand's headline is set large in a column that can be 360px wide, and a
   * single long word ("Guidelines", "الاستراتيجية") is wider than that at hero
   * size. `break-word` breaks such a word only when it cannot fit on a line of
   * its own, never letter by letter in a column that has room for words, and
   * `balance` keeps a two-line headline from leaving one word alone on the
   * second line (review, 25 Nov 2026).
   */
  {
    "[data-guideline-surface] :is(h1, h2, h3)": {
      "overflow-wrap": "break-word",
      "text-wrap": "balance",
    },
  },
  /*
   * A studio's own column count, on any section grid that offers one.
   *
   * The element sets three custom properties (`lib/sectionOptions.ts`,
   * `columnVars`) and these three rules spend them. It has to be a stylesheet
   * rather than an inline style because the narrower steps are conditional, and a
   * container query rather than a media query for the reason the whole breakpoint
   * cascade is: the editor frames the page at 390px inside a wide window, so a
   * viewport query would never fire on the canvas.
   *
   * `[data-cols]` is set only when the studio chose a number. Without it the
   * layout's own responsive classes are untouched, which is what "unset means
   * whatever the layout does" means in practice. The attribute alone is the
   * selector — not `[data-layout][data-cols]` — because a layout can have a second
   * grid inside it that takes the same count, as the logo showcase does for its
   * secondary lockups.
   */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    "[data-cols]:not([style*=\"grid-template-columns\"])": {
      "grid-template-columns": "repeat(var(--cols), minmax(0, 1fr)) !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    "@container g-page (max-width: 1199px)": {
      "[data-cols]:not([style*=\"grid-template-columns\"])": {
        "grid-template-columns": "repeat(var(--cols-tablet), minmax(0, 1fr)) !important",
      },
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    "@container g-page (max-width: 809px)": {
      "[data-cols]:not([style*=\"grid-template-columns\"])": {
        "grid-template-columns": "repeat(var(--cols-phone), minmax(0, 1fr)) !important",
      },
    },
  },
  /* The guideline site paints its own palette, so the same markup re-points at
  the brand's tokens instead of the app's. */
  {
    "[data-guideline-surface] .rich-text blockquote": {
      "border-inline-start-color": "var(--g-accent)",
      "background": "var(--g-surface-2)",
    },
  },
  {
    "[data-guideline-surface] .rich-text a": {
      "color": "var(--g-accent)",
    },
  },
  {
    "[data-guideline-surface] .rich-text :is(th, td)": {
      "box-shadow": "inset 0 0 0 1px var(--g-hairline)",
    },
  },
  {
    "[data-guideline-surface] .rich-text th": {
      "background": "var(--g-surface-2)",
    },
  },
  {
    "::selection": {
      "background": "var(--accent)",
      "color": "var(--accent-ink)",
    },
  },
  /*
   * Links default to inheriting their surrounding text color rather than the
   * accent blue: several links in this app are structural wrappers (a whole
   * card, a sidebar row) where blue text would read as a broken color, not a
   * link. Genuine inline text links opt into --accent explicitly instead.
   */
  /* Element defaults sit in Tailwind's base layer, so a class on the element
  (a link's `text-accent-text`, an input's `font-mono`) wins over them. */
  {
    "a": {
      "color": "inherit",
      "text-decoration": "none",
    },
  },
  {
    "input, textarea, button": {
      "font-family": "inherit",
    },
  },
  {
    /* Placeholders read in the muted ink, as every Stitch comp draws them. */
    "input::placeholder, textarea::placeholder": {
      "color": "var(--text-faint)",
    },
  },
  /*
   * Live guideline editing. These only ever apply inside the editor canvas —
   * the client-facing site renders the same components with no editing provider,
   * so none of these classes are emitted there.
   */
  {
    ".live-editable": {
      "outline": "none",
      "border-radius": "4px",
      "cursor": "text",
      "transition": "box-shadow var(--duration-instant) var(--ease-standard), background var(--duration-instant) var(--ease-standard)",
    },
  },
  {
    ".live-editable:hover": {
      "box-shadow": "0 0 0 1px var(--accent-ring)",
    },
  },
  {
    ".live-editable:focus": {
      "box-shadow": "0 0 0 2px var(--accent)",
      /* Mixed from the accent rather than written as a literal. The literal was
      the dark theme's #0099ff, so on the light theme the field being typed into
      glowed in a blue the interface no longer uses. */
      "background": "color-mix(in srgb, var(--accent) 7%, transparent)",
    },
  },
  {
    ".live-editable:empty::before": {
      "content": "attr(data-placeholder)",
      "opacity": "0.4",
    },
  },
  {
    ".live-block": {
      "position": "relative",
      "border-radius": "8px",
      "transition": "box-shadow 0.12s ease",
    },
  },
  {
    ".live-block:hover": {
      "box-shadow": "0 0 0 1px var(--accent-ring)",
    },
  },
  {
    ".live-block[data-active]": {
      "box-shadow": "0 0 0 2px var(--accent)",
    },
  },
  {
    ".live-block[data-dragging]": {
      "opacity": "0.4",
    },
  },
  /* Where the dragged block will land. */
  {
    ".live-block[data-drop]": {
      "box-shadow": "0 -3px 0 0 var(--accent)",
    },
  },
  {
    ".live-block-toolbar": {
      "position": "absolute",
      "top": "-14px",
      "inset-inline-end": "8px",
      "z-index": "20",
      "display": "flex",
      "align-items": "center",
      "gap": "2px",
      "padding": "2px",
      "border-radius": "999px",
      "background": "#1c1c1c",
      "box-shadow": "0 0 0 1px rgba(255, 255, 255, 0.14), 0 6px 18px rgba(0, 0, 0, 0.5)",
    },
  },
  /*
   * A whole section of the page — derived or authored — under the same selection
   * and drag affordances as a block. The outline is the only thing that says a
   * derived section can be acted on at all, so it reads the same as a block's:
   * one set of manners for everything on the canvas.
   */
  {
    ".live-flow": {
      "position": "relative",
      "transition": "box-shadow 0.12s ease, opacity 0.12s ease",
    },
  },
  {
    ".live-flow:hover": {
      "box-shadow": "0 0 0 1px var(--accent-ring)",
    },
  },
  {
    ".live-flow[data-active]": {
      "box-shadow": "0 0 0 2px var(--accent)",
    },
  },
  {
    ".live-flow[data-dragging]": {
      "opacity": "0.4",
    },
  },
  /* Where the dragged section will land. */
  {
    ".live-flow[data-drop]": {
      "box-shadow": "0 -3px 0 0 var(--accent)",
    },
  },
  /* Parked sections stay visible to the studio and vanish from the client site. */
  {
    ".live-flow[data-parked]": {
      "opacity": "0.42",
    },
  },
  {
    ".live-flow-toolbar": {
      "position": "absolute",
      "top": "-14px",
      /*
       * At the section's *start* edge, not its end.
       *
       * A section is the full width of the page being previewed, and that page can
       * now be wider than the canvas it sits in — so a toolbar pinned to the end
       * edge was a toolbar 150px past the right edge of the screen, on the one
       * section the person had just selected in order to act on it. The start edge
       * is the one the eye is already at and the one that is always in view. It
       * cannot collide with the drag grip: the grip is drawn only while the section
       * is *not* selected, and this only while it is.
       */
      "inset-inline-start": "8px",
      "z-index": "25",
      "display": "flex",
      "align-items": "center",
      "gap": "2px",
      "padding": "2px",
      "border-radius": "999px",
      "background": "#1c1c1c",
      "box-shadow": "0 0 0 1px rgba(255, 255, 255, 0.14), 0 6px 18px rgba(0, 0, 0, 0.5)",
      /* Undoes the canvas frame's scale. See `--canvas-scale` in CanvasFrame: the
      page being previewed scales, the controls for editing it do not, or a 26px
      button is drawn at 13px on a half-scale canvas. `top right` so the toolbar
      grows away from the section's corner rather than over it. */
      "transform": "scale(calc(1 / var(--canvas-scale, 1)))",
      "transform-origin": "top left",
    },
  },
  /*
   * The handle that says a section can be moved.
   *
   * Quiet until the section is pointed at, and then unmistakable. It exists
   * because the only drag handle used to live inside the toolbar of an
   * already-selected section: reordering meant clicking the section, waiting for
   * a toolbar, then finding a grip — and nothing on the page said any of that was
   * possible. A handle that appears under the pointer is the whole affordance.
   */
  {
    ".live-flow-grip": {
      "position": "absolute",
      "top": "8px",
      "inset-inline-start": "-13px",
      "z-index": "24",
      "display": "grid",
      "place-items": "center",
      "width": "26px",
      "height": "26px",
      "border-radius": "8px",
      "cursor": "grab",
      "opacity": "0",
      "color": "var(--accent-ink)",
      "background": "var(--accent)",
      "box-shadow": "var(--shadow-pop)",
      /* Same reason as the toolbar: this is a 26px target and has to stay one. */
      "transform": "scale(calc(1 / var(--canvas-scale, 1)))",
      "transform-origin": "top left",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    // Not under reduced motion, where the rule at the end of this file
    // brings every transition down to nothing.
    "@media (prefers-reduced-motion: no-preference)": {
      ".live-flow-grip:not([style*=\"transition\"])": {
        "transition": "opacity var(--duration-instant) var(--ease-standard) !important",
      },
    },
  },
  {
    ".live-flow:hover > .live-flow-grip, .live-flow-grip:focus-visible": {
      "opacity": "1",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".live-flow-grip:active:not([style*=\"cursor\"])": {
      "cursor": "grabbing !important",
    },
  },
  {
    ".live-flow-parked": {
      "position": "absolute",
      "top": "8px",
      "inset-inline-start": "8px",
      "z-index": "24",
      "display": "flex",
      "align-items": "center",
      "gap": "5px",
      "padding": "3px 9px",
      "border-radius": "999px",
      "font-size": "10.5px",
      "font-weight": "500",
      "background": "#1c1c1c",
      "color": "#fff",
      "box-shadow": "0 0 0 1px rgba(255, 255, 255, 0.14)",
      /* A label rather than a target, but it has to stay readable. */
      "transform": "scale(calc(1 / var(--canvas-scale, 1)))",
      "transform-origin": "top left",
    },
  },
  /*
   * The gap between two sections, as a place to put something. Collapsed to a
   * thin strip until pointed at, so a page of them doesn't read as a page of
   * buttons — the content stays the thing being looked at.
   *
   * The strip's height never changes. It used to grow from 14px to 38px on
   * `:hover`, in the page's own flow — so pointing at a gap pushed every section
   * below it down 24px, and a page with fourteen gaps jolted fourteen times on
   * the way down it. Worse, it oscillated: the growth moved the strip out from
   * under a pointer that was standing still, which closed it, which moved it
   * back. Measured at ten scroll positions on the Vault canvas, the frame's
   * content height flipped between two values 24px apart with nothing touching
   * it.
   *
   * So the chrome inside the gap is drawn *over* the page instead of wedged into
   * it — the same rule `--canvas-scale` already applies to the section toolbar
   * and the drag grip. The page being previewed owns the layout; the tools for
   * editing it are not part of the page and may not move it.
   */
  {
    ".live-insert": {
      "position": "relative",
      "z-index": "22",
      "height": "14px",
      "opacity": "0",
      "transition": "opacity 0.12s ease",
    },
  },
  {
    ".live-insert:hover, .live-insert[data-open], .live-insert[data-armed]": {
      "opacity": "1",
    },
  },
  /*
   * Centred on the gap and taken out of flow, so opening one costs no height.
   *
   * `translate` rather than a translate inside `transform`: the trigger already
   * carries a `transform: scale(...)` to undo the canvas scale, and the two
   * properties compose — the element scales about its own centre and is then
   * moved by half its unscaled size, which lands its centre on the gap's centre
   * at any scale.
   */
  {
    ".live-insert > *": {
      "position": "absolute",
      "top": "50%",
      "inset-inline-start": "50%",
      "translate": "-50% -50%",
    },
  },
  /* Where the dragged element will land. Dashed until the pointer is actually
  over it, solid the moment it is — so one of a page full of gaps is clearly
  the one that will take the drop. */
  {
    ".live-insert-landing": {
      "display": "flex",
      "align-items": "center",
      "justify-content": "center",
      "gap": "6px",
      "width": "100%",
      /* Taller than the 14px strip it is centred on, and now the thing the pointer
      actually hits. The strip no longer grows to make room for a drop (see
      `.live-insert`), so without this the target would be a 14px band. Drag
      events bubble by DOM tree, not geometry, so the strip's own handlers still
      receive them from out here. */
      "min-height": "34px",
      "border-radius": "8px",
      "font-size": "11.5px",
      "font-weight": "500",
      "color": "var(--accent-text)",
      "box-shadow": "inset 0 0 0 1px var(--accent-ring)",
    },
  },
  {
    ".live-insert[data-over] .live-insert-landing": {
      "color": "var(--accent-ink)",
      "background": "var(--accent)",
      "box-shadow": "none",
    },
  },
  {
    ".live-insert-trigger": {
      "display": "flex",
      "align-items": "center",
      "gap": "6px",
      "height": "26px",
      "padding": "0 12px",
      "border-radius": "999px",
      "font-size": "11.5px",
      "font-weight": "500",
      "cursor": "pointer",
      /* Held at its real size against the canvas scale — see `--canvas-scale`.
      Centred in its strip, so growing it back out grows it evenly. */
      "transform": "scale(calc(1 / var(--canvas-scale, 1)))",
      "background": "var(--accent)",
      /*
       * Inked from the accent it sits on, not from a fixed white. This button
       * renders inside the guideline canvas, where `--accent` is the *brand's*
       * accent — so a brand with a bright accent got white-on-bright at 3:1. The
       * whole reason `--accent-ink` exists is that the right ink depends on which
       * accent is underneath.
       */
      "color": "var(--accent-ink)",
      "white-space": "nowrap",
    },
  },
  {
    ".live-insert-menu": {
      "display": "flex",
      "flex-wrap": "wrap",
      "justify-content": "center",
      "gap": "4px",
      "padding": "6px",
      "border-radius": "12px",
      "background": "#1c1c1c",
      "box-shadow": "0 0 0 1px rgba(255, 255, 255, 0.14), 0 8px 24px rgba(0, 0, 0, 0.5)",
    },
  },
  {
    ".live-insert-item": {
      "display": "flex",
      "align-items": "center",
      "gap": "6px",
      "height": "28px",
      "padding": "0 10px",
      "border-radius": "8px",
      "font-size": "11.5px",
      "font-weight": "500",
      "cursor": "pointer",
      "color": "#fff",
      "white-space": "nowrap",
    },
  },
  {
    ".live-insert-item:hover": {
      "background": "rgba(255, 255, 255, 0.12)",
    },
  },
  /*
   * Motion.
   *
   * Every animation here is short (120–260ms) and serves one of three jobs:
   * telling you something new arrived, telling you something is still happening,
   * or telling you that the thing you clicked is the thing that changed. Nothing
   * animates purely for decoration — on a tool people use all day, motion that
   * doesn't carry meaning becomes latency.
   *
   * The keyframes and `animate-*` classes are in tailwind.config.js; what is
   * left here is transitions and hover. All of it is disabled wholesale under
   * `prefers-reduced-motion` at the bottom of this file: for a viewer with
   * vestibular sensitivity, the movement is not a flourish, it's a symptom
   * trigger.
   */
  /*
   * The strip a hidden panel leaves on the edge.
   *
   * Dim until pointed at, so it stays out of the way of the canvas it just made
   * room for, and unmistakable the moment someone goes looking for it.
   */
  /*
   * A navigation row you are pointing at.
   *
   * The sidebar rows had a colour transition declared and nothing to transition
   * to, so the pointer crossed them with no response at all. The hover tint is
   * one step below the active row's, so "where I am" still outranks "where I
   * might go".
   */
  {
    ".mk-nav-item:hover": {
      "background": "var(--surface-1) !important",
      "color": "var(--text) !important",
    },
  },
  /*
   * A disclosure triangle that turns as it opens.
   *
   * `list-none` on the summary removes the browser's own marker, which is drawn
   * on the wrong side in Arabic and can't be restyled consistently; this is the
   * replacement, and it points the direction the writing runs. It turns at
   * once: motion in the product is colour and opacity only.
   */
  {
    "[dir=\"rtl\"] .mk-disclosure": {
      "transform": "rotate(180deg)",
    },
  },
  {
    "details[open] > summary .mk-disclosure": {
      "transform": "rotate(90deg)",
    },
  },
  {
    "summary::-webkit-details-marker": {
      "display": "none",
    },
  },
  {
    ".mk-reveal": {
      "opacity": "0.55",
    },
  },
  {
    ".mk-reveal:hover, .mk-reveal:focus-visible": {
      "opacity": "1",
      "background": "var(--surface-1)",
      "color": "var(--text)",
    },
  },
  /* ------------------------------------------------------------------------
   * The client-facing guideline site.
   *
   * A different surface with a different argument. Everything above is chrome for
   * a tool somebody has open all day, where motion that carries no meaning is
   * just latency. Below is the document a studio hands to its client: read once,
   * top to bottom, to decide whether the thing they need is in it. There, pacing
   * *is* meaning — it says a section has arrived and gives the eye somewhere to
   * land on a page ten thousand pixels long.
   *
   * Applied only under the `/v/<slug>` routes, through GuidelineMotion. The same
   * templates render inside the builder, which mounts none of this.
   * ------------------------------------------------------------------------ */
  /*
   * A section, arriving.
   *
   * Only an element the script has claimed is ever hidden — see SectionReveal.
   * Without JavaScript, without IntersectionObserver, or under reduced motion,
   * no element carries `data-reveal` at all and the page renders as it always
   * did. A decoration must not be able to fail into invisible content.
   */
  {
    "[data-reveal=\"pending\"]": {
      "opacity": "0",
      /* Vertical only, so there is nothing to mirror: the page reads downward in
      both directions. */
      "transform": "translateY(20px)",
    },
  },
  {
    "[data-reveal=\"in\"]": {
      "opacity": "1",
      "transform": "none",
      "transition": "opacity 620ms cubic-bezier(0.22, 0.7, 0.3, 1),\n    transform 620ms cubic-bezier(0.22, 0.7, 0.3, 1)",
    },
  },
  /*
   * A section whose cards do the moving only fades.
   *
   * Otherwise the section rises and its contents rise inside it, which reads as
   * two things happening to the same content — the sort of motion that makes a
   * page feel busy rather than composed. Here the section arrives and its cards
   * settle into it.
   */
  {
    "[data-reveal=\"pending\"][data-reveal-items]": {
      "transform": "none",
    },
  },
  /* The cards, arriving one after another. `--reveal-delay` is set per card by
  claimCards; the fallback keeps this meaningful if it is ever absent. */
  {
    "[data-reveal=\"pending\"] [data-reveal-item]": {
      "opacity": "0",
      "transform": "translateY(16px)",
    },
  },
  {
    "[data-reveal=\"in\"] [data-reveal-item]": {
      "opacity": "1",
      "transform": "none",
      "transition": "opacity 540ms cubic-bezier(0.22, 0.7, 0.3, 1) var(--reveal-delay, 0ms),\n    transform 540ms cubic-bezier(0.22, 0.7, 0.3, 1) var(--reveal-delay, 0ms)",
    },
  },
  /*
   * How far through the document you are.
   *
   * `scaleX` from the leading edge, so it fills the way the language reads.
   * `transform-origin` has no logical keyword, so the direction is switched
   * rather than computed.
   */
  {
    ".g-progress-track": {
      "position": "fixed",
      "top": "0",
      "inset-inline": "0",
      "height": "2px",
      "z-index": "60",
      "pointer-events": "none",
      "background": "transparent",
    },
  },
  {
    ".g-progress-bar": {
      "height": "100%",
      "background": "var(--g-accent, var(--accent))",
      "transform": "scaleX(0)",
      "transform-origin": "left center",
      "will-change": "transform",
    },
  },
  {
    "[dir=\"rtl\"] .g-progress-bar": {
      "transform-origin": "right center",
    },
  },
  /*
   * A card, as an object on the page rather than a slightly different grey.
   *
   * Almost every surface in this app is drawn as a fill with no border, and a
   * fill is not enough to say where one surface stops. `--surface-1` on
   * `--canvas` measured **1.06:1 on the dark theme** and 1.18:1 on the light one,
   * and near black the fill cannot be pushed further without lightening the
   * deepest card the whole text ramp is solved against. So the boundary is a
   * line, and this is it.
   *
   * `inset` rather than a border, because a border changes layout: every one of
   * these call sites sizes itself with padding and a fixed height, and adding 2px
   * of box to a few hundred of them is a different change entirely.
   *
   * Any inline `boxShadow` at a call site outranks this, which is the behaviour
   * wanted: a card that draws its own selection ring keeps drawing it.
   */
  /*
   * The page's column, for a pane that scrolls from edge to edge: centred by
   * its own side padding, so the scrollbar stays at the pane's edge. 1024px for
   * reading and lists, 1152px (`-wide`) for grids and tables (Stitch c1–c28).
   */
  {
    ".mk-column, .mk-column-wide": {
      "--column": "64rem",
      "--column-pad": "1rem",
      "padding-inline": "max(var(--column-pad), calc((100% - var(--column)) / 2 + var(--column-pad)))",
    },
    ".mk-column-wide": { "--column": "72rem" },
    "@media (min-width: 640px)": { ".mk-column, .mk-column-wide": { "--column-pad": "2rem" } },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-surface:not([style*=\"box-shadow\"]):not(.border):not(.border-2), .mk-card:not([style*=\"box-shadow\"]):not(.border):not(.border-2)": {
      "box-shadow": "inset 0 0 0 1px var(--hairline-strong) !important",
    },
  },
  /*
   * A card that responds to being pointed at.
   *
   * Its edge switches to the accent, and that is all: no lift and no shadow
   * (spec §1.5, §1.6). The accent edge alone says "this one", and a grid of
   * cards doesn't ripple as the pointer crosses it.
   */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    // Not under reduced motion, where the rule at the end of this file
    // brings every transition down to nothing.
    "@media (prefers-reduced-motion: no-preference)": {
      ".mk-card:not([style*=\"transition\"])": {
        "transition": "color var(--duration-fast) var(--ease-standard), background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard) !important",
      },
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-card:hover:not([style*=\"box-shadow\"]):not(.border):not(.border-2), .mk-card:focus-visible:not([style*=\"box-shadow\"]):not(.border):not(.border-2)": {
      "box-shadow": "inset 0 0 0 1px var(--accent-edge) !important",
    },
    // A card with a border of its own shows the accent on that, never on a
    // ring inside it (the two together drew a 2px edge).
    ":is(.mk-card.border, .mk-card.border-2):is(:hover, :focus-visible)": { "border-color": "var(--accent)" },
  },
  /* Interactive surfaces settle rather than snap. */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    // Not under reduced motion, where the rule at the end of this file
    // brings every transition down to nothing.
    "@media (prefers-reduced-motion: no-preference)": {
      ":is(button, [role=\"button\"], a, summary, [role=\"option\"], [role=\"tab\"], [role=\"switch\"], [role=\"checkbox\"], [role=\"radio\"], tr, .mk-field, .mk-tap):not([style*=\"transition\"])": {
        "transition-property": "color, background-color, border-color, box-shadow, opacity, scale, text-decoration-color !important",
        "transition-duration": "var(--duration-fast) !important",
        "transition-timing-function": "var(--ease-standard) !important",
      },
    },
  },
  /*
   * A control answers the pointer. All of them, without being asked to.
   *
   * An interaction sweep across fifteen screens in both themes found 145 distinct
   * controls where hovering changed nothing measurable at all — the sidebar's
   * brand link, the theme switcher, the language toggle, Accept and Reject on the
   * drafts queue. Not a handful of oversights: a systemic gap, and it has one
   * cause.
   *
   * Almost everything in this app is coloured with an inline `style={{ background
   * }}`, because the colours are tokens resolved in TypeScript. **An inline style
   * cannot express `:hover`.** And a stylesheet rule that sets `background-color`
   * on hover loses to the inline declaration, whatever its specificity — that is
   * the cascade working correctly. So the usual fix is to add a hover class at
   * every call site, which is several hundred edits and one forgotten call site
   * away from being back where it started.
   *
   * `background-image` is a *different property*. Nothing in the app sets it on a
   * control, so a veil painted there composites straight over whatever colour the
   * inline style chose, with no call site to remember.
   *
   * It does need `!important`, and this is the case that word exists for. Most of
   * these call sites write the `background` **shorthand**, and a shorthand sets
   * every longhand it covers — including `background-image: none`, inline. So the
   * first version of this rule applied to exactly the controls that happened to
   * use `backgroundColor` and silently skipped every one that used `background`.
   * The probe caught it: `hovered=true` and `background-image: none` on the same
   * element. `!important` on a stylesheet declaration outranks a normal inline
   * one, which is the only mechanism CSS offers here short of editing several
   * hundred call sites and hoping nobody adds a new one.
   *
   * The veil is a tint of `currentColor` rather than a fixed black or white. That
   * is what makes one rule correct everywhere: in this design system the ink is
   * always the opposite of the fill, by construction, so a tint of the ink always
   * moves the surface *away* from where it was. A white button with dark ink
   * darkens; a dark button with light ink lightens; a transparent button tints
   * toward its own label. Neither theme is special-cased, and neither is the one
   * white primary button that a fixed white veil would have left inert.
   *
   * It appears instantly rather than fading. Two reasons: `background-image` does
   * not interpolate between `none` and a gradient, so a transition here would be
   * a declaration that does nothing — the precise bug this whole rule exists to
   * fix — and at 400ms the Doherty threshold says immediate is the better answer
   * anyway.
   *
   * `@media (hover: hover)` keeps it off touch screens, where there is no pointer
   * to answer and a sticky hover state after a tap reads as a stuck button.
   */
  {
    ":root": {
      "--hover-veil": "color-mix(in srgb, currentColor 10%, transparent)",
      /* Deeper, because a pressed state has to be distinguishable from a hovered
      one — otherwise the press is the only action in the interface with no
      acknowledgement of its own. */
      "--press-veil": "color-mix(in srgb, currentColor 16%, transparent)",
    },
  },
  {
    // A finger needs 44px (WCAG 2.5.5 / Apple HIG): on a touch screen the sm
    // and md control sizes grow to 44. Inputs, selects and buttons all read
    // `--control-height-*`, so a row of them still lines up.
    "@media (pointer: coarse)": {
      // `html` raises it above the token blocks, which also sit on :root and
      // on the theme-scoped panels (.mk-theme-*) and are emitted after this.
      "html:root, html .mk-theme-dark, html .mk-theme-light": { "--control-height-sm": "44px", "--control-height-md": "44px" },
      // The dense 28px size keeps its look and gets a 44px target around it.
      ".mk-btn[data-size=\"xs\"]::before": {
        "content": "\"\"",
        "position": "absolute",
        "inset": "-8px",
      },
    },
  },
  {
    // A real pointer only: a touch screen has no hover, and a hover state left
    // behind after a tap reads as a stuck button.
    "@media (hover: hover) and (pointer: fine)": {
      "button:not(:disabled):not(.mk-btn):not(.mk-field):hover, [role=\"button\"]:not([aria-disabled=\"true\"]):not(.mk-btn):hover, summary:hover, a[href]:not(.mk-btn):hover, label:has(> input[type=\"checkbox\"]):hover, label:has(> input[type=\"radio\"]):hover": {
        "background-image": "linear-gradient(var(--hover-veil), var(--hover-veil)) !important",
      },
    },
  },
  // A menu trigger that isn't a kit button (the avatar) keeps the hover veil
  // while its menu is open, as kit buttons do (review, 22 Nov 2026). Only
  // menu triggers: an expanded accordion or section is not tinted.
  {
    "[aria-haspopup][aria-expanded=\"true\"]:not(.mk-btn):not(.mk-field):not(.mk-field-control):not([role=\"combobox\"])": {
      "background-image": "linear-gradient(var(--hover-veil), var(--hover-veil)) !important",
    },
  },
  // Keyboard focus gets the same veil as hover, so nothing a mouse user is
  // shown is withheld from someone tabbing (the focus ring comes on top).
  {
    "button:not(:disabled):not(.mk-btn):not(.mk-field):not(.mk-field-control):focus-visible, [role=\"button\"]:not([aria-disabled=\"true\"]):not(.mk-btn):focus-visible, summary:focus-visible, a[href]:not(.mk-btn):focus-visible": {
      "background-image": "linear-gradient(var(--hover-veil), var(--hover-veil)) !important",
    },
  },
  {
    "button:not(:disabled):not(.mk-btn):not(.mk-field):not(.mk-field-control):active, [role=\"button\"]:not([aria-disabled=\"true\"]):not(.mk-btn):active, a[href]:not(.mk-btn):active": {
      "background-image": "linear-gradient(var(--press-veil), var(--press-veil)) !important",
    },
  },
  /*
   * The design system's button (spec §2.1): hover, press and the permanent
   * `is-active` state are one scrim, `--hover-scrim`, laid over the resting
   * fill. No lift, no scale, no darker hex. The kit's Button and IconButton
   * carry `mk-btn`; the veil above covers every other control, including the
   * inline-styled ones a class can't reach.
   *
   * `isolation` keeps the scrim under the label: it paints in the button's
   * own stacking context, below the content, instead of over it.
   */
  {
    ".mk-btn": {
      "position": "relative",
      "isolation": "isolate",
      "-webkit-tap-highlight-color": "transparent",
    },
  },
  {
    ".mk-btn::after": {
      "content": "\"\"",
      "position": "absolute",
      "inset": "0",
      "z-index": "-1",
      "border-radius": "inherit",
      "background": "var(--hover-scrim)",
      "opacity": "0",
      "pointer-events": "none",
      "transition": "opacity var(--duration-fast) var(--ease-standard)",
    },
  },
  {
    "@media (hover: hover) and (pointer: fine)": {
      ".mk-btn:not(:disabled):not([aria-disabled=\"true\"]):hover::after": {
        "opacity": "1",
      },
    },
  },
  {
    ".mk-btn:not(:disabled):not([aria-disabled=\"true\"]):active::after, .mk-btn:not(:disabled):focus-visible::after, .mk-btn.is-active::after": {
      "opacity": "1",
    },
  },
  /*
   * Quiet regions: no hover tint inside `.mk-no-hover`.
   *
   * The app sidebar, the top bar and table grids are on screen all day, and a
   * tint chasing the pointer across them read as noise (Adnan, 14 Nov 2026).
   * Only hover goes: the cursor still says "clickable", keyboard focus keeps
   * its veil and ring, and a press still shows, so nothing is withheld from
   * someone tabbing and a click is still acknowledged.
   *
   * It outranks the veil and the `.mk-btn` scrim above on specificity, and the
   * veil's `!important` with its own; it must stay below them in this file.
   */
  {
    "@media (hover: hover) and (pointer: fine)": {
      ".mk-no-hover :is(button, [role=\"button\"], summary, a[href], label):hover:not(:focus-visible):not(:active)": {
        "background-image": "none !important",
      },
      ".mk-no-hover .mk-btn:hover:not(:focus-visible):not(:active):not(.is-active)::after": {
        "opacity": "0",
      },
    },
  },
  /*
   * A link inside a sentence is not a button, and veiling one looks like the
   * browser's own text selection. The conventional answer is the one people
   * already know, which is the whole of Jakob's Law: underline it.
   */
  {
    ":is(p, li, figcaption, td, blockquote) a[href]:hover, :is(p, li, figcaption, td, blockquote) a[href]:active": {
      /* `!important` again, and only to outrank the veil's own — two important
      declarations are settled by specificity, and this one is more specific. */
      "background-image": "none !important",
      "text-decoration": "underline",
      "text-underline-offset": "2px",
    },
  },
  /*
   * Text being edited in place is not a control. The canvas already has its own
   * treatment for these (`.live-editable`), and a veil on a paragraph somebody is
   * typing into reads as a rendering fault.
   */
  {
    "[contenteditable]:hover, [contenteditable]:active, .live-editable:hover, .live-editable:active, [contenteditable] a[href]:hover": {
      "background-image": "none !important",
    },
  },
  /*
   * The cursor tells the truth about what a thing is.
   *
   * `<button>` defaults to `cursor: default` in every browser, which is why this
   * codebase writes `cursor-pointer` at each call site — and why the sweep found
   * eighteen places where somebody forgot. One rule is more reliable than a
   * convention nobody can enforce, and it means a new button is right by default
   * instead of right if remembered.
   *
   * A disabled control gets `not-allowed` rather than `pointer`: a pointer on
   * something that will not respond is an invitation to a click that does
   * nothing, which is the one thing a cursor exists to prevent.
   */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    "button:not(:disabled):not([aria-disabled=\"true\"]):not([style*=\"cursor\"]), [role=\"button\"]:not([aria-disabled=\"true\"]):not([style*=\"cursor\"]), summary:not([style*=\"cursor\"]), label:has(> input[type=\"checkbox\"]):not([style*=\"cursor\"]), label:has(> input[type=\"radio\"]):not([style*=\"cursor\"])": {
      "cursor": "pointer !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    "button:disabled:not([style*=\"cursor\"]), button[aria-disabled=\"true\"]:not([style*=\"cursor\"]), [role=\"button\"][aria-disabled=\"true\"]:not([style*=\"cursor\"]), input:disabled:not([style*=\"cursor\"]), select:disabled:not([style*=\"cursor\"])": {
      "cursor": "not-allowed !important",
    },
  },
  /*
   * A `<select>` answers the pointer too, by a different route.
   *
   * The veil cannot be used here: a native select paints its own dropdown arrow,
   * and setting `background-image` on one disturbs it in some engines. `filter`
   * has no such interaction, so the whole control — text, arrow and ground —
   * shifts together.
   *
   * The direction has to flip per theme, which is the one thing `currentColor`
   * solved for the veil and cannot solve here — see `--hover-shift` in the two
   * theme blocks at the top of this file.
   */
  {
    "@media (hover: hover) and (pointer: fine)": {
      "select:not(:disabled):hover, input[type=\"range\"]:not(:disabled):hover, input[type=\"color\"]:not(:disabled):hover": {
        "filter": "var(--hover-shift)",
        "cursor": "pointer",
      },
    },
  },
  /*
   * Disabled controls, raised from 40% to 58%.
   *
   * WCAG exempts inactive controls from its contrast floor, and at 40% the
   * label on a disabled button measured 2.6:1 — which is the letter of the rule
   * and a button whose text you cannot read. Reading a disabled control is how
   * you find out what it would do and therefore what you are missing; "Claim"
   * greyed out has to still say "Claim". 58% is unambiguously dimmer than an
   * enabled control, so the state still reads at a glance, and it clears 4.5:1
   * on every surface in the app.
   *
   * Here rather than at the seventeen call sites that write
   * `disabled:opacity-40`, so there is one number to change. The element
   * selector is what lifts this above Tailwind's own utility, which is a class
   * plus a pseudo-class; without it the utility wins and this does nothing.
   */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    "button.disabled\\:opacity-40:disabled, a.disabled\\:opacity-40[aria-disabled=\"true\"], input.disabled\\:opacity-40:disabled": {
      "opacity": "0.58 !important",
    },
  },
  /* Keyboard users get a visible, consistent focus ring everywhere. */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ":focus-visible:not([style*=\"outline\"])": {
      "outline": "var(--focus-ring-width) solid var(--focus-ring-color) !important",
      "outline-offset": "var(--focus-ring-offset) !important",
    },
  },
  // Scrollable tab strips clip an outside ring. Reuse the kit's focus outline
  // inside the button; selected solid tabs use their existing high-contrast ink.
  {
    '.mk-tabs > [role="tab"]:focus-visible': {
      "outline-offset": "-2px !important",
    },
    '.mk-tabs[data-tabs-variant="icon"] > [aria-selected="true"]:focus-visible': {
      "outline-color": "var(--accent-ink) !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    // Rounds the ring on things with no corner of their own (a link, a row).
    // Controls keep theirs: an 8px button turning 6px, or a field growing
    // corners, the moment it took focus read as the control changing shape.
    // `.mk-shaped` marks the other controls that carry their own corner (a
    // pill segment, a switch, the avatar menu): their ring follows it.
    ":focus-visible:not([style*=\"border-radius\"]):not(.mk-btn):not(.mk-field):not(.mk-field-control):not(.mk-shaped):not([role=\"combobox\"])": {
      "border-radius": "6px !important",
    },
  },
  /*
   * The text field (spec §6.5), the only text-field shape in the product: no
   * box and no fill, a 14px value at weight 500 over a 1px underline. State
   * is the underline's colour and nothing else — resting `--line-strong`,
   * focused accent with a little light under it, invalid danger, confirmed
   * success — so these opt out of the focus box above (the element selector
   * outranks it). Element defaults sit in the base layer, so a utility on the
   * field (`w-full`, `pe-8`) still adds to or overrides any of this.
   */
  {
    ".mk-field": {
      "display": "block",
      "border": "0",
      // Form-control tokens (MARKYOS_UI §2.6): a boxed field (Stitch design,
      // 25 Dec 2026), a 1px border on every side, the control corner all
      // round, and every field, select and button of a size shares a height.
      "border": "var(--control-border-width) solid var(--control-border)",
      "border-radius": "var(--control-radius)",
      "background": "var(--control-bg)",
      // 9 + 21 + 9 + the borders = 40; the min-height takes it to 44 on a
      // touch screen. Labels and notes take the same inset as the value.
      "min-height": "var(--control-height-md)",
      "padding-block": "var(--control-padding-y-md)",
      "padding-inline": "var(--control-padding-x-md)",
      "font-size": "0.875rem",
      "line-height": "1.3125rem",
      "font-weight": "500",
      "color": "var(--text)",
      "outline": "none",
      "transition": "color var(--duration-fast) var(--ease-standard), background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard)",
    },
  },
  {
    // Fields tint their background colour so hover interpolates in both
    // directions. A gradient switched on hover cannot animate smoothly.
    // Not while focused or open: this selector outranks the focus rule, so a
    // focused field under the pointer showed the hover underline instead of
    // the accent one (review, 22 Nov 2026).
    "@media (hover: hover) and (pointer: fine)": {
      ".mk-field:hover:not(:disabled):not(:has(:disabled)):not([data-readonly]):not(:focus):not(:focus-within):not([aria-expanded=\"true\"])": {
        "background-color": "var(--control-bg-hover)",
        "border-color": "var(--control-border-hover)",
      },
    },
  },
  /*
   * Fields inside a white card are the canvas grey (Stitch c9, c20, c23, c26);
   * everywhere else a field is white. Set on the page's column.
   */
  { ".mk-quiet-fields": { "--control-bg": "var(--canvas)", "--control-bg-hover": "var(--canvas)" } },
  // Pages whose cards take the larger 12px corner (Stitch c20, c23, c25).
  { ".mk-large-cards": { "--card-radius": "12px" } },
  // Onboarding's own softer scale (Stitch a5–a5f): 16px sheets, 12px controls
  // at the 44px touch height; panels inside a sheet use rounded-frame (12px).
  { ".mk-first-run": { "--card-radius": "16px", "--control-radius": "12px", "--control-height-md": "44px", "--control-height-lg": "44px" } },
  /*
   * Range slider: two real range inputs over one track. The inputs are
   * transparent and only their thumbs take the pointer, so each thumb is a
   * standard slider for the keyboard and screen readers.
   */
  {
    ".mk-range": {
      "position": "absolute",
      "inset": "0",
      "width": "100%",
      "height": "100%",
      "margin": "0",
      "background": "transparent",
      "appearance": "none",
      "-webkit-appearance": "none",
      "pointer-events": "none",
      "outline": "none",
    },
    ".mk-range::-webkit-slider-thumb": {
      "-webkit-appearance": "none",
      "appearance": "none",
      "pointer-events": "auto",
      "width": "18px",
      "height": "18px",
      "border-radius": "9999px",
      "background": "var(--accent)",
      "box-shadow": "0 0 0 3px var(--surface-1)",
      "cursor": "grab",
    },
    ".mk-range::-moz-range-thumb": {
      "pointer-events": "auto",
      "width": "18px",
      "height": "18px",
      "border": "0",
      "border-radius": "9999px",
      "background": "var(--accent)",
      "box-shadow": "0 0 0 3px var(--surface-1)",
      "cursor": "grab",
    },
    ".mk-range::-webkit-slider-runnable-track, .mk-range::-moz-range-track": {
      "background": "transparent",
    },
    ".mk-range:focus-visible::-webkit-slider-thumb": {
      "outline": "2px solid var(--accent)",
      "outline-offset": "2px",
    },
    ".mk-range:focus-visible::-moz-range-thumb": {
      "outline": "2px solid var(--accent)",
      "outline-offset": "2px",
    },
    ".mk-range:disabled::-webkit-slider-thumb": { "background": "var(--text-disabled)", "cursor": "not-allowed" },
    ".mk-range:disabled::-moz-range-thumb": { "background": "var(--text-disabled)", "cursor": "not-allowed" },
  },
  {
    ".mk-field::placeholder": {
      "color": "var(--text-faint)",
    },
  },
  {
    // Focus: the border takes the accent and a soft ring sits outside it,
    // so the field doesn't move. It is the field's focus indicator (the
    // outline is switched off below).
    ".mk-field:focus, .mk-field:focus-within, .mk-field[aria-expanded=\"true\"]": {
      "border-color": "var(--control-border-focus)",
      "box-shadow": "0 0 0 3px var(--accent-ring)",
    },
  },
  {
    ".mk-field[aria-invalid=\"true\"], .mk-field:has([aria-invalid=\"true\"]), .mk-field[data-state=\"error\"]": {
      "border-color": "var(--control-border-error)",
    },
  },
  {
    ".mk-field[data-state=\"success\"]": {
      "border-color": "var(--control-border-success)",
    },
  },
  {
    ".mk-field[data-state=\"warning\"]": {
      "border-color": "var(--control-border-warning)",
    },
  },
  {
    // Read-only and locked: the value is shown, not offered. A dashed rule
    // and muted ink say "you can't change this" before anyone tries.
    // A labelled field with its actions beside it (Copy, Generate, Connect).
    // A labelled field reserves room for its note below, so aligning to the
    // row's bottom put the buttons under the input; instead the row aligns
    // to the top and each action drops by the label's height, landing level
    // with the input whether or not a hint or an error shows.
    ".mk-field-row": {
      "display": "flex",
      "align-items": "flex-start",
      "gap": "var(--control-row-gap)",
    },
    ".mk-field-row > :not(:has(.mk-field))": {
      "margin-top": "calc(1.25rem + var(--field-label-gap))",
    },
    // A phone has no room for a field and two buttons on one line (the input
    // shrank to ~100px): the field takes the row and its actions sit under it.
    "@media (max-width: 639px)": {
      ".mk-field-row": { "flex-wrap": "wrap" },
      ".mk-field-row > :has(.mk-field)": { "flex": "1 1 100%", "min-width": "0" },
      ".mk-field-row > :not(:has(.mk-field))": { "margin-top": "0" },
    },
  },
  {
    // Gallery-only (/dev/controls): a field drawn in its hover or focus state
    // without a pointer, so the states can be compared side by side.
    ".mk-field[data-preview=\"hover\"]": {
      "background-color": "var(--control-bg-hover)",
      "border-color": "var(--control-border-hover)",
    },
    ".mk-field[data-preview=\"focus\"]": {
      "border-color": "var(--control-border-focus)",
      "box-shadow": "0 0 0 3px var(--accent-ring)",
    },
  },
  {
    // A filter that is narrowing the list says so with the accent: its tint
    // and an accent border, the field shape otherwise unchanged.
    "[data-filter-control][data-active] .mk-field, .mk-field[data-filter-control][data-active]": {
      "background": "var(--accent-soft)",
      "border-color": "var(--control-border-focus)",
    },
  },
  {
    ".mk-field[data-readonly]": {
      "border-style": "dashed",
      "color": "var(--text-muted)",
    },
  },
  /*
   * A field with parts (prefix, suffix, a Copy button): `.mk-field` is the
   * box and the control inside it is bare, so the box keeps the one look and
   * the parts sit inside it.
   */
  {
    ".mk-field-control": {
      "flex": "1 1 0%",
      // An input brings an intrinsic width of about 20 characters into its
      // box's minimum width, so in a narrow column the box outgrew it and was
      // clipped at its start. Width 0 takes that out; flex still grows it.
      "width": "0",
      "min-width": "0",
      "border": "0",
      "padding": "0",
      "background": "transparent",
      "font": "inherit",
      "color": "inherit",
      "outline": "none",
    },
  },
  {
    ".mk-field .mk-field-control::placeholder": {
      "color": "var(--text-faint)",
    },
  },
  {
    // Autofill: the browser's own yellow box is held off (its background
    // never gets to transition in), and the field says it was filled for you
    // with the accent's soft tint instead.
    ".mk-field-control:autofill, .mk-field-control:-webkit-autofill, .mk-field:autofill, .mk-field:-webkit-autofill": {
      "-webkit-text-fill-color": "var(--text)",
      "caret-color": "var(--text)",
      "transition": "background-color 600000s 0s, color 600000s 0s",
    },
  },
  {
    ".mk-field:has(:autofill), .mk-field:has(:-webkit-autofill), .mk-field:autofill": {
      "background": "var(--accent-soft)",
    },
  },
  {
    ".mk-field:disabled, .mk-field:has(:disabled)": {
      "background": "var(--control-bg-disabled)",
      "color": "var(--text-disabled)",
      "cursor": "not-allowed",
    },
  },
  {
    // A Form in view mode (or locked): its fieldset is disabled, so nothing
    // can change, but each field reads as its value, not as a greyed-out
    // control: no ground, no border, the normal ink.
    "[data-form-view] .mk-field, [data-form-view] .mk-field:disabled, [data-form-view] .mk-field:has(:disabled)": {
      "background": "transparent",
      "border-color": "transparent",
      "box-shadow": "none",
      "color": "var(--text)",
      "cursor": "default",
      "opacity": "1",
    },
    "[data-form-view] .mk-field :disabled, [data-form-view] :disabled.mk-field-control": {
      "color": "var(--text)",
      "-webkit-text-fill-color": "var(--text)",
      "opacity": "1",
      "cursor": "default",
    },
    "[data-form-view] .mk-field ::placeholder": { "color": "transparent" },
  },
  {
    // A field shows focus on its border and ring, so the field and what you
    // type into keep no outline. Buttons inside one (the rich-text toolbar, a reveal or clear
    // icon) are separate controls and keep the standard ring (WCAG 2.4.7).
    ":is(input, textarea, select, div, label, button).mk-field:focus-visible, .mk-field :focus-visible:not(button, [role=\"button\"])": {
      "outline": "none !important",
    },
    ".mk-field :focus-visible:not(button, [role=\"button\"])": {
      "border-radius": "0 !important",
    },
  },
  {
    // The compact field (size="sm"): inspectors, dense panels and rows. The
    // same box, a shorter block and a 12.5px value.
    ".mk-field.mk-field-sm": {
      // 5 + 20 + 5 + the underline = 31; the min-height makes it 32.
      "min-height": "var(--control-height-sm)",
      "padding-block": "var(--control-padding-y-sm)",
      "padding-inline": "var(--control-padding-x-sm)",
      "font-size": "0.78125rem",
      "line-height": "1.25rem",
    },
  },
  /*
   * Hit areas.
   *
   * A row of quiet icon buttons was being drawn at its glyph size — a 14px ✕ was
   * a 14px target. That is fine with a mouse on a desktop and unusable with a
   * thumb, a trackpad at speed, or a tremor. Both classes grow the *target*, not
   * the glyph: the icon stays the same size and the extra area is transparent
   * padding, so nothing looks heavier than it did.
   *
   * 26px rather than the 24px floor, so a stray sub-pixel from a border or a
   * line-height rounding can't drop one back under it.
   *
   * Padding rather than the usual trick of an oversized ::after pseudo-element:
   * these buttons sit in flex rows 6–8px apart, and overlapping invisible
   * rectangles would mean clicks near a boundary silently landing on the
   * neighbour — a worse bug than the one being fixed, and a much harder one to
   * see.
   */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-icon-btn:not([style*=\"display\"])": {
      "display": "inline-flex !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-icon-btn:not([style*=\"align-items\"])": {
      "align-items": "center !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-icon-btn:not([style*=\"justify-content\"])": {
      "justify-content": "center !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-icon-btn:not([style*=\"min-width\"])": {
      "min-width": "26px !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-icon-btn:not([style*=\"min-height\"])": {
      "min-height": "26px !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-icon-btn:not([style*=\"border-radius\"])": {
      "border-radius": "8px !important",
    },
  },
  /*
  A control that destroys something says so before it is pressed.
  
  Icon-only deletes elsewhere in the app are drawn in the same faint grey as
  the rename beside them, so the only warning arrives in the confirm dialog —
  after the click, when the person has already decided. Colouring the glyph on
  hover and focus moves that warning to where the pointer is. The `svg` rule is
  what reaches the icon: these buttons set their colour inline per call site,
  so a `color` on the button would lose to it. */
  {
    ".mk-danger-hover:hover svg, .mk-danger-hover:focus-visible svg": {
      "color": "var(--danger) !important",
    },
  },
  /* The same idea for a text-only destructive control — "Delete board",
  "Delete" — which is otherwise the quietest thing in its row. */
  {
    ".mk-danger-text:hover, .mk-danger-text:focus-visible": {
      "color": "var(--danger) !important",
    },
  },
  /* The same floor for small text-only controls — "Copy", "+ Add", "Forgot?" —
  which were being drawn at their 18px line box. */
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-tap:not([style*=\"display\"])": {
      "display": "inline-flex !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-tap:not([style*=\"align-items\"])": {
      "align-items": "center !important",
    },
  },
  // Kept above utility classes, as this rule was before it moved here: an
  // inline style on the element still wins (the :not guard).
  {
    ".mk-tap:not([style*=\"min-height\"])": {
      "min-height": "26px !important",
    },
  },
  // And the same floor across, for an icon-only one (the field's info button
  // was 16px wide): WCAG 2.5.8 asks 24px both ways. Text controls are wider anyway.
  {
    ".mk-tap:not([style*=\"min-width\"])": {
      "min-width": "26px !important",
      "justify-content": "center",
    },
  },
  /*
   * Fields settle into focus and error rather than snapping: the ring and
   * fill ease in on the fast token.
   */
  {
    "input, textarea, select, [contenteditable]": {
      "transition-property": "color, background-color, border-color, box-shadow",
      "transition-duration": "var(--duration-fast)",
      "transition-timing-function": "var(--ease-standard)",
    },
  },
  /* In-page anchors glide; route changes still jump to the top at once
     (`data-scroll-behavior` on <html> tells Next to switch this off while it
     navigates). Only while something has focus, which a followed anchor link
     does: a scripted scroll (a reveal, a "scroll into view") stays instant
     instead of every one of them turning into a glide nobody asked for. */
  {
    "html:focus-within": {
      "scroll-behavior": "smooth",
    },
  },
  {
    "@media (prefers-reduced-motion: reduce)": {
      /*
       * Nothing moves. Animations stay but read the reduced tokens
       * (tailwind/motion.js): no distance, no zoom, no stagger, 100ms or less —
       * so an overlay or a card still fades in, briefly, and that is all.
       * Transitions (a sliding tab pill, the sidebar's width) and loops (the
       * skeleton shimmer) stop outright.
       */
      "*, *::before, *::after": {
        "animation-delay": "0ms !important",
        "transition-duration": "0.01ms !important",
        "scroll-behavior": "auto !important",
      },
      ".animate-shimmer": { animation: "none !important" },
      /*
       * Guideline sections stay put and stay visible.
       *
       * SectionReveal already declines to claim anything when this preference is
       * set, so normally no element here carries `data-reveal` at all. This is for
       * the case it is turned on *during* a visit, when sections may already be
       * mid-reveal: without it, a page could be left holding an element at zero
       * opacity with its transition cancelled.
       */
      "[data-reveal], [data-reveal-item]": {
        "opacity": "1 !important",
        "transform": "none !important",
      },
      /* The hover veil stays. Reduced motion means no *movement*, not no feedback
      — removing the one signal that says "this is interactive" would be reading
      the preference as "make this harder to use". */
    },
  },
  /*
   * Scrollbars, thin and visible.
   *
   * These were drawn in `--surface-3`, which is a *surface* token — the greyest
   * card in the theme. On the light theme that is #e4e4ea on a #eeeef2 canvas:
   * a thumb at **1.1:1**, which is not a subtle scrollbar, it is an absent one.
   * A scrollbar has two jobs, saying that there is more to see and being
   * grabbable, and it can do neither if nobody can find it.
   *
   * So it gets its own token, solved against the *worst* ground it is drawn on
   * rather than the page — 3:1, the WCAG 1.4.11 floor for a control that carries
   * meaning — and it darkens on the light theme where it lightens on the dark
   * one. The hover step exists because a thumb you are about to grab should say
   * so, the same as every other control in the app.
   */
  {
    "*": {
      "scrollbar-width": "thin",
      "scrollbar-color": "var(--scrollbar-thumb) transparent",
    },
  },
  {
    "*::-webkit-scrollbar": {
      "width": "8px",
      "height": "8px",
    },
  },
  {
    "*::-webkit-scrollbar-thumb": {
      "background": "var(--scrollbar-thumb)",
      "border-radius": "999px",
    },
  },
  {
    "*::-webkit-scrollbar-thumb:hover": {
      "background": "var(--scrollbar-thumb-hover)",
    },
  },
  /*
   * Paper. The /print views are the only pages meant for the print dialog:
   * A4 with even margins, colours, swatches and logos kept exactly as drawn
   * (browsers drop backgrounds by default), no heading left alone at the
   * foot of a page, and no card, figure or table row cut in half.
   */
  {
    "@page": {
      "size": "A4",
      "margin": "16mm 14mm",
    },
  },
  {
    "@media print": {
      "html, body": {
        "height": "auto",
        "print-color-adjust": "exact",
        "-webkit-print-color-adjust": "exact",
      },
      "h1, h2, h3, h4, h5, h6": {
        "break-after": "avoid-page",
      },
      "img, svg, figure, blockquote, tr, .rounded-card": {
        "break-inside": "avoid-page",
      },
    },
  },
];
