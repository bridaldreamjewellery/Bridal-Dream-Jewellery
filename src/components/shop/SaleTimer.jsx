import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* Countdown to the end of a running sale, with rolling digits.
   Full days are shown before the clock; hours count within the current day.
   Calls onEnd() once when a running countdown reaches zero, then hides itself.
   Give it key={endsAt} so it restarts when the end time changes. */

const pad = (n) => String(n).padStart(2, "0");

function split(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    mins: Math.floor((total % 3600) / 60),
    secs: total % 60,
  };
}

/* One digit tile: the new number rolls in from the top, the old one rolls out below. */
function Digit({ value, alert = false }) {
  const [digit, setDigit] = useState({ now: value, before: value });
  const inRef = useRef(null);
  const outRef = useRef(null);
  const blinkRef = useRef(null);

  // blinks by fading the theme accent between 60% and 100%
  useEffect(() => {
    if (!alert || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const blink = blinkRef.current.animate([{ opacity: 0.6 }, { opacity: 1 }, { opacity: 0.6 }], {
      duration: 1000,
      iterations: Infinity,
      easing: "ease-in-out",
    });
    return () => blink.cancel();
  }, [alert]);

  if (digit.now !== value) setDigit({ now: value, before: digit.now });

  useLayoutEffect(() => {
    if (digit.now === digit.before) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timing = { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
    const animations = [
      inRef.current.animate([{ transform: "translateY(-100%)" }, { transform: "translateY(0)" }], timing),
      outRef.current.animate([{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], timing),
    ];
    return () => animations.forEach((animation) => animation.cancel());
  }, [digit]);

  return (
    <span
      className={`relative block h-14 w-8 overflow-hidden rounded-lg text-3xl font-bold max-[359px]:w-7 sm:h-16 sm:w-11 sm:text-4xl ${
        alert ? "text-on-accent" : "bg-text text-bg"
      }`}
    >
      {/* blinking accent layer behind the number */}
      {alert && (
        <span ref={blinkRef} className="absolute inset-0 bg-accent" />
      )}
      <span ref={inRef} className="absolute inset-0 grid place-items-center">
        {digit.now}
      </span>
      <span ref={outRef} className="absolute inset-0 grid place-items-center" style={{ transform: "translateY(100%)" }}>
        {digit.before}
      </span>
      {/* split line, like a flip clock */}
      <span className="absolute inset-x-0 top-1/2 h-px bg-bg/30" />
    </span>
  );
}

export default function SaleTimer({ endsAt, onEnd }) {
  const end = Date.parse(endsAt);
  const [left, setLeft] = useState(() => end - Date.now());
  const endRef = useRef(onEnd);

  useEffect(() => {
    endRef.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    // an invalid or already finished sale never starts, so onEnd cannot loop
    if (!(end > Date.now())) return undefined;
    const id = setInterval(() => {
      const ms = end - Date.now();
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(id);
        endRef.current?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [end]);

  if (!(left > 0)) return null;

  const { days, hours, mins, secs } = split(left);
  const boxes = [
    ["Hours", hours],
    ["Minutes", mins],
    ["Seconds", secs],
  ];

  const dayText = `${days} ${days === 1 ? "day" : "days"}`;

  return (
    <div className="w-full rounded-2xl border border-border bg-accent-soft px-2 py-4 text-center sm:px-4">
      <p className="mb-3 text-sm text-muted text-left">Sale ends in</p>
      <time
        role="timer"
        dateTime={endsAt}
        aria-label={`${days > 0 ? `${dayText}, ` : ""}${hours} hours, ${mins} minutes, ${secs} seconds`}
        className="flex items-end justify-center gap-1.5 tabular-nums sm:gap-3"
      >
        {days > 0 && <span className="text-xs leading-4 whitespace-nowrap text-muted">{dayText}</span>}
        <span className="flex items-start gap-1 sm:gap-2" aria-hidden="true">
          {boxes.map(([label, value], index) => (
            <span key={label} className="flex items-start gap-1 sm:gap-2">
              {index > 0 && <span className="flex h-14 items-center text-2xl font-bold sm:h-16">:</span>}
              <span className="flex flex-col items-center">
                <span className="flex gap-0.5">
                  {[...pad(value)].map((digit, place) => (
                    <Digit key={place} value={digit} alert={label === "Seconds"} />
                  ))}
                </span>
                <span className={`mt-1.5 text-xs leading-4 ${label === "Seconds" ? "font-semibold text-accent" : "text-muted"}`}>{label}</span>
              </span>
            </span>
          ))}
        </span>
      </time>
    </div>
  );
}