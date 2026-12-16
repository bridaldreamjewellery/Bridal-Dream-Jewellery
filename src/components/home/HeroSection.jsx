import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import paths from "../../router/path";
import { HERO_FILES, HERO_FOLDER } from "../../data/heroImages";

/* ==========================================================================
   HERO: a wheel of products.
   The products sit on the rim of a big circle whose middle is far below the hero, so only the
   top of the wheel shows. Every few seconds the wheel turns one step:
     the next product comes up from the bottom-right, settles in the centre, drops to the
     bottom-left and goes out of sight. The product that just left and the one coming next
     always peek in from the two bottom corners.
   Pictures come from public/hero-images/ (see src/data/heroImages.js). While that list is empty
   the featured products from the shop are used. Numbered buttons (01, 02 ...) show the order.
   ========================================================================== */

const SLIDE_MS = 4500; // how long each product stays in the centre
const SLIDE_ANIM_MS = 1100; // how long one turn of the wheel takes
const MIN_SLIDES = 5; // fewer products are repeated so the wheel never has a gap
const WHEEL_ANGLE = 22; // degrees between two neighbouring products (more = more tilt and drop)
const PEEK_PHONE = 0.64; // how far the corner products sit from the centre, as a share of the width
const PEEK_WIDE = 0.54; // (a bigger number shows less of them)
const HEADLINES = [
  { accent: "Premium", rest: " quality" },
  { accent: "Bridal", rest: " beauty" },
  { accent: "Timeless", rest: " style" },
  { accent: "Made", rest: " to sparkle" },
];
const HEADLINE_MS = 3200;
const TYPER_PHRASES = ["Artificial jewellery", "Ichhra Bazar, Lahore", "Order on WhatsApp"];

const EASE_STEP = "cubic-bezier(0.65, 0, 0.35, 1)";
const EASE_RISE = "cubic-bezier(0.22, 1, 0.36, 1)";

const mod = (a, m) => ((a % m) + m) % m;
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// "01_Indian_Kundan_Set_Price_3500.jpg" -> "Indian Kundan Set"
const toProductName = (file) =>
  file
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/^\d+[-_.\s]+/, "")
    .replace(/[_-]price[_-]?\d+$/i, "")
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const FILE_ITEMS = [...HERO_FILES]
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((file) => {
    const price = file.match(/_price_(\d+)(?=\.[a-z0-9]+$)/i)?.[1];
    return {
      url: HERO_FOLDER + file,
      name: toProductName(file),
      price: price ? Number(price) : null,
      photo: false,
    };
  });

/* Timers pause while the tab is hidden, so nothing replays when you come back */
function usePageVisible() {
  const [visible, setVisible] = useState(() =>
    typeof document === "undefined" ? true : document.visibilityState !== "hidden"
  );
  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return visible;
}

function AddressTyper() {
  const [{ index, length, deleting }, setState] = useState({ index: 0, length: 0, deleting: false });
  const [still] = useState(() => prefersReducedMotion());
  const phrase = TYPER_PHRASES[index];

  useEffect(() => {
    if (still) return undefined;
    const full = !deleting && length === phrase.length;
    const timer = setTimeout(
      () => {
        setState((state) => {
          if (full) return { ...state, deleting: true };
          if (state.deleting && state.length === 0)
            return { index: (state.index + 1) % TYPER_PHRASES.length, length: 0, deleting: false };
          return { ...state, length: state.length + (state.deleting ? -1 : 1) };
        });
      },
      full ? 1600 : deleting ? 40 : 80
    );
    return () => clearTimeout(timer);
  }, [still, length, deleting, phrase]);

  return (
    <p className="mt-3 h-6 text-base text-muted md:hidden">
      <span className="sr-only">{TYPER_PHRASES.join(". ")}</span>
      <span aria-hidden="true">
        {still ? TYPER_PHRASES[0] : phrase.slice(0, length)}
        <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-accent align-middle" />
      </span>
    </p>
  );
}

/* Sizes the wheel from the width of the stage: --wheel-r is the radius, --wheel-a the angle per step */
function useWheel(stageRef) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const size = () => {
      const width = stage.clientWidth;
      const peek = width < 640 ? PEEK_PHONE : PEEK_WIDE;
      const radius = (peek * width) / Math.sin((WHEEL_ANGLE * Math.PI) / 180);
      stage.style.setProperty("--wheel-r", `${radius}px`);
      stage.style.setProperty("--wheel-a", `${WHEEL_ANGLE}deg`);
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef]);
}

/* One product on the wheel. `mul` is its place on the wheel: 0 centre, 1 next (bottom-right),
   -1 just left (bottom-left), beyond that out of sight. */
function Slide({ item, mul, scale, below, animate, rise, delay, priority, onFail }) {
  const [loaded, setLoaded] = useState(false);
  const transition = animate
    ? `transform ${rise ? 1400 : SLIDE_ANIM_MS}ms ${rise ? EASE_RISE : EASE_STEP} ${delay}ms`
    : "none";

  return (
    <div
      aria-hidden={mul !== 0}
      className="absolute bottom-0 left-[11%] h-full w-[78%] sm:left-[22%] sm:w-[56%]"
      style={{
        transformOrigin: "50% calc(50% + var(--wheel-r, 0px))",
        transform: `rotate(calc(var(--wheel-a, 0deg) * ${mul}))`,
        transition,
        zIndex: mul === 0 ? 2 : 1,
        willChange: animate ? "transform" : "auto",
      }}
    >
      <div
        className="flex h-full w-full items-end justify-center"
        style={{ transform: `translate3d(0, ${below ? 115 : 0}%, 0) scale(${scale})`, transition }}
      >
        <img
          src={item.url}
          alt={item.name}
          loading="eager" // products at the corners must already be loaded when they come in
          fetchPriority={priority ? "high" : "low"}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => onFail(item.url)}
          className={`select-none rounded-3xl transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"} ${
            item.photo
              ? "aspect-square h-full max-w-full bg-surface-alt object-cover"
              : "h-full w-full object-contain object-bottom"
          }`}
        />
      </div>
    </div>
  );
}

export default function HeroSection() {
  const stageRef = useRef(null);
  const visible = usePageVisible();
  useWheel(stageRef);

  // A picture that fails to load (wrong file name) is dropped
  const [failed, setFailed] = useState(() => new Set());
  const onFail = useCallback((url) => setFailed((prev) => (prev.has(url) ? prev : new Set(prev).add(url))), []);

  const items = useMemo(() => FILE_ITEMS.filter((item) => !failed.has(item.url)), [failed]);
  const n = items.length;

  // Fewer than 5 products: repeat the list so there are always slides waiting out of sight
  const slides = useMemo(() => {
    if (n < 2) return items;
    const copies = Math.ceil(MIN_SLIDES / n);
    return Array.from({ length: n * copies }, (_, i) => items[i % n]);
  }, [items, n]);
  const half = Math.floor(slides.length / 2);
  // Place of a slide on the wheel at a given step: 0 centre, 1 bottom-right, -1 bottom-left ...
  const placeOf = (i, step) => mod(i - step + half, slides.length || 1) - half;

  const [nav, setNav] = useState({ step: 0, prev: 0 }); // step only counts up; prev is the step before
  const [started, setStarted] = useState(false);
  const [intro, setIntro] = useState(true);
  const [waited, setWaited] = useState(false);
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const current = n ? mod(nav.step, n) : 0;

  useEffect(() => {
    if (!visible || prefersReducedMotion()) return undefined;
    const id = setInterval(() => {
      setHeadlineIndex((index) => (index + 1) % HEADLINES.length);
    }, HEADLINE_MS);
    return () => clearInterval(id);
  }, [visible]);

  useEffect(() => {
    const start = setTimeout(() => setStarted(true), 60);
    const wait = setTimeout(() => setWaited(true), 1500);
    return () => {
      clearTimeout(start);
      clearTimeout(wait);
    };
  }, []);

  const advance = useCallback((by = 1) => {
    setIntro(false);
    setNav(({ step }) => ({ prev: step, step: step + by }));
  }, []);

  const goTo = useCallback(
    (target) => {
      if (n > 1) advance(mod(target - current, n) || n);
    },
    [advance, current, n],
  );

  // Turn the wheel every few seconds. Paused while the tab is hidden; off with reduced motion.
  useEffect(() => {
    if (!started || !visible || n < 2 || prefersReducedMotion()) return undefined;
    const id = setTimeout(() => advance(1), SLIDE_MS);
    return () => clearTimeout(id);
  }, [started, visible, n, nav.step, advance]);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate h-[calc(100dvh-var(--header-h,4.5rem))] min-h-[38rem] w-full overflow-hidden bg-bg"
    >
      <div className="relative z-20 mx-auto max-w-2xl px-6 pt-8 text-center sm:pt-12">
        <h1 id="hero-title" className="min-h-[1.1em] text-[clamp(2.5rem,8vw,4.5rem)] leading-tight font-bold tracking-tight capitalize [font-variant:small-caps]">
          <span key={headlineIndex} className="hero-headline-change">
            <span className="text-accent">{HEADLINES[headlineIndex].accent}</span>
            <span className="text-neutral-700 dark:text-neutral-300">{HEADLINES[headlineIndex].rest}</span>
          </span>
        </h1>
        <Link
          to={paths.allProducts}
          className="flex items-center justify-center gap-1"
        >
          <span className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 text-base font-medium text-on-accent transition-colors hover:bg-accent-hover">Shop all products</span>
          <span className="inline-flex items-center justify-center mt-6 min-h-11 aspect-square rounded-full bg-accent text-base font-medium text-on-accent transition-colors hover:bg-accent-hover">
            <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
          </span>
        </Link>
        <AddressTyper />
        {n > 0 && (
          <p
            aria-live="polite"
            aria-atomic="true"
            className="mt-2 text-sm font-semibold text-muted"
          >
            Price: PKR {items[current].price?.toLocaleString("en-PK") ?? "unavailable"}
          </p>
        )}
      </div>

      {/* The wheel. Transparent pictures stand on the bottom edge; the corner products are smaller. */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-x-0 bottom-24 z-10 h-[44%] sm:h-[54%] lg:h-[58%]"
      >
        {n === 0
          ? waited && (
              <div className="absolute inset-0 grid place-items-center px-6">
                <div className="pointer-events-auto flex w-[min(88vw,22rem)] flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-8 text-center">
                  <p className="text-xl font-semibold">Browse our collection</p>
                  <p className="text-sm text-muted">See all our artificial jewellery in one place.</p>
                </div>
              </div>
            )
          : slides.map((item, i) => {
              const place = placeOf(i, nav.step);
              const before = placeOf(i, nav.prev);
              const mul = place <= -2 ? -2.2 : place >= 2 ? 2.2 : place;
              const scale = place === 0 ? 1 : Math.abs(place) === 1 ? 0.62 : 0.5;
              // Until the page has settled, the centre product waits below the hero and rises in
              const below = !started && place === 0;
              const animate = started && (Math.abs(place) <= 1 || Math.abs(before) <= 1);
              return (
                <Slide
                  key={`${i}-${item.url}`}
                  item={item}
                  mul={mul}
                  scale={scale}
                  below={below}
                  animate={animate}
                  rise={intro && place === 0}
                  delay={intro && place !== 0 ? 600 : 0}
                  priority={place === 0}
                  onFail={onFail}
                />
              );
            })}
      </div>

      {/* Which product is in the centre: its name and dot buttons to jump to any of them */}
      {n > 0 && (
        <div className="absolute inset-x-0 bottom-2 z-20 flex flex-col items-center gap-1 px-4">
          <p aria-live="polite" className="max-w-full truncate text-sm text-muted">
            {items[current]?.name}
          </p>
          <div role="group" aria-label="Choose a product" className="flex max-w-full items-center gap-1 overflow-x-auto">
            {items.map((item, i) => (
              <button
                key={item.url}
                type="button"
                onClick={() => i !== current && goTo(i)}
                aria-label={`Show ${item.name} (${i + 1} of ${n})`}
                aria-current={i === current ? "true" : undefined}
                className="group grid h-11 w-6 shrink-0 place-items-center rounded-full transition-colors hover:bg-accent-soft"
              >
                <span
                  aria-hidden="true"
                  className={`rounded-full transition-[width,height,background-color] duration-300 ${
                    i === current
                      ? "h-2.5 w-5 rounded-full bg-accent"
                      : "size-2 rounded-full bg-border group-hover:bg-accent/70"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}