import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DispatchMark } from "@/app-shell/DispatchMark";
import { cn } from "@/lib/utils";

/**
 * Fixed over the site-wide truck journey. The whole page is the dusk world now,
 * so the bar stays light type throughout; it only picks up a faint translucent
 * scrim once you leave the very top, so the sign-in stays legible over bright
 * stretches of the yard without a hard bar cutting the opening in half.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    function onScroll() {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => setScrolled(window.scrollY > 32));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 text-white transition-colors duration-300 sm:px-10 xl:px-16",
        scrolled ? "border-b border-white/10 bg-[#081419]/60 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <Link to="/" className="flex items-center gap-2.5">
        <DispatchMark className="size-7" />
        <span className="font-heading text-lg font-semibold tracking-[-0.01em]">Dispatch</span>
      </Link>
      <Button
        asChild
        variant="secondary"
        size="sm"
        className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
      >
        <Link to="/login">Sign in</Link>
      </Button>
    </header>
  );
}
