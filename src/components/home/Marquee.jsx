/* Rows with at least four items drift sideways forever. Hover or focus inside to pause.
   The items are written twice so the loop has no gap; the second copy is hidden from
   screen readers and keyboards. Shorter rows stay still and can scroll by hand if needed. */
const CSS = `
.mq-track { display: flex; width: max-content; animation: mq-scroll var(--mq-dur, 60s) linear infinite; }
.mq-row:hover .mq-track, .mq-row:focus-within .mq-track { animation-play-state: paused; }
.mq-reverse .mq-track { animation-direction: reverse; }
.mq-static { overflow-x: auto; mask-image: none; scrollbar-width: none; }
.mq-static::-webkit-scrollbar { display: none; }
.mq-static .mq-track { animation: none; }
@keyframes mq-scroll { to { transform: translate3d(-50%, 0, 0); } }
@media (prefers-reduced-motion: reduce) {
  .mq-track { animation: none; }
  .mq-row { overflow-x: auto; }
  .mq-copy { display: none; }
}
`;

const MIN_ITEMS = 6; // fewer than this are repeated, so one copy is always wider than the screen
const SECONDS_PER_ITEM = 8;
const MIN_SCROLL_ITEMS = 4;

export default function Marquee({ items, getKey, renderItem, reverse = false, label }) {
  if (!items.length) return null;
  const shouldScroll = items.length >= MIN_SCROLL_ITEMS;
  const copies = shouldScroll ? Math.ceil(MIN_ITEMS / items.length) : 1;
  const row = Array.from({ length: items.length * copies }, (_, i) => items[i % items.length]);

  const list = (hidden) => (
    <ul
      {...(hidden ? { "aria-hidden": "true", inert: true } : { "aria-label": label })}
      className={`flex shrink-0 gap-4 pr-4 ${hidden ? "mq-copy" : ""}`}
    >
      {row.map((item, i) => (
        <li key={`${getKey(item)}-${i}`} className="w-56 shrink-0 sm:w-64">
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={`mq-row ${
        shouldScroll
          ? "overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_5%,#000_95%,transparent)]"
          : "mq-static"
      } ${
        reverse ? "mq-reverse" : ""
      }`}
    >
      <style>{CSS}</style>
      <div className="mq-track" style={{ "--mq-dur": `${row.length * SECONDS_PER_ITEM}s` }}>
        {list(false)}
        {shouldScroll && list(true)}
      </div>
    </div>
  );
}