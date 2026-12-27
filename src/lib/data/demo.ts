/**
 * Why something is off on the demo brand (publishing, sharing, handing over,
 * inviting, sending). The server refuses these too; saying so on the button
 * keeps anyone from trying it and being told it worked.
 */
export const demoOff = (ws: { isDemo?: boolean } | null | undefined, isAr: boolean): string | undefined =>
  ws?.isDemo ? (isAr ? "غير متاح في الوضع التجريبي. ابدأ مشروعك لاستخدامه." : "Off in the demo. Start your own project to use this.") : undefined;
