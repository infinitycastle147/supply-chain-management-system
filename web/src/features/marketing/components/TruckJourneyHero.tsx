import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MAX_T } from "@/features/marketing/components/TruckJourneyScene";
import { LIFECYCLE } from "@/features/marketing/lifecycle";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { cn } from "@/lib/utils";

const TruckJourneyScene = lazy(() =>
  import("@/features/marketing/components/TruckJourneyScene").then((m) => ({ default: m.TruckJourneyScene })),
);

// How much scroll distance the cinematic sequence plays over — long enough
// that each of the four camera angles gets real dwell time, not a blur.
const SCROLL_TRACK_VH = 340;

const PILL_BASE =
  "field-label rounded-full border px-3 py-1.5 transition-colors backdrop-blur-sm";
const PILL_ACTIVE = "border-foreground/20 bg-foreground text-background";
const PILL_INACTIVE =
  "border-border bg-background/70 text-muted-foreground hover:border-foreground/30 hover:text-foreground";

function HeroCopy() {
  return (
    <div className="max-w-xl rounded-xl bg-background/75 p-5 backdrop-blur-sm sm:p-6">
      <h1 className="font-heading text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.03em] text-foreground sm:text-[2.75rem] sm:leading-[1.05] lg:text-[3rem]">
        One console for the whole supply chain.
      </h1>
      <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
        Admins, warehouse managers, suppliers, delivery drivers and customers
        each get the one screen built for their job — instead of a
        spreadsheet, a phone call, and a different login for everyone.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/register">Create an account</Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  );
}

const noopProgress = { current: 0 };

/** If WebGL is missing or the scene throws, drop the canvas quietly instead of crashing the page. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function TruckJourneyHero() {
  const reducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const progressRef = useScrollProgress(wrapperRef);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [staticStage, setStaticStage] = useState(0);

  // Highlights the active stage pill from the scroll-driven progress ref —
  // direct DOM mutation in a rAF loop, not React state, so this doesn't
  // re-render the whole hero on every scroll tick.
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    function tick() {
      const active = Math.round(progressRef.current * MAX_T);
      pillRefs.current.forEach((btn, i) => {
        if (btn) btn.className = cn(PILL_BASE, i === active ? PILL_ACTIVE : PILL_INACTIVE);
      });
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, progressRef]);

  function scrollToStage(index: number) {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    const target = window.scrollY + rect.top + (index / MAX_T) * Math.max(scrollable, 0);
    window.scrollTo({ top: target, behavior: "smooth" });
  }

  if (reducedMotion) {
    return (
      <section className="grid gap-10 px-5 py-10 sm:px-10 lg:grid-cols-2 lg:items-center lg:py-16 xl:px-16">
        <HeroCopy />
        <div className="flex flex-col gap-3">
          <div className="aspect-[4/5] overflow-hidden rounded-xl border border-border shadow-tile sm:aspect-[5/6]">
            <SceneBoundary>
              <Suspense fallback={<Skeleton className="h-full w-full rounded-none" />}>
                <TruckJourneyScene progressRef={noopProgress} reducedMotion staticStage={staticStage} />
              </Suspense>
            </SceneBoundary>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Order stage">
            {LIFECYCLE.map((step, i) => (
              <button
                key={step.status}
                type="button"
                role="tab"
                aria-selected={staticStage === i}
                onClick={() => setStaticStage(i)}
                className={cn(PILL_BASE, staticStage === i ? PILL_ACTIVE : PILL_INACTIVE)}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={wrapperRef} className="relative" style={{ height: `${SCROLL_TRACK_VH}vh` }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0">
          <SceneBoundary>
            <Suspense fallback={<Skeleton className="h-full w-full rounded-none" />}>
              <TruckJourneyScene progressRef={progressRef} reducedMotion={false} staticStage={0} />
            </Suspense>
          </SceneBoundary>
        </div>
        <div className="relative flex h-full flex-col justify-between p-5 sm:p-10 xl:p-16">
          <HeroCopy />
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Order stage — scroll to follow the truck, or jump to a stage"
          >
            {LIFECYCLE.map((step, i) => (
              <button
                key={step.status}
                type="button"
                role="tab"
                aria-selected={i === 0}
                ref={(el) => {
                  pillRefs.current[i] = el;
                }}
                onClick={() => scrollToStage(i)}
                className={cn(PILL_BASE, i === 0 ? PILL_ACTIVE : PILL_INACTIVE)}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
