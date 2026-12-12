import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import CheckoutDrawer from "../../components/shop/CheckoutDrawer";
import ColorSheet from "../../components/shop/ColorSheet";
import ImagePreview from "../../components/shop/ImagePreview";
import { getProductPricing, money } from "../../components/shop/useProductCardActions";
import paths from "../../router/path";
import { addToCart, selectCartItems } from "../../store/features/cartSlice";
import { fetchProductById, selectProductDetail } from "../../store/features/productsSlice";

const page = "mx-auto max-w-5xl px-6 pt-6 pb-8";
const grid = "mt-6 grid gap-8 md:grid-cols-2 md:gap-12";
const sk = "animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none";

/* The action bar touches the left, right and bottom edges of the screen. It is
   the last thing inside <main>, so when the footer comes into view the bar
   stops above it and scrolls away with the page instead of covering it. */
const bar =
  "sticky bottom-0 z-20 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]";
const barInner = "mx-auto max-w-5xl px-6 py-3";
const btnBase =
  "inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${btnBase} bg-accent text-on-accent hover:bg-accent-hover`;
const secondary = `${btnBase} border border-border hover:bg-accent-soft`;

function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className={`flex items-center gap-2 ${last ? "min-w-0" : ""}`}>
              {item.to && !last ? (
                <Link to={item.to} className="py-1 hover:text-accent">{item.label}</Link>
              ) : (
                <span className={`py-1 ${last ? "truncate text-text" : ""}`} aria-current={last ? "page" : undefined}>
                  {item.label}
                </span>
              )}
              {!last && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* Price on the first row, Buy now on the second, Add to cart on the third.
   Colours are never shown here: they are chosen in the checkout form (Buy now)
   or in the colour sheet (Add to cart). */
function PurchaseBox({ price, available, atLimit, added, onAdd, onBuy }) {
  const { finalPrice, originalPrice, hasDiscount, badge } = price;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
        <span className="text-xl font-semibold md:text-2xl">{money(finalPrice)}</span>
        {hasDiscount && <del className="text-sm text-muted">{money(originalPrice)}</del>}
        {hasDiscount && <span className="rounded-lg bg-accent-soft px-2 py-0.5 text-sm text-text">{badge}</span>}
      </div>
      <button type="button" className={`${primary} w-full`} disabled={!available} onClick={onBuy}>
        Buy now
      </button>
      <button
        type="button"
        className={`${secondary} w-full`}
        aria-live="polite"
        disabled={!available || atLimit}
        onClick={onAdd}
      >
        {!available ? "Sold out" : atLimit ? "Limit reached" : added ? "Added" : "Add to cart"}
      </button>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <>
      <div className={page} role="status" aria-label="Loading product" aria-busy="true">
        <span className="sr-only">Loading product details…</span>
        <div className="flex items-center gap-2" aria-hidden="true">
          <div className={`${sk} h-4 w-12`} />
          <div className={`${sk} h-4 w-12`} />
          <div className={`${sk} h-4 w-20`} />
          <div className={`${sk} h-4 w-32`} />
        </div>
        <div className={grid} aria-hidden="true">
          <div>
            <div className={`${sk} aspect-square rounded-2xl`} />
            <div className="mt-3 flex gap-3">
              <div className={`${sk} size-16 sm:size-20`} />
              <div className={`${sk} size-16 sm:size-20`} />
              <div className={`${sk} size-16 sm:size-20`} />
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div className={`${sk} h-4 w-20`} />
            <div className={`${sk} h-10 w-3/4`} />
            <div className="hidden w-full flex-col gap-2 rounded-2xl border border-border p-4 md:flex">
              <div className={`${sk} h-7 w-32`} />
              <div className={`${sk} h-11 w-full`} />
              <div className={`${sk} h-11 w-full`} />
            </div>
            <div className={`${sk} h-4 w-full`} />
            <div className={`${sk} h-4 w-4/5`} />
            <div className={`${sk} mt-2 h-4 w-2/3`} />
            <div className={`${sk} h-4 w-1/2`} />
          </div>
        </div>
      </div>
      <div className={`${bar} md:hidden`} aria-hidden="true">
        <div className={barInner}>
          <div className="flex flex-col gap-2">
            <div className={`${sk} h-6 w-28`} />
            <div className={`${sk} h-11 w-full`} />
            <div className={`${sk} h-11 w-full`} />
          </div>
        </div>
      </div>
    </>
  );
}

export default function Products() {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const detail = useSelector(selectProductDetail);
  const cartItems = useSelector(selectCartItems);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const mainImageRef = useRef(null);

  useEffect(() => {
    const request = dispatch(fetchProductById(productId));
    return () => request.abort();
  }, [dispatch, productId]);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  const product = detail.product;
  const images = product
    ? [...new Set([product.thumbnailUrl, ...(product.imageUrls ?? [])].filter(Boolean))]
    : [];
  const image = images.includes(selectedImage) ? selectedImage : images[0];

  const colors = product?.colors ?? [];
  const multiColor = colors.length > 1;
  // One colour is used on its own. With several, the visitor picks one in the colour sheet.
  const color = colors.length === 1 ? colors[0] : null;
  const line = multiColor
    ? null
    : cartItems.find((item) => item.productId === product?.id && (item.color ?? null) === color);
  const atLimit = (line?.quantity ?? 0) >= Math.min(product?.maxQuantity ?? 20, 20);

  const addWithColor = (chosen) => {
    dispatch(addToCart({ product, quantity: 1, color: chosen }));
    setAdded(true);
  };
  const handleAdd = () => {
    if (multiColor) setColorOpen(true);
    else if (!atLimit) addWithColor(color);
  };
  // "Buy now" opens the checkout form (the colour is chosen there); the cart is not touched
  const handleBuyNow = () => setCheckoutOpen(true);

  // An aborted request (React re-runs the effect in development) is not an
  // error the visitor should see: keep showing the skeleton instead.
  const aborted = detail.status === "failed" && /abort/i.test(String(detail.error ?? ""));
  if (detail.status === "loading" || detail.status === "idle" || aborted) {
    return <main><ProductDetailSkeleton /></main>;
  }

  if (detail.status === "failed" || !product) {
    return (
      <main className={page}>
        <Breadcrumbs items={[{ label: "Home", to: paths.home }, { label: "Shop", to: paths.allProducts }, { label: "Product" }]} />
        <p className="py-8" role="alert">{detail.error || "This product is not available."}</p>
        <Link to={paths.allProducts} className="text-accent hover:underline">Back to products</Link>
      </main>
    );
  }

  const { finalPrice, originalPrice, hasDiscount, percent } = getProductPricing(product);
  const purchaseBox = (
    <PurchaseBox
      price={{ finalPrice, originalPrice, hasDiscount, badge: product.saleBadge || `${percent}% off` }}
      available={product.available}
      atLimit={atLimit}
      added={added}
      onAdd={handleAdd}
      onBuy={handleBuyNow}
    />
  );
  const crumbs = [
    { label: "Home", to: paths.home },
    { label: "Shop", to: paths.allProducts },
    ...(product.category ? [{ label: product.category }] : []),
    { label: product.name },
  ];

  return (
    <main>
      <div className={page}>
        <Breadcrumbs items={crumbs} />

        <article className={grid}>
          <div>
            <button
              ref={mainImageRef}
              type="button"
              disabled={!image}
              onClick={() => setPreviewOpen(true)}
              aria-label={image ? `Open preview of ${product.name}` : undefined}
              className="relative grid aspect-square w-full cursor-zoom-in place-items-center overflow-hidden rounded-2xl border border-border bg-surface-alt text-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default"
            >
              {image ? (
                <img src={image} alt={product.name} className="absolute inset-0 size-full object-cover" />
              ) : (
                <span>No image yet</span>
              )}
            </button>

            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Product images">
                {images.map((url, index) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setSelectedImage(url)}
                    aria-label={`View image ${index + 1} of ${product.name}`}
                    aria-pressed={url === image}
                    className={`size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-surface-alt transition-colors sm:size-20 ${
                      url === image ? "border-accent" : "border-transparent hover:border-border"
                    }`}
                  >
                    <img src={url} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col items-start gap-4">
            {product.category && <p className="text-sm text-muted capitalize">{product.category}</p>}
            <h1 className="text-3xl font-semibold sm:text-4xl">{product.name}</h1>

            {/* large screens: the buy box sits here, above the details */}
            <div className="hidden w-full rounded-2xl border border-border bg-surface p-4 md:block">
              {purchaseBox}
            </div>

            {product.description && (
              <p className="leading-7 whitespace-pre-line text-muted">{product.description}</p>
            )}

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {product.sku && <><dt className="text-muted">SKU</dt><dd>{product.sku}</dd></>}
              {product.material && <><dt className="text-muted">Material</dt><dd>{product.material}</dd></>}
              {product.sizeInfo && <><dt className="text-muted">Size</dt><dd>{product.sizeInfo}</dd></>}
              {multiColor && <><dt className="text-muted">Colours</dt><dd>{colors.join(", ")}</dd></>}
              <dt className="text-muted">Availability</dt>
              <dd>
                {!product.available
                  ? "Sold out"
                  : product.stock > 0 && product.stock <= 5
                    ? `Only ${product.stock} left`
                    : "In stock"}
              </dd>
            </dl>

            {product.tags?.length > 0 && <p className="text-sm text-muted">{product.tags.join(" · ")}</p>}
          </div>
        </article>
      </div>

      {/* phones: fixed to the bottom edge, stops above the footer */}
      <div className={`${bar} md:hidden`}>
        <div className={barInner}>{purchaseBox}</div>
      </div>

      {checkoutOpen && product.id && (
        <CheckoutDrawer product={product} color={color} onClose={() => setCheckoutOpen(false)} />
      )}

      {colorOpen && (
        <ColorSheet product={product} onPick={addWithColor} onClose={() => setColorOpen(false)} />
      )}

      {previewOpen && images.length > 0 && (
        <ImagePreview
          images={images}
          index={Math.max(0, images.indexOf(image))}
          alt={product.name}
          onIndexChange={setSelectedImage}
          onClose={() => setPreviewOpen(false)}
          returnFocusRef={mainImageRef}
        />
      )}
    </main>
  );
}