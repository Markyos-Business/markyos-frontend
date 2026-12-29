// Public API of the visual-identity feature. Code outside features/visual-identity/
// imports from "@/features/visual-identity", never from a file inside it.
export { AssetTypeGrid } from "./components/files/asset-type-grid";
export { BrandFilesContent } from "./components/files/brand-files-content";
export { ColorContent } from "./components/color/color-content";
export { LogoSystemContent } from "./components/logo/logo-system-content";
export { DownloadAssetsButton } from "./components/logo/download-assets-button";
export { TypographyContent } from "./components/typography/typography-content";
export { VisualIdentityView } from "./components/visual-identity-view";
export { useVisualIdentityPage } from "./hooks/use-visual-identity-page";
export { useColorNameTranslations } from "./hooks/use-color-name-translations";

// Reading an uploaded file into the brand, for onboarding's first identity and first files.
export { assetFromFile, logoFromFile } from "./utils/asset-file";
export { validateFile as validateLogoFile } from "./utils/logo-upload";
