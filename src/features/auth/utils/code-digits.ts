/** What someone typed or pasted as a sign-in code: Arabic-Indic digits read as digits, everything else dropped, six at most. */
export const codeDigits = (typed: string) =>
  typed
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/\D/g, "")
    .slice(0, 6);
