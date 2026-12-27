import { Link } from "react-router-dom";
import {
  Boxes,
  ClipboardList,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Warehouse as WarehouseIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/patterns/status-badge";
import { DispatchMark } from "@/app-shell/DispatchMark";
import { RouteNetworkDiagram } from "@/features/marketing/components/RouteNetworkDiagram";

const ROLES = [
  {
    icon: ClipboardList,
    name: "Admin",
    copy:
      "Oversees every account, product, and warehouse on the network — and the one dashboard that rolls revenue, order volume, and demand up across all of it.",
  },
  {
    icon: WarehouseIcon,
    name: "Warehouse Manager",
    copy:
      "Watches one warehouse's stock levels, requests restocks from suppliers before they run out, and moves inventory to other warehouses when it's needed elsewhere.",
  },
  {
    icon: Boxes,
    name: "Supplier",
    copy:
      "Sees incoming stock requests and returns as they arrive, and approves or rejects each one — no phone calls, no separate spreadsheet to reconcile.",
  },
  {
    icon: Truck,
    name: "Delivery Man",
    copy:
      "Picks up open jobs — customer orders, warehouse transfers, supplier pickups — toggles availability, and works through pending, completed, and returned deliveries.",
  },
  {
    icon: ShoppingCart,
    name: "Customer",
    copy:
      "Browses the catalog, places an order, and can track, cancel, or request a return on it — all from the same account, start to finish.",
  },
];

const LIFECYCLE = [
  { status: "pending", label: "Placed" },
  { status: "approved", label: "Approved" },
  { status: "shipped", label: "In transit" },
  { status: "delivered", label: "Delivered" },
] as const;

export function Landing() {
  return (
    <div className="bg-background">
      {/* --- Nav --------------------------------------------------------- */}
      <header className="flex items-center justify-between px-5 py-5 sm:px-10">
        <div className="flex items-center gap-2.5">
          <DispatchMark className="size-7 text-foreground" />
          <span className="font-heading text-lg font-semibold tracking-[-0.01em]">Dispatch</span>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/login">Sign in</Link>
        </Button>
      </header>

      {/* --- 1. Hero ------------------------------------------------------ */}
      <section className="grid gap-10 px-5 py-12 sm:px-10 lg:grid-cols-2 lg:items-center lg:py-20 xl:px-16">
        <div className="max-w-xl">
          <p className="eyebrow text-muted-foreground">Supply chain operations</p>
          <h1 className="font-heading mt-4 text-[2.5rem] leading-[1.05] font-semibold tracking-[-0.03em] text-foreground sm:text-[3rem]">
            One console for the whole supply chain.
          </h1>
          <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
            Admins, warehouse managers, suppliers, delivery drivers and
            customers each get the one screen built for their job — instead of
            a spreadsheet, a phone call, and a different login for everyone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/register">Create an account</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-xl border border-sidebar-border/70 bg-sidebar p-6 sm:p-8">
          <RouteNetworkDiagram className="h-auto w-full" />
        </div>
      </section>

      {/* --- 2. The problem ------------------------------------------------ */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <div className="max-w-2xl">
          <p className="eyebrow text-muted-foreground">Why one console</p>
          <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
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
      </section>

      {/* --- 3. Role-by-role walkthrough ------------------------------------ */}
      <section className="border-t border-border bg-sidebar px-5 py-14 text-sidebar-foreground sm:px-10 xl:px-16">
        <p className="eyebrow text-sidebar-foreground/55">Five roles, five consoles</p>
        <h2 className="font-heading mt-3 max-w-xl text-2xl font-semibold tracking-[-0.02em] text-sidebar-accent-foreground sm:text-[1.75rem]">
          Everyone signs in to the same app. Nobody sees someone else's job.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map(({ icon: Icon, name, copy }) => (
            <div
              key={name}
              className="rounded-lg border border-sidebar-border/70 bg-sidebar-accent/40 p-5"
            >
              <Icon aria-hidden className="size-5 text-sidebar-accent-foreground" />
              <p className="font-heading mt-3 text-[0.9375rem] font-semibold text-sidebar-accent-foreground">
                {name}
              </p>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-sidebar-foreground/70">
                {copy}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* --- 4. Order lifecycle --------------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <p className="eyebrow text-muted-foreground">One order, start to finish</p>
        <h2 className="font-heading mt-3 max-w-xl text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Every order moves through the same four stops.
        </h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-4 overflow-x-auto">
          {LIFECYCLE.map((step, i) => (
            <div key={step.status} className="flex items-center gap-2">
              <StatusBadge status={step.status} />
              {i < LIFECYCLE.length - 1 ? (
                <span aria-hidden className="h-px w-8 bg-border-strong sm:w-14" />
              ) : null}
            </div>
          ))}
        </div>
        <p className="mt-5 max-w-lg text-[0.8125rem] leading-relaxed text-muted-foreground">
          A customer order, a warehouse-to-warehouse transfer, and a supplier
          restock all carry the same four-stage status — so a cancelled or
          rejected order is just as visible as one still moving.
        </p>
      </section>

      {/* --- 5. Analytics / visibility --------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow text-muted-foreground">For admins</p>
            <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
              Revenue by month, by product, in one dashboard.
            </h2>
            <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
              The admin console rolls up revenue, order volume, and demand
              across every warehouse, supplier, and route — the same figures
              every warehouse manager and supplier sees their own slice of,
              surfaced in one place.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5 shadow-tile">
            <p className="field-label text-muted-foreground">Illustrative — not live data</p>
            <div className="mt-3 flex items-end gap-2">
              {[38, 62, 45, 80, 54, 70].map((h, i) => (
                <div key={i} className="flex-1 rounded-t-sm bg-chart-primary/70" style={{ height: `${h}px` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- 6. Returns & transfers ------------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <p className="eyebrow text-muted-foreground">When things don't go as planned</p>
        <h2 className="font-heading mt-3 max-w-xl text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Returns and transfers are built in, not bolted on.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-5 shadow-tile">
            <RotateCcw aria-hidden className="size-5 text-muted-foreground" />
            <p className="font-heading mt-3 text-[0.9375rem] font-semibold text-foreground">
              Returns, both directions
            </p>
            <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
              A customer can request a return on a delivered order; a
              warehouse can return stock to a supplier. Both follow the same
              four-stage status everything else does.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5 shadow-tile">
            <WarehouseIcon aria-hidden className="size-5 text-muted-foreground" />
            <p className="font-heading mt-3 text-[0.9375rem] font-semibold text-foreground">
              Warehouse-to-warehouse transfers
            </p>
            <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
              When one warehouse is overstocked and another's running low, a
              warehouse manager can request a transfer — picked up and
              delivered the same way a customer order is.
            </p>
          </div>
        </div>
      </section>

      {/* --- 7. Security / access ------------------------------------------- */}
      <section className="border-t border-border px-5 py-14 sm:px-10 xl:px-16">
        <div className="flex max-w-2xl gap-4">
          <ShieldCheck aria-hidden className="mt-1 size-6 shrink-0 text-muted-foreground" />
          <div>
            <p className="eyebrow text-muted-foreground">Access</p>
            <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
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
      </section>

      {/* --- 8. Closing CTA --------------------------------------------- */}
      <section className="border-t border-border bg-sidebar px-5 py-16 text-center text-sidebar-foreground sm:px-10 xl:px-16">
        <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-sidebar-accent-foreground sm:text-[1.75rem]">
          Set up your console.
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
