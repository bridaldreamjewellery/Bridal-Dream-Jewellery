import { useDispatch, useSelector } from "react-redux";
import { addToCart, selectCartItems } from "../../store/features/cartSlice";

export const money = (value) => `Rs ${Number(value ?? 0).toLocaleString("en-PK")}`;

export function getProductPricing(product) {
  const finalPrice = Number(product.finalPrice ?? product.price ?? 0);
  const originalPrice = Number(
    product.onSale ? product.price : product.compareAtPrice ?? product.price ?? 0
  );
  const hasDiscount = originalPrice > finalPrice && finalPrice > 0;
  const percent = hasDiscount ? Math.round((1 - finalPrice / originalPrice) * 100) : 0;

  return {
    finalPrice,
    originalPrice,
    hasDiscount,
    percent,
    saved: hasDiscount ? originalPrice - finalPrice : 0,
  };
}

const lineLimit = (product) => Math.min(product?.maxQuantity ?? 20, 20);

export default function useProductCardActions(product) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const colors = product?.colors ?? [];
  // One colour is used on its own. With several, the visitor picks one in the colour sheet.
  const needsColor = colors.length > 1;
  const color = colors.length === 1 ? colors[0] : null;
  const outOfStock = product?.available === false;
  // With several colours the sheet checks the limit for each colour
  const line = needsColor
    ? null
    : cartItems.find((item) => item.productId === product?.id && (item.color ?? null) === color);
  const atLimit = (line?.quantity ?? 0) >= lineLimit(product);
  const inCart = cartItems.some((item) => item.productId === product?.id);

  /** `chosen` is the colour picked in the colour sheet. */
  const addProductToCart = (chosen) => {
    const picked = needsColor ? chosen : color;
    if (!product || outOfStock || (needsColor && !picked)) return;
    const existing = cartItems.find(
      (item) => item.productId === product.id && (item.color ?? null) === (picked ?? null)
    );
    if ((existing?.quantity ?? 0) >= lineLimit(product)) return;
    dispatch(addToCart({ product, quantity: 1, color: picked ?? null }));
  };

  const cartLabel = outOfStock
    ? "Out of stock"
    : atLimit
      ? "Limit reached"
      : needsColor
        ? "Add to cart. Choose a colour"
        : inCart
          ? "In your cart. Add one more"
          : "Add to cart";

  return {
    colors,
    color,
    needsColor,
    outOfStock,
    atLimit,
    inCart,
    cartLabel,
    addProductToCart,
  };
}