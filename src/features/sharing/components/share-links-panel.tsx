"use client";

import { useEffect, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, Icon, Button, CopyButton } from "@/components/ui";
import { ShareScope, Workspace } from "@/types";
import { demoOff } from "@/lib/data/demo";
import { formatRelative } from "@/lib/utils";
import { strategyReading, withoutInternal } from "@/features/guideline-site";

/**
 * Read-only links to this brand's thinking.
 *
 * Deliberately separate from the client guideline link. That one is the
 * finished book, behind a plan and a password; these are for the middle of the
 * work — a new hire who needs the strategy, a department head who needs their
 * own page and nothing else. They carry no editor and no route back into the
 * app, and they can be switched off without deleting anything.
 *
 * Mounted on Strategy (scope "strategy") and on each department
 * (scope "department"), so a link is created where the thing it points at is.
 */
export function ShareLinksPanel({
  ws,
  scope,
  departmentId,
  isAr,
}: {
  ws: Workspace;
  scope: ShareScope;
  /** Required when scope is "department". */
  departmentId?: string;
  isAr: boolean;
}) {
  const { createShareLink, revokeShareLink, restoreShareLink } = useAppActions();
  const { showToast } = useToast();
  const [origin, setOrigin] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // The browser's origin isn't derivable from React state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  const links = ws.shareLinks.filter((l) =>
    scope === "department" ? l.scope === "department" && l.departmentId === departmentId : l.scope === "strategy"
  );
  const live = links.filter((l) => !l.revokedAt);

  function urlFor(token: string) {
    return origin ? `${origin}/s/${token}` : `/s/${token}`;
  }

  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(urlFor(token));
      showToast(isAr ? "تم نسخ الرابط." : "Link copied.", "success");
    } catch {
      // The value is on screen and selectable, so this is a convenience that
      // failed rather than a loss.
      showToast(
        isAr ? "المتصفح منع النسخ — الرابط ظاهر للتحديد." : "The browser blocked copying — the link is on screen to select.",
        "danger"
      );
    }
  }

  function handleCreate() {
    const token = createShareLink(ws.id, scope, departmentId);
    setOpen(true);
    void copy(token);
  }

  return (
    <div className="rounded-card p-4 flex flex-col gap-3" style={{ background: "var(--surface-1)" }}>
      <div className="flex items-center gap-2.5">
        <Icon name="link" size={15} style={{ color: "var(--accent-text)" }} />
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold">
            {scope === "department"
              ? isAr ? "مشاركة هذا القسم" : "Share this department"
              : isAr ? "مشاركة الاستراتيجية" : "Share the strategy"}
          </div>
          <div className="text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            {scope === "department"
              ? isAr
                ? "رابط للقراءة فقط يعرض تعليمات هذا القسم وحده."
                : "A read-only link showing this department's instructions and nothing else."
              : isAr
                ? "رابط للقراءة فقط يعرض الاستراتيجية كاملة — بلا محرر وبلا بقية المنصة."
                : "A read-only link to the full strategy — no editor, no rest of the app."}
          </div>
          {scope === "strategy" && <OneLanguageNote ws={ws} isAr={isAr} />}
        </div>
        <Button variant="secondary" size="sm" onClick={handleCreate} disabledReason={demoOff(ws, isAr)}>
          {isAr ? "إنشاء رابط" : "Create link"}
        </Button>
      </div>

      {links.length > 0 && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            icon={<Icon name={open ? "angle-up" : "angle-down"} size={16} />}
            className="self-start"
          >
            {isAr
              ? `${live.length} رابط نشط من ${links.length}`
              : `${live.length} active of ${links.length} link${links.length === 1 ? "" : "s"}`}
          </Button>

          {open && (
            <div className="flex flex-col gap-2">
              {links.map((l) => {
                const revoked = !!l.revokedAt;
                return (
                  <div
                    key={l.id}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg"
                    style={{ background: "var(--surface-2)", opacity: revoked ? 0.6 : 1 }}
                  >
                    <span
                      dir="ltr"
                      className="flex-1 min-w-0 truncate text-[11.5px]"
                      style={{
                        fontFamily: "ui-monospace, Menlo, monospace",
                        color: "var(--text-secondary)",
                        textDecoration: revoked ? "line-through" : undefined,
                      }}
                    >
                      {urlFor(l.id)}
                    </span>
                    <span className="text-[10.5px] shrink-0" style={{ color: "var(--text-faint)" }}>
                      {revoked
                        ? isAr ? `أُوقف ${formatRelative(l.revokedAt!)}` : `off ${formatRelative(l.revokedAt!)}`
                        : formatRelative(l.createdAt)}
                    </span>
                    {!revoked && (
                      <CopyButton
                        variant="ghost"
                        text={urlFor(l.id)}
                        label={isAr ? "نسخ" : "Copy"}
                        copiedLabel={isAr ? "تم النسخ" : "Copied"}
                        copiedMessage={isAr ? "تم نسخ الرابط." : "Link copied."}
                        failedMessage={isAr ? "المتصفح منع النسخ، الرابط ظاهر للتحديد." : "The browser blocked copying. The link is on screen to select."}
                        className="shrink-0"
                      />
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (revoked) {
                          restoreShareLink(ws.id, l.id);
                          showToast(isAr ? "أُعيد تفعيل الرابط." : "Link switched back on.", "success");
                        } else {
                          revokeShareLink(ws.id, l.id);
                          showToast(
                            isAr ? "تم إيقاف الرابط — لم يعد يفتح شيئًا." : "Link switched off — it opens nothing now.",
                            "success"
                          );
                        }
                      }}
                    >
                      {revoked ? (isAr ? "إعادة التفعيل" : "Restore") : isAr ? "إيقاف" : "Revoke"}
                    </Button>
                  </div>
                );
              })}
              {/* Said rather than discovered: this build keeps everything in the
                  browser it was made in, so a link only opens for someone
                  sharing that browser. */}
              <p className="text-[11px] leading-[1.5]" style={{ color: "var(--text-faint)" }}>
                {isAr
                  ? "في العرض التجريبي، يفتح الرابط في هذا المتصفح فقط."
                  : "In the demo, a link only opens in this browser."}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * The link shows the language switch only when the strategy is complete in
 * both languages (use-share-page). Says so here, before the link goes out,
 * so a missing switch on the other side is no surprise.
 */
function OneLanguageNote({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const { lang, switchable } = strategyReading(withoutInternal(ws).strategy, ws.primaryLocale);
  if (switchable) return null;
  const note =
    lang === "ar"
      ? isAr
        ? "يرى من يفتح الرابط العربية فقط حتى تكتمل الإنجليزية."
        : "Viewers see the Arabic only until the English is complete."
      : isAr
        ? "يرى من يفتح الرابط الإنجليزية فقط حتى تكتمل العربية."
        : "Viewers see the English only until the Arabic is complete.";
  return (
    <div className="mt-1 flex items-center gap-1.5 text-[11.5px]" style={{ color: "var(--text-muted)" }} data-share-one-language>
      <Icon name="language" size={16} />
      <span>{note}</span>
    </div>
  );
}
