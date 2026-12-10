/* Shared frame for the art components other than FaqArt.
   Props: label (screen reader text), css (the art's own CSS), className, decorative. */
const BASE_CSS = `
.ar-box { transform-box: fill-box; transform-origin: 50% 50%; }
.ar-bob { animation: ar-bob 3.2s ease-in-out infinite; }
.ar-float { animation: ar-float 4.6s ease-in-out infinite; }
.ar-twinkle { animation: ar-twinkle 2.8s ease-in-out infinite; }
.ar-pulse { animation: ar-pulse 2.4s ease-in-out infinite; }
@keyframes ar-bob { 0%, 100% { transform: translateY(-3px); } 50% { transform: translateY(4px); } }
@keyframes ar-float { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-9px) rotate(4deg); } }
@keyframes ar-twinkle { 0%, 100% { transform: scale(0.35) rotate(0deg); opacity: 0.2; } 50% { transform: scale(1) rotate(45deg); opacity: 1; } }
@keyframes ar-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) {
  .ar-bob, .ar-float, .ar-twinkle, .ar-pulse { animation: none; }
  .ar-twinkle { opacity: 1; transform: scale(0.8); }
}
`;

export default function ArtFrame({ label, css = "", className = "", decorative = false, children }) {
  const a11y = decorative ? { "aria-hidden": "true" } : { role: "img", "aria-label": label };
  return (
    <svg
      viewBox="0 0 420 270"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...a11y}
    >
      <style>{BASE_CSS + css}</style>
      {children}
    </svg>
  );
}
