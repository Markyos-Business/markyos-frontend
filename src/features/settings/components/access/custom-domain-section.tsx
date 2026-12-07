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
 * the server) moves it through waiting for DNS → issuing certificate → live,
 * or failed after a week without DNS. Studio brands before handoff and
 * Company brands only, one domain per brand. Every decision is the server's.
 */
const COPY = {
  en: {
    title: "Custom domain",
    paidOnly: "Studio and Company",
    upgrade: "Custom domains come with the Studio and Company plans. Your guideline site stays on its Markyos link until then.",
    handedOff: "Custom domains end at handoff. The client can connect one on the Company plan. The guideline site stays on its Markyos link.",
    seePlans: "See plans",
    notReady: "Custom domains are being set up. Your guideline site stays on its Markyos link until then.",
    intro: "Serve the published guideline site on a domain you own, like guide.yourbrand.com.",
    field: "Domain",
    hint: "A subdomain you control works best. You add a DNS record for it next.",
    connect: "Connect domain",
    waiting: "Waiting for DNS",
    issuing: "Issuing certificate",
    connected: "Live",
    failed: "Failed",
    issuingBody: "DNS is set up. The site's security certificate is being issued, which usually takes a few minutes.",
    failedBody: "Remove the domain and connect it again once its DNS is ready.",
    rootWarning: "This is a root domain. A subdomain like brand.yourcompany.com is easier to set up and keeps your main website untouched.",
    cloudflare: "Using Cloudflare? Set these records to “DNS only” (grey cloud), not proxied, or the certificate can't be issued.",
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
    stillIssuing: "DNS is set up. The certificate is still being issued.",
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
    paidOnly: "Studio وCompany",
    upgrade: "النطاق الخاص متاح مع خطتي Studio وCompany. يبقى موقع الدليل على رابطه في ماركيوس حتى ذلك الحين.",
    handedOff: "ينتهي النطاق الخاص عند التسليم. يستطيع العميل ربط نطاق مع خطة Company. يبقى موقع الدليل على رابطه في ماركيوس.",
    seePlans: "عرض الخطط",
    notReady: "يجري إعداد النطاقات الخاصة. يبقى موقع الدليل على رابطه في ماركيوس حتى ذلك الحين.",
    intro: "اعرض موقع الدليل المنشور على نطاق تملكه، مثل guide.yourbrand.com.",
    field: "النطاق",
    hint: "يُفضَّل نطاق فرعي تتحكم فيه. ستضيف له سجل DNS في الخطوة التالية.",
    connect: "ربط النطاق",
    waiting: "بانتظار إعداد DNS",
    issuing: "جارٍ إصدار الشهادة",
    connected: "يعمل",
    failed: "تعذّر",
    issuingBody: "اكتمل إعداد DNS. يجري إصدار شهادة الأمان للموقع، ويستغرق ذلك عادةً بضع دقائق.",
    failedBody: "أزِل النطاق واربطه من جديد بعد تجهيز إعدادات DNS.",
    rootWarning: "هذا نطاق رئيسي. النطاق الفرعي مثل brand.yourcompany.com أسهل في الإعداد ولا يمسّ موقعك الرئيسي.",
    cloudflare: "تستخدم Cloudflare؟ اضبط هذه السجلات على «DNS only» (السحابة الرمادية) لا على الوكيل، وإلا تعذّر إصدار الشهادة.",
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
    stillIssuing: "اكتمل إعداد DNS، وما زالت الشهادة قيد الإصدار.",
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
  const { domain, available, reason, configured } = state.data;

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
      const status = next.domain?.status;
      showToast(
        status === "verified" ? c.verifiedNow : status === "issuing" ? c.stillIssuing : c.stillWaiting,
        status === "verified" ? "success" : "default",
      );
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

  const STATUS = {
    pending: { tone: "warning", label: c.waiting },
    issuing: { tone: "info", label: c.issuing },
    verified: { tone: "success", label: c.connected },
    failed: { tone: "danger", label: c.failed },
  } as const;
  // A root domain gets an A record; a subdomain a CNAME.
  const isRoot = !!domain?.records.some((r) => r.type === "A");

  const badge = domain ? (
    <Badge tone={STATUS[domain.status].tone}>{STATUS[domain.status].label}</Badge>
  ) : !available ? (
    <Badge tone="neutral">{c.paidOnly}</Badge>
  ) : undefined;

  return (
    <Section title={c.title} icon="globe" right={badge}>
      <div className="flex flex-col gap-field-stack" data-custom-domain>
        {error && <AlertBanner tone="danger" message={error} />}

        {!domain && !available && reason === "handed_off" && <p className="text-body text-text-muted">{c.handedOff}</p>}

        {!domain && !available && reason !== "handed_off" && (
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
            {domain.status === "verified" && <p className="text-body text-text-muted">{c.live}</p>}
            {domain.status === "issuing" && <p className="text-body text-text-muted">{c.issuingBody}</p>}
            {domain.status === "failed" && <AlertBanner tone="danger" title={domain.error || undefined} message={c.failedBody} />}
            {domain.status === "pending" && (
              <>
                {isRoot && <AlertBanner tone="warning" message={c.rootWarning} />}
                <p className="text-body text-text-muted">{c.addRecords}</p>
                <div className="flex flex-col gap-space-3">
                  {domain.records.map((r) => (
                    <Record key={`${r.type}-${r.name}-${r.value}`} record={r} c={c} />
                  ))}
                </div>
                <p className="text-caption text-text-muted">{c.cloudflare}</p>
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
              ) : domain.status !== "failed" ? (
                <Button variant="secondary" size="sm" loading={busy} onClick={() => void check()}>{c.checkNow}</Button>
              ) : null}
              <Button variant="danger" size="sm" disabled={busy} onClick={() => void remove(domain.domain)}>{c.remove}</Button>
            </div>
          </>
        )}
      </div>
    </Section>
  );
}
