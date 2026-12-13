import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* Sliding product images: arrows, swipe, keyboard and thumbnails.
   Tapping the image opens the full preview (onOpen). */

const arrow =
  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-border bg-surface/80 text-text backdrop-blur transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent";

export default function ProductGallery({ images, image, alt, onSelect, onOpen, mainRef }) {
  const index = Math.max(0, images.indexOf(image));
  const many = images.length > 1;
  const startX = useRef(null);
  const swiped = useRef(false);
  const stripRef = useRef(null);

  // wraps around at both ends
  const go = (step) => onSelect(images[(index + step + images.length) % images.length]);

  // keep the active thumbnail in view without scrolling the page
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[index];
    if (!thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: "smooth" });
  }, [index]);

  const onKeyDown = (e) => {
    if (!many || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    go(e.key === "ArrowLeft" ? -1 : 1);
  };

  const onTouchStart = (e) => {
    swiped.current = false;
    startX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    const distance = e.changedTouches[0].clientX - startX.current;
    if (!many || Math.abs(distance) < 40) return;
    swiped.current = true; // a swipe must not open the preview
    go(distance > 0 ? -1 : 1);
  };

  return (
    <div onKeyDown={onKeyDown}>
      <div className="relative">
        <button
          ref={mainRef}
          type="button"
          disabled={!image}
          onClick={() => !swiped.current && onOpen()}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          aria-label={image ? `Open preview of ${alt}` : undefined}
          className="block aspect-square w-full cursor-zoom-in touch-pan-y overflow-hidden rounded-2xl border border-border bg-surface-alt text-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default"
        >
          {image ? (
            <span
              className="flex size-full transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * 100}%)` }}
            >
              {images.map((url, i) => (
                <img key={url} src={url} alt={i === index ? alt : ""} draggable={false} className="size-full shrink-0 object-cover" />
              ))}
            </span>
          ) : (
            <span>No image yet</span>
          )}
        </button>

        {many && (
          <>
            <button type="button" className={`${arrow} left-3`} onClick={() => go(-1)} aria-label="Previous image">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className={`${arrow} right-3`} onClick={() => go(1)} aria-label="Next image">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <p className="absolute bottom-3 right-3 rounded-full bg-surface/80 px-2.5 py-0.5 text-xs tabular-nums backdrop-blur" aria-live="polite">
              {index + 1} / {images.length}
            </p>
          </>
        )}
      </div>

      {many && (
        <div ref={stripRef} className="relative mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Product images">
          {images.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => onSelect(url)}
              aria-label={`View image ${i + 1} of ${alt}`}
              aria-pressed={i === index}
              className={`size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-surface-alt transition-colors sm:size-20 ${
                i === index ? "border-accent" : "border-transparent hover:border-border"
              }`}
            >
              <img src={url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}