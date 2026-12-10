import ArtFrame from "./ArtFrame";

/* A gilded member card: an avatar wearing a pendant and drop earrings, a fountain pen writing a line and a crown badge. Animated and themed. Its class names share one short prefix (pf-) so they cannot clash with yours. */
const CSS = `
.pf-write { animation: pf-write 3.2s ease-in-out infinite alternate; }
.pf-pen { animation: pf-pen 3.2s ease-in-out infinite alternate; }
@keyframes pf-write { 0% { stroke-dashoffset: 1; opacity: 0; } 4% { opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 1; } }
@keyframes pf-pen { 0% { transform: translateX(0); } 100% { transform: translateX(116px); } }
@media (prefers-reduced-motion: reduce) {
  .pf-write, .pf-pen { animation: none; }
  .pf-write { stroke-dashoffset: 0; opacity: 1; }
  .pf-pen { transform: translateX(116px); }
}
`;

const SPARKLE = "M0 -14 Q1 -1 14 0 Q1 1 0 14 Q-1 1 -14 0 Q-1 -1 0 -14Z";

export default function ProfileArt({ className = "", decorative = false }) {
  return (
    <ArtFrame label="A gilded member card with an avatar wearing a pendant and earrings, a pen writing and a crown badge" css={CSS} className={className} decorative={decorative}>
      <path d="M30 266 H390" className="stroke-text" strokeWidth="4" opacity="0.3" />
      <defs>
        <clipPath id="pf-clip">
          <circle cx="140" cy="126" r="37" />
        </clipPath>
      </defs>

      {/* card with a fine gold inner frame */}
      <rect x="70" y="54" width="280" height="180" rx="18" className="fill-surface stroke-text" strokeWidth="5" />
      <rect x="80" y="64" width="260" height="160" rx="11" className="stroke-thread" strokeWidth="1.5" opacity="0.7" />

      {/* avatar */}
      <circle cx="140" cy="126" r="40" className="fill-accent-soft stroke-text" strokeWidth="5" />
      <g clipPath="url(#pf-clip)">
        <path d="M98 176 C98 140 182 140 182 176 Z" className="fill-accent stroke-text" strokeWidth="4" />
        {/* pendant on a fine chain */}
        <path d="M124 146 C128 166 152 166 156 146" className="stroke-bg" strokeWidth="2.5" />
        <path d="M140 164 L134 170 L140 180 L146 170 Z" className="fill-bg stroke-text" strokeWidth="2" />
      </g>
      <g className="ar-bob">
        <circle cx="140" cy="112" r="15" className="fill-bg stroke-text" strokeWidth="4" />
        {/* drop earrings */}
        <circle cx="124" cy="121" r="3" className="fill-accent stroke-text" strokeWidth="2" />
        <circle cx="156" cy="121" r="3" className="fill-accent stroke-text" strokeWidth="2" />
      </g>

      {/* text lines */}
      <path d="M196 100 H316" className="stroke-text" strokeWidth="10" opacity="0.85" />
      <path d="M196 124 H296" className="stroke-text" strokeWidth="6" opacity="0.25" />
      <path d="M196 148 H312" className="stroke-text" strokeWidth="6" opacity="0.2" />
      <path d="M196 148 H312" pathLength="1" strokeDasharray="1" className="pf-write stroke-accent" strokeWidth="6" />

      {/* tags */}
      <rect x="92" y="196" width="74" height="24" rx="12" className="fill-accent-soft stroke-text" strokeWidth="3" />
      <path d="M110 208 C106 204 108 199 111 199 C113 199 114 200 115 201 C116 200 117 199 119 199 C122 199 124 204 115 211 Z" className="fill-accent" transform="translate(-1 0)" />
      <path d="M132 208 H152" className="stroke-text" strokeWidth="3" opacity="0.4" />
      <rect x="176" y="196" width="104" height="24" rx="12" className="fill-surface stroke-text" strokeWidth="3" />
      <path d="M196 208 H260" className="stroke-text" strokeWidth="3" opacity="0.3" />

      {/* fountain pen writing the last line */}
      <g transform="translate(196 148)">
        <g className="pf-pen">
          <g transform="rotate(-40)">
            <rect x="16" y="-7" width="54" height="14" className="fill-accent stroke-text" strokeWidth="3.5" />
            <path d="M0 0 L16 -7 V7 Z" className="fill-bg stroke-text" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="70" y="-7" width="12" height="14" rx="2" className="fill-thread stroke-text" strokeWidth="3.5" />
            <path d="M16 -7 V7" className="stroke-thread" strokeWidth="4" />
          </g>
        </g>
      </g>

      {/* crown badge */}
      <g transform="translate(344 60)">
        <g className="ar-pulse ar-box">
          <circle r="21" className="fill-accent stroke-text" strokeWidth="4" />
          <path d="M-10 6 L-12 -6 L-5 0 L0 -9 L5 0 L12 -6 L10 6 Z" className="stroke-on-accent" strokeWidth="3.5" />
          <path d="M-10 11 H10" className="stroke-on-accent" strokeWidth="3.5" />
        </g>
      </g>

      {/* sparkles */}
      <g transform="translate(40 90)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "0.2s" }} />
      </g>
      <g transform="translate(392 214) scale(0.8)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "1.2s" }} />
      </g>
    </ArtFrame>
  );
}
