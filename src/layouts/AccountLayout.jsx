import { NavLink, Outlet } from "react-router";
import Footer from "../components/structure/Footer";
import Header from "../components/structure/Header";
import paths from "../router/path";

const tabs = [
  { to: paths.cart, label: "Cart" },
  { to: paths.profile, label: "Profile" },
  { to: paths.settings, label: "Settings" },
];

export default function AccountLayout() {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-bg font-body text-text">
      <Header />
      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <nav aria-label="Your account" className="mb-8 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex h-11 shrink-0 items-center rounded-xl border px-4 text-sm transition-colors duration-300 ${
                  isActive ? "border-accent bg-accent text-on-accent" : "border-border text-muted hover:bg-accent-soft"
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}