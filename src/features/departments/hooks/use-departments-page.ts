"use client";

import { useState } from "react";
import { useUrlTab } from "@/hooks/useUrlTab";
import { useAppActions } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { useDialog } from "@/components/ui";
import type { TopBarTab } from "@/features/shell";
import { PAGE_SECTION, type DepartmentMode } from "../constants";

/** The key of the tab that lists every department. */
const ALL = "all";

/** The departments page: which department is open, edit or read, and adding one. */
export function useDepartmentsPage(slug: string) {
  const { addDepartmentView } = useAppActions();
  const { prompt } = useDialog();
  const page = useBrandPage(slug);
  const sorted = page ? [...page.workspace.departmentViews].sort((a, b) => a.createdAt - b.createdAt) : [];
  // `?tab=<department id>`: a link opens that department, and Back returns to the list.
  const [activeId, setActiveId] = useUrlTab([ALL, ...sorted.map((d) => d.id)], ALL);
  const [mode, setMode] = useState<DepartmentMode>("edit");
  if (!page) return null;
  const { workspace: ws, isAr } = page;
  const active = sorted.find((d) => d.id === activeId);

  async function add() {
    const name = await prompt({
      title: isAr ? "قسم جديد" : "New department",
      label: isAr ? "اسم القسم" : "Department name",
      placeholder: isAr ? "المبيعات" : "Sales",
      hint: isAr ? "القسم يحصل على صفحة إرشادات خاصة به." : "Each department gets its own guideline page.",
      confirmLabel: isAr ? "إنشاء" : "Create",
      isAr,
    });
    if (!name) return;
    const id = addDepartmentView(ws.id, name);
    if (id) setActiveId(id);
  }

  const tabs: TopBarTab[] = sorted.length === 0 ? [] : [{ key: ALL, label: "All departments", arLabel: "كل الأقسام", active: !active, onSelect: () => setActiveId(ALL) }, ...sorted.map((d) => ({
    key: d.id,
    label: d.name,
    arLabel: d.name,
    active: active?.id === d.id,
    onSelect: () => setActiveId(d.id),
  }))];

  const onAdd = () => void add();
  return {
    shell: { workspace: ws, section: PAGE_SECTION.en, arSection: PAGE_SECTION.ar,
      intro: { en: "The guidance each department needs from the brand, on a page of its own.", ar: "ما يحتاجه كل قسم من إرشادات البراند، في صفحة خاصة به." }, tabs, width: "full" as const },
    onAdd,
    actions: active ? { ws, isAr, departmentId: active.id, mode, onMode: setMode } : null,
    view: { ws, isAr, departments: sorted, active, mode, onAdd, onOpen: setActiveId },
  };
}

export type DepartmentsPageState = NonNullable<ReturnType<typeof useDepartmentsPage>>;
