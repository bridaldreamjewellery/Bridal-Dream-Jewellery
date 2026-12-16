import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { useSelector } from "react-redux";
import AccountLayout from "./layouts/AccountLayout";
import DocumentTitle from "./layouts/DocumentTitle";
import SiteLayout from "./layouts/SiteLayout";
import AllProducts from "./pages/shop/AllProducts";
import Products from "./pages/shop/Products";
import Contact from "./pages/static/Contact";
import Components from "./pages/static/Components";
import Disclaimer from "./pages/static/Disclaimer";
import FAQs from "./pages/static/FAQs";
import Home from "./pages/static/Home";
import NotFound from "./pages/static/NotFound";
import Privacy from "./pages/static/Privacy";
import TermsAndConditions from "./pages/static/TermsAndConditions";
import Cart from "./pages/user/Cart";
import Profile from "./pages/user/Profile";
import Settings from "./pages/user/Settings";
import paths from "./router/path";

function SaleAvailabilityNotice() {
  const error = useSelector((state) => state.products.sales.error);
  if (!error) return null;

  return (
    <p role="status" className="border-b border-border bg-accent-soft px-4 py-2 text-center text-sm text-text">
      Discount offers may not be up to date. {error}
    </p>
  );
}

function App() {
  return (
    <BrowserRouter>
      <SaleAvailabilityNotice />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route
            path={paths.home}
            element={
              <DocumentTitle title="Artificial Jewellery in Ichhra Bazar, Lahore">
                <Home />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/privacy"
            element={
              <DocumentTitle title="Privacy Policy">
                <Privacy />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/faq"
            element={
              <DocumentTitle title="FAQs">
                <FAQs />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/faqs"
            element={
              <DocumentTitle title="FAQs">
                <FAQs />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/contact"
            element={
              <DocumentTitle title="Contact Us">
                <Contact />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/disclaimer"
            element={
              <DocumentTitle title="Disclaimer">
                <Disclaimer />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/terms"
            element={
              <DocumentTitle title="Terms and Conditions">
                <TermsAndConditions />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/terms-and-conditions"
            element={
              <DocumentTitle title="Terms and Conditions">
                <TermsAndConditions />
              </DocumentTitle>
            }
          />
          <Route
            path="/p/components"
            element={
              <DocumentTitle title="Components">
                <Components />
              </DocumentTitle>
            }
          />
          <Route
            path={paths.allProducts}
            element={
              <DocumentTitle title="All Products">
                <AllProducts />
              </DocumentTitle>
            }
          />
          <Route
            path={paths.productDetail}
            element={
              <DocumentTitle title="Product">
                <Products />
              </DocumentTitle>
            }
          />
          {paths.productRedirects.map((path) => (
            <Route
              key={path}
              path={path}
              element={<Navigate to={paths.allProducts} replace />}
            />
          ))}
          <Route
            path={paths.unknown}
            element={
              <DocumentTitle title="Page Not Found">
                <NotFound />
              </DocumentTitle>
            }
          />
        </Route>

        <Route element={<AccountLayout />}>
          <Route
            path={paths.profile}
            element={
              <DocumentTitle title="Profile">
                <Profile />
              </DocumentTitle>
            }
          />
          <Route
            path={paths.settings}
            element={
              <DocumentTitle title="Settings">
                <Settings />
              </DocumentTitle>
            }
          />
          <Route
            path={paths.cart}
            element={
              <DocumentTitle title="Cart">
                <Cart />
              </DocumentTitle>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;