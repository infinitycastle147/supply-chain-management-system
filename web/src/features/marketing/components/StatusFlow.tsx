import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/patterns/status-badge";

/** The real status badges, not an invented chip — so "what this role does" reads as an actual state transition in the app, not marketing copy. */
export function StatusFlow({ statuses }: { statuses: string[] }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      {statuses.map((status, i) => (
        <span key={status} className="flex items-center gap-1.5">
          {i > 0 ? <ArrowRight aria-hidden className="size-3 text-muted-foreground/50" /> : null}
          <StatusBadge status={status} />
        </span>
      ))}
    </div>
  );
}
