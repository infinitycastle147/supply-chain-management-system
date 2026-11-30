import * as React from "react"

import { cn } from "@/lib/utils"

function Table({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<"table"> & { containerClassName?: string }) {
  return (
    // A single scroll container handling both axes. This used to be
    // overflow-x-auto only, with a caller-side wrapper adding vertical
    // scrolling on the outside — but per the CSS overflow spec, setting one
    // axis to a non-visible value forces the other axis's computed value to
    // `auto` too, so that "horizontal-only" wrapper was silently a second,
    // unbounded scroll container. That broke TableHeader's `sticky top-0`:
    // it stuck to the nearest scroll-container ancestor, which was this
    // inner div, not the outer one actually doing the scrolling. One
    // container, sized by the caller via containerClassName, keeps sticky
    // anchored to the thing that scrolls.
    <div
      data-slot="table-container"
      className={cn("relative w-full overflow-auto overscroll-contain", containerClassName)}
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-collapse text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      // Sticky by default: these tables run long, and a column heading that
      // scrolls away turns a manifest into a wall of unlabelled numbers.
      className={cn(
        "sticky top-0 z-10 bg-sunken [&_tr]:border-b [&_tr]:border-border",
        className
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-border bg-sunken font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border/70 transition-colors duration-100",
        "hover:bg-accent/60 has-aria-expanded:bg-accent data-[state=selected]:bg-accent",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      // Column headings use the manifest label language — small mono caps —
      // which lets them sit quietly above data set in the body face.
      className={cn(
        "eyebrow h-9 px-3 text-left align-middle whitespace-nowrap",
        "[&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
