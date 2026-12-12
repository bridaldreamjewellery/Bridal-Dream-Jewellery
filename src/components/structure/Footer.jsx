import { useEffect, useState } from "react";
import { Link } from "react-router";
import paths from "../../router/path";
import { ShopIcon, HelpIcon, ChatIcon, DocIcon, LockIcon, InfoIcon, WhatsAppIcon } from "../../ui/custom/Icons/Icons";
import { shop, waLink } from "../../data/shop";
import Logo from "../../ui/custom/logo/Logo";

const columns = [
  {
    title: "Explore",
    links: [
    { label: "Shop", to: paths.allProducts, Icon: ShopIcon },
    { label: "FAQs", to: "/p/faqs", Icon: HelpIcon },
    { label: "Contact", to: "/p/contact", Icon: ChatIcon },
    ],
  },
  {
    title: "Legal",
    links: [
    { label: "Terms", to: "/p/terms", Icon: DocIcon },
    { label: "Privacy", to: "/p/privacy", Icon: LockIcon },
    { label: "Disclaimer", to: "/p/disclaimer", Icon: InfoIcon, WhatsAppIcon },
    ],
  },
];

const phrases = ["Artificial jewellery", "Ichhra Bazar, Lahore", "Order on WhatsApp"];

function Typer() {
  const [{ index, length, deleting }, setState] = useState({ index: 0, length: 0, deleting: false });
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const phrase = phrases[index];

  useEffect(() => {
    if (still) return;
    const full = !deleting && length === phrase.length;
    const timer = setTimeout(
      () => {
        setState((s) => {
          if (full) return { ...s, deleting: true };
          if (s.deleting && s.length === 0)
            return { index: (s.index + 1) % phrases.length, length: 0, deleting: false };
          return { ...s, length: s.length + (s.deleting ? -1 : 1) };
        });
      },
      full ? 1600 : deleting ? 40 : 80
    );
    return () => clearTimeout(timer);
  }, [still, length, deleting, phrase]);

  return (
    <p className="mt-2 h-6 text-base">
      <span className="sr-only">{phrases.join(". ")}</span>
      <span aria-hidden="true">
        {still ? phrases[0] : phrase.slice(0, length)}
        <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-accent align-middle" />
      </span>
    </p>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-border pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm text-muted">
      <div className="mx-auto max-w-5xl px-6 pt-10">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div>
            <Logo className="text-4xl font-semibold text-text" />
            <Typer />
            <div className="mt-5">
          <ul className="flex flex-wrap gap-3">
            {shop.contacts.map((c) => (
              <li key={c.wa}>
                <a
                  href={waLink(c.wa)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp ${c.name}`}
                  className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-text transition-colors hover:border-accent hover:bg-accent-soft"
                >
                  <WhatsAppIcon className="size-4 text-accent" />
                  {c.display}
                </a>
              </li>
            ))}
          </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 md:gap-16">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="font-semibold text-text">{col.title}</h2>
                <ul className="mt-2">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="flex items-center gap-2 py-2 text-muted hover:text-accent">
                        <l.Icon className="size-4" />
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="mt-6 border-t border-border pt-6">
          &copy; {new Date().getFullYear()} {shop.name}
        </p>
      </div>
    </footer>
  );
}