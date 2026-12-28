import { useState } from "react";
import {
  Boxes,
  Check,
  ClipboardList,
  ShoppingCart,
  Truck,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/patterns/status-badge";
import { LIFECYCLE } from "@/features/marketing/lifecycle";
import { cn } from "@/lib/utils";

/**
 * Not a static description of each role — the actual screen that role would
 * see, picked by clicking its name. Same technique as a tabbed feature
 * explorer: the proof is a believable screen, not an icon and a paragraph.
 */

function AdminPanel() {
  return (
    <div>
      <p className="field-label text-muted-foreground">Network overview</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          { label: "Warehouses", value: "3" },
          { label: "Open orders", value: "128" },
          { label: "This month", value: "₹3.49L" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-md border border-border bg-background p-2.5">
            <p className="numeric font-heading text-lg font-semibold whitespace-nowrap text-foreground">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[0.6875rem] leading-tight text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
      <ul className="mt-4 divide-y divide-border">
        {[
          { where: "Riverside Warehouse", what: "Supplier restock #R-204", status: "shipped" },
          { where: "North Depot", what: "Customer order #4821", status: "delivered" },
          { where: "Harbor Warehouse", what: "Transfer to North Depot", status: "pending" },
        ].map((row) => (
          <li key={row.what} className="flex items-center justify-between gap-3 py-2 text-[0.8125rem]">
            <div>
              <p className="text-foreground">{row.what}</p>
              <p className="text-[0.6875rem] text-muted-foreground">{row.where}</p>
            </div>
            <StatusBadge status={row.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function WarehouseManagerPanel() {
  const stock = [
    { sku: "Shrink-wrap pallets", level: 82 },
    { sku: "Corrugated boxes, M", level: 61 },
    { sku: "Packing tape, 48mm", level: 14 },
  ];
  return (
    <div>
      <p className="field-label text-muted-foreground">Riverside Warehouse · stock</p>
      <ul className="mt-3 space-y-3">
        {stock.map((row) => (
          <li key={row.sku}>
            <div className="flex items-center justify-between text-[0.8125rem]">
              <span className="text-foreground">{row.sku}</span>
              <span className={cn("numeric", row.level < 20 ? "text-status-cancelled-fg" : "text-muted-foreground")}>
                {row.level}%
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", row.level < 20 ? "bg-status-cancelled" : "bg-chart-primary")}
                style={{ width: `${row.level}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between rounded-md border border-border bg-background p-2.5 text-[0.8125rem]">
        <span className="text-foreground">Packing tape is running low</span>
        <span className="field-label rounded-md border border-border px-2 py-1 text-muted-foreground">
          Request restock
        </span>
      </div>
    </div>
  );
}

function SupplierPanel() {
  const requests = [
    { sku: "Packing tape, 48mm", qty: 400, decided: false },
    { sku: "Corrugated boxes, M", qty: 1200, decided: true },
  ];
  return (
    <div>
      <p className="field-label text-muted-foreground">Incoming requests</p>
      <ul className="mt-3 space-y-2">
        {requests.map((r) => (
          <li
            key={r.sku}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-2.5 text-[0.8125rem]"
          >
            <div>
              <p className="text-foreground">{r.sku}</p>
              <p className="text-[0.6875rem] text-muted-foreground">Qty {r.qty.toLocaleString()}</p>
            </div>
            {r.decided ? (
              <StatusBadge status="approved" />
            ) : (
              <div className="flex gap-1.5">
                <span className="flex size-6 items-center justify-center rounded-md border border-status-delivered bg-status-delivered-bg text-status-delivered-fg">
                  <Check aria-hidden className="size-3.5" />
                </span>
                <span className="flex size-6 items-center justify-center rounded-md border border-status-cancelled bg-status-cancelled-bg text-status-cancelled-fg">
                  <X aria-hidden className="size-3.5" />
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DeliveryManPanel() {
  const jobs = [
    { route: "Riverside Warehouse → 14 Mill Lane", status: "shipped" },
    { route: "North Depot → Harbor Warehouse", status: "shipped" },
    { route: "12 Quay Street → Customer return", status: "pending" },
  ];
  return (
    <div>
      <p className="field-label text-muted-foreground">Today's jobs</p>
      <ul className="mt-3 divide-y divide-border">
        {jobs.map((job) => (
          <li key={job.route} className="flex items-center justify-between gap-3 py-2.5 text-[0.8125rem]">
            <p className="text-foreground">{job.route}</p>
            <StatusBadge status={job.status} />
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between rounded-md border border-border bg-background p-2.5 text-[0.8125rem]">
        <span className="text-foreground">Riverside Warehouse → 14 Mill Lane</span>
        <span className="field-label rounded-md border border-border px-2 py-1 text-muted-foreground">
          Mark delivered
        </span>
      </div>
    </div>
  );
}

function CustomerPanel() {
  const activeIndex = 2; // "shipped"
  const captions = [
    "Order received",
    "Warehouse confirmed",
    "Out for delivery · 12 min ago",
    "Estimated today",
  ];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="field-label text-muted-foreground">Order #4821</p>
        <StatusBadge status="shipped" />
      </div>
      <ol className="mt-4">
        {LIFECYCLE.map((step, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          const last = i === LIFECYCLE.length - 1;
          return (
            <li key={step.status} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  aria-hidden
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full",
                    done && "bg-status-delivered text-white",
                    active && "bg-status-in-transit text-white ring-4 ring-status-in-transit-bg",
                    !done && !active && "border border-border-strong bg-background",
                  )}
                >
                  {done ? <Check className="size-3" /> : active ? <span className="size-1.5 rounded-full bg-white" /> : null}
                </span>
                {!last ? (
                  <span
                    aria-hidden
                    className={cn("w-px flex-1", i < activeIndex ? "bg-status-delivered/50" : "bg-border")}
                  />
                ) : null}
              </div>
              <div className={cn("pb-4", last && "pb-0")}>
                <p
                  className={cn(
                    "text-[0.8125rem] font-medium",
                    done || active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                <p className="text-[0.6875rem] text-muted-foreground">{captions[i]}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-1 border-t border-border pt-3 text-[0.6875rem] leading-relaxed text-muted-foreground">
        The same four stages every role sees — filtered to this one order.
      </p>
    </div>
  );
}

const ROLES = [
  { id: "admin", icon: ClipboardList, name: "Admin", scope: "All warehouses", Panel: AdminPanel },
  { id: "warehouse", icon: WarehouseIcon, name: "Warehouse Manager", scope: "One warehouse", Panel: WarehouseManagerPanel },
  { id: "supplier", icon: Boxes, name: "Supplier", scope: "Incoming requests", Panel: SupplierPanel },
  { id: "delivery", icon: Truck, name: "Delivery Man", scope: "Open jobs", Panel: DeliveryManPanel },
  { id: "customer", icon: ShoppingCart, name: "Customer", scope: "Own orders", Panel: CustomerPanel },
] as const;

export function RoleConsole() {
  const [active, setActive] = useState<(typeof ROLES)[number]["id"]>("admin");
  const role = ROLES.find((r) => r.id === active)!;
  const Panel = role.Panel;

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-7">
      <div role="tablist" aria-label="Roles" aria-orientation="vertical" className="flex flex-col">
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={active === r.id}
            onClick={() => setActive(r.id)}
            className={cn(
              "relative flex items-start gap-3 border-b border-sidebar-border/70 py-4 pl-4 text-left transition-colors first:border-t",
              active === r.id ? "bg-sidebar-accent/40" : "hover:bg-sidebar-accent/20",
            )}
          >
            {active === r.id ? (
              <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-sidebar-primary" />
            ) : null}
            <r.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-sidebar-accent-foreground" />
            <div>
              <p className="font-heading text-[0.9375rem] font-semibold text-sidebar-accent-foreground">{r.name}</p>
              <p className="field-label mt-0.5 text-sidebar-foreground/60">{r.scope}</p>
            </div>
          </button>
        ))}
      </div>
      <div
        key={active}
        role="tabpanel"
        className="min-w-0 animate-in fade-in slide-in-from-bottom-2 rounded-lg border border-border bg-card p-5 shadow-tile duration-300 sm:p-6"
      >
        <Panel />
      </div>
    </div>
  );
}
