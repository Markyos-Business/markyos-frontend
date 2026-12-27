import Link from "next/link";

type SectionTabsProps = { label: string; tabs: { key: string; label: string; href: string; active: boolean }[] };

/** The screens of one admin page, as links across its top (Stitch f4–f10). Nothing for a page with one screen. */
export function SectionTabs({ label, tabs }: SectionTabsProps) {
  if (tabs.length < 2) return null;
  return (
    <nav aria-label={label} className="mk-no-hover flex max-w-full shrink-0 items-center gap-space-1 self-start overflow-x-auto rounded-card border border-hairline bg-canvas p-space-2">
      {tabs.map((tab) => (
        <Link /* button-audit-ignore: a tab that is a page of its own */
          key={tab.key}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={`mk-tap shrink-0 whitespace-nowrap rounded-control border px-space-5 py-space-2 text-caption font-semibold ${tab.active ? "border-hairline bg-surface-0 text-text" : "border-transparent text-text-muted"}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
