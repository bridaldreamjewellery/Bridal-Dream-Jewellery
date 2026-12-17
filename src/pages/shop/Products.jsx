import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import CheckoutDrawer from "../../components/shop/CheckoutDrawer";
import ColorSheet from "../../components/shop/ColorSheet";
import SaleTimer from "../../components/shop/SaleTimer";
import ImagePreview from "../../components/shop/ImagePreview";
import ProductGallery from "../../components/shop/ProductGallery";
import ReadMore from "../../components/shop/ReadMore";
import ProductRow from "../../components/shop/ProductRow";
import ProductCard, { ProductCardSkeleton } from "../../components/shop/ProductCard";
import { getProductPricing, money } from "../../components/shop/useProductCardActions";
import DocumentTitle from "../../layouts/DocumentTitle";
import paths from "../../router/path";
import NotFound from "../static/NotFound";
import { addToCart, selectCartItems } from "../../store/features/cartSlice";
import { fetchOnSale, fetchProductById, selectOnSale, selectProductDetail } from "../../store/features/productsSlice";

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

const HEADER_OFFSET = 80; // height of the site header, in px

/* Sticky position for one column. A short column stays under the header; a column
   taller than the screen scrolls until its end shows, then stays there. */
function useStickyTop() {
  const [node, setNode] = useState(null);
  const [top, setTop] = useState(HEADER_OFFSET);

  useEffect(() => {
    if (!node) return undefined;
    const update = () => setTop(Math.min(HEADER_OFFSET, window.innerHeight - node.offsetHeight - 24));
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [node]);

  return [setNode, top];
}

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
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 tabular-nums">
        <span className="flex gap-1.5 items-baseline">
          <span className="text-xl font-semibold md:text-2xl">{money(finalPrice)}</span>
          {hasDiscount && <del className="text-sm text-muted">{money(originalPrice)}</del>}
        </span>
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
  const [copied, setCopied] = useState(false);
  const dispatch = useDispatch();
  const detail = useSelector(selectProductDetail);
  const cartItems = useSelector(selectCartItems);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const mainImageRef = useRef(null);
  const onSale = useSelector(selectOnSale);
  const relatedItems = useSelector((state) => state.products.related[detail.product?.slug]);
  const [imageColumnRef, imageTop] = useStickyTop();
  const [infoColumnRef, infoTop] = useStickyTop();

  useEffect(() => {
    dispatch(fetchOnSale(100));
  }, [dispatch]);

  // opening a product from the rows below starts at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [productId]);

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
  // the sale just ended: load the product again so the normal price shows
  const handleSaleEnd = () => dispatch(fetchProductById(productId));

  const copyProductLink = async () => {
    const url = `https://bridal-dream-jewellery.vercel.app/${encodeURIComponent(productId)}`;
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

  // An aborted request (React re-runs the effect in development) is not an
  // error the visitor should see: keep showing the skeleton instead.
  const aborted = detail.status === "failed" && /abort/i.test(String(detail.error ?? ""));
  if (detail.status === "loading" || detail.status === "idle" || aborted) {
    return <main><ProductDetailSkeleton /></main>;
  }

  if (detail.status === "failed" || !product) {
    if (detail.error === "We could not find that.") {
      return (
        <DocumentTitle title="Page Not Found">
          <NotFound />
        </DocumentTitle>
      );
    }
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
  const similar = (relatedItems ?? [])
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 8);
  const deals = onSale.items.filter((p) => p.id !== product.id).slice(0, 8);
  const dealsLoading = onSale.status === "idle" || onSale.status === "loading";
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

        <article key={product.id} className={grid}>
          <div ref={imageColumnRef} style={{ top: imageTop }} className="min-w-0 md:sticky md:self-start">
            <ProductGallery
              images={images}
              image={image}
              alt={product.name}
              onSelect={setSelectedImage}
              onOpen={() => setPreviewOpen(true)}
              mainRef={mainImageRef}
            />
          </div>

          <div ref={infoColumnRef} style={{ top: infoTop }} className="flex min-w-0 flex-col items-start gap-4 md:sticky md:self-start">
            {product.category && <p className="text-sm text-muted capitalize">{product.category}</p>}
            <div className="flex w-full items-start justify-between gap-3">
              <h1 className="flex min-w-0 items-start gap-2 text-3xl font-semibold sm:text-4xl">
                <span className="min-w-0 break-words">{product.name}</span>
                {!product.available && (
                  <span className="mt-1.5 inline-flex shrink-0 items-center rounded-full border border-accent/25 bg-accent-soft px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
                    Sold
                  </span>
                )}
              </h1>
              <button
                type="button"
                onClick={copyProductLink}
                aria-label={copied ? "Product link copied" : "Copy product link"}
                title={copied ? "Link copied" : "Copy product link"}
                className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-surface text-text hover:bg-accent-soft"
              >
                {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
              </button>
            </div>

            {product.onSale && product.saleEndsAt && (
              <SaleTimer key={product.saleEndsAt} endsAt={product.saleEndsAt} onEnd={handleSaleEnd} />
            )}

            {/* large screens: the buy box sits here, above the details */}
            <div className="hidden w-full rounded-2xl border border-border bg-surface p-4 md:block">
              {purchaseBox}
            </div>

            {product.description && (
              <ReadMore collapsedHeight={112}>
                <p className="leading-7 whitespace-pre-line text-muted">{product.description}</p>
              </ReadMore>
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

            {product.tags?.length > 0 && (
              <ReadMore collapsedHeight={72}>
                <ul className="flex flex-wrap gap-2" aria-label="Tags">
                  {product.tags.map((tag) => (
                    <li key={tag} className="flex h-8 items-center rounded-full border border-border px-3 text-sm text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
              </ReadMore>
            )}
          </div>
        </article>

        {similar.length > 0 && (
          <ProductRow className="mt-12" title="More like this" count={similar.length} busy={false}>
            {similar.map((p) => <ProductCard key={p.id} product={p} />)}
          </ProductRow>
        )}

        {(dealsLoading || deals.length > 0) && (
          <ProductRow className="mt-10" title="On sale" count={deals.length} busy={dealsLoading}>
            {dealsLoading
              ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
              : deals.map((p) => <ProductCard key={p.id} product={p} />)}
          </ProductRow>
        )}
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