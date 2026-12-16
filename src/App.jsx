import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { useSelector } from "react-redux";
import AccountLayout from "./layouts/AccountLayout";
import DocumentTitle from "./layouts/DocumentTitle";
import SiteLayout from "./layouts/SiteLayout";
import paths from "./router/path";
import SEO from "./components/SEO";

const AllProducts = lazy(() => import("./pages/shop/AllProducts"));
const Products = lazy(() => import("./pages/shop/Products"));
const Contact = lazy(() => import("./pages/static/Contact"));
const Components = lazy(() => import("./pages/static/Components"));
const Disclaimer = lazy(() => import("./pages/static/Disclaimer"));
const FAQs = lazy(() => import("./pages/static/FAQs"));
const Home = lazy(() => import("./pages/static/Home"));
const NotFound = lazy(() => import("./pages/static/NotFound"));
const Privacy = lazy(() => import("./pages/static/Privacy"));
const TermsAndConditions = lazy(() => import("./pages/static/TermsAndConditions"));
const Cart = lazy(() => import("./pages/user/Cart"));
const Profile = lazy(() => import("./pages/user/Profile"));
const Settings = lazy(() => import("./pages/user/Settings"));

function SaleAvailabilityNotice() {
  const error = useSelector((state) => state.products.sales.error);
  if (!error) return null;

  return (
    <p role="status" className="border-b border-border bg-accent-soft px-4 py-2 text-center text-sm text-text">
      Discount offers may not be up to date. {error}
    </p>
  );
}

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Bridal Dream",
  url: "https://jewellery.bridaldream.workers.dev/",
};

export function AppRoutes() {
  return (
    <>
      <SaleAvailabilityNotice />
      <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-8">Loading…</main>}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route
            path={paths.home}
            element={
              <>
                <SEO
                  title="Bridal Dream | Artificial Jewellery in Ichhra Bazar, Lahore"
                  description="Shop artificial jewellery in Ichhra Bazar, Lahore, including bridal sets, necklaces and fashion jewellery."
                  path="/"
                  jsonLd={[
                    organization,
                    {
                      "@context": "https://schema.org",
                      "@type": "WebSite",
                      name: "Bridal Dream",
                      url: "https://jewellery.bridaldream.workers.dev/",
                    },
                  ]}
                />
                <DocumentTitle title="Artificial Jewellery in Ichhra Bazar, Lahore"><Home /></DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/privacy"
            element={
              <>
                <SEO title="Privacy Policy | Bridal Dream" description="Learn how Bridal Dream collects and protects customer and order information." path="/p/privacy" />
              <DocumentTitle title="Privacy Policy">
                <Privacy />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/faq"
            element={
              <>
                <SEO title="Frequently Asked Questions | Bridal Dream" description="Answers about ordering, payment, delivery and returns at Bridal Dream." path="/p/faq" />
              <DocumentTitle title="FAQs">
                <FAQs />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/faqs"
            element={
              <>
                <SEO title="Frequently Asked Questions | Bridal Dream" description="Answers about ordering, payment, delivery and returns at Bridal Dream." path="/p/faqs" />
              <DocumentTitle title="FAQs">
                <FAQs />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/contact"
            element={
              <>
                <SEO title="Contact Bridal Dream" description="Contact Bridal Dream on WhatsApp or visit the shop in Ichhra Bazar, Lahore." path="/p/contact" />
              <DocumentTitle title="Contact Us">
                <Contact />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/disclaimer"
            element={
              <>
                <SEO title="Disclaimer | Bridal Dream" description="Important information about Bridal Dream artificial jewellery, photos and colour variations." path="/p/disclaimer" />
              <DocumentTitle title="Disclaimer">
                <Disclaimer />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/terms"
            element={
              <>
                <SEO title="Terms and Conditions | Bridal Dream" description="Read the ordering, payment, delivery and return terms for Bridal Dream." path="/p/terms" />
              <DocumentTitle title="Terms and Conditions">
                <TermsAndConditions />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/terms-and-conditions"
            element={
              <>
                <SEO title="Terms and Conditions | Bridal Dream" description="Read the ordering, payment, delivery and return terms for Bridal Dream." path="/p/terms-and-conditions" />
              <DocumentTitle title="Terms and Conditions">
                <TermsAndConditions />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path="/p/components"
            element={
              <>
                <SEO title="Components | Bridal Dream" description="Bridal Dream internal component showcase." path="/p/components" noindex />
              <DocumentTitle title="Components">
                <Components />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path={paths.allProducts}
            element={
              <>
                <SEO title="Shop Artificial Jewellery | Bridal Dream" description="Browse artificial jewellery and bridal sets from Bridal Dream in Lahore." path="/products" />
              <DocumentTitle title="All Products">
                <AllProducts />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path={paths.productDetail}
            element={
              <>
                <SEO
                  title="Product | Bridal Dream"
                  description="View product details and availability from Bridal Dream."
                  path={typeof window === "undefined" ? "/product" : window.location.pathname}
                />
              <DocumentTitle title="Product">
                <Products />
              </DocumentTitle>
              </>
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
              <>
                <SEO title="Page Not Found | Bridal Dream" description="The requested page could not be found." path="/404" noindex />
              <DocumentTitle title="Page Not Found">
                <NotFound />
              </DocumentTitle>
              </>
            }
          />
        </Route>

        <Route element={<AccountLayout />}>
          <Route
            path={paths.profile}
            element={
              <>
                <SEO title="Profile | Bridal Dream" description="Manage your local Bridal Dream profile." path="/user/profile" noindex />
              <DocumentTitle title="Profile">
                <Profile />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path={paths.settings}
            element={
              <>
                <SEO title="Settings | Bridal Dream" description="Manage your local Bridal Dream settings." path="/user/settings" noindex />
              <DocumentTitle title="Settings">
                <Settings />
              </DocumentTitle>
              </>
            }
          />
          <Route
            path={paths.cart}
            element={
              <>
                <SEO title="Cart | Bridal Dream" description="Review and place your Bridal Dream jewellery order." path="/user/cart" noindex />
              <DocumentTitle title="Cart">
                <Cart />
              </DocumentTitle>
              </>
            }
          />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;