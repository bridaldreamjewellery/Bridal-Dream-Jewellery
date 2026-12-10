import ArtFrame from "./ArtFrame";

/* A velvet bust wearing a pearl choker and a swinging pendant, an earring stand with swaying drops and a ring on a cushion. Animated and themed. Its class names share one short prefix (pr-) so they cannot clash with yours. */
const CSS = `
.pr-sway { animation: pr-sway 3.6s ease-in-out infinite alternate; }
.pr-swing { animation: pr-swing 4.2s ease-in-out infinite alternate; }
.pr-glint { animation: pr-glint 3.4s ease-in-out infinite; }
@keyframes pr-sway { 0% { transform: rotate(-7deg); } 100% { transform: rotate(7deg); } }
@keyframes pr-swing { 0% { transform: rotate(-4deg); } 100% { transform: rotate(4deg); } }
@keyframes pr-glint { 0%, 100% { opacity: 0; transform: scale(0.3) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
@media (prefers-reduced-motion: reduce) {
  .pr-sway, .pr-swing, .pr-glint { animation: none; }
  .pr-glint { opacity: 1; }
}
`;

const GEM = "M-14 -8 L-8 -18 H8 L14 -8 L0 14 Z";
const SPARKLE = "M0 -14 Q1 -1 14 0 Q1 1 0 14 Q-1 1 -14 0 Q-1 -1 0 -14Z";

function Earring({ x, delay }) {
  return (
    <g transform={`translate(${x} 40)`}>
      <g className="pr-sway" style={{ animationDelay: delay }}>
        <path d="M0 0 V10" className="stroke-text" strokeWidth="3.5" />
        <circle cy="19" r="9" className="stroke-thread" strokeWidth="4.5" />
        <path d="M0 28 V36" className="stroke-text" strokeWidth="3.5" />
        <path d="M0 36 L8 46 L0 62 L-8 46 Z" className="fill-accent stroke-text" strokeWidth="3" />
        <path d="M-8 46 H8" className="stroke-text" strokeWidth="2" opacity="0.6" />
      </g>
    </g>
  );
}

export default function ProductsArt({ className = "", decorative = false }) {
  return (
    <ArtFrame label="A velvet bust wearing a pearl choker and a swinging pendant, with earrings and a ring on display" css={CSS} className={className} decorative={decorative}>
      {/* ground */}
      <path d="M30 266 H390" className="stroke-text" strokeWidth="4" opacity="0.3" />

      {/* earring stand, left */}
      <path d="M70 266 V40 M38 40 H102" className="stroke-text" strokeWidth="5" />
      <path d="M52 266 H88" className="stroke-text" strokeWidth="6" />
      <Earring x={52} delay="0s" />
      <Earring x={88} delay="-1.8s" />

      {/* the bust */}
      <path
        d="M128 266 C128 224 160 208 188 198 V138 C188 126 232 126 232 138 V198 C260 208 292 224 292 266 Z"
        className="fill-surface-alt stroke-text"
        strokeWidth="5"
      />

      {/* pearl choker */}
      <path d="M189 146 C192 164 228 164 231 146" className="stroke-text" strokeWidth="6" strokeDasharray="0.1 8" />

      {/* long chain with swinging pendant */}
      <path d="M189 158 C190 232 230 232 231 158" className="stroke-thread" strokeWidth="4" />
      <g transform="translate(210 214)">
        <g className="pr-swing">
          <path d="M0 0 V8" className="stroke-text" strokeWidth="3.5" />
          <path d="M0 8 L11 18 L0 40 L-11 18 Z" className="fill-accent stroke-text" strokeWidth="3.5" />
          <path d="M-11 18 H11 M-4 18 L0 8 L4 18 M-4 18 L0 40 L4 18" className="stroke-bg" strokeWidth="2" opacity="0.7" />
        </g>
      </g>

      {/* ring on a cushion, right */}
      <g transform="translate(340 222)">
        <rect x="-34" y="20" width="68" height="22" rx="8" className="fill-accent-soft stroke-text" strokeWidth="4" />
        <g className="ar-bob">
          <circle cy="6" r="16" className="stroke-thread" strokeWidth="6" />
          <path d="M-9 -10 L-5 -18 H5 L9 -10 L0 2 Z" className="fill-accent stroke-text" strokeWidth="3" />
        </g>
      </g>
      <g transform="translate(354 198) scale(0.7)">
        <path d={SPARKLE} className="pr-glint ar-box fill-accent" />
      </g>

      {/* a loose diamond floating, top right */}
      <g transform="translate(352 84)">
        <g className="ar-float">
          <path d={GEM} className="fill-accent-soft stroke-text" strokeWidth="4" />
          <path d="M-14 -8 H14 M-5 -8 L0 14 L5 -8" className="stroke-text" strokeWidth="2.5" opacity="0.5" />
        </g>
      </g>

      {/* sparkles */}
      <g transform="translate(210 70)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "0.3s" }} />
      </g>
      <g transform="translate(150 98) scale(0.7)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "1.4s" }} />
      </g>
      <g transform="translate(278 108) scale(0.8)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "2.1s" }} />
      </g>
    </ArtFrame>
  );
}
