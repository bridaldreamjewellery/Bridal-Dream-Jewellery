import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import AccountLayout from "./layouts/AccountLayout";
import AllProducts from "./pages/shop/AllProducts";
import Contact from "./pages/static/Contact";
import Disclaimer from "./pages/static/Disclaimer";
import FAQs from "./pages/static/FAQs";
import Home from "./pages/static/Home";
import Privacy from "./pages/static/Privacy";
import TermsAndConditions from "./pages/static/TermsAndConditions";
import Cart from "./pages/user/Cart";
import Profile from "./pages/user/Profile";
import Settings from "./pages/user/Settings";
import Wishlist from "./pages/user/Wishlist";
import paths from "./router/path";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={paths.home} element={<Home />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/faq" element={<FAQs />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/disclaimer" element={<Disclaimer />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path={paths.allProducts} element={<AllProducts />} />
        {paths.productRedirects.map((path) => (
          <Route
            key={path}
            path={path}
            element={<Navigate to={paths.allProducts} replace />}
          />
        ))}

        <Route element={<AccountLayout />}>
          <Route path={paths.profile} element={<Profile />} />
          <Route path={paths.settings} element={<Settings />} />
          <Route path={paths.cart} element={<Cart />} />
          <Route path={paths.wishlist} element={<Wishlist />} />
        </Route>

        <Route
          path={paths.unknown}
          element={<Navigate to={paths.settings} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;