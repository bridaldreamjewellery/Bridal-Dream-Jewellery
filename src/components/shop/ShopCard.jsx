/* One design for both cards: full photo with a frosted panel.
   Add to cart adds at once, or opens the colour sheet when the product has several colours. */
import { useState } from "react";
import { Link } from "react-router";
import { Check, Copy, ImageOff, ShoppingBag } from "lucide-react";
import paths from "../../router/path";
import ColorSheet from "./ColorSheet";
import useProductCardActions, { getProductPricing, money } from "./useProductCardActions";

export default function ShopCard({ product, isDuplicate = false, featured = false }) {
  const { needsColor, outOfStock, atLimit, inCart, cartLabel, addProductToCart } = useProductCardActions(product);
  const [failed, setFailed] = useState(false);
  const [pickOpen, setPickOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!product) return null;

  const image = product.thumbnailUrl ?? product.imageUrls?.[0];
  const { finalPrice, originalPrice, hasDiscount } = getProductPricing(product);
  const Icon = inCart && !outOfStock ? Check : ShoppingBag;
  const handleAdd = () => (needsColor ? setPickOpen(true) : addProductToCart());
  const copyLink = async () => {
    const url = `https://bridal-dream-jewellery.vercel.app/${encodeURIComponent(product.id)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <li className="min-w-0">
      <article
        className={`group relative w-full overflow-hidden rounded-2xl border border-border bg-surface-alt ${
          featured ? "aspect-[3/4.4]" : "aspect-[3/4]"
        }`}
      >
        {image && !failed ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className={`absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
              outOfStock ? "opacity-60 grayscale" : ""
            }`}
          />
        ) : (
          <ImageOff className="absolute left-1/2 top-1/3 size-9 -translate-x-1/2 text-muted" aria-hidden="true" />
        )}

        <Link
          to={paths.productDetailHref(product.id)}
          tabIndex={isDuplicate ? -1 : undefined}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-offset-[-3px]"
        />

        {hasDiscount && (
          <span className="pointer-events-none absolute left-3 top-3 z-20 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-surface/90 px-3 py-1 text-xs font-medium text-text shadow-sm backdrop-blur">
            {product.saleBadge || "Sale"}
          </span>
        )}
        <button
          type="button"
          tabIndex={isDuplicate ? -1 : undefined}
          onClick={copyLink}
          aria-label={copied ? "Product link copied" : `Copy link to ${product.name}`}
          title={copied ? "Link copied" : "Copy product link"}
          className="pointer-events-auto absolute right-3 top-3 z-30 grid size-11 place-items-center rounded-full border border-white/30 bg-surface/90 text-text shadow-sm backdrop-blur transition-colors hover:bg-surface"
        >
          {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        </button>

        {/* frosted panel */}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 rounded-xl border border-white/30 bg-surface/60 p-3 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10">
          <h3 className={`truncate font-medium text-text ${featured ? "text-base sm:text-lg" : "text-sm sm:text-base"}`}>
            {product.name}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="min-w-0 tabular-nums">
              {hasDiscount && <del className="block text-xs text-muted">{money(originalPrice)}</del>}
              <p className={`font-semibold text-text ${featured ? "text-base sm:text-xl" : "text-sm sm:text-lg"}`}>
                {money(finalPrice)}
              </p>
            </div>
            <button
              type="button"
              tabIndex={isDuplicate ? -1 : undefined}
              onClick={handleAdd}
              disabled={outOfStock || atLimit}
              aria-label={cartLabel}
              title={cartLabel}
              className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          {outOfStock && <p className="mt-1 text-xs text-muted">Sold out</p>}
        </div>
      </article>

      {pickOpen && (
        <ColorSheet product={product} onPick={addProductToCart} onClose={() => setPickOpen(false)} />
      )}
    </li>
  );
}

export function ShopCardSkeleton({ featured = false }) {
  return (
    <li className="min-w-0" aria-hidden="true">
      <div className={`w-full animate-pulse rounded-2xl border border-border bg-surface-alt ${featured ? "aspect-[3/4.4]" : "aspect-[3/4]"}`} />
    </li>
  );
}