import { renderToString } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import store from "./store/store";
import SEO from "./components/SEO";
import Header from "./components/structure/Header";
import Footer from "./components/structure/Footer";
import Home from "./pages/static/Home";
import AllProducts from "./pages/shop/AllProducts";
import Privacy from "./pages/static/Privacy";
import FAQs from "./pages/static/FAQs";
import Contact from "./pages/static/Contact";
import Disclaimer from "./pages/static/Disclaimer";
import TermsAndConditions from "./pages/static/TermsAndConditions";

const pages = {
  "/": [Home, "Bridal Dream | Artificial Jewellery in Ichhra Bazar, Lahore", "Shop artificial jewellery in Ichhra Bazar, Lahore, including bridal sets, necklaces and fashion jewellery."],
  "/products": [AllProducts, "Shop Artificial Jewellery | Bridal Dream", "Browse artificial jewellery and bridal sets from Bridal Dream in Lahore."],
  "/p/privacy": [Privacy, "Privacy Policy | Bridal Dream", "Learn how Bridal Dream collects and protects customer and order information."],
  "/p/faq": [FAQs, "Frequently Asked Questions | Bridal Dream", "Answers about ordering, payment, delivery and returns at Bridal Dream."],
  "/p/faqs": [FAQs, "Frequently Asked Questions | Bridal Dream", "Answers about ordering, payment, delivery and returns at Bridal Dream."],
  "/p/contact": [Contact, "Contact Bridal Dream", "Contact Bridal Dream on WhatsApp or visit the shop in Ichhra Bazar, Lahore."],
  "/p/disclaimer": [Disclaimer, "Disclaimer | Bridal Dream", "Important information about Bridal Dream artificial jewellery, photos and colour variations."],
  "/p/terms": [TermsAndConditions, "Terms and Conditions | Bridal Dream", "Read the ordering, payment, delivery and return terms for Bridal Dream."],
  "/p/terms-and-conditions": [TermsAndConditions, "Terms and Conditions | Bridal Dream", "Read the ordering, payment, delivery and return terms for Bridal Dream."],
};

export function render(url) {
  const page = pages[url];
  if (!page) return "";
  const [Page, title, description] = page;
  return renderToString(
    <Provider store={store}>
      <ThemeProvider>
        <MemoryRouter initialEntries={[url]}>
          <div className="fixed inset-0 overflow-y-auto bg-bg font-body text-text">
            <SEO title={title} description={description} path={url} />
            <Header />
            <Page />
            <Footer />
          </div>
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  );
}
