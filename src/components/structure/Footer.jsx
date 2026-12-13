import { useState } from "react";
import { Link } from "react-router";
import { FaFacebookMessenger, FaWhatsapp } from "react-icons/fa";
import paths from "../../router/path";
import { shop, waLink } from "../../data/shop";
import HandwrittenLogo from "../home/HandwrittenLogo";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Home", to: paths.home },
      { label: "Shop", to: paths.allProducts },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "FAQs", to: "/p/faqs" },
      { label: "Contact", to: "/p/contact" },
      { label: "Disclaimer", to: "/p/disclaimer" },
    ],
  },
];

const legal = [
  { label: "Terms and conditions", to: "/p/terms" },
  { label: "Privacy policy", to: "/p/privacy" },
];

// both icons open the shop's WhatsApp chat
const socials = [
  { label: "WhatsApp", Icon: FaWhatsapp, bg: "bg-[#25D366]" },
  { label: "Messenger", Icon: FaFacebookMessenger, bg: "bg-linear-to-tr from-[#0099FF] to-[#A033FF]" },
];

/* Builds a wa.me link from what the visitor typed and opens it. */
function MessageBox() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const field =
    "w-full rounded-xl border border-accent/30 bg-surface/60 px-3 text-base text-text placeholder:text-muted backdrop-blur focus:border-accent";

  const send = (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    const from = name.trim() ? `\n\nFrom: ${name.trim()}` : "";
    window.open(waLink(shop.contacts[0].wa, `${message.trim()}${from}`), "_blank", "noopener,noreferrer");
    setMessage("");
  };

  return (
    <form onSubmit={send} className="flex flex-col gap-2">
      <h2 className="mb-2 font-semibold text-text">Send us a message</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Your name"
        placeholder="Your name (optional)"
        autoComplete="name"
        maxLength={60}
        className={`${field} h-11`}
      />
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        aria-label="Your message"
        placeholder="Your message"
        rows={3}
        maxLength={500}
        required
        className={`${field} resize-none py-2.5`}
      />
      <button
        type="submit"
        disabled={!message.trim()}
        className="h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send on WhatsApp
      </button>
    </form>
  );
}

/* Decorative rings, like stacked bangles, in the top right corner. */
function Rings() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="pointer-events-none absolute -top-24 -right-24 size-96 text-accent" fill="none" stroke="currentColor">
      <circle cx="200" cy="200" r="90" fill="currentColor" stroke="none" opacity="0.07" />
      <circle cx="200" cy="200" r="120" strokeWidth="24" opacity="0.08" />
      <circle cx="200" cy="200" r="160" strokeWidth="22" opacity="0.06" />
      <circle cx="200" cy="200" r="192" strokeWidth="14" opacity="0.05" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="px-3 pt-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-sm text-muted sm:px-6">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-linear-160 from-surface from-35% to-[color-mix(in_srgb,var(--accent)_38%,var(--surface))] shadow-lg">
        <Rings />
        <div className="relative px-6 pt-10 pb-6 sm:px-12 sm:pt-14">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.5fr_0.7fr_0.7fr_1.3fr]">
            <div className="col-span-2 lg:col-span-1">
              <HandwrittenLogo className="h-auto w-48 max-w-full" />
              <p className="mt-3 max-w-xs leading-6">
                Artificial jewellery from {shop.area}, delivered to your door.
              </p>
            </div>

            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="font-semibold text-text">{col.title}</h2>
                <ul className="mt-2">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="inline-block py-2 text-muted transition-[color,translate] duration-300 hover:translate-x-1 hover:text-accent">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="col-span-2 lg:col-span-1">
              <MessageBox />
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center gap-4 border-t border-accent/40 pt-6 text-text md:grid md:grid-cols-[1fr_auto_1fr]">
            <ul className="flex divide-x divide-accent/40 md:justify-self-start">
              {legal.map((l) => (
                <li key={l.to} className="px-4 first:pl-0 last:pr-0">
                  <Link to={l.to} className="inline-block py-2 text-text hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-center">
              &copy; {new Date().getFullYear()} {shop.name}. All rights reserved.
            </p>
            <ul className="flex gap-3 md:justify-self-end">
              {socials.map(({ label, Icon, bg }) => (
                <li key={label}>
                  <a
                    href={waLink(shop.contacts[0].wa)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label}: chat with us on WhatsApp`}
                    title="Chat with us on WhatsApp"
                    className={`grid size-11 place-items-center rounded-full text-white transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg ${bg}`}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}