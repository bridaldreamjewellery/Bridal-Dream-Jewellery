import ArtFrame from "./ArtFrame";

/* An empty jewellery box with three bare ring slots and a magnifying glass searching it, finding nothing. Animated and themed. Its class names share one short prefix (nr-) so they cannot clash with yours. */
const CSS = `
.nr-scan { animation: nr-scan 4.6s ease-in-out infinite alternate; }
.nr-ghost { animation: nr-ghost 3.6s ease-out infinite; }
@keyframes nr-scan { 0% { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(-70px, 24px) rotate(-8deg); } 100% { transform: translate(-130px, 8px) rotate(0deg); } }
@keyframes nr-ghost { 0% { transform: translateY(6px); opacity: 0; } 20% { opacity: 0.85; } 100% { transform: translateY(-34px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .nr-scan, .nr-ghost { animation: none; }
  .nr-ghost { opacity: 0; }
}
`;

const SPARKLE = "M0 -14 Q1 -1 14 0 Q1 1 0 14 Q-1 1 -14 0 Q-1 -1 0 -14Z";
const GHOST_GEM = "M-10 -6 L-5 -14 H5 L10 -6 L0 10 Z";

export default function NoResultsArt({ className = "", decorative = false }) {
  return (
    <ArtFrame label="An empty jewellery box with a magnifying glass searching it and nothing found" css={CSS} className={className} decorative={decorative}>
      <ellipse cx="190" cy="258" rx="108" ry="8" className="fill-text" opacity="0.12" />

      {/* open lid, standing behind the box */}
      <path d="M124 140 L132 66 Q133 58 141 58 H239 Q247 58 248 66 L256 140 Z" className="fill-surface stroke-text" strokeWidth="5" />
      <path d="M140 130 L146 74 H234 L240 130 Z" className="fill-accent-soft stroke-text" strokeWidth="3" />
      <path d="M160 92 L172 82" className="stroke-text" strokeWidth="3" opacity="0.4" />

      {/* box */}
      <rect x="112" y="138" width="156" height="108" rx="6" className="fill-surface stroke-text" strokeWidth="5" />
      <rect x="112" y="138" width="156" height="34" rx="6" className="fill-accent-soft stroke-text" strokeWidth="4" />
      {/* three bare ring slots */}
      {[148, 190, 232].map((x) => (
        <ellipse key={x} cx={x} cy="155" rx="16" ry="5" className="stroke-text" strokeWidth="3" strokeDasharray="4 4" opacity="0.6" />
      ))}
      {/* clasp */}
      <rect x="180" y="186" width="20" height="26" rx="4" className="fill-thread stroke-text" strokeWidth="3" />
      <circle cx="190" cy="196" r="3" className="fill-bg" />
      <path d="M190 199 V205" className="stroke-bg" strokeWidth="2.5" />
      {/* gilded corners */}
      <path d="M124 234 V224 H134 M256 234 V224 H246" className="stroke-thread" strokeWidth="3.5" />
      <path d="M140 200 H168 M212 200 H240" className="stroke-text" strokeWidth="3" opacity="0.25" />

      {/* ghost gems rising out of the empty slots */}
      <g transform="translate(190 146) scale(1.6)">
        <g className="nr-ghost">
          <path d={GHOST_GEM} className="stroke-text" strokeWidth="3" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
        </g>
      </g>
      <g transform="translate(190 146) scale(1.6)">
        <g className="nr-ghost" style={{ animationDelay: "1.8s" }}>
          <path d={GHOST_GEM} className="stroke-text" strokeWidth="3" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
        </g>
      </g>

      {/* magnifying glass, searching */}
      <g transform="translate(300 120)">
        <g className="nr-scan">
          <circle r="33" className="fill-bg stroke-text" strokeWidth="7" fillOpacity="0.65" />
          <path d={GHOST_GEM} className="stroke-accent" strokeWidth="4.5" strokeDasharray="4 5" transform="scale(1.3)" />
          <path d="M24 24 L54 54" className="stroke-text" strokeWidth="11" />
          <path d="M24 24 L33 33" className="stroke-thread" strokeWidth="11" />
        </g>
      </g>

      {/* sparkles */}
      <g transform="translate(60 80)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "0.2s" }} />
      </g>
      <g transform="translate(372 232) scale(0.8)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "1.2s" }} />
      </g>
      <g transform="translate(50 200) scale(0.7)">
        <path d={SPARKLE} className="ar-twinkle ar-box fill-accent" style={{ animationDelay: "2s" }} />
      </g>
    </ArtFrame>
  );
}
