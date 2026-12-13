import { useEffect, useId, useRef, useState } from "react";

/* Clips long content and opens it smoothly with "See more".
   The button appears only when the content is taller than collapsedHeight (px). */
export default function ReadMore({ children, collapsedHeight = 112 }) {
  const id = useId();
  const ref = useRef(null);
  const [fullHeight, setFullHeight] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const observer = new ResizeObserver(() => setFullHeight(ref.current.offsetHeight));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const long = fullHeight > collapsedHeight + 8;
  const fade = long && !open ? "linear-gradient(to bottom, black 55%, transparent)" : undefined;

  return (
    <div className="w-full">
      <div
        id={id}
        className="overflow-hidden transition-[max-height] duration-500 ease-in-out motion-reduce:transition-none"
        style={{ maxHeight: long && open ? fullHeight : collapsedHeight, maskImage: fade, WebkitMaskImage: fade }}
      >
        <div ref={ref}>{children}</div>
      </div>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="mt-1 py-2 text-sm font-medium text-accent hover:underline"
        >
          {open ? "See less" : "See more"}
        </button>
      )}
    </div>
  );
}