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
    <footer className="border-t border-thread/40 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm text-muted">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <p className="font-heading text-2xl font-medium text-text">{shop.name}</p>
            <p className="mt-3 leading-relaxed">
              Artificial jewellery from our shop in {shop.area}. Delivered to your door, with Cash on Delivery or advance payment.
            </p>
            <ul className="mt-4 space-y-1.5">
              {shop.contacts.map((c) => (
                <li key={c.wa}>
                  <a
                    href={waLink(c.wa)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text underline-offset-4 hover:underline"
                  >
                    {c.display}
                  </a>{" "}
                  <span>
                    {c.name}
                    {c.role && ` (${c.role})`}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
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

        <div className="mt-10 flex flex-col gap-2 border-t border-thread/20 pt-6 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} {shop.name}. All rights reserved.</p>
          <p>We never ask for passwords, PINs or OTP codes.</p>
        </div>
      </div>
    </footer>
  );
}