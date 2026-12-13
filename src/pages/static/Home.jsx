import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, selectProductList } from "../../store/features/productsSlice";
import HeroSection from "../../components/home/HeroSection";
import ProductsMarquee from "../../components/home/ProductsMarquee";
import SaleMarquee from "../../components/home/SaleMarquee";
import Faqs from "../../components/home/Faqs";
import HandwrittenLogo from "../../components/home/HandwrittenLogo";

/* HOME: hero wheel, real product cards drifting left, sale products drifting right, FAQs.
   Products are loaded once here and shared by the sections. The header and footer come from SiteLayout. */
const LOAD_COUNT = 40;
const MARQUEE_COUNT = 16;
const INTRO_FADE_MS = 300;

// selectProductList may return the array itself or an object that holds it
const toArray = (list) => (Array.isArray(list) ? list : (list?.items ?? list?.rows ?? list?.documents ?? []));

function HandwrittenLoader() {
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    if (visible) return undefined;
    const timer = setTimeout(() => setMounted(false), INTRO_FADE_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Bridal Dream"
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-bg transition-opacity duration-300 motion-reduce:transition-none ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <HandwrittenLogo
        onDone={() => setVisible(false)}
        className="h-auto max-h-[70vh] w-[min(78vw,26rem)]"
      />
    </div>
  );
}

export default function Home() {
  const dispatch = useDispatch();
  const list = useSelector(selectProductList);

  useEffect(() => {
    dispatch(fetchProducts({ limit: LOAD_COUNT }));
  }, [dispatch]);

  const products = useMemo(() => toArray(list), [list]);
  const onSale = useMemo(() => products.filter((product) => product.onSale && product.available !== false), [products]);

  return (
    <>
      <div className="w-full max-w-full overflow-x-clip">
        <HeroSection />
        <ProductsMarquee products={products.slice(0, MARQUEE_COUNT)} />
        <SaleMarquee products={onSale} />
        <Faqs />
      </div>
      <HandwrittenLoader />
    </>
  );
}