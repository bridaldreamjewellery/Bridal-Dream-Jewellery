import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink } from "react-router";
import "@fontsource/great-vibes";
import ThemeToggle from "../../ui/custom/controls/ThemeToggle";
import Logo from "../../ui/custom/logo/Logo";
import paths from "../../router/path";
import { ShopIcon, HelpIcon, ChatIcon, DocIcon, LockIcon, InfoIcon, UserIcon, BagIcon, MenuIcon, CloseIcon } from "../../ui/custom/Icons/Icons";

const pages = [
  { label: "Shop", to: paths.allProducts, Icon: ShopIcon },
  { label: "FAQs", to: "/p/faqs", Icon: HelpIcon },
  { label: "Contact", to: "/p/contact", Icon: ChatIcon },
];

const legal = [
  { label: "Terms", to: "/p/terms", Icon: DocIcon },
  { label: "Privacy", to: "/p/privacy", Icon: LockIcon },
  { label: "Disclaimer", to: "/p/disclaimer", Icon: InfoIcon, UserIcon, BagIcon, MenuIcon, CloseIcon },
];

const SLIDE_MS = 300;

const iconBtn =
  "grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent";

// The current page is underlined
const desktopLink = ({ isActive }) =>
  `flex items-center gap-2 border-b-2 py-1 transition-colors hover:text-text ${
    isActive ? "border-accent text-text" : "border-transparent text-muted"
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
    `flex items-center gap-3 rounded-xl px-3 py-3 text-lg transition-colors hover:bg-accent-soft ${
      isActive ? "bg-accent-soft font-medium text-text" : "text-muted"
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
        className={`absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col overflow-y-auto overscroll-contain border-r border-border bg-bg px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-text shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-12 flex-row-reverse items-center justify-between">
          <Logo className="text-2xl font-semibold" />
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

        <nav aria-label="Main" className="mt-6 mb-6">
          <ul>
            {[...pages, ...legal].map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} onClick={close} className={drawerLink}>
                  <l.Icon />
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto shrink-0 rounded-2xl border border-border px-4">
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

      </aside>
    </div>
  );

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-border bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur"
      >
        {/* phones: menu, centred name, cart. Larger screens: name, pages, icons */}
        <div className="mx-auto grid h-16 max-w-5xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:grid-cols-[1fr_auto_1fr] sm:px-6">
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

          <Link
            to={paths.home}
            onClick={close}
            aria-label="Home"
            className="flex min-w-0 justify-center text-2xl font-semibold sm:justify-start sm:text-3xl md:text-4xl"
          >
            <Logo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm sm:flex md:gap-9" aria-label="Main">
            {pages.map((l) => (
              <NavLink key={l.to} to={l.to} className={desktopLink}>
                <l.Icon className="size-4" />
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center justify-end">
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
          </div>
        </div>

      </header>

      {createPortal(drawer, document.body)}
    </>
  );
}