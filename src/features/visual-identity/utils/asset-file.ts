import type { Asset, AssetType, LogoSlot } from "@/types";
import { fileToDataUrl } from "@/lib/utils";
import { fontMetaFromFileName, isFontFile } from "./font-file";
import { loadImageDimensions } from "./logo-upload";

/** A first guess at a file's type from its name; the library lets people correct it. */
export function inferType(file: File): AssetType {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (isFontFile(file)) return "font";
  if (name.includes("icon")) return "icon";
  if (file.type.startsWith("image/")) return "photo";
  return "export";
}

/** An uploaded file as the library keeps it, ready for `addAsset`. */
export async function assetFromFile(file: File): Promise<Omit<Asset, "id" | "uploadedAt" | "versions" | "status">> {
  const url = await fileToDataUrl(file);
  const type = inferType(file);
  return {
    type,
    fileName: file.name,
    url,
    sizeKB: file.size / 1024,
    tags: [],
    // Without this, every weight of a family uploaded as its own unrelated
    // entry and `font-weight: 600` was faked by the browser instead of
    // reaching the semibold file. See lib/fontFile.ts on why the name is
    // the source and why the studio can correct it.
    ...(type === "font" ? { font: { ...fontMetaFromFileName(file.name), source: "upload" as const } } : {}),
  };
}

/** A logo file attached to its slot, ready for `updateLogoSlot`. Check it with `validateFile` first. */
export async function logoFromFile(file: File): Promise<Partial<LogoSlot>> {
  const url = await fileToDataUrl(file);
  const { width, height } = await loadImageDimensions(url);
  return {
    phase: "attached",
    fileName: file.name,
    fileSizeKB: file.size / 1024,
    format: file.name.toLowerCase().endsWith(".png") ? "png" : "svg",
    url,
    width,
    height,
    progress: undefined,
    errorMessage: undefined,
    // A light version belongs to the logo it was made for.
    lightUrl: undefined,
    lightFileName: undefined,
    lightSizeKB: undefined,
    lightFormat: undefined,
  };
}
