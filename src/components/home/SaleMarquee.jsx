import { Link } from "react-router";
import paths from "../../router/path";
import ProductCard from "../shop/ProductCard";
import Marquee from "./Marquee";

/* Products that are on sale right now, drifting right. Hidden when nothing is on sale. */
export default function SaleMarquee({ products }) {
  if (!products.length) return null;

  return (
    <section aria-labelledby="sale-title" className="bg-surface-alt py-12 sm:py-16">
      <div className="mx-auto mb-6 flex max-w-5xl items-end justify-between gap-4 px-6">
        <div>
          <h2 id="sale-title" className="text-xl font-semibold sm:text-2xl">
            On sale now
          </h2>
          <p className="mt-1 text-sm text-muted">Offers are for a limited time.</p>
        </div>
        <Link
          to={paths.allProducts}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-accent-soft"
        >
          All products
        </Link>
      </div>
      <Marquee
        items={products}
        getKey={(product) => product.id}
        renderItem={(product) => <ProductCard product={product} />}
        reverse
        label="Products on sale"
      />
    </section>
  );
}