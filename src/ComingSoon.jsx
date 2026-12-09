import { useEffect, useState } from "react";

const contacts = [
  {
    name: "M Babar",
    role: "Owner",
    display: "0307 0139254",
    wa: "923070139254",
  },
  {
    name: "M Areeb Husain",
    role: null,
    display: "0326 4131918",
    wa: "923264131918",
  },
];

const message = encodeURIComponent(
  "Hello Bridal Dream, I would like to know about your jewellery."
);

// Loader timing (milliseconds)
const LOADER_MIN = 2700; // loader stays at least this long so the gem finishes drawing
const LOADER_MAX = 4500; // never wait longer than this for fonts
const CURTAIN_MS = 1300; // time the curtains take to open

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage blocked, fall through */
  }
  return "dark"; // luxury look is dark first
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function WhatsAppIcon({ className = "size-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-[18px]" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
    </svg>
  );
}

/* A brilliant-cut diamond, drawn line by line */
function Gem({ className = "", style }) {
  return (
    <svg
      viewBox="0 0 48 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`gem text-thread ${className}`}
      style={style}
      aria-hidden="true"
    >
      <path pathLength="1" d="M12 2H36L46 14L24 38L2 14Z" />
      <path pathLength="1" d="M2 14H46" />
      <path pathLength="1" d="M12 2L16 14L24 2L32 14L36 2" />
      <path pathLength="1" d="M16 14L24 38L32 14" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
   LOADER
   1. A gold diamond draws itself on a claret screen
   2. "Bridal Dream" opens up letter by letter spacing
   3. A hairline fills underneath
   4. The loader fades, then the screen parts like curtains (top up, bottom down)
   --------------------------------------------------------------------------- */
function Loader({ leaving }) {
  return (
    <div
      className={`fixed inset-0 z-50 ${leaving ? "pointer-events-none" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Bridal Dream"
    >
      {/* the two curtain halves */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-bg transition-transform ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          transitionDuration: `${CURTAIN_MS}ms`,
          transitionDelay: leaving ? "350ms" : "0ms",
          transform: leaving ? "translateY(-100%)" : "translateY(0)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-bg transition-transform ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          transitionDuration: `${CURTAIN_MS}ms`,
          transitionDelay: leaving ? "350ms" : "0ms",
          transform: leaving ? "translateY(100%)" : "translateY(0)",
        }}
      />

      {/* gold seam where the curtains meet */}
      <div
        className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-thread/60 transition-opacity duration-500"
        style={{ opacity: leaving ? 0 : 1 }}
        aria-hidden="true"
      />

      {/* loader content, fades out before the curtains move */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500"
        style={{ opacity: leaving ? 0 : 1 }}
      >
        <Gem
          className="animate-draw"
          style={{ width: "clamp(3.5rem, 9vh, 5rem)" }}
        />

        <p className="mt-6 animate-name pl-[0.24em] font-heading text-[clamp(1.5rem,6vw,2.25rem)] font-light">
          Bridal Dream
        </p>

        <div className="mt-6 h-px w-[clamp(8rem,40vw,13rem)] overflow-hidden bg-thread/20">
          <div className="h-full origin-left animate-progress bg-thread" />
        </div>
      </div>
    </div>
  );
}

export default function ComingSoon() {
  const [theme, setTheme] = useState(getInitialTheme);

  // "loading" -> "leaving" (curtains open, page animates in) -> "done" (loader removed)
  const [stage, setStage] = useState("loading");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // Run the loader: wait for the minimum time AND the fonts (but never too long)
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const minWait = reduced ? 300 : LOADER_MIN;
    const timers = [];
    let cancelled = false;

    const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)));

    const fontsReady = Promise.race([
      Promise.all([
        document.fonts?.load('600 1em "Barlow Condensed"'),
        document.fonts?.load('300 1em "Cormorant Garamond"'),
        document.fonts?.load('400 1em "Inter"'),
      ]).catch(() => {}),
      wait(LOADER_MAX),
    ]);

    Promise.all([wait(minWait), fontsReady]).then(() => {
      if (cancelled) return;
      setStage("leaving");
      timers.push(
        setTimeout(() => !cancelled && setStage("done"), reduced ? 50 : CURTAIN_MS + 450)
      );
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  const isDark = theme === "dark";
  const show = stage !== "loading"; // page animations start as the curtains open

  const headlineSize = "clamp(4rem, min(27vw, 19vh), 14rem)";

  return (
    // Fixed to the screen: nothing here can scroll. Short screens
    // (landscape phones) drop the small extras so everything still fits.
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-bg px-7 pt-[max(1.75rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] font-body text-text transition-colors duration-500 sm:px-14 sm:pt-10 sm:pb-10">
      {/* candle-light glow */}
      <div className="bd-glow pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* double hairline gold frame */}
      <div className="pointer-events-none absolute inset-3 border border-thread/50 sm:inset-5" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-[18px] border border-thread/15 sm:inset-[28px]" aria-hidden="true" />

      {/* brand + theme toggle */}
      <header
        className={`relative grid grid-cols-[2.75rem_1fr_2.75rem] items-center ${
          show ? "animate-fade" : "opacity-0"
        }`}
      >
        <span aria-hidden="true" />
        <div className="text-center">
          <p className="font-heading text-2xl font-medium leading-none tracking-wide sm:text-3xl">
            Bridal Dream
          </p>
          <p className="short-hide mt-1.5 text-xs tracking-wide text-muted sm:text-sm">
            Artificial jewellery, Ichhra Bazar, Lahore
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          className="inline-flex size-11 items-center justify-center justify-self-end rounded-full text-muted transition-colors hover:text-accent"
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      {/* centrepiece */}
      <section className="relative flex min-h-0 flex-col items-center justify-center text-center">
        <Gem
          className={`short-hide-gem ${show ? "animate-draw" : "opacity-0"}`}
          style={{ width: "clamp(1.75rem, 5.2vh, 2.9rem)" }}
        />

        <h1
          className={`mt-[clamp(0.5rem,2.2vh,1.5rem)] font-display font-semibold uppercase ${
            show ? "animate-unveil" : "opacity-0"
          }`}
        >
          <span
            className="gold-text block animate-shimmer px-[0.1em] pb-[0.04em] leading-[0.9] tracking-[0.06em]"
            style={{ fontSize: headlineSize }}
          >
            Coming
          </span>
          <span
            className="gold-text block animate-shimmer px-[0.1em] pb-[0.04em] leading-[0.9] tracking-[0.06em]"
            style={{ fontSize: headlineSize }}
          >
            Soon
          </span>
        </h1>

        <p
          className={`short-hide mt-[clamp(0.75rem,2.6vh,1.75rem)] max-w-sm font-heading text-lg italic leading-snug text-muted sm:max-w-md sm:text-xl ${
            show ? "animate-fade" : "opacity-0"
          }`}
        >
          Bridal jewellery for your most beautiful day. Our new website is
          opening soon.
        </p>
      </section>

      {/* contacts */}
      <footer
        className={`relative mx-auto w-full max-w-2xl ${
          show ? "animate-fade" : "opacity-0"
        }`}
      >
        <p className="short-hide mb-2.5 text-center text-sm text-muted">
          Message us on WhatsApp
        </p>
        <ul className="grid gap-2.5 sm:grid-cols-2 sm:gap-4">
          {contacts.map((c) => (
            <li key={c.wa}>
              <a
                href={`https://wa.me/${c.wa}?text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ${c.name} on WhatsApp`}
                className="group flex items-center justify-between gap-4 rounded-sm border border-thread/50 px-5 py-2.5 text-text transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-on-accent focus-visible:bg-accent focus-visible:text-on-accent"
              >
                <span className="text-left">
                  <span className="block text-sm text-muted transition-colors group-hover:text-on-accent group-focus-visible:text-on-accent">
                    {c.name}
                    {c.role && <span className="ml-2">({c.role})</span>}
                  </span>
                  <span className="block font-heading text-2xl font-medium leading-tight tracking-wide">
                    {c.display}
                  </span>
                </span>
                <WhatsAppIcon className="size-6 shrink-0 text-accent transition-colors group-hover:text-on-accent group-focus-visible:text-on-accent" />
              </a>
            </li>
          ))}
        </ul>
      </footer>

      {/* loader sits on top until the curtains have opened */}
      {stage !== "done" && <Loader leaving={stage === "leaving"} />}
    </main>
  );
}