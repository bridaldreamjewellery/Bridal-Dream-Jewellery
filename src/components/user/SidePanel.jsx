import { NavLink } from "react-router";
import paths from "../../router/path";

export default function SidePanel() {
  return (
    <nav aria-label="Account navigation">
      <NavLink to={paths.profile}>Profile</NavLink>
      <NavLink to={paths.settings}>Settings</NavLink>
      <NavLink to={paths.cart}>Cart</NavLink>
      <NavLink to={paths.wishlist}>Wishlist</NavLink>
    </nav>
  );
}
