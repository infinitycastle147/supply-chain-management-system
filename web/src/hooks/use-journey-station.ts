import { useEffect, useRef, type RefObject } from "react";

/**
 * Drives the site-wide truck journey from native document scroll.
 *
 * The 3D canvas is fixed behind the whole page; the page itself scrolls
 * normally. Each section carries `data-journey-station="<i>"`. Every frame this
 * reads where each station sits relative to the viewport centre and produces a
 * single continuous "station float" (0 → LAST_STATION): an integer when a
 * section is dead-centre, a fraction while scrolling between two. The canvas
 * reads this ref inside useFrame to place the truck on its route and blend the
 * camera between per-section keyframes — so the truck "arrives" at a section
 * exactly as that section centres, whatever each section's height is.
 *
 * A ref, not state: nothing here re-renders on scroll, so the whole page isn't
 * re-rendered on every tick.
 */
export function useJourneyStation(count: number): RefObject<number> {
  const stationRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    let els: HTMLElement[] = [];

    function collect() {
      els = Array.from(document.querySelectorAll<HTMLElement>("[data-journey-station]")).sort(
        (a, b) => Number(a.dataset.journeyStation) - Number(b.dataset.journeyStation),
      );
    }

    function tick() {
      if (els.length >= 2) {
        const mid = window.innerHeight / 2;
        // Section centres in viewport coords. Section 0 sits highest on the page,
        // so its centre is the smallest; centres[] INCREASES with index. As you
        // scroll down, every centre marches upward (decreases) past `mid`.
        const centres = els.map((el) => {
          const r = el.getBoundingClientRect();
          return r.top + r.height / 2;
        });
        const last = centres.length - 1;

        let s: number;
        if (mid <= centres[0]) {
          s = 0; // above/at the first section
        } else if (mid >= centres[last]) {
          s = count - 1; // past the last section
        } else {
          // find the pair straddling the viewport centre: centres[i] <= mid < centres[i+1]
          s = count - 1;
          for (let i = 0; i < last; i++) {
            if (centres[i] <= mid && mid < centres[i + 1]) {
              const span = centres[i + 1] - centres[i];
              const t = span > 0 ? (mid - centres[i]) / span : 0;
              s = i + t;
              break;
            }
          }
        }
        stationRef.current = Math.min(count - 1, Math.max(0, s));
      }
      raf = requestAnimationFrame(tick);
    }

    collect();
    window.addEventListener("resize", collect);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", collect);
    };
  }, [count]);

  return stationRef;
}
