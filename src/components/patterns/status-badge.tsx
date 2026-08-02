import { cn } from "@/lib/utils";
import { labelOf, statusClasses } from "@/lib/status-colors";

/**
 * A tag with a colored mark, not a pill. The mark repeats the same color the
 * row's rail carries, so the two reinforce each other: the rail is what you
 * scan, the tag is what you read once you've stopped.
 *
 * The mark is deliberately not animated — an in-transit pulse on every row of
 * a 60-row manifest is noise, not signal.
 */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const { text, bg, mark } = statusClasses(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-[0.6875rem] font-medium tracking-[0.01em] whitespace-nowrap",
        text,
        bg,
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-[1px]", mark)} />
      {labelOf(status)}
    </span>
  );
}
