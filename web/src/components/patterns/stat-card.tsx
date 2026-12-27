import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  /** Currency symbol or unit, set smaller than the figure so the number leads. */
  unit?: string;
  /** One short line of context under the figure. Optional — omit it rather than pad it. */
  hint?: string;
  icon?: LucideIcon;
  isLoading?: boolean;
  /** Rail color class. Use sparingly — a rail on every tile means nothing. */
  rail?: string;
  className?: string;
}

/**
 * The figure does the work here, so the type carries it: Archivo at 2.25rem
 * with tabular lining figures, and the unit dropped to a muted 60% so
 * "₹647.60" reads as an amount rather than a string of characters.
 *
 * The stock template puts a floating grey icon in the top-right corner; this
 * one inlines it next to the label at label size, where it aids scanning
 * instead of decorating a corner.
 */
export function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  isLoading,
  rail,
  className,
}: StatCardProps) {
  return (
    <Card size="sm" rail={rail} className={cn("gap-0", className)}>
      <div className="flex items-center gap-1.5 px-(--card-spacing)">
        {Icon ? <Icon aria-hidden className="size-3.5 text-muted-foreground" /> : null}
        <p className="field-label text-muted-foreground">{label}</p>
      </div>

      <div className="mt-3 px-(--card-spacing)">
        {isLoading ? (
          <Skeleton className="h-9 w-28" />
        ) : (
          <p className="numeric font-heading flex items-baseline gap-1 text-[2.25rem] leading-none font-semibold tracking-[-0.03em] text-foreground">
            {unit ? (
              <span className="text-[0.6em] font-medium text-muted-foreground">{unit}</span>
            ) : null}
            {value}
          </p>
        )}
      </div>

      {hint ? (
        <p className="mt-2 px-(--card-spacing) text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </Card>
  );
}
