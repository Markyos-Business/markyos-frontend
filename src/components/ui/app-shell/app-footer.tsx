"use client";

import { marketingHref } from "@/lib/marketing";

const COPY = {
  en: { label: "Markyos", line: "Build and manage brand identities", help: "Help centre", privacy: "Privacy", terms: "Terms", contact: "Contact" },
  ar: { label: "ماركيوس", line: "منصة بناء وإدارة الهوية التجارية", help: "مركز المساعدة", privacy: "الخصوصية", terms: "الشروط", contact: "تواصل معنا" },
} as const;

const LINKS = [
  ["help", "/help"],
  ["privacy", "/privacy"],
  ["terms", "/terms"],
  ["contact", "/contact"],
] as const;

/**
 * The quiet line at the end of every studio page (Stitch b1–b11): a hairline
 * across the window, the name and what it is, and the website's help and legal
 * pages in the reader's language. After the page, never fixed to the window.
 */
export function AppFooter({ lang, className = "" }: { lang: "en" | "ar"; className?: string }) {
  const c = COPY[lang];
  return (
    <footer className={`shrink-0 border-t border-hairline bg-surface-0 ${className}`}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-space-3 px-space-6 py-space-5 text-caption font-semibold text-text-faint sm:flex-row sm:items-center sm:justify-between sm:px-space-8">
        <span>
          {c.label} — {c.line}
        </span>
        <nav aria-label={c.label}>
          <ul className="flex flex-wrap gap-x-space-8 gap-y-space-3 [@media(pointer:coarse)]:gap-y-0">
            {LINKS.map(([key, path]) => (
              <li key={key}>
                {/* About 44px tall on touch screens (WCAG 2.5.8 asks 24); unchanged under a mouse. */}
                <a href={marketingHref(path, lang)} target="_blank" rel="noopener noreferrer" className="inline-block py-space-1 text-text-faint hover:text-text [@media(pointer:coarse)]:py-space-5" /* at least a 24px target (WCAG 2.5.8) */>
                  {c[key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
