import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

// Every DataTable/OrderStatusList/RecordView renders this on failure —
// the backend has no consistent error shape (controllers variably
// return null or a plain string), so callers just get a normalized
// `message` from the api client's response interceptor to show here.
export function ErrorState({
  title = "Couldn't load this",
  message = "Something went wrong. Please try again.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rail flex flex-col items-center justify-center gap-4 rounded-lg border border-destructive/25 bg-destructive/6 px-6 py-16 text-center",
        className,
      )}
    >
      <span aria-hidden className="rail-edge bg-destructive" />
      <span className="flex size-11 items-center justify-center rounded-lg border border-destructive/25 bg-card text-destructive shadow-tile">
        <AlertTriangle aria-hidden className="size-5" />
      </span>
      <div className="space-y-1.5">
        <p className="font-heading text-[0.9375rem] font-semibold text-destructive">{title}</p>
        <p className="mx-auto max-w-sm text-[0.8125rem] leading-relaxed text-muted-foreground">
          {message}
        </p>
      </div>
      {onRetry ? (
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RotateCw />
          Try again
        </Button>
      ) : null}
    </div>
  );
}
