// Public API of the drafts feature. Code outside features/drafts/
// imports from "./", never from a file inside it.
export { DraftsView } from "./components/drafts-view";
export { useDraftsPage } from "./hooks/use-drafts-page";
export { AR_FIELD_LABEL, FIELD_LABEL } from "./constants";

// Writes a voice profile into Personality & tone (onboarding's voice setup).
export { useApplyVoice } from "./hooks/use-apply-voice";
