import { Link } from "react-router-dom";
import { ChevronDown, RotateCcw, ShieldCheck, Warehouse as WarehouseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DispatchMark } from "@/app-shell/DispatchMark";
import { RevenueChart } from "@/features/admin/dashboard/RevenueChart";
import { AccessPreview } from "@/features/marketing/components/AccessPreview";
import { ProblemDiagram } from "@/features/marketing/components/ProblemDiagram";
import { RoleConsole } from "@/features/marketing/components/RoleConsole";
import { StatusFlow } from "@/features/marketing/components/StatusFlow";
import { TruckJourneyHero } from "@/features/marketing/components/TruckJourneyHero";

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

export function Landing() {
  return (
    <div className="bg-background">
      {/* --- Nav --------------------------------------------------------- */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-10">
        <div className="flex items-center gap-2.5">
          <DispatchMark className="size-7 text-foreground" />
          <span className="font-heading text-lg font-semibold tracking-[-0.01em]">Dispatch</span>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/login">Sign in</Link>
        </Button>
      </header>

      {/* --- 1. Hero: scroll-driven 3D order journey ------------------------ */}
      <TruckJourneyHero />

      {/* --- 2. The problem ------------------------------------------------ */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12">
          <div className="max-w-2xl">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
              Right now, that order is in five different places.
            </h2>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">
              A customer order touches a warehouse, a delivery driver, and
              whoever restocks it from a supplier — usually tracked across a
              phone call, a spreadsheet, and whatever the driver remembers. One
              login, one account per person, one shared view of the same order:
              everyone sees the same status, at the same time.
            </p>
          </div>
          <ProblemDiagram />
        </div>
      </section>

      {/* --- 3. Role-by-role walkthrough ------------------------------------ */}
      <section className="border-t border-border bg-sidebar px-5 py-14 text-sidebar-foreground sm:px-10 xl:px-16">
        <h2 className="font-heading max-w-md text-2xl font-semibold tracking-[-0.02em] text-sidebar-accent-foreground sm:max-w-xl sm:text-[1.75rem]">
          One app. Five roles, each with its own console.
        </h2>
        <p className="mt-3 max-w-xl text-[0.8125rem] leading-relaxed text-sidebar-foreground/70">
          Pick a role to see the actual screen it gets — not a description of one.
        </p>
        <RoleConsole />
      </section>

      {/* --- 4. Analytics / visibility --------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
              Revenue by month, by product, in one dashboard.
            </h2>
            <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
              The admin console rolls up revenue, order volume, and demand
              across every warehouse, supplier, and route — the same figures
              every warehouse manager and supplier sees their own slice of,
              surfaced in one place.
            </p>
          </div>
          <div>
            <p className="field-label mb-2 text-muted-foreground">Illustrative — not live data</p>
            <RevenueChart
              title="Revenue"
              data={ILLUSTRATIVE_REVENUE}
              xKey="month"
              yKey="revenue"
              headline={{ value: "₹3.49L" }}
            />
          </div>
        </div>
      </section>

      {/* --- 5. Returns & transfers ------------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <h2 className="font-heading max-w-xl text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Returns and transfers are built in, not bolted on.
        </h2>
        <ul className="mt-8 divide-y divide-border border-t border-border">
          {FLOWS.map(({ icon: Icon, name, copy, flow }, i) => (
            <li key={name}>
              <details className="group" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  <span className="font-heading flex-1 text-[0.9375rem] font-semibold text-foreground">{name}</span>
                  <StatusFlow statuses={flow} />
                  <ChevronDown
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="max-w-lg pb-5 pl-9 text-[0.8125rem] leading-relaxed text-muted-foreground">{copy}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      {/* --- 6. Security / access ------------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div className="flex max-w-2xl flex-col gap-3 sm:flex-row sm:gap-4">
            <ShieldCheck aria-hidden className="size-6 shrink-0 text-muted-foreground sm:mt-1" />
            <div>
              <h2 className="font-heading text-[1.375rem] font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
                Your role decides what you see — automatically.
              </h2>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">
                Sign-in is a single form with no role to pick — the account
                itself already knows whether it's an admin, a warehouse
                manager, a supplier, a delivery driver, or a customer, and
                every screen that isn't yours is simply not reachable.
              </p>
            </div>
          </div>
          <AccessPreview />
        </div>
      </section>

      {/* --- 7. Closing CTA --------------------------------------------- */}
      <section className="border-t border-border bg-sidebar px-5 py-16 text-center text-sidebar-foreground sm:px-10 xl:px-16">
        <h2 className="font-heading flex items-center justify-center gap-3 text-2xl font-semibold tracking-[-0.02em] text-sidebar-accent-foreground sm:text-[1.75rem]">
          Set up your console.
          <DispatchMark className="size-7 text-sidebar-accent-foreground" />
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-sidebar-foreground/70">
          Create a customer or supplier account, or sign in if your
          operations team already set one up for you.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/register">Create an account</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent/40">
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </section>

      {/* --- Footer -------------------------------------------------------- */}
      <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-10 xl:px-16">
        <div className="flex items-center gap-2 text-muted-foreground">
          <DispatchMark className="size-4" />
          <span className="text-[0.8125rem]">Dispatch</span>
        </div>
        <div className="flex gap-4 text-[0.8125rem] text-muted-foreground">
          <Link to="/login" className="hover:text-foreground">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-foreground">
            Create account
          </Link>
        </div>
      </footer>
    </div>
  );
}
