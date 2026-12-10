import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import paths from "../../router/path";
import { addToCart, selectCartItems } from "../../store/features/cartSlice";
import styles from "./Cards.module.css";

const money = (value) => `Rs ${Number(value ?? 0).toLocaleString("en-PK")}`;

export function CardImage({ product, badge }) {
  const src = product.thumbnailUrl ?? product.imageUrls?.[0];
  return (
    <Link
      className={styles.imageLink}
      to={paths.productDetailHref(product.id)}
      aria-label={`View ${product.name}`}
    >
      <div className={styles.media}>
        {src ? (
          <img src={src} alt={product.name} loading="lazy" />
        ) : (
          <span className={styles.noImage}>No image yet</span>
        )}
        {badge && <span className={styles.badge}>{badge}</span>}
      </div>
    </Link>
  );
}

export function CardPrice({ product }) {
  const current = product.finalPrice ?? product.price;
  const original = product.onSale ? product.price : product.compareAtPrice;
  return (
    <p className={styles.price}>
      {original > current && <del>{money(original)}</del>}
      <span>{money(current)}</span>
    </p>
  );
}

export function CardActions({ product }) {
  const dispatch = useDispatch();
  const colors = product.colors ?? [];
  const [picked, setPicked] = useState(null);
  const [added, setAdded] = useState(false);
  const color = colors.length === 1 ? colors[0] : picked;
  const needsColor = colors.length > 1 && !color;
  const line = useSelector(selectCartItems).find(
    (item) => item.productId === product.id && (item.color ?? null) === (color ?? null)
  );
  // same limit as cartSlice: product stock, never more than 20 per line
  const atLimit = (line?.quantity ?? 0) >= Math.min(product.maxQuantity ?? 20, 20);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  const handleBuy = () => {
    dispatch(addToCart({ product, quantity: 1, color }));
    setAdded(true);
  };

  let label = "Buy";
  if (!product.available) label = "Sold out";
  else if (needsColor) label = "Choose a colour";
  else if (atLimit) label = "Limit reached";
  else if (added) label = "Added to cart";

  return (
    <div className={styles.actions}>
      {colors.length > 1 && (
        <div className={styles.colors} role="group" aria-label="Colour">
          {colors.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.color}
              aria-pressed={option === color}
              onClick={() => setPicked(option)}
            >
              {option}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className={styles.buy}
        disabled={!product.available || needsColor || atLimit}
        onClick={handleBuy}
        aria-live="polite"
      >
        {label}
      </button>
    </div>
  );
}