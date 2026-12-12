import "@fontsource/great-vibes";
import "@fontsource/barlow-condensed/700.css";
import { PinIcon, WhatsAppIcon } from "./ui/custom/Icons/Icons";

const contacts = [
  { name: "M Babar", display: "0307 0139254", wa: "923070139254" },
  { name: "M Areeb Husain", display: "0326 4131918", wa: "923264131918" },
];

const message = encodeURIComponent(
  "Hello Bridal Dream, I would like to know about your jewellery."
);

// Starting animation: a short name intro, then the page items rise in one by one
const animation = `
  @keyframes rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
  @keyframes intro-out { to { opacity: 0; visibility: hidden; } }
  .rise { animation: rise .7s ease-out both; }
  .intro { animation: intro-out .5s ease 1.1s forwards; }
  .intro p { animation: rise .7s ease-out both; }
  @media (prefers-reduced-motion: reduce) {
    .rise, .intro p { animation: none; }
    .intro { display: none; }
  }
`;

const delay = (seconds) => ({ animationDelay: `${seconds}s` });

export default function ComingSoon() {
  return (
    <main className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden bg-bg px-6 py-16 text-center text-text">
      <style>{animation}</style>
      <div className="intro fixed inset-0 z-50 flex items-center justify-center bg-bg" aria-hidden="true">
        <p className="text-6xl text-accent" style={{ fontFamily: "'Great Vibes', cursive" }}>
          Bridal Dream
        </p>
      </div>
      <h1>
        <span
          className="rise block text-6xl leading-tight text-accent sm:text-8xl"
          style={{ fontFamily: "'Great Vibes', cursive", ...delay(1.3) }}
        >
          Coming
        </span>{" "}
        <span
          className="rise block text-[clamp(6rem,38vw,16rem)] font-bold uppercase leading-[0.85]"
          style={{ fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif", ...delay(1.5) }}
        >
          Soon
        </span>
      </h1>
      <p style={delay(1.7)} className="rise mt-4 text-lg text-muted">Artificial jewellery</p>
      <p style={delay(1.85)} className="rise mt-2 flex items-center gap-1.5 text-muted">
        <PinIcon className="size-4" />
        Ichhra Bazar, Lahore
      </p>
      <ul className="mt-10 flex w-full max-w-xs flex-col gap-3">
        {contacts.map((c, i) => (
          <li key={c.wa} className="rise" style={delay(2 + i * 0.15)}>
            <a
              href={`https://wa.me/${c.wa}?text=${message}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${c.name}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 font-medium tabular-nums text-on-accent transition-colors hover:bg-accent-hover"
            >
              <WhatsAppIcon />
              {c.display}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}