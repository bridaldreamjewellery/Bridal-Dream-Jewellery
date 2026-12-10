import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { CardActions } from "../../components/shop/CardParts";
import paths from "../../router/path";
import { fetchProductById, selectProductDetail } from "../../store/features/productsSlice";
import styles from "./Products.module.css";

const money = (value) => `Rs ${Number(value ?? 0).toLocaleString("en-PK")}`;

function ProductDetailSkeleton() {
  return (
    <div className={styles.detailSkeleton} role="status" aria-label="Loading product" aria-busy="true">
      <span className={styles.srOnly}>Loading product details…</span>
      <div>
        <div className={`${styles.skeletonBlock} ${styles.skeletonImage}`} />
        <div className={styles.skeletonGallery}>
          <div className={`${styles.skeletonBlock} ${styles.skeletonThumbnail}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonThumbnail}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonThumbnail}`} />
        </div>
      </div>
      <div className={styles.skeletonInfo} aria-hidden="true">
        <div className={`${styles.skeletonBlock} ${styles.skeletonCategory}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonTitle}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonPrice}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonDescription}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonDescriptionShort}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonSpec}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonSpecShort}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonButton}`} />
      </div>
    </div>
  );
}

export default function Products() {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const detail = useSelector(selectProductDetail);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const request = dispatch(fetchProductById(productId));
    return () => request.abort();
  }, [dispatch, productId]);

  const product = detail.product;
  const images = product
    ? [...new Set([product.thumbnailUrl, ...(product.imageUrls ?? [])].filter(Boolean))]
    : [];
  const image = images.includes(selectedImage) ? selectedImage : images[0];

  if (detail.status === "loading" || detail.status === "idle") {
    return <main className={styles.page}><ProductDetailSkeleton /></main>;
  }

  if (detail.status === "failed" || !product) {
    return (
      <main className={styles.page}>
        <Link to={paths.allProducts} className={styles.backLink}>Back to products</Link>
        <p className={styles.message} role="alert">
          {detail.error || "This product is not available."}
        </p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <Link to={paths.allProducts} className={styles.backLink}>← Back to products</Link>
      <article className={styles.detail}>
        <div>
          <div className={styles.mainImage}>
            {image ? (
              <img src={image} alt={product.name} />
            ) : (
              <span>No image yet</span>
            )}
          </div>
          {images.length > 1 && (
            <div className={styles.gallery} aria-label="Product images">
              {images.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  className={url === image ? styles.selectedImage : ""}
                  onClick={() => setSelectedImage(url)}
                  aria-label={`View image ${index + 1} of ${product.name}`}
                  aria-pressed={url === image}
                >
                  <img src={url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.info}>
          <p className={styles.category}>{product.category}</p>
          <h1>{product.name}</h1>
          <div className={styles.price}>
            {product.onSale && <del>{money(product.price)}</del>}
            {!product.onSale && product.compareAtPrice > product.price && (
              <del>{money(product.compareAtPrice)}</del>
            )}
            <span>{money(product.finalPrice ?? product.price)}</span>
          </div>
          {product.description && <p className={styles.description}>{product.description}</p>}

          <dl className={styles.specs}>
            {product.sku && <><dt>SKU</dt><dd>{product.sku}</dd></>}
            {product.material && <><dt>Material</dt><dd>{product.material}</dd></>}
            {product.sizeInfo && <><dt>Size</dt><dd>{product.sizeInfo}</dd></>}
            <dt>Availability</dt>
            <dd>{product.available ? "In stock" : "Sold out"}</dd>
          </dl>

          {product.tags?.length > 0 && (
            <p className={styles.tags}>{product.tags.join(" · ")}</p>
          )}
          <CardActions product={product} />
        </div>
      </article>
    </main>
  );
}