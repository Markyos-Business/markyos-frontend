/**
 * The mockup templates, drawn with the Canvas 2D API.
 *
 * One drawing serves the preview and the download, so what is seen is what
 * is saved. Every template takes a `MockupKit`: the brand's logo, colours and
 * fonts for one language, already loaded. Nothing here invents a mark — the
 * logo is always the uploaded file, drawn as it is (or reversed, when it is a
 * single-tone mark that would vanish on the ground, per lib/markTone).
 */

export type MockupKey = "card-front" | "card-back" | "post" | "sign" | "letterhead";

export type Logo = {
  img: HTMLImageElement;
  /** The reversed (white) artwork the brand supplied, for dark grounds. */
  light?: HTMLImageElement;
  /** Single-tone ink luminance 0–1, or NaN when it couldn't be measured. */
  luminance: number;
  /** "mono-dark" | "mono-light" | "colour" | "unknown", from lib/markTone. */
  tone: string;
};

export type MockupKit = {
  dir: "ltr" | "rtl";
  name: string;
  tagline: string;
  primary: string;
  secondary: string;
  /** The page colours for light grounds: paper and ink. */
  paper: string;
  ink: string;
  logo: Logo;
  /** A canvas font stack, e.g. `"mk-font-x", "Inter", sans-serif`. */
  font: string;
};

export type MockupDetails = {
  person: string;
  role: string;
  phone: string;
  email: string;
  website: string;
  headline: string;
};

export type MockupTemplate = { key: MockupKey; width: number; height: number };

/** Print sizes at 300 dpi where there is one (a business card is 3.5 × 2 in). */
export const TEMPLATES: MockupTemplate[] = [
  { key: "card-front", width: 1050, height: 600 },
  { key: "card-back", width: 1050, height: 600 },
  { key: "post", width: 1080, height: 1080 },
  { key: "sign", width: 1600, height: 800 },
  { key: "letterhead", width: 1240, height: 1754 },
];

// ── Colour ──────────────────────────────────────────────────────────────

function channel(v: number) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return NaN;
  const n = parseInt(m[1], 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(a: number, b: number) {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** Whichever of the two inks reads better on `ground`. */
export function inkOn(ground: string, light: string, dark: string) {
  const g = luminance(ground);
  return contrast(g, luminance(light)) >= contrast(g, luminance(dark)) ? light : dark;
}

// ── Drawing helpers ─────────────────────────────────────────────────────

type Box = { x: number; y: number; w: number; h: number };

/** `x` measured from the reading start: mirrored in Arabic. */
function sx(kit: MockupKit, width: number, x: number) {
  return kit.dir === "rtl" ? width - x : x;
}

function text(
  ctx: CanvasRenderingContext2D,
  kit: MockupKit,
  width: number,
  value: string,
  x: number,
  y: number,
  size: number,
  colour: string,
  weight = 400,
  align: "start" | "center" = "start",
  ltr = false,
) {
  if (!value) return;
  ctx.save();
  // Phone numbers, emails and web addresses read left to right in any language;
  // only where they sit follows the page.
  ctx.direction = ltr ? "ltr" : kit.dir;
  ctx.font = `${weight} ${size}px ${kit.font}`;
  ctx.fillStyle = colour;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = align === "center" ? "center" : kit.dir === "rtl" ? "right" : "left";
  ctx.fillText(value, align === "center" ? x : sx(kit, width, x), y);
  ctx.restore();
}

/** Breaks `value` into lines no wider than `max` at this font. */
export function wrap(ctx: CanvasRenderingContext2D, value: string, max: number): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, b: Box, r: number, fill: string) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, r);
  ctx.fill();
  ctx.restore();
}

/**
 * The logo, fitted inside `box` and centred, on a ground of `ground`.
 *
 * A single-tone mark that wouldn't separate from the ground is reversed (or
 * swapped for the brand's own light artwork); a colour mark is never touched
 * and gets a paper plate behind it instead — the rule lib/markTone sets.
 */
function logo(ctx: CanvasRenderingContext2D, kit: MockupKit, box: Box, ground: string) {
  const g = luminance(ground);
  const ink = kit.logo.luminance;
  // 3:1, what WCAG asks of graphics; a logo that only just separates looks missing.
  const separates = Number.isNaN(ink) || contrast(ink, g) >= 3;
  const dark = g < 0.18;
  let img = kit.logo.img;
  let reverse = false;
  let plate = false;
  if (!separates) {
    if (dark && kit.logo.light) img = kit.logo.light;
    else if (kit.logo.tone === "mono-dark" || kit.logo.tone === "mono-light") reverse = true;
    else plate = true;
  }
  const ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
  let w = box.w;
  let h = w / ratio;
  if (h > box.h) {
    h = box.h;
    w = h * ratio;
  }
  const x = box.x + (box.w - w) / 2;
  const y = box.y + (box.h - h) / 2;
  if (plate) {
    const pad = Math.min(w, h) * 0.18;
    roundRect(ctx, { x: x - pad, y: y - pad, w: w + pad * 2, h: h + pad * 2 }, pad, kit.paper);
  }
  ctx.save();
  if (reverse) ctx.filter = "invert(1)";
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

// ── Templates ───────────────────────────────────────────────────────────

function cardFront(ctx: CanvasRenderingContext2D, kit: MockupKit, W: number, H: number) {
  ctx.fillStyle = kit.primary;
  ctx.fillRect(0, 0, W, H);
  logo(ctx, kit, { x: W * 0.22, y: H * 0.26, w: W * 0.56, h: H * 0.48 }, kit.primary);
}

function cardBack(ctx: CanvasRenderingContext2D, kit: MockupKit, W: number, H: number, d: MockupDetails) {
  ctx.fillStyle = kit.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = kit.primary;
  ctx.fillRect(0, H - 22, W, 22);
  const lx = kit.dir === "rtl" ? W - 70 - 220 : 70;
  logo(ctx, kit, { x: lx, y: 60, w: 220, h: 110 }, kit.paper);
  const muted = kit.ink + "B3";
  text(ctx, kit, W, d.person, 70, 300, 48, kit.ink, 600);
  text(ctx, kit, W, d.role, 70, 350, 30, muted);
  text(ctx, kit, W, d.phone, 70, 450, 28, kit.ink, 400, "start", true);
  text(ctx, kit, W, d.email, 70, 495, 28, kit.ink, 400, "start", true);
  text(ctx, kit, W, d.website, 70, 540, 28, kit.ink, 400, "start", true);
}

function post(ctx: CanvasRenderingContext2D, kit: MockupKit, W: number, H: number, d: MockupDetails) {
  ctx.fillStyle = kit.primary;
  ctx.fillRect(0, 0, W, H);
  const ink = inkOn(kit.primary, kit.paper, kit.ink);
  ctx.fillStyle = kit.secondary;
  ctx.fillRect(kit.dir === "rtl" ? W - 90 - 120 : 90, 300, 120, 14);
  const size = 84;
  ctx.font = `600 ${size}px ${kit.font}`;
  const lines = wrap(ctx, d.headline || kit.tagline || kit.name, W - 180).slice(0, 5);
  lines.forEach((line, i) => text(ctx, kit, W, line, 90, 420 + i * size * 1.22, size, ink, 600));
  const lx = kit.dir === "rtl" ? W - 90 - 260 : 90;
  logo(ctx, kit, { x: lx, y: H - 90 - 110, w: 260, h: 110 }, kit.primary);
}

function sign(ctx: CanvasRenderingContext2D, kit: MockupKit, W: number, H: number) {
  // A wall, the sign panel on it, and its shadow line: a sign, not a card.
  ctx.fillStyle = "#2B2A28";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#3A3936";
  for (let y = 0; y < H; y += 80) ctx.fillRect(0, y, W, 2);
  const panel = { x: W * 0.1, y: H * 0.18, w: W * 0.8, h: H * 0.6 };
  roundRect(ctx, { ...panel, y: panel.y + 14 }, 28, "#00000066");
  roundRect(ctx, panel, 28, kit.primary);
  logo(ctx, kit, { x: panel.x + panel.w * 0.18, y: panel.y + panel.h * 0.2, w: panel.w * 0.64, h: panel.h * 0.6 }, kit.primary);
}

function letterhead(ctx: CanvasRenderingContext2D, kit: MockupKit, W: number, H: number, d: MockupDetails) {
  ctx.fillStyle = kit.paper;
  ctx.fillRect(0, 0, W, H);
  const lx = kit.dir === "rtl" ? W - 120 - 320 : 120;
  logo(ctx, kit, { x: lx, y: 110, w: 320, h: 150 }, kit.paper);
  ctx.fillStyle = kit.primary;
  ctx.fillRect(120, 310, W - 240, 4);
  // The letter's body as quiet bars: a page of text without inventing a letter.
  ctx.fillStyle = kit.ink + "1F";
  const widths = [0.62, 0.95, 0.9, 0.97, 0.7, 0, 0.93, 0.96, 0.88, 0.5, 0, 0.91, 0.94, 0.66];
  widths.forEach((f, i) => {
    if (!f) return;
    const w = (W - 240) * f;
    ctx.fillRect(kit.dir === "rtl" ? W - 120 - w : 120, 420 + i * 58, w, 18);
  });
  ctx.fillStyle = kit.secondary;
  ctx.fillRect(0, H - 180, W, 6);
  const muted = kit.ink + "B3";
  text(ctx, kit, W, d.person, 120, H - 110, 28, kit.ink, 600);
  text(ctx, kit, W, [d.phone, d.email, d.website].filter(Boolean).join("   ·   "), 120, H - 65, 24, muted, 400, "start", true);
}

/** Draws template `key` onto `canvas`, sized to it. */
export function drawMockup(canvas: HTMLCanvasElement, key: MockupKey, kit: MockupKit, details: MockupDetails) {
  const t = TEMPLATES.find((x) => x.key === key)!;
  canvas.width = t.width;
  canvas.height = t.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.clearRect(0, 0, t.width, t.height);
  if (key === "card-front") cardFront(ctx, kit, t.width, t.height);
  else if (key === "card-back") cardBack(ctx, kit, t.width, t.height, details);
  else if (key === "post") post(ctx, kit, t.width, t.height, details);
  else if (key === "sign") sign(ctx, kit, t.width, t.height);
  else letterhead(ctx, kit, t.width, t.height, details);
}
