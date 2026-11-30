import { Skeleton } from "@/components/ui/skeleton";

interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

/**
 * Mirrors the real table's chrome — bordered container, sunken header strip,
 * hairline rows — rather than floating grey bars, so nothing shifts when the
 * data lands. One loading treatment app-wide, replacing the 5 inconsistent
 * spinner variants the old ims_frontend shipped.
 */
export function TableSkeleton({ columns, rows = 6 }: TableSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-tile">
      <div className="flex h-9 items-center gap-6 border-b border-border bg-sunken px-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-2 flex-1 rounded-[2px]" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="flex items-center gap-6 border-b border-border/70 px-3 py-3 last:border-0"
          // A subtle stagger reads as rows arriving in sequence, which is what
          // is actually happening, instead of one uniform grey pulse.
          style={{ animationDelay: `${rowIndex * 70}ms` }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              className="h-3 flex-1"
              style={{ animationDelay: `${(rowIndex * columns + colIndex) * 40}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
