/**
 * Nabeeh's answers as HTML for the kit's RichText (which sanitizes again).
 *
 * Only the subset the prompt asks for (apps/ai/chat.py, nabeeh-chat-v3):
 * headings, bullet and numbered lists, **bold**, *italic* and paragraphs.
 * Everything is escaped first, so HTML in a reply shows as text, never as
 * markup; anything else Markdown (tables, links, code) stays plain text.
 * Each block carries dir="auto" so an Arabic line in an English answer, and
 * the reverse, reads in its own direction.
 */
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(?=\S)([^*\n]*?\S)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?=\S)([^*\n]*?\S)\*(?!\*)/g, "$1<em>$2</em>");
}

const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const BULLET = /^\s*[-*•]\s+(.+)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.+)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;

export function markdownToHtml(markdown: string): string {
  const out: string[] = [];
  let paragraph: string[] = [];
  let list: { tag: "ul" | "ol"; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) out.push(`<p dir="auto">${paragraph.map(inline).join("<br>")}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li dir="auto">${inline(i)}</li>`).join("")}</${list.tag}>`);
    list = null;
  };
  const addItem = (tag: "ul" | "ol", text: string) => {
    flushParagraph();
    if (list?.tag !== tag) flushList();
    if (!list) list = { tag, items: [] };
    list.items.push(text);
  };

  for (const line of (markdown ?? "").replace(/\r\n?/g, "\n").split("\n")) {
    const heading = HEADING.exec(line);
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);
    if (!line.trim() || RULE.test(line)) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      // The panel is narrow: # and ## read as h3, ### and below as h4.
      const level = heading[1].length <= 2 ? 3 : 4;
      out.push(`<h${level} dir="auto">${inline(heading[2])}</h${level}>`);
    } else if (bullet && !RULE.test(line)) {
      addItem("ul", bullet[1]);
    } else if (numbered) {
      addItem("ol", numbered[1]);
    } else {
      flushList();
      paragraph.push(line.trim());
    }
  }
  flushParagraph();
  flushList();
  return out.join("");
}
