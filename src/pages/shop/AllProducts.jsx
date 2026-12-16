import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "@fontsource/great-vibes";
import { useDispatch, useSelector } from "react-redux";
import { SlidersHorizontal, X } from "lucide-react";
import FeaturedCard, { FeaturedCardSkeleton } from "../../components/shop/FeaturedCard";
import ProductRow from "../../components/shop/ProductRow";
import ProductCard, { ProductCardSkeleton } from "../../components/shop/ProductCard";
import SimpleButton from "../../ui/custom/buttons/SimpleButton";
import SearchInput from "../../ui/custom/inputs/SearchInput";
import SelectInput from "../../ui/custom/inputs/SelectInput";
import {
  fetchFeatured,
  fetchOnSale,
  fetchProducts,
  selectFeatured,
  selectOnSale,
  selectProductList,
} from "../../store/features/productsSlice";

const SORTS = [
  { value: "featured", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "priceLow", label: "Price: low to high" },
  { value: "priceHigh", label: "Price: high to low" },
];

const PRICES = [
  { value: "all", label: "Any price" },
  { value: "0-1000", label: "Up to Rs 1,000" },
  { value: "1001-3000", label: "Rs 1,001 to 3,000" },
  { value: "3001-", label: "Above Rs 3,000" },
];

const SHOW = [
  { value: "all", label: "Everything" },
  { value: "stock", label: "In stock" },
  { value: "sale", label: "On sale" },
];

const NO_FILTERS = { category: "all", price: "all", show: "all" };
const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";

// Turns "1001-3000" into the price limits productService understands
function priceRange(value) {
  if (value === "all") return {};
  const [min, max] = value.split("-");
  return { minPrice: Number(min), maxPrice: max ? Number(max) : undefined };
}

// Sale prices are worked out in the browser, so the "On sale" view is filtered here
function matchesSale(product, { category, price }, search) {
  const { minPrice = 0, maxPrice = Infinity } = priceRange(price);
  return (
    (category === "all" || product.category === category) &&
    product.price >= minPrice &&
    product.price <= (maxPrice ?? Infinity) &&
    product.name.toLowerCase().includes(search.trim().toLowerCase())
  );
}

// Show a wider page window while retaining quick access to the first and last pages.
function pageNumbers(current, total) {
  const windowSize = 7;
  if (total <= windowSize) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const start = Math.max(
    1,
    Math.min(current - Math.floor(windowSize / 2), total - windowSize + 1)
  );
  const end = start + windowSize - 1;
  const pages = Array.from({ length: windowSize }, (_, index) => start + index);

  if (start > 1) pages.unshift(...(start > 2 ? [1, "gap-start"] : [1]));
  if (end < total) pages.push(...(end < total - 1 ? ["gap-end", total] : [total]));
  return pages;
}

export default function AllProducts() {
  const dispatch = useDispatch();
  const featured = useSelector(selectFeatured);
  const onSale = useSelector(selectOnSale);
  const list = useSelector(selectProductList);
  const productsRef = useRef(null);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const setFilter = (key) => (value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const activeCount = Object.values(filters).filter((value) => value !== "all").length;
  const saleOnly = filters.show === "sale";
  const visible = saleOnly
    ? onSale.items.filter((product) => matchesSale(product, filters, search))
    : list.items;
  const [categories, setCategories] = useState([]);
  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...categories.map((c) => ({ value: c, label: c })),
  ];

  useEffect(() => {
    dispatch(fetchFeatured(4));
    dispatch(fetchOnSale(100));
  }, [dispatch]);

  // remember every category seen, so the choices don't vanish after filtering
  useEffect(() => {
    const found = [...list.items, ...featured.items, ...onSale.items].map((p) => p.category).filter(Boolean);
    setCategories((current) => {
      const next = [...new Set([...current, ...found])];
      return next.length === current.length ? current : next;
    });
  }, [list.items, featured.items, onSale.items]);

  const load = useCallback(
    () =>
      dispatch(
        fetchProducts({
          search,
          sort,
          page,
          category: filters.category === "all" ? undefined : filters.category,
          inStockOnly: filters.show === "stock",
          ...priceRange(filters.price),
        })
      ),
    [dispatch, search, sort, page, filters]
  );

  useEffect(() => {
    const request = load();
    return () => request.abort(); // an older search must not overwrite a newer one
  }, [load]);

  // a cancelled request is reported as "Aborted"; keep showing the skeleton for it
  const failed = list.status === "failed" && list.error !== "Aborted";
  const loading = saleOnly
    ? onSale.status === "idle" || onSale.status === "loading"
    : !failed && list.status !== "succeeded";

  const clearSearch = () => {
    setSearch("");
    setPage(1);
  };

  const handleSearch = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  // Filter sidebar: freeze the page behind it and close on Escape
  useEffect(() => {
    if (!showFilters) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setShowFilters(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [showFilters]);

  const goToPage = (next) => {
    setPage(next);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    productsRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };

  const row = (key, title, state, Card, isFeatured) => {
    const busy = state.status === "idle" || state.status === "loading";
    if (!busy && state.items.length === 0) return null;
    return (
      <ProductRow
        key={key}
        className="mb-10"
        title={title}
        count={Math.min(state.items.length, 8)}
        busy={busy}
      >
        {busy
          ? Array.from({ length: 4 }, (_, i) =>
              isFeatured ? (
                <FeaturedCardSkeleton key={i} />
              ) : (
                <ProductCardSkeleton key={i} />
              )
            )
          : state.items.slice(0, 8).map((product) => <Card key={product.id} product={product} />)}
      </ProductRow>
    );
  };

  const featuredRow = row("featured", "Featured", featured, FeaturedCard, true);
  const saleRow = row("sale", "On sale", onSale, ProductCard, false);

  const products = (
    <section key="products" ref={productsRef} className="scroll-mt-20" aria-busy={loading}>
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-4xl leading-tight sm:text-5xl" style={{ fontFamily: "'Great Vibes', cursive" }}>{search ? `Results for “${search}”` : "All products"}</h2>
        {!loading && !failed && (
          <p className="text-sm text-muted" aria-live="polite">
            {saleOnly ? visible.length : list.total} {(saleOnly ? visible.length : list.total) === 1 ? "product" : "products"}
          </p>
        )}
      </header>

      {failed ? (
        <div className="py-12 text-center" role="alert">
          <p className="mb-4">Products didn’t load. {list.error}</p>
          <SimpleButton onClick={load}>Try again</SimpleButton>
        </div>
      ) : !loading && visible.length === 0 ? (
        <div className="py-12 text-center">
          <p className="mb-4 text-muted">Nothing matches.</p>
          {(search || activeCount > 0) && (
            <SimpleButton
              variant="outline"
              onClick={() => {
                clearSearch();
                (setFilters(NO_FILTERS), setPage(1));
              }}
            >
              Clear all
            </SimpleButton>
          )}
        </div>
      ) : (
        <ul className={GRID}>
          {loading
            ? Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)
            : visible.map((product) => <ProductCard key={product.id} product={product} />)}
        </ul>
      )}

      {!saleOnly && !loading && !failed && list.pages > 1 && (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pages">
          <SimpleButton variant="outline" size="sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            Previous
          </SimpleButton>
          {pageNumbers(page, list.pages).map((n) =>
            typeof n === "number" ? (
              <SimpleButton
                key={n}
                variant={n === page ? "solid" : "outline"}
                size="sm"
                className="min-w-10 justify-center"
                aria-current={n === page ? "page" : undefined}
                aria-label={`Page ${n}`}
                onClick={() => n !== page && goToPage(n)}
              >
                {n}
              </SimpleButton>
            ) : (
              <span key={n}>…</span>
            )
          )}
          <SimpleButton variant="outline" size="sm" disabled={page >= list.pages} onClick={() => goToPage(page + 1)}>
            Next
          </SimpleButton>
        </nav>
      )}
    </section>
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-5 text-3xl font-semibold tracking-tight sm:text-4xl">Shop</h1>

      <div className="mb-8 flex items-end gap-2">
        <SearchInput
          className="min-w-0 flex-1"
          value={search}
          onSearch={handleSearch}
          placeholder="Search by name"
          label="Search products"
          size="sm"
        />
        <button
          type="button"
          onClick={() => setShowFilters(true)}
          aria-expanded={showFilters}
          aria-controls="shop-filters"
          className="flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm hover:bg-accent-soft"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Filters{activeCount > 0 && ` (${activeCount})`}
        </button>
      </div>

      {typeof document !== "undefined" && createPortal(
        <div className={`fixed inset-0 z-40 transition-[visibility] duration-300 ${showFilters ? "visible" : "invisible"}`}>
          <div
            aria-hidden="true"
            onClick={() => setShowFilters(false)}
            className={`absolute inset-0 bg-overlay transition-opacity duration-300 ${showFilters ? "opacity-100" : "opacity-0"}`}
          />
          <aside
            id="shop-filters"
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className={`absolute inset-y-0 right-0 flex w-[min(20rem,86vw)] flex-col border-l border-border bg-bg p-5 text-text shadow-xl transition-transform duration-300 ${
              showFilters ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                aria-label="Close filters"
                className="grid size-11 place-items-center rounded-full hover:bg-accent-soft"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex flex-1 flex-col gap-4 overflow-y-auto">
              <SelectInput label="Category" value={filters.category} options={categoryOptions} size="sm" onChange={setFilter("category")} />
              <SelectInput label="Price" value={filters.price} options={PRICES} size="sm" onChange={setFilter("price")} />
              <SelectInput label="Show" value={filters.show} options={SHOW} size="sm" onChange={setFilter("show")} />
              <SelectInput
                label="Sort by"
                value={sort}
                options={SORTS}
                size="sm"
                onChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <SimpleButton variant="outline" disabled={!activeCount} onClick={() => (setFilters(NO_FILTERS), setPage(1))}>
                Clear
              </SimpleButton>
              <SimpleButton className="flex-1 justify-center" onClick={() => setShowFilters(false)}>
                Show results
              </SimpleButton>
            </div>
          </aside>
        </div>,
        document.body
      )}

      {search || activeCount > 0 ? products : [featuredRow, saleRow, products]}
    </main>
  );
}