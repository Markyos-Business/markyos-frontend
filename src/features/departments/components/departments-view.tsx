import { PageHeader } from "@/components/ui";
import { DepartmentDocument } from "@/features/guideline-site";
import type { DepartmentsPageState } from "../hooks/use-departments-page";
import { DepartmentGrid } from "./department-grid";
import { DepartmentPanel } from "./panel/department-panel";

/** Every department as a card, or the open one, edited or read. */
export function DepartmentsView({ ws, isAr, departments, active, mode, onAdd, onOpen }: DepartmentsPageState["view"]) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column-wide pb-24 pt-space-8">
      {!active ? (
        <DepartmentGrid departments={departments} isAr={isAr} onOpen={onOpen} onAdd={onAdd} />
      ) : mode === "read" ? (
        <article className="flex flex-col gap-7">
          <PageHeader
            eyebrow={<><bdi>{ws.name}</bdi>{isAr ? " · تعليمات القسم" : " · department instructions"}</>}
            title={active.name}
          />
          <DepartmentDocument ws={ws} view={active} isAr={isAr} />
        </article>
      ) : (
        <DepartmentPanel key={active.id} ws={ws} viewId={active.id} />
      )}
    </div>
  );
}
