import { Component, lazy, Suspense, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, RotateCcw, ShieldCheck, Warehouse as WarehouseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DispatchMark } from "@/app-shell/DispatchMark";
import { RevenueChart } from "@/features/admin/dashboard/RevenueChart";
import { AccessPreview } from "@/features/marketing/components/AccessPreview";
import { MilestoneRail } from "@/features/marketing/components/MilestoneRail";
import { ProblemDiagram } from "@/features/marketing/components/ProblemDiagram";
import { RoleConsole } from "@/features/marketing/components/RoleConsole";
import { SiteHeader } from "@/features/marketing/components/SiteHeader";
import { StatusFlow } from "@/features/marketing/components/StatusFlow";
import { STATIONS, STATION_COUNT, type StationSide } from "@/features/marketing/journey-stations";
import { useJourneyStation } from "@/hooks/use-journey-station";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const JourneyCanvas = lazy(() =>
  import("@/features/marketing/components/JourneyCanvas").then((m) => ({ default: m.JourneyCanvas })),
);

const ILLUSTRATIVE_REVENUE = [
  { month: "Jul", revenue: 38000 },
  { month: "Aug", revenue: 62000 },
  { month: "Sep", revenue: 45000 },
  { month: "Oct", revenue: 80000 },
  { month: "Nov", revenue: 54000 },
  { month: "Dec", revenue: 70000 },
];

const FLOWS = [
  {
    icon: RotateCcw,
    name: "Returns, both directions",
    copy:
      "A customer can request a return on a delivered order; a warehouse can return stock to a supplier. Both follow the same four-stage status everything else does.",
    flow: ["delivered", "returned"],
  },
  {
    icon: WarehouseIcon,
    name: "Warehouse-to-warehouse transfers",
    copy:
      "When one warehouse is overstocked and another's running low, a warehouse manager can request a transfer — picked up and delivered the same way a customer order is.",
    flow: ["pending", "shipped"],
  },
];

/** If WebGL is missing or the scene throws, drop the canvas quietly — the page keeps its dusk background and the content still reads. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const SIDE_JUSTIFY: Record<StationSide, string> = {
  left: "lg:justify-start",
  right: "lg:justify-end",
  center: "lg:justify-center",
};

/**
 * One full-height band the truck journey stops at. The canvas is fixed behind
 * the whole page; this just reserves a screen of scroll, tags itself with its
 * station index (the scroll hook reads that), and floats its content on one side
 * so the re-framed truck owns the other. On phones content drops to the lower
 * band and the truck rides up top (see the camera's vertical bias).
 */
function JourneySection({
  id,
  children,
  className,
  widthClassName = "max-w-xl",
  first = false,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  /** Content-column max width. Sections with an embedded console need more. */
  widthClassName?: string;
  first?: boolean;
}) {
  const index = STATIONS.findIndex((s) => s.id === id);
  const side = STATIONS[index]?.side ?? "left";
  return (
    <section
      data-journey-station={index}
      {...(first ? { "data-hero": true } : {})}
      className={cn(
        "relative flex min-h-screen flex-col justify-end px-5 pb-16 pt-28 sm:px-10 lg:justify-center lg:py-28 xl:px-16",
        className,
      )}
    >
      <div className={cn("flex w-full", SIDE_JUSTIFY[side])}>
        <div className={cn("w-full", widthClassName)}>{children}</div>
      </div>
    </section>
  );
}

const PANEL = "rounded-2xl border border-white/10 bg-[#0a171d]/70 p-6 shadow-overlay backdrop-blur-md sm:p-8";

export function Landing() {
  const reducedMotion = usePrefersReducedMotion();
  const stationRef = useJourneyStation(STATION_COUNT);

  return (
    <div className="relative min-h-screen bg-[#0b1d24] text-white">
      {/* The one truck journey, fixed behind the entire page */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-0">
        <SceneBoundary>
          <Suspense fallback={<Skeleton className="h-full w-full rounded-none bg-[#0b1d24]" />}>
            <JourneyCanvas stationRef={stationRef} reducedMotion={reducedMotion} />
          </Suspense>
        </SceneBoundary>
      </div>

      <div className="relative z-10">
        <SiteHeader />

        {/* 1 — Hero */}
        <JourneySection id="hero" first>
          <div className={PANEL}>
            <h1
              className="font-heading text-[2.4rem] leading-[1.02] font-semibold tracking-[-0.03em] text-white sm:text-[3.25rem] lg:text-[3.75rem]"
              style={{ fontStretch: "108%" }}
            >
              Every order, all the way to the door.
            </h1>
            <p className="mt-5 max-w-lg text-[0.9375rem] leading-relaxed text-white/75 sm:text-base">
              Placed, approved, in transit, delivered — one shared status that an admin, a
              warehouse, a supplier, a driver and the customer all read off the same screen.
              Scroll to ride along.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link to="/register">Create an account</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full border-white/30 bg-white/5 text-white hover:bg-white/15 sm:w-auto"
              >
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </JourneySection>

        {/* 2 — Offer */}
        <JourneySection id="offer">
          <div className={PANEL}>
            <p className="font-heading text-[1.75rem] leading-[1.18] font-semibold tracking-[-0.02em] text-white sm:text-[2.25rem]">
              One order touches five people.{" "}
              <span className="text-white/60">
                They should all be looking at the same screen — not a phone call, a
                spreadsheet, and whatever the driver remembers.
              </span>
            </p>
          </div>
        </JourneySection>

        {/* 3 — Problem */}
        <JourneySection id="problem">
          <div className={cn(PANEL, "space-y-6")}>
            <div>
              <h2 className="font-heading text-[2rem] leading-[1.04] font-semibold tracking-[-0.03em] text-white sm:text-[2.5rem]">
                Right now, that order is in five different places.
              </h2>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/70">
                A customer order touches a warehouse, a delivery driver, and whoever
                restocks it from a supplier — usually tracked across a phone call, a
                spreadsheet, and whatever the driver remembers. Hover each account to
                see how far apart they drift.
              </p>
            </div>
            <ProblemDiagram />
          </div>
        </JourneySection>

        {/* 4 — Milestones */}
        <JourneySection id="milestones">
          <div className={PANEL}>
            <h2 className="font-heading text-[2rem] leading-[1.05] font-semibold tracking-[-0.03em] text-white sm:text-[2.75rem]">
              Reliability at every milestone.
            </h2>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/70">
              An order runs the same four stages whether it's a customer delivery, a
              supplier restock, or a transfer between two warehouses. Same stages, same
              status, same screen — one place to look, one thing in motion at a time.
            </p>
            <div className="text-sidebar-foreground">
              <MilestoneRail />
            </div>
          </div>
        </JourneySection>

        {/* 5 — Revenue */}
        <JourneySection id="revenue">
          <div className={cn(PANEL, "space-y-6")}>
            <div>
              <h2 className="font-heading text-[2rem] leading-[1.04] font-semibold tracking-[-0.03em] text-white sm:text-[2.5rem]">
                Revenue by month, by product, in one dashboard.
              </h2>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/70">
                The admin console rolls up revenue, order volume, and demand across
                every warehouse, supplier, and route — the same figures every warehouse
                manager and supplier sees their own slice of, in one place.
              </p>
            </div>
            <div>
              <p className="field-label mb-2 text-white/50">Illustrative — not live data</p>
              <RevenueChart
                title="Revenue"
                data={ILLUSTRATIVE_REVENUE}
                xKey="month"
                yKey="revenue"
                headline={{ value: "₹3.49L" }}
              />
            </div>
          </div>
        </JourneySection>

        {/* 6 — Roles */}
        <JourneySection id="roles" widthClassName="max-w-2xl">
          <div className={cn(PANEL, "space-y-5")}>
            <div>
              <h2 className="font-heading text-[1.9rem] leading-[1.08] font-semibold tracking-[-0.025em] text-white sm:text-[2.4rem]">
                One app. Five roles, each with its own console.
              </h2>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/70">
                Pick a role to see the actual screen it gets — not a description of one.
              </p>
            </div>
            <div className="text-sidebar-foreground">
              <RoleConsole />
            </div>
          </div>
        </JourneySection>

        {/* 7 — Returns & transfers */}
        <JourneySection id="returns">
          <div className={PANEL}>
            <h2 className="font-heading text-[1.9rem] leading-[1.08] font-semibold tracking-[-0.025em] text-white sm:text-[2.4rem]">
              Returns and transfers are built in, not bolted on.
            </h2>
            <ul className="mt-8 divide-y divide-white/10 border-t border-white/10">
              {FLOWS.map(({ icon: Icon, name, copy, flow }, i) => (
                <li key={name}>
                  <details className="group" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
                      <Icon aria-hidden className="size-5 shrink-0 text-white/60" />
                      <span className="font-heading flex-1 text-base font-semibold text-white">{name}</span>
                      <StatusFlow statuses={flow} />
                      <ChevronDown
                        aria-hidden
                        className="size-4 shrink-0 text-white/60 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <p className="pb-5 pl-9 text-sm leading-relaxed text-white/70">{copy}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </JourneySection>

        {/* 8 — Access */}
        <JourneySection id="access">
          <div className={cn(PANEL, "space-y-5")}>
            <div className="flex gap-4">
              <ShieldCheck aria-hidden className="size-7 shrink-0 text-white/60 sm:mt-1" />
              <div>
                <h2 className="font-heading text-[1.9rem] leading-[1.08] font-semibold tracking-[-0.025em] text-white sm:text-[2.4rem]">
                  Your role decides what you see — automatically.
                </h2>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/70">
                  Sign-in is a single form with no role to pick — the account itself
                  already knows whether it's an admin, a warehouse manager, a supplier, a
                  delivery driver, or a customer, and every screen that isn't yours is
                  simply not reachable.
                </p>
              </div>
            </div>
            <AccessPreview />
          </div>
        </JourneySection>

        {/* 9 — CTA — the arrival */}
        <JourneySection id="cta">
          <div className={cn(PANEL, "text-center")}>
            <h2 className="font-heading flex items-center justify-center gap-4 text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.03em] text-white sm:text-[3rem]">
              Set up your console.
              <DispatchMark className="size-9 text-white" />
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-relaxed text-white/70">
              Create a customer or supplier account, or sign in if your operations team
              already set one up for you.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/register">Create an account</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/30 bg-white/5 text-white hover:bg-white/15"
              >
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </JourneySection>

        {/* Footer */}
        <footer className="relative px-5 py-8 sm:px-10 xl:px-16">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0a171d]/70 px-5 py-4 backdrop-blur-md">
            <div className="flex items-center gap-2 text-white/70">
              <DispatchMark className="size-4" />
              <span className="text-sm">Dispatch</span>
            </div>
            <div className="flex gap-5 text-sm text-white/70">
              <Link to="/login" className="hover:text-white">
                Sign in
              </Link>
              <Link to="/register" className="hover:text-white">
                Create account
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
