/**
 * Why something is off on the demo brand (publishing, sharing, handing over,
 * inviting, sending). The server refuses these too; saying so on the button
 * keeps anyone from trying it and being told it worked.
 */
export const demoOff = (ws: { isDemo?: boolean } | null | undefined, isAr: boolean): string | undefined =>
  ws?.isDemo ? (isAr ? "غير متاح في الوضع التجريبي. ابدأ مشروعك لاستخدامه." : "Off in the demo. Start your own project to use this.") : undefined;

/** The demo's own AI tries left, shared by every tool, in place of the month's count. Null on any other brand. */
export const demoTriesLeft = (a: { demo?: boolean; left: number | null; limit: number | null } | null | undefined, isAr: boolean): string | null =>
  !a?.demo || a.limit === null ? null : isAr ? `بقي ${a.left ?? 0} من ${a.limit} محاولة ذكاء اصطناعي في التجربة` : `${a.left ?? 0} of ${a.limit} AI tries left in the demo`;
