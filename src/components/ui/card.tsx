import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Three elevations, and only three — the old build gave every panel the same
 * ring + shadow, so a dashboard read as seven identical rectangles.
 *
 *  raised  — the default. White on warm paper; the surface step does the work.
 *  flat    — grouped inside an already-raised parent. No shadow, hairline only.
 *  sunken  — a well: toolbars, filter strips, read-only metadata blocks.
 */
type CardVariant = "raised" | "flat" | "sunken"

const CARD_VARIANTS: Record<CardVariant, string> = {
  raised: "bg-card border border-border shadow-tile",
  flat: "bg-card border border-border",
  sunken: "bg-sunken border border-border/70",
}

function Card({
  className,
  size = "default",
  variant = "raised",
  rail,
  interactive,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  variant?: CardVariant
  /** Status rail color class, e.g. `bg-status-in-transit`. See lib/status-colors. */
  rail?: string
  /** Adds hover lift + pointer affordance for cards that navigate somewhere. */
  interactive?: boolean
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      className={cn(
        "group/card relative flex flex-col gap-(--card-spacing) overflow-hidden rounded-lg py-(--card-spacing) text-sm text-card-foreground",
        "[--card-spacing:--spacing(5)] data-[size=sm]:[--card-spacing:--spacing(4)]",
        "has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-lg *:[img:last-child]:rounded-b-lg",
        CARD_VARIANTS[variant],
        rail && "ps-1",
        interactive &&
          "cursor-pointer transition-[box-shadow,transform,border-color] duration-200 ease-out hover:-translate-y-px hover:border-border-strong hover:shadow-raised",
        className
      )}
      {...props}
    >
      {rail ? <span aria-hidden className={cn("rail-edge", rail)} /> : null}
      {children}
    </div>
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 px-(--card-spacing)",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        "[.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-[0.9375rem] leading-snug font-semibold tracking-[-0.01em] group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-[0.8125rem] leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center px-(--card-spacing) [.border-t]:pt-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
