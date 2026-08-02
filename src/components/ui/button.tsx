import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Focus is handled once, globally (`:focus-visible` in index.css) as a crisp
 * 2px offset outline rather than the stock soft 3px ring, so buttons don't
 * restate it here.
 *
 * Note there is deliberately no amber/hi-vis button. In this system amber
 * only ever means "something is moving or needs you" — spending it on a
 * control would break the one signal the whole console relies on.
 */
const buttonVariants = cva(
  [
    "group/button inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "rounded-md border border-transparent text-sm font-medium tracking-[-0.005em]",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-45",
    "aria-invalid:border-destructive",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-tile hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] dark:hover:bg-[color-mix(in_oklch,var(--primary),white_10%)]",
        outline:
          "border-input bg-card text-foreground shadow-tile hover:border-border-strong hover:bg-accent aria-expanded:border-border-strong aria-expanded:bg-accent",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_7%)] aria-expanded:bg-accent",
        ghost:
          "text-muted-foreground hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground",
        /** Tinted — for row-level and menu-level destructive actions. */
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/18 dark:bg-destructive/20 dark:hover:bg-destructive/30",
        /** Solid — for the confirming button in a delete dialog, and nothing else. */
        danger:
          "bg-destructive text-destructive-foreground shadow-tile hover:bg-[color-mix(in_oklch,var(--destructive),black_10%)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 gap-1 rounded-sm px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-md px-2.5 text-[0.8125rem]",
        lg: "h-10 px-5 text-[0.9375rem]",
        icon: "size-9",
        "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-md",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
