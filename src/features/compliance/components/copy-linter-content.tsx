"use client";

import { useMemo, useState } from "react";
import { AlertBanner, Badge, Button, EmptyHint, Icon, SegmentedControl, TextareaField, useToast } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { API_ENABLED } from "@/lib/api/client";
import { useRequest } from "@/hooks/useRequest";
import type { Workspace } from "@/types";
import { saveCheck, savedChecks } from "../api/checks.api";
import { complianceCopy } from "../copy";
import { SavedChecks } from "./saved-checks";
import { checkOutcome, VERDICT_TONE, verdictOf } from "../utils/check-score";
import { applyFixes, lintCopy, lintParity, type LintFinding, type LintSeverity, type ParityFinding } from "../utils/copy-lint";

type Lang = "en" | "ar";

const SEVERITY_MARK: Record<LintSeverity, { name: string; ink: string }> = {
  error: { name: "exclamation-circle", ink: "text-danger" },
  warning: { name: "warning", ink: "text-warning" },
  suggestion: { name: "info-circle", ink: "text-text-muted" },
};

/**
 * The copy check (Stitch c24): the writing on one side, what the rules say on
 * the other, as you type. Each language keeps its own draft, and when both
 * are written they are also compared with each other.
 */
export function CopyLinterContent({ ws }: { ws: Workspace }) {
  const { uiLang } = useAppActions();
  const isAr = uiLang(ws) === "ar";
  const c = complianceCopy(isAr);
  const { showToast } = useToast();
  const [lang, setLang] = useState<Lang>(isAr ? "ar" : "en");
  const [drafts, setDrafts] = useState<Record<Lang, string>>({ en: "", ar: "" });
  const [saving, setSaving] = useState(false);
  const history = useRequest(() => (API_ENABLED ? savedChecks(ws.id) : Promise.resolve([])), ws.id);
  const traits = ws.strategy.voiceTraits;

  const enFindings = useMemo(() => lintCopy(drafts.en, traits, "latin"), [drafts.en, traits]);
  const arFindings = useMemo(() => lintCopy(drafts.ar, traits, "arabic"), [drafts.ar, traits]);
  const parity = useMemo(() => lintParity(drafts.en, drafts.ar), [drafts.en, drafts.ar]);
  const outcome = useMemo(() => checkOutcome(drafts.en, drafts.ar, [...enFindings, ...arFindings, ...parity]), [drafts, enFindings, arFindings, parity]);

  const text = drafts[lang];
  const findings = lang === "en" ? enFindings : arFindings;
  const other = lang === "en" ? arFindings : enFindings;
  const touched = Boolean(drafts.en.trim() || drafts.ar.trim());
  const fixable = findings.some((f) => f.replacement !== undefined);
  const verdict = verdictOf(outcome.score);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const write = (value: string) => setDrafts((d) => ({ ...d, [lang]: value }));

  /** Saves the outcome only (score, commonest note, languages): never the text. */
  async function keep() {
    setSaving(true);
    try {
      await saveCheck(ws.id, outcome);
      history.reload();
      showToast(c.save.saved, "success");
    } catch {
      showToast(c.save.failed, "danger");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column-wide mk-large-cards mk-quiet-fields pb-24 pt-space-8" data-copy-check>
      <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-2">
        {/* Checking writing edits nothing of the brand, so anyone may type here. */}
        <section aria-label={c.linter.writing} className={CARD} data-viewer-input>
          <div className="flex flex-wrap items-center justify-between gap-space-4">
            <SegmentedControl<Lang>
              label={c.linter.language}
              value={lang}
              onChange={setLang}
              options={[
                { value: "ar", label: c.linter.languages.ar },
                { value: "en", label: c.linter.languages.en },
              ]}
            />
            <span className="inline-flex items-center gap-space-2 text-caption font-semibold text-success">
              <Icon name="shield-alt" size={16} />
              {c.linter.onDevice}
            </span>
          </div>
          <TextareaField
            dir={lang === "ar" ? "rtl" : "ltr"}
            lang={lang}
            aria-label={c.linter.box[lang]}
            rows={7}
            value={text}
            placeholder={c.linter.placeholder[lang]}
            onChange={(e) => write(e.target.value)}
          />
          {traits.length > 0 ? (
            <div className="flex flex-wrap items-center gap-space-3 text-caption">
              <span className="text-text-muted">{c.linter.against}</span>
              {traits.map((t) => (
                <span
                  key={t.id}
                  className="rounded-control bg-surface-2 px-space-4 py-0.5 font-semibold text-text-muted"
                  title={isAr ? `افعل: ${t.doExample}\nلا تفعل: ${t.dontExample}` : `Do: ${t.doExample}\nDon't: ${t.dontExample}`}
                >
                  {isAr ? t.traitAr || t.trait : t.trait || t.traitAr}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-caption text-text-muted">{c.linter.noTraits}</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-space-4 border-t border-hairline pt-space-6">
            <span className="text-caption tabular-nums text-text-muted">{c.linter.count(words, text.length)}</span>
            <Button variant="secondary" icon={<Icon name="auto-fix-high" size={16} />} disabledReason={fixable ? undefined : c.linter.nothingToFix} onClick={() => write(applyFixes(text, findings))}>
              {c.linter.fixAll}
            </Button>
          </div>
        </section>

        <section aria-label={c.linter.result} className={CARD} data-copy-result>
          {!touched ? (
            <EmptyHint>{c.linter.waiting}</EmptyHint>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-space-4 border-b border-hairline pb-space-4">
                <span className="flex items-center gap-space-4">
                  <Badge tone={VERDICT_TONE[verdict]}>{c.linter.verdicts[verdict]}</Badge>
                  <bdi dir="ltr" className="font-mono text-caption tabular-nums text-text" aria-label={`${c.save.score}: ${c.save.scoreOf(outcome.score)}`}>{c.save.scoreOf(outcome.score)}</bdi>
                </span>
                <Button variant="ghost" size="sm" loading={saving} onClick={() => void keep()}>
                  {c.save.button}
                </Button>
              </div>
              <ul className="flex flex-col gap-space-4">
                {parity.map((p, i) => <Finding key={`parity-${i}`} finding={p} isAr={isAr} title={c.linter.parity} />)}
                {findings.map((f) => (
                  <Finding
                    key={f.id}
                    finding={f}
                    isAr={isAr}
                    title={isAr ? f.arRule : f.rule}
                    excerpt={f.excerpt}
                    fix={f.replacement === undefined ? undefined : { label: c.linter.fix, run: () => write(applyFixes(text, [f])) }}
                  />
                ))}
                {findings.length + parity.length === 0 && (
                  <li className={ROW}>
                    <Icon name="check-circle" size={16} className="mt-0.5 shrink-0 text-success" />
                    <span className="flex flex-col">
                      <span className="text-body font-semibold text-text">{c.linter.clean.title}</span>
                      <span className="text-caption text-text-muted">{text.trim() ? c.linter.clean.body : c.linter.empty[lang]}</span>
                    </span>
                  </li>
                )}
              </ul>
              {other.length > 0 && <AlertBanner tone="info" message={c.linter.otherLanguage(other.length, lang === "en" ? "ar" : "en")} />}
            </>
          )}
        </section>
      </div>
      {API_ENABLED && <SavedChecks request={history} isAr={isAr} />}
      <p className="max-w-prose text-caption text-text-muted">{c.save.privacy}</p>
    </div>
  );
}

const CARD = "flex flex-col gap-space-6 rounded-card border border-hairline bg-card p-space-8";
const ROW = "flex items-start gap-space-4 rounded-lg border border-hairline p-space-4";

/** One thing a rule found: what it is, why, and its fix when the rule knows one. */
function Finding({ finding, isAr, title, excerpt, fix }: { finding: Pick<LintFinding | ParityFinding, "severity" | "message" | "arMessage">; isAr: boolean; title: string; excerpt?: string; fix?: { label: string; run: () => void } }) {
  const icon = SEVERITY_MARK[finding.severity];
  return (
    <li className={ROW} data-lint={finding.severity}>
      <Icon name={icon.name} size={16} className={`mt-0.5 shrink-0 ${icon.ink}`} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-baseline gap-x-space-4 text-body font-semibold text-text">
          {title}
          {excerpt && <bdi dir="auto" className="max-w-full truncate font-mono text-caption text-text-muted">{excerpt}</bdi>}
        </span>
        <p className="text-caption text-text-muted">{isAr ? finding.arMessage : finding.message}</p>
      </div>
      {fix && <Button variant="secondary" size="sm" onClick={fix.run}>{fix.label}</Button>}
    </li>
  );
}
