/* ==========================================================================
   FAQ ART: an open ring box with a diamond ring, drawn as an inline SVG.
   - The ring gently floats, the gem glints, question marks drift up and fade,
     and the arrow bobs to point down at the answers.
   - Colours come from your theme (text, bg, accent, thread), so light and dark both work.
   - Reduced motion: your global rule in index.css already stops the animations.
   Class names start with "fq-" so they cannot clash with anything else.
   ========================================================================== */

const CSS = `
.fq-ring { animation: fq-ring 3.4s ease-in-out infinite; }
.fq-arrow { animation: fq-bob 1.8s ease-in-out infinite; }
.fq-glint { transform-box: fill-box; transform-origin: 50% 50%; animation: fq-glint 2.8s ease-in-out infinite; }
.fq-g2 { animation-delay: 0.9s; }
.fq-g3 { animation-delay: 1.8s; }
.fq-q { transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; animation: fq-q 4.2s ease-in infinite; }
.fq-q2 { animation-delay: 1.4s; }
.fq-q3 { animation-delay: 2.8s; }
.fq-q4 { animation-delay: 0.7s; }
@keyframes fq-ring { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
@keyframes fq-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(9px); } }
@keyframes fq-glint { 0%,100% { transform: scale(0.3) rotate(0deg); opacity: 0.1; } 50% { transform: scale(1) rotate(45deg); opacity: 1; } }
@keyframes fq-q {
  0% { opacity: 0; transform: translate(0, 10px) scale(0.6); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translate(10px, -34px) scale(1.15); }
}
`;

const SPARKLE = "M0 -14 Q1 -1 14 0 Q1 1 0 14 Q-1 1 -14 0 Q-1 -1 0 -14Z";
const QUESTION = "M0 0 q0 -12 11 -12 q11 0 11 10 q0 7 -11 11 v6 M11 24 h0.01";

export default function FaqArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 420 270"
      role="img"
      aria-label="An open ring box with a diamond ring and question marks floating above it"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <style>{CSS}</style>

      {/* ground line */}
      <path d="M14 248 H406" className="stroke-text" strokeWidth="5" />
      <path d="M40 262 H120 M170 262 H300" className="stroke-text" strokeWidth="4" opacity="0.5" />

      {/* open lid, standing behind */}
      <rect x="140" y="96" width="140" height="84" rx="14" className="fill-surface stroke-text" strokeWidth="5" />
      <rect x="152" y="108" width="116" height="60" rx="8" className="fill-accent-soft stroke-text" strokeWidth="3.5" />

      {/* the ring, floating up out of the slot */}
      <g className="fq-ring">
        <circle cx="210" cy="172" r="21" className="stroke-thread" strokeWidth="8" />
        <circle cx="210" cy="172" r="21" className="stroke-text" strokeWidth="2" opacity="0.35" />
        <path d="M195 138 L201 127 H219 L225 138 L210 157 Z" className="fill-bg stroke-text" strokeWidth="4.5" />
        <path d="M195 138 H225 M205 138 L210 157 L215 138 M201 127 L205 138 M219 127 L215 138" className="stroke-accent" strokeWidth="2.5" />
      </g>

      {/* box front, in front of the ring */}
      <rect x="124" y="178" width="172" height="62" rx="9" className="fill-surface stroke-text" strokeWidth="5" />
      <path d="M124 196 H296" className="stroke-text" strokeWidth="3.5" opacity="0.5" />
      <path d="M176 187 H244" className="stroke-text" strokeWidth="9" opacity="0.35" />
      <rect x="198" y="208" width="24" height="22" rx="4" className="fill-thread stroke-text" strokeWidth="3" />
      <circle cx="210" cy="217" r="3" className="fill-bg" />

      {/* glints around the gem */}
      <g transform="translate(232 120)">
        <path d={SPARKLE} className="fq-glint fill-accent" />
      </g>
      <g transform="translate(188 112) scale(0.7)">
        <path d={SPARKLE} className="fq-glint fq-g2 fill-accent" />
      </g>
      <g transform="translate(212 100) scale(0.55)">
        <path d={SPARKLE} className="fq-glint fq-g3 fill-accent" />
      </g>

      {/* drifting question marks */}
      <g className="stroke-text" strokeWidth="5">
        <g transform="translate(86 120)"><path className="fq-q" d={QUESTION} /></g>
        <g transform="translate(58 92) scale(0.8)"><path className="fq-q fq-q2" d={QUESTION} /></g>
        <g transform="translate(318 112)"><path className="fq-q fq-q3" d={QUESTION} /></g>
        <g transform="translate(346 82) scale(0.8)"><path className="fq-q fq-q4" d={QUESTION} /></g>
      </g>

      {/* accent arrow pointing at the answers, with a hard shadow like a sticker */}
      <g className="fq-arrow">
        <g transform="translate(210 30) scale(0.75)">
          <path d="M-16 -36 H16 V-2 H34 L0 40 L-34 -2 H-16 Z" transform="translate(5 6)" className="fill-text" />
          <path d="M-16 -36 H16 V-2 H34 L0 40 L-34 -2 H-16 Z" className="fill-accent stroke-text" strokeWidth="4" />
        </g>
      </g>
    </svg>
  );
}
