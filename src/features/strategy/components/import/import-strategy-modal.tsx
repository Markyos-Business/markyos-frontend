"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { Button, Icon, Modal, Select, useToast } from "@/components/ui";
import { api, API_ENABLED, ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { extractDocument, parseStrategyDocument } from "@/lib/docParse";
import { uid } from "@/lib/utils";
import type { Workspace } from "@/types";
import { partlyUnreadable, readFailure, unreadablePdf, UNREADABLE_NOTE, UNREADABLE_STOP } from "../../import/read-errors";
import { alreadyThere, applyPlaces, firstPlace, itemsOf, MAX_SECTIONS, piecesOf, placedCount, placeOptions, planPlaces, type Piece, type Place, type PlaceList } from "../../import/places";
import { applyProposal, fieldName, fromParsed, GROUP_LABEL, placeIn, readStrategy, rowsOf, type ReviewGroup, type StrategyProposal } from "../../import/proposal";

/**
 * Where the document comes from: a file picked here, a file attached to a
 * Nabeeh chat (read on the server by its id), or a proposal already read,
 * such as an AI Connector draft or Nabeeh's interview.
 */
export type StrategySource =
  | { kind: "file"; /** Already chosen: read as the dialog opens. */ file?: File }
  | { kind: "attachment"; attachmentId: string; fileName: string }
  | { kind: "proposal"; proposal: StrategyProposal; fileName: string }
  /** What Nabeeh wrote from its interview: a draft, not a file's words. */
  | { kind: "interview"; proposal: StrategyProposal };

type Step = "pick" | "reading" | "review" | "saving";

/**
 * Where a failure happened (ticket 15 Dec 2026): reading the file, the
 * person's access (role, plan, monthly limit), or saving to the brand.
 */
type Stage = "read" | "access" | "save";
const ACCESS = new Set(["forbidden", "read_only", "company_paid", "plan_required", "limit_reached", "trial"]);

function stageOf(e: unknown): Stage {
  if (!(e instanceof ApiError)) return "read";
  const code = (e.data as { code?: string } | null)?.code ?? "";
  if (e.status === 401 || e.status === 402 || e.status === 403 || ACCESS.has(code)) return "access";
  return "read";
}

/** One value the brand must hold once the chosen rows are saved, to check the save on the server. */
function savedMarker(p: StrategyProposal, chosen: Set<string>): ((s: Record<string, unknown>) => boolean) | null {
  for (const id of chosen) {
    const [group, a, b] = id.split(".");
    if (group === "texts") {
      const value = p.texts[a as keyof StrategyProposal["texts"]]?.[b as "en" | "ar"];
      const key = b === "ar" ? `${a}Ar` : a;
      if (value) return (s) => s[key] === value;
    }
  }
  for (const id of chosen) {
    const [group, index] = id.split(".");
    const item = (p as unknown as Record<string, Record<string, string>[]>)[group]?.[Number(index)];
    if (!item || group === "texts") continue;
    const name = [item.title, item.titleAr, item.name, item.nameAr, item.text, item.textAr, item.trait, item.traitAr, item.say, item.sayAr].find(Boolean);
    if (name) return (s) => JSON.stringify(s[group] ?? []).includes(JSON.stringify(name).slice(1, -1));
  }
  return null;
}

const GROUP_ORDER: ReviewGroup[] = ["texts", "coreValues", "personas", "competitors", "objectives", "positioningOptions", "voiceTraits", "keyTerms"];

/** Server refusals that mean "read by headings only" rather than "failed". */
const FALLBACK = new Set(["limit_reached", "not_configured", "disabled", "plan_required", "company_paid"]);

/** What starts ticked: everything but a text that would replace one already written (approved by ticking it). */
const firstChoice = (p: StrategyProposal, isAr: boolean, ws: Workspace) => new Set(rowsOf(p, isAr, ws.strategy).filter((r) => !r.replaces).map((r) => r.id));
const firstPlaces = (p: StrategyProposal, ws: Workspace) => Object.fromEntries(piecesOf(p).map((x) => [x.id, firstPlace(x, ws.strategy)]));

/**
 * Fill Strategy from a document (14 Dec 2026). The server's reader places
 * the document's own words in every Strategy field, in their language, and
 * makes a section of each part no field takes (28 Dec 2026); the person ticks
 * what to add and says where anything still left goes. Without the reader (no plan, limit used) the
 * browser's heading matcher fills what it recognises, and says so.
 */
export function ImportStrategyModal({ ws, onClose, onApplied, source = { kind: "file" } }: { ws: Workspace; onClose: () => void; /** After what was chosen is saved, before it closes. */ onApplied?: () => void | Promise<void>; source?: StrategySource }) {
  const actions = useAppActions();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const isAr = actions.uiLang(ws) === "ar";
  const t = (en: string, ar: string) => (isAr ? ar : en);

  /** Read already: straight to the review. */
  const given = "proposal" in source ? source.proposal : null;
  const interview = source.kind === "interview";

  const [step, setStep] = useState<Step>(source.kind === "file" ? (source.file ? "reading" : "pick") : source.kind === "attachment" ? "reading" : "review");
  const [fileName, setFileName] = useState(source.kind === "file" ? (source.file?.name ?? "") : source.kind === "interview" ? "" : source.fileName);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [proposal, setProposal] = useState<StrategyProposal | null>(given);
  const rows = useMemo(() => (proposal ? rowsOf(proposal, isAr, ws.strategy) : []), [proposal, isAr, ws.strategy]);
  const [chosen, setChosen] = useState<Set<string>>(() => (given ? firstChoice(given, isAr, ws) : new Set()));
  const pieces = useMemo(() => (proposal ? piecesOf(proposal) : []), [proposal]);
  const [places, setPlaces] = useState<Record<string, Place>>(() => (given ? firstPlaces(given, ws) : {}));
  /** Parts whose new section stays with the team, off the guideline site. */
  const [internal, setInternal] = useState<ReadonlySet<string>>(new Set());
  const [applying, setApplying] = useState(false);

  const stageLabel = (stage: Stage) =>
    ({ read: t("Reading the file: ", "قراءة الملف: "), access: t("Access: ", "الصلاحية: "), save: t("Saving: ", "الحفظ: ") })[stage];

  const show = (p: StrategyProposal) => {
    setProposal(p);
    setChosen(firstChoice(p, isAr, ws));
    setPlaces(firstPlaces(p, ws));
    setInternal(new Set());
    setStep("review");
  };

  // A Nabeeh chat's file is read as soon as the dialog opens.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (source.kind === "file" && source.file) void handleFile(source.file);
    if (source.kind !== "attachment") return;
    readStrategy(ws.id, { attachmentId: source.attachmentId })
      .then(({ proposal: p }) => show(p))
      .catch((e) => {
        const stage = stageOf(e);
        setError(stageLabel(stage) + (stage === "read" ? readFailure(e, isAr ? "ar" : "en") : errorText(e, isAr ? "ar" : "en", { en: "Couldn't read that file.", ar: "تعذّرت قراءة الملف." })));
        setStep("review");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFile(file: File) {
    const lang = isAr ? "ar" : "en";
    setError(null);
    setNote(null);
    setFileName(file.name);
    setStep("reading");
    let text: string;
    let unreadable: number;
    try {
      ({ text, unreadable } = await extractDocument(file));
    } catch (e) {
      setError(stageLabel("read") + readFailure(e, lang));
      setStep("pick");
      return;
    }
    if (unreadable > UNREADABLE_STOP) {
      setError(stageLabel("read") + unreadablePdf(lang));
      setStep("pick");
      return;
    }
    const partly = unreadable > UNREADABLE_NOTE ? partlyUnreadable(lang) : null;
    try {
      setNote(partly);
      show((await readStrategy(ws.id, { text, name: file.name })).proposal);
    } catch (e) {
      const code = e instanceof ApiError ? (e.data as { code?: string } | null)?.code : undefined;
      if (e instanceof ApiError && (e.status >= 500 || (code && FALLBACK.has(code)) || e.status === 402)) {
        // Without the reader, the headings it can recognise still fill.
        setNote(
          [
            t(
              "Nabeeh couldn't read this file now, so only sections with recognised headings were found.",
              "تعذّر على نبيه قراءة الملف الآن، فوُجدت الأقسام ذات العناوين المعروفة فقط.",
            ),
            partly,
          ]
            .filter(Boolean)
            .join(" "),
        );
        show(fromParsed(parseStrategyDocument(text)));
        return;
      }
      setError(stageLabel(stageOf(e)) + (stageOf(e) === "read" ? readFailure(e, lang) : errorText(e, lang, { en: "Couldn't read that file.", ar: "تعذّرت قراءة الملف." })));
      setStep("pick");
    }
  }

  async function apply() {
    if (!proposal) return;
    setApplying(true);
    const fields = applyProposal(proposal, chosen, ws.id, ws.strategy, actions, uid);
    const placedParts = placedCount(pieces, places);
    const holdsPlaces = placedParts ? applyPlaces(plan, ws.id, actions, ws.strategy) : null;
    const added = fields + placedParts;
    if (added === 0) {
      setApplying(false);
      showToast(t("Nothing selected to add.", "لم تحدد شيئًا لإضافته."), "danger");
      return;
    }
    // Saved on the server, in this brand, before it says so.
    const marker = holdsPlaces ?? savedMarker(proposal, chosen);
    if (API_ENABLED && marker) {
      setStep("saving");
      let saved = false;
      for (let i = 0; i < 15 && !saved; i++) {
        await new Promise((r) => setTimeout(r, i === 0 ? 600 : 1000));
        try {
          const brand = await api<{ data: { strategy?: Record<string, unknown> } }>(`/brands/${encodeURIComponent(ws.id)}/`);
          saved = marker(brand.data.strategy ?? {});
        } catch {
          // Offline or refused: keep trying for a moment.
        }
      }
      if (!saved) {
        setApplying(false);
        setStep("review");
        setError(
          `${t("Saving", "الحفظ")}: ${t(
            `The fields were added here but aren't saved to ${ws.name} yet. Keep this page open while it reconnects, or check that you can still edit this brand.`,
            `أُضيفت الحقول هنا لكنها لم تُحفظ في ${ws.name} بعد. أبقِ الصفحة مفتوحة حتى يعود الاتصال، أو تأكّد أنك ما زلت تستطيع تعديل هذا البراند.`,
          )}`,
        );
        return;
      }
    }
    await onApplied?.();
    showToast(
      interview
        ? t(`Added ${added} to ${ws.name}'s Strategy.`, `أُضيف ${added} إلى استراتيجية ${ws.name}.`)
        : t(`Added ${added} to ${ws.name}'s Strategy from ${fileName}.`, `أُضيف ${added} إلى استراتيجية ${ws.name} من ${fileName}.`),
      "success",
    );
    onClose();
  }

  const toggle = (id: string, on: boolean) =>
    setChosen((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  /** The text fields the ticked rows set in this same save: what a part sent to one goes after. */
  const replaced = Object.fromEntries(rows.filter((r) => r.group === "texts" && chosen.has(r.id)).map((r) => [r.id.split(".")[1] + (r.id.endsWith(".ar") ? "Ar" : ""), r.preview]));
  const plan = planPlaces(pieces, places, ws.strategy, replaced, internal);
  const problem =
    plan.problem?.kind === "sections"
      ? t(
          `A Strategy holds up to ${MAX_SECTIONS} sections of its own. Leave out ${plan.problem.over}, or put them in a section you have.`,
          `تتّسع الاستراتيجية لـ${MAX_SECTIONS} قسمًا مضافًا كحد أقصى. استبعد ${plan.problem.over}، أو ضعها في قسم موجود.`,
        )
      : plan.problem
        ? t(`“${plan.problem.title}” would be too long. Put some of it in another section.`, `سيصبح «${plan.problem.title}» أطول من المسموح. ضع جزءًا منه في قسم آخر.`)
        : null;
  const sections = pieces.filter((p) => p.proposed);
  const left = pieces.filter((p) => !p.proposed);
  const options = placeOptions(ws.strategy, isAr);
  const setPlace = (id: string, place: Place) => setPlaces((prev) => ({ ...prev, [id]: place }));
  const whereTo = (piece: Piece) => {
    const place = places[piece.id] ?? "";
    const [kind, ref] = [place.split(".")[0], place.slice(place.indexOf(".") + 1)];
    const key = piece.lang === "ar" ? `${ref}Ar` : ref;
    const written = kind === "section" || (kind === "text" && Boolean((ws.strategy as unknown as Record<string, string | undefined>)[key]?.trim() || replaced[key]));
    const items = kind === "list" ? itemsOf(piece, ref as PlaceList).map((x) => x.name) : [];
    const goes = items.length
      ? `${t("Adds", "يضيف")}: ${items.join(isAr ? "، " : ", ")}`
      : written
        ? t("Goes after what is written there now.", "يُضاف بعد المكتوب هناك الآن.")
        : undefined;
    return (
      <div className="flex flex-col gap-space-3">
        <Select
          className="w-full sm:max-w-xs"
          aria-label={t(`Where to put: ${piece.title || piece.text.slice(0, 40)}`, `أين يوضع: ${piece.title || piece.text.slice(0, 40)}`)}
          placeholder={t("Choose where to put it", "اختر مكانه")}
          options={!piece.proposed && place ? [...options, { value: "none", label: t("Leave it out", "لا تضفه") }] : options}
          value={place}
          hint={goes}
          onValueChange={(v) => setPlace(piece.id, v)}
        />
        {place === "new" && (
          <label className="flex cursor-pointer items-start gap-ctl-icon text-caption text-text-muted">
            <input
              type="checkbox"
              checked={internal.has(piece.id)}
              onChange={(e) =>
                setInternal((prev) => {
                  const next = new Set(prev);
                  if (e.target.checked) next.add(piece.id);
                  else next.delete(piece.id);
                  return next;
                })
              }
            />
            {t("Internal: keep it off the guideline site", "داخلي: لا يظهر في موقع الدليل")}
          </label>
        )}
      </div>
    );
  };

  const selected = rows.filter((r) => chosen.has(r.id)).length + placedCount(pieces, places);
  const footer =
    step === "review" && rows.length + pieces.length > 0 ? (
      <div className="flex flex-wrap items-center justify-end gap-ctl-row">
        {problem && (
          <p role="alert" className="me-auto min-w-0 text-caption text-danger">
            {problem}
          </p>
        )}
        <Button variant="ghost" onClick={onClose}>
          {t("Cancel", "إلغاء")}
        </Button>
        <Button onClick={apply} loading={applying} disabled={selected === 0 || Boolean(problem)}>
          {t(`Add ${selected} to Strategy`, `أضف ${selected} إلى الاستراتيجية`)}
        </Button>
      </div>
    ) : undefined;

  return (
    <Modal
      size="md"
      onClose={onClose}
      title={interview ? t("Review what Nabeeh wrote", "راجع ما كتبه نبيه") : t("Fill Strategy from a file", "املأ الاستراتيجية من ملف")}
      description={interview ? t("Written from your answers. Choose what to add; you can edit it all in the Strategy.", "كُتبت من إجاباتك. اختر ما تضيفه، ويمكنك تعديلها كلها في الاستراتيجية.") : t(
        "Nabeeh places the document's own words in the Strategy fields, and makes a section of what no field takes. Review them and choose what to add.",
        "يضع نبيه كلمات المستند نفسها في حقول الاستراتيجية، ويجعل ما لا يناسب أي حقل قسمًا مستقلًا. راجعها واختر ما تضيفه.",
      )}
      footer={footer}
    >
      {step === "pick" && (
        <div className="flex flex-col gap-3" data-strategy-import>
          <p className="text-body text-text-muted">
            {t(
              "A .docx, .pdf, .md or .txt file in Arabic, English or both. Reading it uses one Nabeeh message.",
              "ملف .docx أو .pdf أو .md أو .txt بالعربية أو الإنجليزية أو كلتيهما. قراءته تستخدم رسالة واحدة من نبيه.",
            )}
          </p>
          {error && <p className="rounded-card bg-danger-soft px-space-5 py-space-4 text-body text-danger">{error}</p>}
          <input
            ref={inputRef}
            type="file"
            accept=".docx,.pdf,.md,.txt,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            aria-label={t("Choose a file", "اختر ملفًا")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) handleFile(file);
            }}
          />
          <button /* button-audit-ignore: a dashed drop zone for choosing the file */
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-hairline-strong py-10"
          >
            <Icon name="file-alt" size={22} className="text-text-muted" />
            <span className="text-body font-semibold">{t("Choose a .docx, .pdf, .md or .txt file", "اختر ملفًا")}</span>
          </button>
        </div>
      )}

      {step === "saving" && (
        <div className="flex flex-col items-center justify-center gap-3 py-12" data-strategy-saving>
          <Icon name="circle-notch" size={22} className="animate-spin text-accent" />
          <span className="text-body text-text-muted">{t(`Saving to ${ws.name}…`, `جارٍ الحفظ في ${ws.name}…`)}</span>
        </div>
      )}

      {step === "reading" && (
        <div className="flex flex-col items-center justify-center gap-3 py-12" data-strategy-reading>
          <Icon name="circle-notch" size={22} className="animate-spin text-accent" />
          <span className="text-body text-text-muted">{t(`Nabeeh is reading ${fileName}…`, `يقرأ نبيه ${fileName}…`)}</span>
        </div>
      )}

      {step === "review" && (
        <div className="flex flex-col gap-space-5" data-strategy-review>
          {error && <p className="rounded-card bg-danger-soft px-space-5 py-space-4 text-body text-danger">{error}</p>}
          {note && <p className="rounded-card bg-surface-2 px-space-5 py-space-4 text-body text-text-muted">{note}</p>}
          {!error && rows.length + pieces.length === 0 && (
            <p className="rounded-card bg-surface-2 px-space-5 py-space-4 text-body text-text-muted">
              {t(`Nothing in ${fileName} fits the Strategy fields.`, `لا شيء في ${fileName} يناسب حقول الاستراتيجية.`)}
            </p>
          )}
          {GROUP_ORDER.map((group) => {
            const inGroup = rows.filter((r) => r.group === group);
            if (!inGroup.length) return null;
            return (
              <section key={group} className="flex flex-col gap-space-3">
                <h3 className="text-label text-text-muted">{t(GROUP_LABEL[group].en, GROUP_LABEL[group].ar)}</h3>
                {inGroup.map((r) => (
                  <label key={r.id} className="flex cursor-pointer items-start gap-ctl-icon rounded-card bg-surface-2 p-space-5" data-review-row={r.id}>
                    <input type="checkbox" className="mt-1" checked={chosen.has(r.id)} onChange={(e) => toggle(r.id, e.target.checked)} />
                    <span className="flex min-w-0 flex-1 flex-col gap-space-1">
                      <bdi dir="auto" className="text-body font-semibold text-text">
                        {r.label}
                      </bdi>
                      {r.preview && (
                        <bdi dir="auto" className="whitespace-pre-line text-body text-text-muted">
                          {r.preview}
                        </bdi>
                      )}
                      {r.replaces && (
                        <span className="flex flex-col gap-space-1 text-caption" data-review-replaces>
                          <span className="text-warning">
                            {chosen.has(r.id)
                              ? t("Replaces the text written there now:", "يستبدل النص المكتوب هناك الآن:")
                              : t("This field already has text. Tick to replace it:", "في هذا الحقل نص. حدّده ليحلّ محلّه:")}
                          </span>
                          <bdi dir="auto" className="whitespace-pre-line text-text-muted">
                            {r.now}
                          </bdi>
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </section>
            );
          })}
          {sections.length > 0 && (
            <section className="flex flex-col gap-space-3" data-strategy-sections>
              <h3 className="text-label text-text-muted">{t(GROUP_LABEL.customSections.en, GROUP_LABEL.customSections.ar)}</h3>
              <p className="text-caption text-text-muted">
                {t(
                  "No built-in field takes these, so each becomes a section. Sections also appear on the guideline site and in print: mark what should stay with your team as internal.",
                  "لا يناسب هذه أيُّ حقل أساسي، فيصير كلٌّ منها قسمًا. تظهر الأقسام أيضًا في موقع الدليل وفي النسخة المطبوعة، فحدّد «داخلي» لما ينبغي أن يبقى بين فريقك.",
                )}
              </p>
              {sections.map((piece) => {
                const on = placedCount([piece], places) > 0;
                return (
                  <div key={piece.id} className="flex flex-col gap-space-4 rounded-card bg-surface-2 p-space-5" data-review-row={piece.id}>
                    <label className="flex cursor-pointer items-start gap-ctl-icon">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={on}
                        onChange={(e) => {
                          const first = firstPlace(piece, ws.strategy);
                          setPlace(piece.id, !e.target.checked ? "none" : first === "none" ? "new" : first);
                        }}
                      />
                      <span className="flex min-w-0 flex-1 flex-col gap-space-1">
                        <bdi dir="auto" className="text-body font-semibold text-text">
                          {piece.title}
                        </bdi>
                        <bdi dir="auto" className="whitespace-pre-line text-body text-text-muted">
                          {piece.text}
                        </bdi>
                        {!on && alreadyThere(piece, ws.strategy) && (
                          <span className="text-caption text-text-muted">{t("Your section of this name already has this text.", "قسمك بهذا الاسم يحوي هذا النص.")}</span>
                        )}
                      </span>
                    </label>
                    {on && <div className="ps-space-8">{whereTo(piece)}</div>}
                  </div>
                );
              })}
            </section>
          )}
          {proposal && (proposal.missing?.length ?? 0) > 0 && rows.length > 0 && (
            <section className="flex flex-col gap-space-3" data-strategy-missing>
              <h3 className="text-label text-text-muted">{t("Not in the file, left empty", "غير موجود في الملف، يبقى فارغًا")}</h3>
              <p className="text-body text-text-muted">{proposal.missing!.map((k) => fieldName(k, isAr)).join(isAr ? "، " : ", ")}</p>
            </section>
          )}
          {proposal && (proposal.notPlaced?.length ?? 0) > 0 && (
            <section className="flex flex-col gap-space-3" data-strategy-not-placed>
              <h3 className="text-label text-text-muted">
                {t(`Parts of the file not placed (${proposal.notPlacedCount ?? proposal.notPlaced!.length})`, `أجزاء من الملف لم تُوضع (${proposal.notPlacedCount ?? proposal.notPlaced!.length})`)}
              </h3>
              <p className="text-caption text-text-muted">
                {t(
                  "Choose where each part that matters goes. A part with no place chosen isn't added.",
                  "اختر مكان كل جزء يهمّك. ما لا تختار له مكانًا لا يُضاف.",
                )}
              </p>
              <ul className="flex flex-col gap-space-2">
                {left.map((piece) => (
                  <li key={piece.id} className="flex flex-col gap-space-4 rounded-card bg-surface-2 p-space-5" data-review-row={piece.id}>
                    <div className="flex flex-col gap-space-1">
                      <span className="text-caption text-text-muted">{placeIn(piece.at ?? 0, isAr)}</span>
                      {piece.title && (
                        <bdi dir="auto" className="text-body font-semibold text-text">
                          {piece.title}
                        </bdi>
                      )}
                      <bdi dir="auto" className="min-w-0 whitespace-pre-line text-body text-text-muted">
                        {piece.text}
                      </bdi>
                    </div>
                    {whereTo(piece)}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {proposal && (proposal.dropped ?? 0) > 0 && (
            <p className="text-caption text-text-muted" data-strategy-dropped>
              {t(
                `${proposal.dropped} item(s) were left out because their text wasn't the file's own words.`,
                `استُبعد ${proposal.dropped} لأن نصّه لم يكن من كلمات الملف نفسه.`,
              )}
            </p>
          )}
          {proposal && proposal.unplaced.length > 0 && (
            <section className="flex flex-col gap-space-3">
              <h3 className="text-label text-text-muted">{t("Also in the file, not placed", "في الملف أيضًا ولم يُوضع")}</h3>
              <div className="flex flex-wrap gap-space-2">
                {proposal.unplaced.map((u) => (
                  <bdi key={u} dir="auto" className="rounded-md bg-surface-2 px-space-3 py-space-2 text-caption text-text-muted">
                    {u}
                  </bdi>
                ))}
              </div>
            </section>
          )}
          {source.kind === "file" && (
            <Button variant="secondary" size="sm" className="self-start" onClick={() => setStep("pick")}>
              {t("Choose another file", "اختر ملفًا آخر")}
            </Button>
          )}
        </div>
      )}
    </Modal>
  );
}
