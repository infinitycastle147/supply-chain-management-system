import { cn } from "@/lib/utils";

/**
 * The brand mark: a shipping container seen end-on — corrugated panel, hi-vis
 * base. Drawn rather than borrowed from the icon set, because a stock lucide
 * truck is what every logistics dashboard on the internet already uses.
 */
export function DispatchMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-6", className)}
    >
      <rect
        x="2.75"
        y="4.75"
        width="18.5"
        height="14.5"
        rx="1.75"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 8.5v7M12 8.5v7M16 8.5v7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M4.5 17.25h15"
        stroke="var(--accent-hivis)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
