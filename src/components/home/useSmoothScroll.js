import { useEffect } from "react";

/* Smooth scrolling for anchor jumps and scrollIntoView while the home page is open.
   It uses the browser's own smooth scrolling, so there is no extra library and nothing to
   fight with your layout's scroll container. It is skipped for people who prefer reduced motion. */
export default function useSmoothScroll({ enabled = true } = {}) {
  useEffect(() => {
    if (!enabled || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const html = document.documentElement;
    const before = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = before;
    };
  }, [enabled]);
}