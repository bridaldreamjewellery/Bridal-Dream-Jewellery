import { useCallback, useEffect, useRef, useState } from "react";

/* Shared behaviour of the bottom sheets (checkout, colour picker).
   - slides in from the bottom on mount, slides out before it unmounts
   - freezes the page behind it, focuses the given element, gives focus back
   - Escape closes it
   Use `close` for every way of closing; it plays the exit animation and then calls onClose.
   With prefers-reduced-motion the sheet appears and disappears at once. */

export const SHEET_MS = 300;

function scrollParent(node) {
  let el = node?.parentElement;
  while (el && el !== document.body) {
    const oy = getComputedStyle(el).overflowY;
    if (oy === "auto" || oy === "scroll") return el;
    el = el.parentElement;
  }
  return document.documentElement;
}

export default function useSheet({ onClose, focusRef, canClose = true }) {
  const [shown, setShown] = useState(false);
  const timer = useRef(null);
  const latest = useRef({ onClose, canClose });
  latest.current = { onClose, canClose };

  const close = useCallback(() => {
    if (!latest.current.canClose || timer.current) return;
    setShown(false);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => latest.current.onClose(), reduce ? 0 : SHEET_MS);
  }, []);

  // Two frames, so the closed position is painted before the sheet moves to the open one
  useEffect(() => {
    let inner;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      clearTimeout(timer.current);
      timer.current = null;
    };
  }, []);

  useEffect(() => {
    const trigger = document.activeElement;
    const target = scrollParent(trigger);
    const prevTarget = target.style.overflow;
    const prevBody = document.body.style.overflow;
    target.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    focusRef?.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      target.style.overflow = prevTarget;
      document.body.style.overflow = prevBody;
      trigger?.focus?.();
    };
  }, [close, focusRef]);

  return { shown, close };
}