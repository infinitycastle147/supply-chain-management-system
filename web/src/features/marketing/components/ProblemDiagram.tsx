import { useState } from "react";
import { StatusBadge } from "@/components/patterns/status-badge";
import { cn } from "@/lib/utils";

/**
 * A stock warehouse photo can't show the actual problem — a status
 * scattered across people, not a place. This draws it instead: four
 * conflicting, out-of-date accounts of the same order. Hovering one
 * swaps the center card to what that source actually claims, so the
 * disagreement is something you find, not just read.
 */
const SCATTERED = [
  { label: "Phone call", note: "“shipped Tuesday, I think”", rotate: -6, left: "4%", top: "6%" },
  { label: "Spreadsheet", note: "last touched 3 days ago", rotate: 4, left: "56%", top: "2%" },
  { label: "Driver's memory", note: "somewhere between stop 4 and 7", rotate: -3, left: "2%", top: "60%" },
  { label: "Warehouse log", note: "picked, not yet marked shipped", rotate: 5, left: "54%", top: "58%" },
];

export function ProblemDiagram() {
  const [hovered, setHovered] = useState<string | null>(null);
  const source = SCATTERED.find((s) => s.label === hovered);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-card shadow-tile">
      <div className="absolute inset-0 p-4">
        {SCATTERED.map((s) => (
          <button
            key={s.label}
            type="button"
            onMouseEnter={() => setHovered(s.label)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(s.label)}
            onBlur={() => setHovered(null)}
            className={cn(
              "absolute w-[44%] rounded-lg border border-border bg-background/80 p-2.5 text-left transition-all duration-200",
              hovered === null && "opacity-70",
              hovered === s.label ? "z-10 scale-105 opacity-100 shadow-tile" : hovered ? "opacity-30" : null,
            )}
            style={{ left: s.left, top: s.top, transform: hovered === s.label ? undefined : `rotate(${s.rotate}deg)` }}
          >
            <p className="field-label text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-[0.6875rem] leading-snug text-muted-foreground/80">{s.note}</p>
          </button>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
        <div
          key={source?.label ?? "shared"}
          className="animate-in fade-in w-[76%] max-w-[16rem] rounded-lg border border-border bg-background p-4 shadow-tile duration-150"
        >
          {source ? (
            <>
              <p className="field-label text-muted-foreground">According to the {source.label.toLowerCase()}</p>
              <p className="font-heading mt-2 text-sm font-semibold text-foreground">{source.note}</p>
              <p className="mt-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                One account, possibly out of date — not what the product shows.
              </p>
            </>
          ) : (
            <>
              <p className="field-label text-muted-foreground">Order #4821</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="font-heading text-sm font-semibold text-foreground">One shared status</p>
                <StatusBadge status="shipped" />
              </div>
              <p className="mt-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                Everyone on the order sees this, right now — not whichever
                account they asked last.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
