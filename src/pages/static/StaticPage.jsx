import { Children, isValidElement, useEffect, useRef, useState } from "react";
import "@fontsource/great-vibes";
import sectionId from "./sectionId";

/* Shared layout of the content pages: hero card, "On this page" list that follows
   the scroll, reading progress bar, and content that fades in as it is reached. */

export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* The nearest parent that actually scrolls: the window, or a layout container. */
function findScroller(element) {
  for (let node = element?.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return document.scrollingElement;
}

/* Which section is being read, and how far down the page the visitor is (0 to 1).
   select() highlights a clicked section at once, even when the page is too short
   to scroll it to the top. It holds until the visitor scrolls by hand. */
function useReading(titles) {
  const [state, setState] = useState({ active: null, progress: 0 });
  const [picked, setPicked] = useState(null);
  const key = titles.join("|");

  useEffect(() => {
    const update = () => {
      const list = key ? key.split("|") : [];
      const first = list[0] ? document.getElementById(sectionId(list[0])) : null;
      const scroller = findScroller(first);
      const room = scroller.scrollHeight - scroller.clientHeight;
      const progress = room > 0 ? Math.min(1, scroller.scrollTop / room) : 0;
      let active = list[0] ?? null;
      list.forEach((title) => {
        const top = document.getElementById(sectionId(title))?.getBoundingClientRect().top;
        if (top <= 160) active = title;
      });
      if (progress > 0.99) active = list.at(-1) ?? null;
      setState({ active, progress });
    };
    const release = () => setPicked(null);
    const manual = ["wheel", "touchmove", "pointerdown", "keydown"];

    update();
    // capture phase: also hears scrolling inside a layout container
    document.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    manual.forEach((type) => window.addEventListener(type, release, { passive: true }));
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
      manual.forEach((type) => window.removeEventListener(type, release));
    };
  }, [key]);

  return { active: picked ?? state.active, progress: state.progress, select: setPicked };
}

export default function StaticPage({ title, updated, intro, art, sectionTitles, children }) {
  const sections =
    sectionTitles ??
    Children.toArray(children)
      // any child with a title is a section
      .filter((child) => isValidElement(child) && typeof child.props.title === "string")
      .map((child) => child.props.title);
  const { active, progress, select } = useReading(sections);

  const scrollTo = (sectionTitle) => {
    select(sectionTitle);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(sectionId(sectionTitle))?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 text-text sm:px-6">
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-accent"
        style={{ transform: `scaleX(${progress})` }}
      />

      <Reveal>
        <header className="grid items-center gap-6 rounded-3xl border border-border bg-accent-soft p-6 sm:grid-cols-[1fr_14rem] sm:p-10">
          <div>
            <h1 className="text-5xl leading-tight sm:text-6xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
              {title}
            </h1>
            {intro && <p className="mt-4 max-w-prose leading-relaxed text-muted">{intro}</p>}
            {updated && (
              <p className="mt-4 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
                Last updated: {updated}
              </p>
            )}
          </div>
          {art && (
            <div className="order-first mx-auto w-full max-w-56 transition-transform duration-500 hover:scale-105 sm:order-none" aria-hidden="true">
              {art}
            </div>
          )}
        </header>
      </Reveal>

      <div className={`mt-8 grid gap-6 ${sections.length ? "lg:grid-cols-[15rem_minmax(0,1fr)]" : ""}`}>
        {sections.length > 0 && (
          <nav aria-label="On this page" className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">
            <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1">
              {sections.map((item) => (
                <li key={item} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollTo(item)}
                    aria-current={item === active ? "true" : undefined}
                    className={`min-h-11 w-full rounded-xl border px-4 py-2 text-left text-sm transition-colors duration-300 lg:border-0 lg:border-l-2 lg:rounded-l-none ${
                      item === active
                        ? "border-accent bg-accent-soft font-medium text-accent"
                        : "border-border text-muted hover:bg-accent-soft hover:text-text"
                    }`}
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
      </div>
    </main>
  );
}

export function Section({ title, children }) {
  return (
    <section id={sectionId(title)} className="scroll-mt-24">
      <Reveal>
        <div className="rounded-2xl border border-border bg-surface p-5 transition-colors duration-300 hover:border-accent sm:p-7">
          <h2 className="text-xl font-semibold">{title}</h2>
          <div className="mt-3 max-w-prose space-y-3 leading-relaxed text-muted [&_strong]:font-medium [&_strong]:text-text [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul]:marker:text-accent">
            {children}
          </div>
        </div>
      </Reveal>
    </section>
  );
}