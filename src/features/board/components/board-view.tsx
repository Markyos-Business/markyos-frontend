"use client";

import Link from "next/link";
import type { BoardState } from "../hooks/use-board-page";
import { BoardColumn } from "./board-column";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { PageContainer } from "@/features/shell";
import { Button, Icon, Stagger, PageHeader } from "@/components/ui";

/** The intro, and the six stage columns (or the way to make a first brand). */
export function BoardView({ board }: { board: BoardState }) {
  const { columns, empty, ...handlers } = board;
  const { isAr } = useInterfaceLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <PageContainer spaced>
      <PageHeader
        title={t("Brand board", "لوحة متابعة البراندات")}
        description={t("Follow each brand from discovery to publishing, across the six columns.", "تتبّع تقدّم كل براند من الاكتشاف حتى النشر عبر الأعمدة الستة.")}
        actions={<Button variant="primary" wide href="/brands/new" icon={<Icon name="plus" size={16} />}>{t("New brand", "براند جديد")}</Button>}
      />

      {empty ? (
        <p className="text-body text-text-muted">
          {t("No brands yet.", "لا توجد براندات بعد.")}{" "}
          <Link href="/brands/new" className="text-accent-text">
            {t("Start one", "ابدأ واحدة")}
          </Link>
          .
        </p>
      ) : (
        // Six columns once there is room for them; fewer to a row before that (Stitch b10).
        <Stagger className="grid grid-cols-1 items-start gap-space-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {columns.map((column) => (
            <BoardColumn key={column.stage.key} {...column} {...handlers} />
          ))}
        </Stagger>
      )}
    </PageContainer>
  );
}
