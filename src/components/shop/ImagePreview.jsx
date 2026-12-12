import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "../../ui/custom/Icons/Icons";

/* Full-screen image preview. Rendered into <body> so nothing around the page
   can hide it. Escape closes it, the arrow keys (or a swipe) change image, and
   focus goes back to the image that opened it. */

const round =
  "grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface text-text transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent";

function scrollParent(node) {
  let el = node?.parentElement;
  while (el && el !== document.body) {
    const oy = getComputedStyle(el).overflowY;
    if (oy === "auto" || oy === "scroll") return el;
    el = el.parentElement;
  }
  return document.documentElement;
}

const Chevron = ({ flip }) => (
  <svg viewBox="0 0 24 24" className={`size-5 ${flip ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export default function ImagePreview({ images, index, alt, onIndexChange, onClose, returnFocusRef }) {
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const count = images.length;

  const go = (step) => onIndexChange(images[(index + step + count) % count]);

  // Freeze the page behind the preview
  useEffect(() => {
    const target = scrollParent(returnFocusRef?.current);
    const prevTarget = target.style.overflow;
    const prevBody = document.body.style.overflow;
    target.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const trigger = returnFocusRef?.current;
    closeRef.current?.focus();
    return () => {
      target.style.overflow = prevTarget;
      document.body.style.overflow = prevBody;
      trigger?.focus();
    };
  }, [returnFocusRef]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (count > 1 && e.key === "ArrowRight") go(1);
      else if (count > 1 && e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} images`}
      className="fixed inset-0 z-50 flex flex-col bg-overlay px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted">
          {index + 1} / {count}
        </span>
        <button ref={closeRef} type="button" className={round} aria-label="Close preview" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div
        className="flex min-h-0 flex-1 items-center justify-center gap-3 py-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null || count < 2) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        {count > 1 && (
          <button type="button" className={`${round} hidden sm:grid`} aria-label="Previous image" onClick={() => go(-1)}>
            <Chevron flip />
          </button>
        )}
        <img
          src={images[index]}
          alt={alt}
          className="max-h-full min-w-0 max-w-full rounded-2xl bg-surface-alt object-contain"
        />
        {count > 1 && (
          <button type="button" className={`${round} hidden sm:grid`} aria-label="Next image" onClick={() => go(1)}>
            <Chevron />
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="flex justify-center gap-3 sm:hidden">
          <button type="button" className={round} aria-label="Previous image" onClick={() => go(-1)}>
            <Chevron flip />
          </button>
          <button type="button" className={round} aria-label="Next image" onClick={() => go(1)}>
            <Chevron />
          </button>
        </div>
      )}
    </div>,
    document.body
  );
}
