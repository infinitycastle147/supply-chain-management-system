import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/patterns/status-badge";
import { statusRail } from "@/lib/status-colors";

interface OrderSummaryCardProps {
  id: string;
  status: string;
  lines: { label: string; value: ReactNode }[];
  onClick: () => void;
}

// The card renderer OrderStatusList's `renderCard` prop expects — one shared
// shape for WManager's Pending/In-transit/Completed/Cancelled, Supplier's
// mirrored buckets, and Delivery Man's Pending/Completed/Returns, so the
// "same pattern, different data" screens the old app hand-rolled per role
// (in Semantic UI or MUI) render identically here.
export function OrderSummaryCard({ id, status, lines, onClick }: OrderSummaryCardProps) {
  return (
    <Card
      size="sm"
      rail={statusRail(status)}
      interactive
      onClick={onClick}
      className="flex-row items-center justify-between gap-4 py-3"
    >
      <div className="min-w-0 flex-1 px-(--card-spacing)">
        <div className="flex items-center gap-2.5">
          <span className="code text-[0.8125rem] font-medium text-foreground">{id}</span>
          <StatusBadge status={status} />
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
          {lines.map((line) => (
            <p key={line.label} className="text-xs text-muted-foreground">
              <span className="text-muted-foreground/70">{line.label}: </span>
              <span className="numeric text-foreground">{line.value}</span>
            </p>
          ))}
        </div>
      </div>
    </Card>
  );
}
