"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/ui";

/**
 * A /print view: shown light whatever the app's theme (paper is white), then
 * handed to the browser's print dialog once its content is in, which saves
 * the PDF. The browser's own print-to-PDF keeps Arabic shaping and direction
 * intact, which a generated PDF would not.
 *
 * `ready` turns true when the content has loaded; `onPrint` runs once, just
 * before the dialog opens (e.g. to log the export).
 */
export function usePaperPrint(ready: boolean, onPrint?: () => void) {
  const { resolved } = useTheme();
  const printed = useRef(false);
  const before = useRef(onPrint);
  useEffect(() => {
    before.current = onPrint;
  }, [onPrint]);

  // Light for paper, held while this view is open: the theme provider applies
  // the saved theme after this mounts, so a change back is undone at once.
  // The person's own theme returns on the way out.
  const theme = useRef(resolved);
  useEffect(() => {
    theme.current = resolved;
  }, [resolved]);
  useEffect(() => {
    const root = document.documentElement;
    const force = () => {
      if (root.getAttribute("data-theme") !== "light") root.setAttribute("data-theme", "light");
    };
    force();
    const watch = new MutationObserver(force);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      watch.disconnect();
      root.setAttribute("data-theme", theme.current);
    };
  }, []);

  useEffect(() => {
    if (!ready || printed.current) return;
    printed.current = true;
    before.current?.();
    // Fonts first, then a frame for layout to settle before the dialog freezes it.
    let timer = 0;
    void document.fonts.ready.then(() => {
      timer = window.setTimeout(() => window.print(), 400);
    });
    return () => window.clearTimeout(timer);
  }, [ready]);
}
