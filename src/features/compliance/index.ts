// Public API of the compliance feature. Code outside features/compliance/
// imports from "@/features/compliance", never from a file inside it.
export { AssetColorContent } from "./components/asset-color-content";
export { CopyLinterContent } from "./components/copy-linter-content";
export { ToneCheckContent } from "./components/tone-check-content";
export { AskContent } from "./components/ask-content";
export { useCompliancePage } from "./hooks/use-compliance-page";
export { applyAllFixes, byImportance, type ToneFlag } from "./utils/tone-result";
export { detectScript, lintCopy } from "./utils/copy-lint";
