import type { ReactNode } from "react";
import { TrendChip, type TrendDirection } from "../badge/trend-chip";
import { Skeleton } from "../skeleton";

type StatCardProps = {
  label: string;
  /** Already formatted: "1,284", "SAR 84,500". */
  value: ReactNode;
  /** Under the value, beside the trend: "vs last month". */
  footnote?: string;
  trend?: { direction: TrendDirection; value: string; label?: string };
  /** Placeholders in place of the value and footer. Default false. */
  loading?: boolean;
  className?: string;
};

/**
 * One number on the canvas grey with a hairline (Stitch f1): the label over a
 * bold value, and a footnote with its trend underneath.
 */
const StatCard = ({ label, value, footnote, trend, loading = false, className = "" }: StatCardProps) => (
  <div className={`flex flex-col gap-space-2 rounded-card border border-hairline bg-canvas p-space-6 ${className}`}>
    <div className="flex flex-col gap-space-2">
      <span className="text-ui text-text-muted">{label}</span>
      {loading ? <Skeleton className="h-8 w-24 rounded-lg" /> : <span className="text-h2 font-bold tabular-nums text-text">{value}</span>}
    </div>
    {(footnote || trend) && (
      <div className="flex items-center justify-between gap-space-3">
        {loading ? (
          <Skeleton className="h-4 w-20 rounded-lg" />
        ) : (
          <>
            <span className="truncate text-caption text-text-muted">{footnote}</span>
            {trend && <TrendChip direction={trend.direction} value={trend.value} label={trend.label} />}
          </>
        )}
      </div>
    )}
  </div>
);

export { StatCard };
export type { StatCardProps };
