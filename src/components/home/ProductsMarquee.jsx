import { Link } from "react-router";
import paths from "../../router/path";
import ProductCard from "../shop/ProductCard";
import Marquee from "./Marquee";

/* Real product cards, drifting left. Shows nothing until products have loaded. */
export default function ProductsMarquee({ products }) {
  if (!products.length) return null;

  return (
    <section aria-labelledby="products-title" className="py-12 sm:py-16">
      <div className="mx-auto mb-6 flex max-w-5xl items-end justify-between gap-4 px-6">
        <h2 id="products-title" className="text-xl font-semibold sm:text-2xl">
          Our jewellery
        </h2>
        <Link
          to={paths.allProducts}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-border px-4 text-sm font-medium text-text transition-colors hover:bg-accent-soft"
        >
          All products
        </Link>
      </div>
      <Marquee
        items={products}
        getKey={(product) => product.id}
        renderItem={(product) => <ProductCard product={product} />}
        label="Products"
      />
    </section>
  );
}