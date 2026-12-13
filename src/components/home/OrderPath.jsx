import { useRef } from "react";
import useSectionProgress from "./useSectionProgress";

/* How an order works: one viewport tall. A curvy line draws itself down the page as you scroll,
   and each step lights up when the line reaches it. The steps are a real sequence, so they are numbered. */
const STEPS = [
  { title: "Pick your design", text: "Browse the shop and choose the piece, colour and quantity you like." },
  { title: "Message us", text: "Send the details on WhatsApp. Our team confirms stock and the total." },
  { title: "Choose how to pay", text: "Cash on Delivery or advance payment. You decide when we confirm." },
  { title: "Receive it", text: "We pack your order and send it by courier to your door." },
];

// The line passes straight through the four step points (x = 50) and swings out in between
const PATH_D = "M50 0 L50 50 C84 85 84 115 50 150 C16 185 16 215 50 250 C84 285 84 315 50 350 L50 400";
const STEP_Y = [50, 150, 250, 350]; // in the drawing's 0 to 400 height

export default function OrderPath() {
  const ref = useRef(null);
  const progress = useSectionProgress(ref);
  const drawn = Math.min(1, progress * 1.1);

  return (
    <section
      ref={ref}
      aria-labelledby="order-title"
      className="relative flex min-h-dvh flex-col items-center justify-center gap-8 overflow-hidden bg-surface-alt px-4 py-16 sm:px-6"
    >
      <h2 id="order-title" className="text-center font-heading text-2xl font-semibold sm:text-4xl">
        From pick to doorstep
      </h2>

      <div className="relative h-[32rem] w-full max-w-4xl sm:h-[36rem]">
        {/* The line and its four dots. The path is stretched to fit, and its stroke keeps a fixed width. */}
        <div className="absolute inset-y-0 left-1 w-10 sm:left-1/2 sm:w-24 sm:-translate-x-1/2">
          <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full" fill="none">
            <path d={PATH_D} stroke="var(--border)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path
              d={PATH_D}
              pathLength="1"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="1"
              strokeDashoffset={1 - drawn}
            />
          </svg>
          {STEPS.map((step, i) => {
            const lit = drawn >= STEP_Y[i] / 400 - 0.04;
            return (
              <span
                key={step.title}
                aria-hidden="true"
                style={{ top: `${(STEP_Y[i] / 400) * 100}%` }}
                className={`absolute left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-sm font-semibold transition-colors duration-500 ${
                  lit ? "border-accent bg-accent text-on-accent" : "border-border bg-surface text-muted"
                }`}
              >
                {i + 1}
              </span>
            );
          })}
        </div>

        {/* The step cards: all on the right of the line on phones, alternating sides from tablets up */}
        <ol>
          {STEPS.map((step, i) => {
            const lit = drawn >= STEP_Y[i] / 400 - 0.04;
            const leftSide = i % 2 === 0;
            return (
              <li
                key={step.title}
                style={{ top: `${(STEP_Y[i] / 400) * 100}%` }}
                className={`absolute left-[4.5rem] right-0 transition duration-700 ease-out ${
                  leftSide
                    ? "sm:left-0 sm:right-[calc(50%+3.5rem)] sm:text-right"
                    : "sm:left-[calc(50%+3.5rem)] sm:right-0"
                } ${lit ? "-translate-y-1/2 opacity-100" : "translate-y-[calc(-50%+1rem)] opacity-30"}`}
              >
                <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft sm:p-5">
                  <h3 className="font-heading text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}