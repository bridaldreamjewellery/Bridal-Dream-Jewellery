import { Outlet } from "react-router";
import SidePanel from "../components/user/SidePanel";

export default function AccountLayout() {
  return (
    <main>
      <SidePanel />
      <section>
        <Outlet />
      </section>
    </main>
  );
}
