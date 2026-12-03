/**
 * The names of the brand's own sources an AI answer cites ("S.purpose",
 * "S.value.v1.ar", "V.color.c2"), in the reader's language. The server sends
 * an English label beside each id; the app names it from the id so an Arabic
 * page never shows English source names (UX-D1, 3 Dec 2026).
 */
const NAMES: [prefix: string, en: string, ar: string][] = [
  ["S.positioning", "Positioning statement", "بيان التموضع"],
  ["S.uvp", "Unique value proposition", "عرض القيمة الفريد"],
  ["S.purpose", "Purpose", "الغاية"],
  ["S.mission", "Mission", "الرسالة"],
  ["S.vision", "Vision", "الرؤية"],
  ["S.audience", "Target audience", "الجمهور المستهدف"],
  ["S.value", "Core value", "قيمة جوهرية"],
  ["S.voice", "Voice trait", "سمة صوت"],
  ["S.persona", "Persona", "شخصية مستهدفة"],
  ["S.term", "Key term", "مصطلح"],
  ["S.channel", "Channel register", "مستوى اللغة في القناة"],
  ["V.tagline", "Tagline", "الشعار اللفظي"],
  ["V.color", "Colour", "لون"],
  ["V.type.latin", "Typeface (Latin)", "الخط اللاتيني"],
  ["V.type.arabic", "Typeface (Arabic)", "الخط العربي"],
  ["V.logo", "Logo usage", "استخدام الشعار"],
];

/** The source's name, or `fallback` (the server's label) for an id this list doesn't know. */
export function sourceName(id: string, isAr: boolean, fallback = id): string {
  const arabicText = id.endsWith(".ar");
  const base = arabicText ? id.slice(0, -3) : id;
  const hit = NAMES.find(([prefix]) => base === prefix || base.startsWith(`${prefix}.`));
  if (!hit) return fallback;
  const name = isAr ? hit[2] : hit[1];
  if (!arabicText) return name;
  return isAr ? `${name} (بالعربية)` : `${name} (Arabic)`;
}
