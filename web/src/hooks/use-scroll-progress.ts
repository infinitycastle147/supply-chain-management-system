import { useEffect, useRef, type RefObject } from "react";

/**
 * Tracks how far the viewport has scrolled through a tall wrapper element, as
 * a ref (0 at the wrapper's top, 1 once its bottom reaches the viewport
 * bottom) — not state, so a scroll-driven 3D scene can read it every frame
 * inside useFrame without forcing a React re-render on every scroll tick.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const progressRef = useRef(0);

  useEffect(() => {
    let raf = 0;

    function tick() {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        const p = scrollable > 0 ? -rect.top / scrollable : 0;
        progressRef.current = Math.min(1, Math.max(0, p));
      }
      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ref]);

  return progressRef;
}
