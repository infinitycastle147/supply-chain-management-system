import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  /**
   * Small mono label above the title. Should carry something true about the
   * page — the section it belongs to, or the record's ID on a detail view —
   * not a decorative kicker.
   */
  eyebrow?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * The manifest header: mono eyebrow, condensed display title, and a hairline
 * that closes the block. Every page opens this way, so a screen announces
 * where you are the same way a waybill does — code first, then the name.
 */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("mb-7", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
          <h1 className="text-[1.75rem] leading-none font-semibold text-foreground">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 max-w-prose text-[0.8125rem] leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      <hr className="hairline mt-5" />
    </header>
  );
}
