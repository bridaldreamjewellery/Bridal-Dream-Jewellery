import { Outlet } from "react-router";
import Footer from "../components/structure/Footer";
import Header from "../components/structure/Header";

export default function SiteLayout() {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-bg font-body text-text">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}
