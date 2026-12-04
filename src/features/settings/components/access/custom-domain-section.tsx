"use client";

import { useState } from "react";
import { AlertBanner, Badge, Button, CopyButton, InputField, Section, useDialog, useToast } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { formatRelative } from "@/lib/utils";
import type { Workspace } from "@/types";
import { checkDomain, connectDomain, getDomain, removeDomain, type DnsRecord } from "../../api/domain.api";

/*
 * Custom domain (4 Dec 2026): the brand's published guideline site at the
 * owner's own domain. The owner names it, Markyos registers it with its host
 * (Vercel) and lists the DNS records to add; checking (here, or hourly on
 * the server) marks it verified once DNS points at Markyos. Paid plans only,
 * one domain per brand. Every decision is the server's.
 */
const COPY = {
  en: {
    title: "Custom domain",
    paidOnly: "Paid plans",
    upgrade: "Custom domains come with a paid plan. Your guideline site stays on its Markyos link until then.",
    seePlans: "See plans",
    notReady: "Custom domains are being set up. Your guideline site stays on its Markyos link until then.",
    intro: "Serve the published guideline site on a domain you own, like guide.yourbrand.com.",
    field: "Domain",
    hint: "A subdomain you control works best. You add a DNS record for it next.",
    connect: "Connect domain",
    waiting: "Waiting for DNS",
    connected: "Connected",
    addRecords: "Add these records where your domain's DNS is managed (often where you bought it). It can take a few minutes to a few hours to take effect.",
    type: "Type",
    name: "Name",
    value: "Value",
    copy: "Copy",
    copied: "Copied",
    copiedMessage: "Copied.",
    copyFailed: "Couldn't copy. Select it and copy it by hand.",
    checkNow: "Check now",
    checked: (when: string) => `Last checked ${when}.`,
    stillWaiting: "Not verified yet. Check again after the DNS change takes effect.",
    verifiedNow: "Domain connected.",
    live: "The guideline site is served here while it's published.",
    open: "Open site",
    remove: "Remove domain",
    removeTitle: (d: string) => `Remove ${d}?`,
    removeBody: "The guideline site stops being served on this domain. Its Markyos link keeps working.",
    removed: "Domain removed.",
  },
  ar: {
    title: "نطاق خاص",
    paidOnly: "الخطط المدفوعة",
    upgrade: "النطاق الخاص متاح مع الخطط المدفوعة. يبقى موقع الدليل على رابطه في ماركيوس حتى ذلك الحين.",
    seePlans: "عرض الخطط",
    notReady: "يجري إعداد النطاقات الخاصة. يبقى موقع الدليل على رابطه في ماركيوس حتى ذلك الحين.",
    intro: "اعرض موقع الدليل المنشور على نطاق تملكه، مثل guide.yourbrand.com.",
    field: "النطاق",
    hint: "يُفضَّل نطاق فرعي تتحكم فيه. ستضيف له سجل DNS في الخطوة التالية.",
    connect: "ربط النطاق",
    waiting: "بانتظار إعداد DNS",
    connected: "مربوط",
    addRecords: "أضف هذه السجلات حيث تُدار إعدادات DNS لنطاقك (غالبًا لدى الجهة التي اشتريته منها). قد يستغرق تطبيقها من دقائق إلى بضع ساعات.",
    type: "النوع",
    name: "الاسم",
    value: "القيمة",
    copy: "نسخ",
    copied: "تم النسخ",
    copiedMessage: "تم النسخ.",
    copyFailed: "تعذّر النسخ. حدّده وانسخه يدويًا.",
    checkNow: "تحقّق الآن",
    checked: (when: string) => `آخر تحقّق ${when}.`,
    stillWaiting: "لم يُتحقَّق منه بعد. تحقّق مجددًا بعد أن يسري تغيير DNS.",
    verifiedNow: "تم ربط النطاق.",
    live: "يُعرض موقع الدليل هنا ما دام منشورًا.",
    open: "فتح الموقع",
    remove: "إزالة النطاق",
    removeTitle: (d: string) => `إزالة ${d}؟`,
    removeBody: "سيتوقف عرض موقع الدليل على هذا النطاق، ويبقى رابطه في ماركيوس يعمل.",
    removed: "أُزيل النطاق.",
  },
};

function Record({ record, c }: { record: DnsRecord; c: (typeof COPY)["en"] }) {
  // A card per record, not a table row: each value is copied on its own.
  return (
    <div className="mk-surface flex flex-col gap-space-3 rounded-card bg-surface-2 p-space-5" data-dns-record={record.type}>
      <div className="flex flex-wrap gap-space-8 text-caption">
        <span>
          <span className="text-text-muted">{c.type} </span>
          <span dir="ltr" className="font-mono text-text">{record.type}</span>
        </span>
        <span>
          <span className="text-text-muted">{c.name} </span>
          <span dir="ltr" className="font-mono text-text">{record.name}</span>
        </span>
      </div>
      <div className="flex items-center gap-ctl-row">
        <span dir="ltr" className="min-w-0 flex-1 break-all font-mono text-caption text-text">{record.value}</span>
        <CopyButton
          variant="ghost"
          size="sm"
          text={record.value}
          label={c.copy}
          copiedLabel={c.copied}
          copiedMessage={c.copiedMessage}
          failedMessage={c.copyFailed}
          className="shrink-0"
        />
      </div>
    </div>
  );
}

export function CustomDomainSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = COPY[isAr ? "ar" : "en"];
  const lang = isAr ? "ar" : "en";
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const state = useRequest(() => getDomain(ws.id), ws.id);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // "Last checked 10m ago" reads against the time the section opened.
  const [now] = useState(() => Date.now());

  if (!API_ENABLED || !state.data) return null;
  const { domain, available, configured } = state.data;

  async function run(work: () => Promise<unknown>, done?: string) {
    setBusy(true);
    setError(null);
    try {
      await work();
      state.reload();
      if (done) showToast(done, "success");
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  async function check() {
    setBusy(true);
    setError(null);
    try {
      const next = await checkDomain(ws.id);
      state.reload();
      showToast(next.domain?.status === "verified" ? c.verifiedNow : c.stillWaiting, next.domain?.status === "verified" ? "success" : "default");
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  async function remove(name: string) {
    const ok = await confirm({ title: c.removeTitle(name), body: c.removeBody, confirmLabel: c.remove, tone: "danger", isAr });
    if (ok) await run(() => removeDomain(ws.id), c.removed);
  }

  const badge = domain ? (
    <Badge tone={domain.status === "verified" ? "success" : "warning"}>{domain.status === "verified" ? c.connected : c.waiting}</Badge>
  ) : !available ? (
    <Badge tone="neutral">{c.paidOnly}</Badge>
  ) : undefined;

  return (
    <Section title={c.title} icon="globe" right={badge}>
      <div className="flex flex-col gap-field-stack" data-custom-domain>
        {error && <AlertBanner tone="danger" message={error} />}

        {!domain && !available && (
          <div className="flex flex-col gap-space-5">
            <p className="text-body text-text-muted">{c.upgrade}</p>
            <div>
              <Button variant="secondary" size="sm" href={`/w/${ws.slug}/settings?tab=billing`}>{c.seePlans}</Button>
            </div>
          </div>
        )}

        {!domain && available && !configured && <p className="text-body text-text-muted">{c.notReady}</p>}

        {!domain && available && configured && (
          <>
            <p className="text-body text-text-muted">{c.intro}</p>
            <InputField
              label={c.field}
              dir="ltr"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="guide.yourbrand.com"
              hint={c.hint}
            />
            <div>
              <Button variant="primary" loading={busy} disabled={!value.trim()} onClick={() => void run(() => connectDomain(ws.id, value.trim()))}>
                {c.connect}
              </Button>
            </div>
          </>
        )}

        {domain && (
          <>
            <span dir="ltr" className="font-mono text-body text-text" data-domain-name>{domain.domain}</span>
            {domain.status === "verified" ? (
              <p className="text-body text-text-muted">{c.live}</p>
            ) : (
              <>
                <p className="text-body text-text-muted">{c.addRecords}</p>
                <div className="flex flex-col gap-space-3">
                  {domain.records.map((r) => (
                    <Record key={`${r.type}-${r.name}-${r.value}`} record={r} c={c} />
                  ))}
                </div>
                {domain.checkedAt && (
                  <p className="text-caption text-text-muted">
                    {c.checked(formatRelative(new Date(domain.checkedAt).getTime(), Math.max(now, new Date(domain.checkedAt).getTime()), lang))}
                  </p>
                )}
              </>
            )}
            <div className="flex flex-wrap gap-ctl-row">
              {domain.status === "verified" ? (
                <Button variant="secondary" size="sm" asChild>
                  <a href={`https://${domain.domain}`} target="_blank" rel="noopener noreferrer">{c.open}</a>
                </Button>
              ) : (
                <Button variant="secondary" size="sm" loading={busy} onClick={() => void check()}>{c.checkNow}</Button>
              )}
              <Button variant="danger" size="sm" disabled={busy} onClick={() => void remove(domain.domain)}>{c.remove}</Button>
            </div>
          </>
        )}
      </div>
    </Section>
  );
}
