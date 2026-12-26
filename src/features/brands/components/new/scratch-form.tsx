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
          label={t("Brand name", "اسم العلامة")}
          // A client's brand, which is what a studio makes here, not the
          // studio's own name.
          placeholder={t("Wadi Rum Coffee", "قهوة وادي رم")}
          dir="auto"
          value={name}
          onChange={(e) => onName(e.target.value)}
        />
        <InputField label={t("Link preview", "معاينة الرابط")} value={`markyos.com/${slugify(name || "your-brand")}`} dir="ltr" readOnly tabIndex={-1} inputClassName="font-mono" />
        <p className="flex items-center gap-space-3 border-y border-hairline py-space-5 text-body text-text-muted">
          <Icon name="language" size={18} />
          {t("Arabic and English are both on by default.", "العربية والإنجليزية مفعّلتان افتراضيًا.")}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-ctl-row">
        <Button href="/brands">{t("Cancel", "إلغاء")}</Button>
        <Button type="submit" variant="primary" disabled={!name.trim()}>
          {t("Create brand", "إنشاء العلامة")}
        </Button>
      </div>
    </form>
  );
}
