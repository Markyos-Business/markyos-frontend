import { describe, expect, it } from "vitest";
import { contrast, inkOn, luminance, TEMPLATES } from "./templates";
import { brandColours, logoFor } from "./kit";
import type { Workspace } from "@/types";

const slot = (kind: string, url?: string) => ({ kind, phase: url ? "attached" : "empty", url, clearspaceMultiplier: 0.5 });
const ws = (logo: Record<string, ReturnType<typeof slot>>, colors: { id: string; name: string; hex: string; isPrimary?: boolean }[] = []) =>
  ({ logo, colors }) as unknown as Workspace;

describe("mockup colour", () => {
  it("reads luminance and contrast like WCAG", () => {
    expect(luminance("#FFFFFF")).toBeCloseTo(1);
    expect(luminance("#000000")).toBe(0);
    expect(contrast(1, 0)).toBeCloseTo(21);
    expect(Number.isNaN(luminance("blue"))).toBe(true);
  });
  it("picks the ink that reads on a ground", () => {
    expect(inkOn("#0B3D2E", "#FAFAF7", "#16161A")).toBe("#FAFAF7");
    expect(inkOn("#F2C94C", "#FAFAF7", "#16161A")).toBe("#16161A");
  });
});

describe("what a mockup is drawn from", () => {
  it("uses the script's own logo, then the other script's, then the symbol", () => {
    const both = ws({ latin: slot("latin", "/l.svg"), arabic: slot("arabic", "/a.svg"), symbol: slot("symbol", "/s.svg") });
    expect(logoFor(both, "ar")?.url).toBe("/a.svg");
    expect(logoFor(both, "en")?.url).toBe("/l.svg");
    const latinOnly = ws({ latin: slot("latin", "/l.svg"), arabic: slot("arabic"), symbol: slot("symbol") });
    expect(logoFor(latinOnly, "ar")?.url).toBe("/l.svg");
    const symbolOnly = ws({ latin: slot("latin"), arabic: slot("arabic"), symbol: slot("symbol", "/s.svg") });
    expect(logoFor(symbolOnly, "en")?.url).toBe("/s.svg");
    expect(logoFor(ws({ latin: slot("latin"), arabic: slot("arabic"), symbol: slot("symbol") }), "en")).toBeNull();
  });
  it("takes the marked primary colour and a different second one", () => {
    const w = ws({}, [
      { id: "1", name: "Sand", hex: "#E8DCC4" },
      { id: "2", name: "Palm", hex: "#0B3D2E", isPrimary: true },
    ]);
    expect(brandColours(w)).toEqual({ primary: "#0B3D2E", secondary: "#E8DCC4" });
  });
  it("prints the business card at 3.5 × 2 in, 300 dpi", () => {
    expect(TEMPLATES.find((t) => t.key === "card-front")).toMatchObject({ width: 1050, height: 600 });
  });
});
