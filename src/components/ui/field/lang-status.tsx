"use client";

import { Badge } from "../badge/badge";
import { Icon } from "../icon";

type LangStatusProps = {
  /** Whether each language has text. */
  en: boolean;
  ar: boolean;
  /** The reader's interface language, for the accessible wording. */
  isAr: boolean;
  className?: string;
};

/**
 * Which languages a bilingual field (or a group of them) is written in: two
 * small marks, EN and ع, each ticked when it has text and marked missing in
 * the warning tone when it doesn't. Nothing is shown while both are empty:
 * an untouched field isn't half translated. One reading for screen readers
 * ("English written, Arabic missing").
 */
const LangStatus = ({ en, ar, isAr, className = "" }: LangStatusProps) => {
  if (!en && !ar) return null;
  const said = (written: boolean, name: string) =>
    isAr ? `${name} ${written ? "مكتوبة" : "ناقصة"}` : `${name} ${written ? "written" : "missing"}`;
  const label = [said(en, isAr ? "الإنجليزية" : "English"), said(ar, isAr ? "العربية" : "Arabic")].join(isAr ? "، " : ", ");
  const mark = (written: boolean, text: string, lang: "en" | "ar") => (
    <Badge tone={written ? "success" : "warning"} size="sm" icon={<Icon name={written ? "check" : "minus"} size={16} />}>
      <span lang={lang}>{text}</span>
    </Badge>
  );
  return (
    <span role="img" aria-label={label} title={label} className={`inline-flex shrink-0 items-center gap-space-2 ${className}`}>
      {mark(en, "EN", "en")}
      {mark(ar, "ع", "ar")}
    </span>
  );
};

export { LangStatus };
export type { LangStatusProps };
