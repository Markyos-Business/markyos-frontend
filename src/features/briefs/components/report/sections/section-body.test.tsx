import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SectionBody } from "./section-body";

const market = (competitors: unknown[]) => ({
  context: "Specialty coffee in Amman and Riyadh.",
  competitors,
  whiteSpace: [],
});

describe("SectionBody market", () => {
  it("says the client named no competitors instead of an empty table", () => {
    const en = renderToStaticMarkup(<SectionBody sectionKey="market" content={market([])} isAr={false} />);
    expect(en).toContain("The client named no competitors. Ask about them on the next call.");
    expect(en).not.toContain("<table");
    const ar = renderToStaticMarkup(<SectionBody sectionKey="market" content={market([])} isAr />);
    expect(ar).toContain("لم يذكر العميل منافسين.");
  });

  it("keeps the table when there are competitors", () => {
    const html = renderToStaticMarkup(
      <SectionBody
        sectionKey="market"
        content={market([{ name: "Global chains", positioning: "Everywhere.", strengths: "Reach.", gaps: "No story.", mentionedBy: "client", sources: [] }])}
        isAr={false}
      />,
    );
    expect(html).toContain("Global chains");
    expect(html).not.toContain("data-no-competitors");
  });
});
