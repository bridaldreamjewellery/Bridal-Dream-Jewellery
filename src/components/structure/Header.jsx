import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink } from "react-router";
import ThemeToggle from "../../ui/custom/controls/ThemeToggle";
import paths from "../../router/path";
import { shop } from "../../data/shop";

const pages = [
  { label: "Shop", to: paths.allProducts },
  { label: "FAQs", to: "/p/faqs" },
  { label: "Contact", to: "/p/contact" },
];

const legal = [
  { label: "Terms", to: "/p/terms" },
  { label: "Privacy", to: "/p/privacy" },
  { label: "Disclaimer", to: "/p/disclaimer" },
];

const SLIDE_MS = 300;

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-5",
  "aria-hidden": "true",
};

const UserIcon = () => (
  <svg {...icon}><circle cx="12" cy="8" r="4" /><path d="M4 20c1.2-4 4.2-6 8-6s6.8 2 8 6" /></svg>
);
const BagIcon = () => (
  <svg {...icon}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
const MenuIcon = () => (
  <svg {...icon}><path d="M4 8h16M4 16h16" /></svg>
);
const CloseIcon = () => (
  <svg {...icon}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

const iconBtn =
  "grid size-9 place-items-center rounded-sm text-muted transition-colors hover:text-accent sm:size-10";

const desktopLink = ({ isActive }) =>
  `border-b py-1 transition-colors hover:text-accent ${
    isActive ? "border-thread text-text" : "border-transparent text-muted"
  }`;

/* Finds the element that actually scrolls (the page container, since the
   body itself is fixed) so it can be frozen while the menu is open. */
function scrollParent(node) {
  let el = node?.parentElement;
  while (el && el !== document.body) {
    const oy = getComputedStyle(el).overflowY;
    if (oy === "auto" || oy === "scroll") return el;
    el = el.parentElement;
  }
  return document.documentElement;
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const burgerRef = useRef(null);
  const closeRef = useRef(null);
  const close = () => setOpen(false);

  // Freeze the page while the menu is open: nothing behind it can scroll
  useEffect(() => {
    if (!open) return;
    const target = scrollParent(headerRef.current);
    const prevTarget = target.style.overflow;
    const prevBody = document.body.style.overflow;
    target.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      target.style.overflow = prevTarget;
      document.body.style.overflow = prevBody;
    };
  }, [open]);

  // Escape closes it, and so does growing the window to desktop size
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 640px)");
    const onChange = (e) => e.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onChange);
    };
  }, [open]);

  // Keyboard users: focus moves into the menu, then back to the button
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) burgerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const drawerLink = ({ isActive }) =>
    `block py-3.5 font-heading text-3xl font-light transition-colors ${
      isActive ? "text-text" : "text-muted hover:text-accent"
    }`;

  /* The menu is rendered into <body> so no page animation or blur around the
     header can ever put it behind other content or make it see-through. */
  const drawer = (
    <div
      className="fixed inset-0 z-40 sm:hidden"
      style={{
        visibility: open ? "visible" : "hidden",
        transition: `visibility 0s linear ${open ? 0 : SLIDE_MS}ms`,
      }}
    >
      {/* dim layer: tapping it closes the menu; it never scrolls */}
      <div
        className={`absolute inset-0 touch-none overscroll-contain bg-overlay backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={close}
        aria-hidden="true"
      />

      {/* the panel slides in from the right and has a solid background */}
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-[min(20rem,86vw)] flex-col overflow-y-auto overscroll-contain border-l border-thread/40 bg-bg px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-text shadow-[-12px_0_40px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-12 items-center justify-between">
          <span className="font-heading text-xl font-medium tracking-wide">{shop.name}</span>
          <button
            ref={closeRef}
            type="button"
            className={iconBtn}
            aria-label="Close menu"
            onClick={close}
          >
            <CloseIcon />
          </button>
        </div>

        <nav aria-label="Main" className="mt-6">
          <ul className="divide-y divide-thread/25 border-y border-thread/25">
            {pages.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} onClick={close} className={drawerLink}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 divide-y divide-thread/25 border-y border-thread/25">
          <Link
            to={paths.profile}
            onClick={close}
            className="flex items-center gap-3 py-3.5 text-muted transition-colors hover:text-accent"
          >
            <UserIcon />
            <span>Profile</span>
          </Link>
          <div className="flex items-center justify-between py-1.5 text-muted">
            <span className="pl-0.5">Theme</span>
            <ThemeToggle />
          </div>
        </div>

        <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-8 text-sm text-muted">
          {legal.map((l) => (
            <li key={l.to}>
              <Link to={l.to} onClick={close} className="hover:text-accent">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-thread/30 bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur"
      >
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* left: logo / name */}
          <Link to={paths.home} onClick={close} className="font-heading text-xl font-medium tracking-wide sm:text-2xl">
            {shop.name}
          </Link>

          {/* right: column one = pages, column two = icons */}
          <div className="flex items-center gap-8">
            <nav className="hidden items-center gap-7 text-sm sm:flex" aria-label="Main">
              {pages.map((l) => (
                <NavLink key={l.to} to={l.to} className={desktopLink}>
                  {l.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center">
              {/* profile and theme live in the menu on small screens */}
              <Link to={paths.profile} className={`${iconBtn} hidden sm:grid`} aria-label="Profile">
                <UserIcon />
              </Link>
              <div className="hidden sm:block">
                <ThemeToggle />
              </div>
              <Link to={paths.cart} className={iconBtn} aria-label="Cart">
                <BagIcon />
              </Link>
              <button
                ref={burgerRef}
                type="button"
                className={`${iconBtn} sm:hidden`}
                aria-label="Open menu"
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen(true)}
              >
                <MenuIcon />
              </button>
            </div>
          </div>
        </div>
      </header>

      {createPortal(drawer, document.body)}
    </>
  );
}