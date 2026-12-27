/** The address a client opens a sent questionnaire at. */
export const publicUrl = (token: string) => `${typeof window === "undefined" ? "" : window.location.origin}/f/${token}`;
