import { describe, expect, it } from "vitest";
import { markdownToHtml } from "./markdown";

describe("markdownToHtml", () => {
  it("turns the prompt's subset into structure", () => {
    const html = markdownToHtml("## Summary\n\nIt sells **coffee** to *students*.\n\n- Riyadh\n- Jeddah\n\n1. Ask\n2. Write");
    expect(html).toBe(
      '<h3 dir="auto">Summary</h3>' +
        '<p dir="auto">It sells <strong>coffee</strong> to <em>students</em>.</p>' +
        '<ul><li dir="auto">Riyadh</li><li dir="auto">Jeddah</li></ul>' +
        '<ol><li dir="auto">Ask</li><li dir="auto">Write</li></ol>',
    );
  });

  it("keeps HTML in a reply as text", () => {
    const html = markdownToHtml('<img src=x onerror="alert(1)"> and <script>x</script>');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;img");
  });

  it("reads plain text, old answers included, as paragraphs with line breaks", () => {
    expect(markdownToHtml("One line\nnext line\n\nNew paragraph")).toBe(
      '<p dir="auto">One line<br>next line</p><p dir="auto">New paragraph</p>',
    );
    expect(markdownToHtml("")).toBe("");
  });

  it("handles Arabic and leaves unsupported Markdown as text", () => {
    const html = markdownToHtml("### الخلاصة\n\n- **الغاية** واضحة\n\n[link](https://x.y) | a | b |");
    expect(html).toContain('<h4 dir="auto">الخلاصة</h4>');
    expect(html).toContain("<strong>الغاية</strong>");
    expect(html).not.toContain("<a");
  });

  it("doesn't turn a lone star or a rule into markup", () => {
    expect(markdownToHtml("5 * 3 = 15")).toBe('<p dir="auto">5 * 3 = 15</p>');
    expect(markdownToHtml("A\n\n---\n\nB")).toBe('<p dir="auto">A</p><p dir="auto">B</p>');
  });
});
