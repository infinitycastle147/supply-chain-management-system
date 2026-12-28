import { LIFECYCLE } from "@/features/marketing/lifecycle";
import { cn } from "@/lib/utils";

/**
 * The spine of the whole page, made explicit: the four stages every order
 * passes through, laid on one rail. Exactly one node is amber — "in transit",
 * the only stage that actually moves — because the whole product runs on the
 * rule that amber means motion and nothing else. Horizontal on wide screens,
 * a vertical timeline on phones.
 */
const STEP_COPY: Record<string, string> = {
  pending: "A customer, warehouse or supplier opens the order. From that second, everyone who touches it sees the same record.",
  approved: "Whoever owns the next move signs off — a supplier accepts a restock, an admin clears a transfer.",
  shipped: "A driver has it on the road. The one stage that moves, so the one stage the system paints amber.",
  delivered: "Marked at the door. The record closes for all five roles at once — nothing to reconcile after.",
};

export function MilestoneRail() {
  return (
    <ol className="mt-12 grid gap-0 sm:gap-8 lg:grid-cols-4">
      {LIFECYCLE.map((step, i) => {
        const motion = step.status === "shipped";
        const last = i === LIFECYCLE.length - 1;
        return (
          <li key={step.status} className="relative flex gap-4 pb-8 sm:block sm:pb-0">
            {/* connector: vertical on phones, horizontal on wide screens */}
            {!last ? (
              <span
                aria-hidden
                className="absolute left-[7px] top-6 h-full w-px bg-sidebar-border sm:left-auto sm:top-[7px] sm:h-px sm:w-full sm:translate-x-6"
              />
            ) : null}
            <span
              aria-hidden
              className={cn(
                "relative z-10 mt-1 flex size-3.5 shrink-0 items-center justify-center rounded-full sm:mt-0",
                motion ? "bg-hivis" : "bg-sidebar-foreground/35",
              )}
            >
              {motion ? <span className="absolute size-3.5 animate-ping rounded-full bg-hivis/50" /> : null}
            </span>
            <div className="sm:mt-5">
              <h3
                className={cn(
                  "font-heading text-lg font-semibold tracking-[-0.01em]",
                  motion ? "text-hivis" : "text-sidebar-accent-foreground",
                )}
              >
                {step.label}
              </h3>
              <p className="mt-2 max-w-xs text-[0.8125rem] leading-relaxed text-sidebar-foreground/70">
                {STEP_COPY[step.status]}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
