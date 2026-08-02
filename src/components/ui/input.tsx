import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-tile",
        "transition-[border-color,background-color] duration-150 ease-out",
        "placeholder:text-muted-foreground/70",
        "hover:border-border-strong",
        // Numbers, IDs, and dates get entered constantly here, so inputs use
        // tabular figures — a typed quantity doesn't reflow as it's typed.
        "numeric",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:bg-destructive/4",
        className
      )}
      {...props}
    />
  )
}

export { Input }
