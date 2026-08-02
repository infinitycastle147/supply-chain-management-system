import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      // A slow, low-contrast breathe rather than the stock hard pulse — at
// list scale the default reads as flashing.
      className={cn(
        "animate-pulse rounded-sm bg-foreground/8 [animation-duration:1.8s]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
