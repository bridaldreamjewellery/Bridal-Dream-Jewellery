import { Link } from "react-router";
import paths from "../../router/path";
import { shop, waLink } from "../../data/shop";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All products", to: paths.allProducts },
      { label: "Wishlist", to: paths.wishlist },
      { label: "Cart", to: paths.cart },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "FAQs", to: "/p/faqs" },
      { label: "Contact us", to: "/p/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms and Conditions", to: "/p/terms" },
      { label: "Privacy Policy", to: "/p/privacy" },
      { label: "Disclaimer", to: "/p/disclaimer" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm text-muted">
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-thread/60 to-transparent">
        <span className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-thread bg-bg" />
      </div>

      <div className="mx-auto max-w-5xl px-6 pt-14">
        <div className="mx-auto max-w-md text-center">
          <p className="font-heading text-4xl font-light text-text">{shop.name}</p>
          <p className="mt-3 leading-relaxed">
            Artificial jewellery from our shop in {shop.area}. Delivered to your door, with Cash on Delivery or advance payment.
          </p>
        </div>

        <ul className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          {shop.contacts.map((c) => (
            <li key={c.wa}>
              <a
                href={waLink(c.wa)}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-full border border-thread/40 px-6 py-2.5 text-center transition-colors hover:border-thread hover:bg-thread/10 focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="block text-base text-text">{c.display}</span>
                <span className="text-xs">
                  {c.name}
                  {c.role && ` (${c.role})`}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-thread/20 pt-10 text-center sm:grid-cols-3">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="last:col-span-2 sm:last:col-span-1">
              <h2 className="font-heading text-lg font-medium text-text">{col.title}</h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="transition-colors hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-thread/20 pt-6 text-center sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} {shop.name}. All rights reserved.</p>
          <p>We never ask for passwords, PINs or OTP codes.</p>
        </div>
      </div>
    </footer>
  );
}