import { CardActions, CardImage, CardPrice } from "./CardParts";
import { Link } from "react-router";
import paths from "../../router/path";
import styles from "./Cards.module.css";

export default function FeaturedCard({ product }) {
  if (!product) return null;

  const badge = (product.onSale && product.saleBadge) || (product.newArrival ? "New arrival" : null);

  return (
    <div className={styles.featuredWrap}>
      <article className={`${styles.card} ${styles.featured}`}>
        <CardImage product={product} badge={badge} />
        <div className={styles.body}>
          <div className={styles.heading}>
            <h3 className={styles.name}>
              <Link className={styles.nameLink} to={paths.productDetailHref(product.id)}>
                {product.name}
              </Link>
            </h3>
            <CardPrice product={product} />
          </div>
          <p className={styles.description}>{product.description}</p>
          <CardActions product={product} />
        </div>
      </article>
    </div>
  );
}