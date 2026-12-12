import { memo } from "react";
import ShopCard, { ShopCardSkeleton } from "./ShopCard";

function ProductCard(props) {
  return <ShopCard {...props} />;
}

export default memo(ProductCard);

export function ProductCardSkeleton() {
  return <ShopCardSkeleton />;
}