"use client";

import { MARKETING_URL } from "@/lib/marketing";
import { FormEvent, useEffect, useState } from "react";
import { BrandMark, Icon, Button, LangToggle } from "@/components/ui";
import { PasswordField } from "@/components/ui";
import type { Workspace } from "@/types";
import { navLogo } from "../../utils/brand-logo";
import { readLinkLang } from "@/lib/i18n/interfaceLang";
import { getBrandTheme, themeCssVars } from "../../utils/theme";

/** Wrong guesses allowed before the form stops answering. */
const MAX_TRIES = 3;
const LOCK_MS = 15 * 60 * 1000;

const lockKey = (slug: string) => `markyos:client-lock:${slug}`;

function readLockUntil(slug: string): number {
  try {
    const raw = window.sessionStorage.getItem(lockKey(slug));
    const until = raw ? Number(raw) : 0;
    return Number.isFinite(until) && until > Date.now() ? until : 0;
  } catch {
    return 0;
  }
}

/** The password gate and the "not available" / "invalid link" messages a
 *  guideline-site route shows before real content mounts — shared by the
 *  Home route and the per-page route so neither has its own copy. */
export function PasswordGate({
  ws,
  verify,
  isAr: brandAr,
  theme,
  onUnlock,
}: {
  /** The brand behind the gate: its name, slug and logo. */
  ws: Workspace;
  /** Whether a password is the right one: on the server, when there is one. */
  verify: (password: string) => boolean | Promise<boolean>;
  isAr: boolean;
  theme: ReturnType<typeof getBrandTheme>;
  onUnlock: () => void;
}) {
  const { name, slug } = ws;
  // EN | ع here too, the same control the guideline itself carries.
  // The brand's language, which the studio chose for this client, unless the
  // link names one (?lang=).
  const [lang, setLang] = useState<"en" | "ar">(() => readLinkLang() ?? (brandAr ? "ar" : "en"));
  const isAr = lang === "ar";
  const logo = navLogo(ws, isAr);
  const [value, setValue] = useState("");
  const [used, setUsed] = useState(0);
  // Separate from `used` on purpose: typing clears the message, but it must not
  // clear the count, or the third try never arrives and the lock never trips.
  const [showError, setShowError] = useState(false);
  // Read straight out of storage on mount. This component only ever renders
  // after the viewer has hydrated, so there is no server pass to disagree with.
  const [lockedUntil, setLockedUntil] = useState(() => readLockUntil(slug));
  const [now, setNow] = useState(() => Date.now());

  const locked = lockedUntil > now;
  const left = Math.max(0, MAX_TRIES - used);

  // Only ticks while the countdown is on screen — a timer that keeps running
  // after the lock expires is a render every second for the rest of the visit.
  useEffect(() => {
    if (!locked) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [locked]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (locked) return;
    // A check that could not be made (offline, rate-limited) counts as a miss.
    const matched = await Promise.resolve(verify(value)).catch(() => false);
    if (matched) {
      try {
        window.sessionStorage.removeItem(lockKey(slug));
      } catch {
        // best-effort only
      }
      onUnlock();
      return;
    }
    const next = used + 1;
    setValue("");
    setShowError(true);
    if (next >= MAX_TRIES) {
      const until = Date.now() + LOCK_MS;
      try {
        window.sessionStorage.setItem(lockKey(slug), String(until));
      } catch {
        // Without storage the lock lasts only as long as this page stays open.
        // That is a real limit of a client-only build, and the wording below
        // doesn't promise otherwise.
      }
      setUsed(0);
      setLockedUntil(until);
      setNow(Date.now());
      return;
    }
    setUsed(next);
  }

  const remainingMs = Math.max(0, lockedUntil - now);
  const mm = Math.floor(remainingMs / 60000);
  const ss = Math.floor((remainingMs % 60000) / 1000);
  const countdown = `${mm}:${String(ss).padStart(2, "0")}`;

  /*
   * Three states, three different things to say.
   *
   * The old gate said "That password isn't right" and nothing else, so a
   * client working through the two passwords they'd been sent had no idea they
   * were about to be locked out, and no idea where to get the right one. A
   * wrong password is usually a lost email, not an intruder — so the resting
   * state names who to ask, and the error counts down out loud.
   */
  const error = locked
    ? isAr
      ? `محاولات كثيرة. حاول بعد ${countdown}.`
      : `Too many attempts. Try again in ${countdown}.`
    : showError && used > 0
      ? isAr
        ? `كلمة المرور غير صحيحة. بقيت ${left} محاولة.`
        : `That password doesn't match. ${left} ${left === 1 ? "try" : "tries"} left.`
      : undefined;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className="relative min-h-screen flex flex-col items-center justify-center gap-6 px-8"
      style={{ ...themeCssVars(theme), background: "var(--g-canvas)", color: "var(--g-text)", fontFamily: isAr ? "var(--font-arabic)" : undefined }}
    >
      <div className="absolute top-6 end-6">
        <LangToggle value={lang} onChange={setLang} label={isAr ? "لغة الدليل" : "Guideline language"} scope="gate" />
      </div>
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-[440px] flex-col gap-space-4 rounded-frame p-space-8"
        style={{ background: "var(--g-surface-1)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" }}
      >
        <div className="flex flex-col items-center gap-space-3 text-center">
          {/* The studio's own mark, so a client arriving from an email knows whose link this is. */}
          {logo.src ? (
            <BrandMark src={logo.src} lightSrc={logo.lightSrc} alt={name} onDark={!theme.isLight} style={{ maxHeight: 40, maxWidth: 200 }} />
          ) : (
            <span className="grid size-12 place-items-center rounded-full" style={{ background: "var(--g-canvas)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" }}>
              <Icon name="lock" size={20} style={{ color: "var(--g-text)" }} />
            </span>
          )}
          <h1 dir="auto" className="text-h4 font-bold" style={{ fontFamily: "var(--font-display)" }}>
            {isAr ? <>دليل <bdi>{name}</bdi> محمي</> : <><bdi>{name}</bdi> guideline is protected</>}
          </h1>
          <p className="text-caption" style={{ color: "var(--g-text-muted)" }}>
            {isAr ? "أدخل كلمة المرور التي شاركها معك فريق البراند لفتح الدليل." : "Enter the password the brand team shared with you to open the guideline."}
          </p>
        </div>
        <PasswordField
          label={isAr ? "كلمة المرور" : "Access password"}
          autoFocus
          disabled={locked}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (showError) setShowError(false);
          }}
          error={error}
        />
        <Button type="submit" variant="primary" className="w-full" disabled={locked}>
          {isAr ? "عرض الدليل" : "View guideline"}
        </Button>
        <p className="text-caption leading-[1.55] text-center" style={{ color: "var(--g-text-muted)" }}>
          {locked
            ? isAr
              ? `يُفتح الرابط تلقائيًا بعد ${countdown}.`
              : `The link unlocks again on its own in ${countdown}.`
            : isAr
              ? `كلمة المرور في رسالة التسليم، أو اطلبها من \u2068${name}\u2069. يُقفل الرابط 15 دقيقة بعد ${MAX_TRIES} محاولات.`
              : `The password is in your hand-off email, or ask ${name}. ${MAX_TRIES} wrong tries lock the link for 15 minutes.`}
        </p>
      </form>
    </div>
  );
}

export function CenteredMessage({
  icon,
  title,
  arTitle,
  body,
  arBody,
  isAr,
  theme,
  kind,
}: {
  icon: string;
  title: string;
  arTitle: string;
  body: string;
  arBody: string;
  isAr: boolean;
  theme?: ReturnType<typeof getBrandTheme>;
  /** `missing` leads with 404 and the way to Markyos; `pending` is amber: it is on its way (Stitch d2, d9). */
  kind?: "missing" | "pending";
}) {
  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen flex flex-col items-center justify-center gap-3 px-8 text-center"
      style={theme ? { ...themeCssVars(theme), background: "var(--g-canvas)", color: "var(--g-text)", fontFamily: isAr ? "var(--font-arabic)" : undefined } : { fontFamily: isAr ? "var(--font-arabic)" : undefined }}
    >
      <div
        className="flex w-full max-w-[440px] flex-col items-center gap-space-6 rounded-frame p-space-10"
        style={{ background: theme ? "var(--g-surface-1)" : "var(--surface-0)", boxShadow: `inset 0 0 0 1px ${theme ? "var(--g-hairline)" : "var(--hairline)"}` }}
      >
        {kind === "missing" ? (
          <span dir="ltr" aria-hidden className="font-mono text-h1 font-bold" style={{ color: theme ? "var(--g-text-muted)" : "var(--text-muted)" }}>404</span>
        ) : (
          <span
            className={`grid size-12 place-items-center rounded-full ${kind === "pending" ? "bg-warning-soft text-warning" : ""}`}
            style={kind === "pending" ? undefined : { background: theme ? "var(--g-canvas)" : "var(--canvas)", boxShadow: `inset 0 0 0 1px ${theme ? "var(--g-hairline)" : "var(--hairline)"}`, color: theme ? "var(--g-text)" : "var(--text)" }}
          >
            <Icon name={icon} size={20} />
          </span>
        )}
        <div className="flex flex-col gap-space-2">
          <h1 dir="auto" className="bidi-auto text-h3 font-bold" style={{ fontFamily: "var(--font-display)" }}>{isAr ? arTitle : title}</h1>
          <p className="text-body" style={{ color: theme ? "var(--g-text-muted)" : "var(--text-muted)" }}>{isAr ? arBody : body}</p>
        </div>
        {kind && (
          <Button variant={kind === "missing" ? "primary" : "secondary"} href={MARKETING_URL} className="w-full">
            {isAr ? "الانتقال إلى ماركيوس" : "Go to Markyos"}
          </Button>
        )}
      </div>
    </div>
  );
}
