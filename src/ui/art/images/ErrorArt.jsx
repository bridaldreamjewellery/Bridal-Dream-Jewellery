import ArtFrame from "./ArtFrame";

/* "Something went wrong": a pearl necklace that has snapped, pearls bouncing to the floor, open clasps swinging and a cracked diamond shaking below. Animated and themed. Its class names share one short prefix (er-) so they cannot clash with yours. */
const CSS = `
.er-shake { animation: er-shake 4s ease-in-out infinite; transform-origin: 50% 100%; }
.er-crack { animation: er-glow 1.8s ease-in-out infinite alternate; }
.er-spark { animation: er-spark 1.6s ease-in-out infinite; }
.er-swing { animation: er-swing 2.4s ease-in-out infinite alternate; }
.er-pearl { animation: er-drop 3.6s ease-in infinite; }
@keyframes er-shake {
  0%, 68%, 100% { transform: translate(0, 0) rotate(0deg); }
  72% { transform: translate(-3px, 0) rotate(-1.2deg); }
  76% { transform: translate(3px, 0) rotate(1.2deg); }
  80% { transform: translate(-2px, 0) rotate(-0.8deg); }
  84% { transform: translate(2px, 0) rotate(0.8deg); }
  88% { transform: translate(0, 0) rotate(0deg); }
}
@keyframes er-glow { 0% { opacity: 1; } 100% { opacity: 0.5; } }
@keyframes er-spark { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes er-swing { 0% { transform: rotate(-14deg); } 100% { transform: rotate(14deg); } }
@keyframes er-drop {
  0% { transform: translateY(0); opacity: 0; }
  6% { opacity: 1; }
  52% { transform: translateY(var(--d)); }
  64% { transform: translateY(calc(var(--d) - 20px)); }
  76% { transform: translateY(var(--d)); }
  90% { transform: translateY(var(--d)); opacity: 1; }
  100% { transform: translateY(var(--d)); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .er-shake, .er-crack, .er-spark, .er-swing, .er-pearl { animation: none; }
  .er-spark { opacity: 1; }
  .er-pearl { transform: translateY(var(--d)); }
}
`;

const SPARKLE = "M0 -14 Q1 -1 14 0 Q1 1 0 14 Q-1 1 -14 0 Q-1 -1 0 -14Z";

const LEFT = "M40 50 Q70 150 176 128";
const RIGHT = "M380 50 Q350 150 244 128";

// Pearls that have come loose: x, delay (they all start on the strand and fall 125px to the floor)
const PEARLS = [
  { x: 112, delay: "0s" },
  { x: 136, delay: "-1.2s" },
  { x: 284, delay: "-2.1s" },
  { x: 308, delay: "-0.6s" },
];

function Strand({ d }) {
  return (
    <>
      <path d={d} className="stroke-text" strokeWidth="2" opacity="0.5" />
      <path d={d} className="stroke-thread" strokeWidth="10" strokeDasharray="0.1 14" />
    </>
  );
}

export default function ErrorArt({ className = "", decorative = false }) {
  return (
    <ArtFrame label="A pearl necklace that has snapped, with pearls rolling away and a cracked diamond below" css={CSS} className={className} decorative={decorative}>
      {/* ground */}
      <path d="M30 266 H390" className="stroke-text" strokeWidth="4" opacity="0.3" />

      {/* hooks the necklace hung from */}
      <path d="M40 18 V50 M380 18 V50" className="stroke-text" strokeWidth="4" />
      <circle cx="40" cy="16" r="5" className="fill-accent stroke-text" strokeWidth="3" />
      <circle cx="380" cy="16" r="5" className="fill-accent stroke-text" strokeWidth="3" />

      {/* the two broken halves */}
      <Strand d={LEFT} />
      <Strand d={RIGHT} />

      {/* open clasps swinging at the break */}
      <g transform="translate(176 128)">
        <g className="er-swing">
          <path d="M0 0 L5 11" className="stroke-text" strokeWidth="4" />
          <circle cx="7" cy="17" r="7" className="stroke-accent" strokeWidth="4.5" />
        </g>
      </g>
      <g transform="translate(244 128) scale(-1 1)">
        <g className="er-swing" style={{ animationDelay: "-1.2s" }}>
          <path d="M0 0 L5 11" className="stroke-text" strokeWidth="4" />
          <circle cx="7" cy="17" r="7" className="stroke-accent" strokeWidth="4.5" />
        </g>
      </g>

      {/* sparks where it snapped */}
      <g className="stroke-accent" strokeWidth="5" strokeLinecap="round">
        <path className="er-spark" d="M198 108 L204 94" />
        <path className="er-spark" d="M210 112 L210 96" style={{ animationDelay: "-0.5s" }} />
        <path className="er-spark" d="M222 108 L216 94" style={{ animationDelay: "-1.1s" }} />
      </g>

      {/* loose pearls falling and bouncing */}
      {PEARLS.map((p) => (
        <circle
          key={p.x}
          className="er-pearl fill-bg stroke-text"
          cx={p.x}
          cy="132"
          r="7"
          strokeWidth="3"
          style={{ "--d": "127px", animationDelay: p.delay }}
        />
      ))}

      {/* the cracked diamond */}
      <g className="er-shake ar-box">
        <path d="M178 190 H242 L270 214 L210 262 L150 214 Z" className="fill-bg stroke-text" strokeWidth="7" fillOpacity="0.6" />
        <path d="M150 214 H270" className="stroke-text" strokeWidth="4" opacity="0.5" />
        <path d="M178 190 L190 214 L210 190 L230 214 L242 190" className="stroke-text" strokeWidth="4" opacity="0.35" />
        <path d="M190 214 L210 262 L230 214" className="stroke-text" strokeWidth="4" opacity="0.35" />
        {/* the crack */}
        <path d="M210 190 L201 207 L218 221 L205 238 L211 260" className="er-crack stroke-accent" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>

      {/* shard chipped off the diamond */}
      <g transform="translate(284 238)">
        <g className="ar-bob">
          <path d="M0 0 L16 8 L2 20 Z" className="fill-accent stroke-text" strokeWidth="3" />
        </g>
      </g>

      {/* error cross, top centre */}
      <g transform="translate(199 38)">
        <g className="ar-float" style={{ animationDelay: "-1.2s" }}>
          <path d="M0 0 L22 22 M22 0 L0 22" className="stroke-accent" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>

      {/* sparkles */}
      <g transform="translate(96 214) scale(0.7)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "0.4s" }} />
      </g>
      <g transform="translate(330 190) scale(0.8)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "1.6s" }} />
      </g>
    </ArtFrame>
  );
}
