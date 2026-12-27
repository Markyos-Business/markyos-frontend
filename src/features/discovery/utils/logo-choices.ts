import type { Workspace } from "@/types";
import { LOGO_LABELS } from "../constants";
import type { LogoChoice } from "../types";

/** The brand's attached logo files; the public form resolves the same ids. */
export const logoChoices = (workspace: Workspace, isAr: boolean): LogoChoice[] =>
  (Object.keys(LOGO_LABELS) as (keyof typeof LOGO_LABELS)[])
    .filter((key) => workspace.logo[key]?.phase === "attached" && workspace.logo[key]?.url)
    .map((key) => ({ id: `logo:${key}`, label: LOGO_LABELS[key][isAr ? "ar" : "en"], url: workspace.logo[key].url! }));
