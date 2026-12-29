import type { FormEvent } from "react";
import { Button, Icon } from "@/components/ui";
import { InputField } from "@/components/ui";
import { slugify } from "@/lib/utils";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";

type ScratchFormProps = {
  /** Shown by the page, above the tabs. */
  title: string;
  description: string;
  name: string;
  onName: (name: string) => void;
  onSubmit: (e: FormEvent) => void;
};

/** A new, empty brand: just its name. */
export function ScratchForm({ name, onName, onSubmit }: ScratchFormProps) {
  const { isAr } = useInterfaceLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <form onSubmit={onSubmit} className="flex flex-col">
      <div className="mb-space-8 flex flex-col gap-space-6">
        <InputField
          // A visible label, not only an aria-label: the heading asks for a
          // brand, but the field itself should say what goes in it.
          label={t("Brand name", "اسم العلامة التجارية")}
          // A client's brand, which is what a studio makes here, not the
          // studio's own name.
          placeholder={t("e.g. Wadi Rum Coffee", "مثال: قهوة وادي رم")}
          dir="auto"
          value={name}
          onChange={(e) => onName(e.target.value)}
        />
        <div className="mk-quiet-fields"><InputField label={t("Link preview", "معاينة الرابط المباشر")} value={`markyos.com/v/${slugify(name || "brand-name")}`} dir="ltr" readOnly tabIndex={-1} inputClassName="font-mono text-caption" /></div>
        <p className="flex items-center gap-space-3 border-y border-hairline py-space-6 text-body text-text-muted">
          <Icon name="language" size={16} />
          {t("Arabic and English are both on for this brand. You can change that later in its settings.", "تُفعّل اللغتان العربية والإنجليزية تلقائيًا لهذه العلامة. يمكنك تعديل ذلك لاحقًا من الإعدادات.")}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-ctl-row">
        <Button wide href="/brands">{t("Cancel", "إلغاء")}</Button>
        <Button type="submit" variant="primary" wide iconEnd={<Icon name="arrow-right" size={16} />} disabled={!name.trim()}>
          {t("Create brand", "إنشاء العلامة")}
        </Button>
      </div>
    </form>
  );
}
