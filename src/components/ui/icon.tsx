import type { CSSProperties } from "react";

// Glyphs that live in the brand set rather than the solid one.
const BRAND_ICONS = new Set(["google", "microsoft", "apple"]);

type IconProps = {
  /** A name from the icon set (tailwind/icons.js). */
  name: string;
  /** In pixels; the glyph scales with font size. */
  size?: number;
  className?: string;
  style?: CSSProperties;
};

const Icon = ({ name, size = 16, className = "", style }: IconProps) => {
  // Google's mark is only ever shown in its own four colours, which a font glyph can't carry.
  if (name === "google") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/brand/google-g.svg" alt="" width={size} height={size} className={`shrink-0 ${className}`} style={style} />;
  }
  const prefix = BRAND_ICONS.has(name) ? "lab" : "las";
  return <i className={`${prefix} la-${name} ${className}`} style={{ fontSize: size, ...style }} aria-hidden="true" />;
};

export { Icon };
export type { IconProps };
