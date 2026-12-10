import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import CardSkeleton from "../../components/shop/CardSkeleton";
import FeaturedCard from "../../components/shop/FeaturedCard";
import ProductCard from "../../components/shop/ProductCard";
import {
  fetchFeatured,
  fetchOnSale,
  fetchProducts,
  selectFeatured,
  selectOnSale,
  selectProductList,
} from "../../store/features/productsSlice";
import styles from "./AllProducts.module.css";

export default function AllProducts() {
  const dispatch = useDispatch();
  const featured = useSelector(selectFeatured);
  const onSale = useSelector(selectOnSale);
  const list = useSelector(selectProductList);

  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);

  // wait until typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim() === search) return;
      setSearch(text.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [text, search]);

  useEffect(() => {
    dispatch(fetchFeatured(4));
    dispatch(fetchOnSale(8));
  }, [dispatch]);

  const load = useCallback(
    () => dispatch(fetchProducts({ search, sort, page })),
    [dispatch, search, sort, page]
  );

  useEffect(() => {
    const request = load();
    return () => request.abort(); // an older search must not overwrite a newer one
  }, [load]);

  // a cancelled request is reported as "Aborted"; keep showing the skeleton for it
  const failed = list.status === "failed" && list.error !== "Aborted";
  const loading = !failed && list.status !== "succeeded";

  const row = (key, title, state, Card, isFeatured) => {
    const busy = state.status === "idle" || state.status === "loading";
    if (!busy && state.items.length === 0) return null;
    return (
      <section key={key} className={styles.section} aria-busy={busy}>
        <h2>{title}</h2>
        <div className={`${styles.row} ${isFeatured ? styles.wide : ""}`}>
          {busy
            ? Array.from({ length: isFeatured ? 2 : 4 }, (_, i) => (
                <CardSkeleton key={i} featured={isFeatured} />
              ))
            : state.items.map((product) => <Card key={product.id} product={product} />)}
        </div>
      </section>
    );
  };

  const featuredRow = row("featured", "Featured pieces", featured, FeaturedCard, true);
  const saleRow = row("sale", "On sale", onSale, ProductCard, false);

  const products = (
    <section key="products" className={styles.section} aria-busy={loading}>
      <h2>{search ? `Results for “${search}”` : "All products"}</h2>
        {failed ? (
          <div className={styles.message} role="alert">
            <p>Products didn’t load. {list.error}</p>
            <button type="button" onClick={load}>Try again</button>
          </div>
        ) : !loading && list.items.length === 0 ? (
          <p className={styles.message}>
            {search ? `No products match “${search}”. Try another name.` : "No products yet."}
          </p>
        ) : (
          <div className={styles.grid}>
            {loading
              ? Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)
              : list.items.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}

        {!loading && !failed && list.pages > 1 && (
          <nav className={styles.pager} aria-label="Pages">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>Page {page} of {list.pages}</span>
            <button type="button" disabled={page >= list.pages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </nav>
        )}
    </section>
  );

  return (
    <main className={styles.page}>
        <div className={styles.toolbar}>
          <h1>Shop</h1>
          <input
            type="search"
            placeholder="Search by name"
            aria-label="Search products"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
          >
            <option value="featured">Recommended</option>
            <option value="newest">Newest</option>
            <option value="priceLow">Price: low to high</option>
            <option value="priceHigh">Price: high to low</option>
          </select>
        </div>

      {search ? [products, featuredRow, saleRow] : [featuredRow, saleRow, products]}
    </main>
  );
}