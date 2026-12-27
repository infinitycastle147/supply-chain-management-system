import { useState } from "react";
import { cn } from "@/lib/utils";

const VISIBILITY = [
  {
    name: "Admin",
    sees: "Every warehouse, every order, every account",
    blocked: "Can open any screen on the network — nothing to block.",
  },
  {
    name: "Warehouse Manager",
    sees: "Its own stock, incoming and outgoing transfers",
    blocked: "Typing /admin/suppliers redirects — not hidden, not reachable.",
  },
  {
    name: "Supplier",
    sees: "Requests addressed to it, nothing else on the network",
    blocked: "Can't open another supplier's requests, even with the order number.",
  },
  {
    name: "Delivery Man",
    sees: "Jobs assigned to it, not the full order book",
    blocked: "Can't open the full order book — only jobs assigned to it.",
  },
  {
    name: "Customer",
    sees: "Its own orders and account, nothing else",
    blocked: "Can't open another customer's order, even with the direct link.",
  },
];

/** Clicking a role swaps in what it's actually blocked from — the access rule read as an outcome, not a policy statement. */
export function AccessPreview() {
  const [active, setActive] = useState(0);
  const role = VISIBILITY[active]!;

  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-tile">
      <p className="field-label text-muted-foreground">What each account sees</p>
      <ul className="mt-3 divide-y divide-border">
        {VISIBILITY.map((v, i) => (
          <li key={v.name}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={active === i}
              className="grid w-full gap-0.5 py-2.5 text-left first:pt-0 last:pb-0"
            >
              <p
                className={cn(
                  "font-heading text-[0.8125rem] font-semibold transition-colors",
                  active === i ? "text-foreground" : "text-foreground/60",
                )}
              >
                {v.name}
              </p>
              <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{v.sees}</p>
            </button>
          </li>
        ))}
      </ul>
      <div
        key={active}
        className="animate-in fade-in slide-in-from-bottom-1 mt-4 rounded-md border border-border bg-background p-3 duration-200"
      >
        <p className="text-[0.75rem] leading-relaxed text-foreground">
          <span className="font-semibold text-status-cancelled-fg">Blocked: </span>
          {role.blocked}
        </p>
      </div>
    </div>
  );
}
