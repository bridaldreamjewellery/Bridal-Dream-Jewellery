import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";

/* Full-screen image preview.
   Touch: pinch to zoom, drag to move, double tap to zoom or reset, swipe to change image.
   Mouse and trackpad: wheel or pinch to zoom, drag to move, double click.
   Keyboard: + and - to zoom, 0 to reset, arrows to change image, Escape to close. */

const MIN = 1;
const MAX = 4;
const START = { scale: 1, x: 0, y: 0 };
const control =
  "grid size-11 place-items-center rounded-full border border-border bg-surface/80 text-text backdrop-blur transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40";

export default function ImagePreview({ images, index, alt, onIndexChange, onClose, returnFocusRef }) {
  const [view, setView] = useState(START);
  const [dragging, setDragging] = useState(false);
  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const imageRef = useRef(null);
  const closeRef = useRef(null);
  const pointers = useRef(new Map());
  const gesture = useRef({ startX: 0, startY: 0, multi: false, lastTap: 0 });
  const many = images.length > 1;

  // keeps the zoom in range and stops the image being dragged off the screen
  const clamp = useCallback(({ scale, x, y }) => {
    const s = Math.min(MAX, Math.max(MIN, scale));
    const stage = stageRef.current;
    const img = imageRef.current;
    if (!stage || !img || s === MIN) return START;
    const maxX = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2);
    return { scale: s, x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  }, []);

  /* Zooms by `factor`, keeping the point (measured from the centre) under the
     finger or cursor. dx and dy move the image at the same time. */
  const zoom = useCallback(
    (factor, point = { x: 0, y: 0 }, dx = 0, dy = 0) => {
      setView((v) => {
        const scale = Math.min(MAX, Math.max(MIN, v.scale * factor));
        const ratio = scale / v.scale;
        return clamp({ scale, x: point.x - (point.x - v.x) * ratio + dx, y: point.y - (point.y - v.y) * ratio + dy });
      });
    },
    [clamp]
  );

  const fromCentre = useCallback((clientX, clientY) => {
    const box = stageRef.current.getBoundingClientRect();
    return { x: clientX - box.left - box.width / 2, y: clientY - box.top - box.height / 2 };
  }, []);

  const go = useCallback(
    (step) => {
      if (!many) return;
      setView(START);
      onIndexChange(images[(index + step + images.length) % images.length]);
    },
    [many, images, index, onIndexChange]
  );

  // freeze the page, focus the close button, give focus back on close
  useEffect(() => {
    const overflow = document.body.style.overflow;
    const opener = returnFocusRef?.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [returnFocusRef]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "+" || e.key === "=") zoom(1.4);
      else if (e.key === "-") zoom(1 / 1.4);
      else if (e.key === "0") setView(START);
      else if (e.key === "Tab") {
        // keep keyboard focus inside the preview
        const items = [...dialogRef.current.querySelectorAll("button:not(:disabled)")];
        const at = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, zoom, onClose]);

  // wheel must be non-passive, so the browser does not zoom the whole page
  useEffect(() => {
    const stage = stageRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), fromCentre(e.clientX, e.clientY));
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [zoom, fromCentre]);

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (pointers.current.size === 1) Object.assign(g, { startX: e.clientX, startY: e.clientY, multi: false });
    else g.multi = true;
    setDragging(true);
  };

  const onPointerMove = (e) => {
    const last = pointers.current.get(e.pointerId);
    if (!last) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, next);

    if (!other) {
      zoom(1, undefined, next.x - last.x, next.y - last.y); // drag
      return;
    }
    // two fingers: zoom by how much they spread, move with their middle point
    const before = Math.hypot(last.x - other.x, last.y - other.y);
    const after = Math.hypot(next.x - other.x, next.y - other.y);
    if (!before) return;
    zoom(after / before, fromCentre((last.x + other.x) / 2, (last.y + other.y) / 2), (next.x - last.x) / 2, (next.y - last.y) / 2);
  };

  const onPointerEnd = (e) => {
    if (!pointers.current.delete(e.pointerId) || pointers.current.size) return;
    setDragging(false);
    const g = gesture.current;
    if (g.multi || e.type === "pointercancel") return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (Math.hypot(dx, dy) < 10) {
      if (e.timeStamp - g.lastTap < 300) {
        g.lastTap = 0;
        if (view.scale > 1) setView(START);
        else zoom(2.5, fromCentre(e.clientX, e.clientY));
      } else g.lastTap = e.timeStamp;
    } else if (view.scale === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(dx > 0 ? -1 : 1);
    }
  };

  return createPortal(
    <div ref={dialogRef} className="fixed inset-0 z-50 flex flex-col bg-bg text-text" role="dialog" aria-modal="true" aria-label={`${alt} preview`}>
      <div className="flex items-center justify-between gap-3 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <p className="text-sm tabular-nums text-muted" aria-live="polite">
          {index + 1} / {images.length}
        </p>
        <button ref={closeRef} type="button" className={control} onClick={onClose} aria-label="Close preview">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          className={`absolute inset-0 flex touch-none select-none items-center justify-center overflow-hidden ${
            view.scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
          }`}
        >
          <img
            ref={imageRef}
            src={images[index]}
            alt={alt}
            draggable={false}
            className={`max-h-full max-w-full ${dragging ? "" : "transition-transform duration-200 motion-reduce:transition-none"}`}
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          />
        </div>

        {many && (
          <>
            <button type="button" className={`${control} absolute left-3 top-1/2 -translate-y-1/2`} onClick={() => go(-1)} aria-label="Previous image">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className={`${control} absolute right-3 top-1/2 -translate-y-1/2`} onClick={() => go(1)} aria-label="Next image">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="flex items-center justify-center gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button type="button" className={control} onClick={() => zoom(1 / 1.4)} disabled={view.scale <= MIN} aria-label="Zoom out">
          <ZoomOut size={20} aria-hidden="true" />
        </button>
        <button type="button" className="h-11 w-16 rounded-full text-sm tabular-nums hover:bg-accent-soft" onClick={() => setView(START)} aria-label="Reset zoom">
          {Math.round(view.scale * 100)}%
        </button>
        <button type="button" className={control} onClick={() => zoom(1.4)} disabled={view.scale >= MAX} aria-label="Zoom in">
          <ZoomIn size={20} aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body
  );
}