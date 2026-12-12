import { memo } from "react";
import ShopCard, { ShopCardSkeleton } from "./ShopCard";

function FeaturedCard(props) {
  return <ShopCard {...props} featured />;
}

export default memo(FeaturedCard);

export function FeaturedCardSkeleton() {
  return <ShopCardSkeleton featured />;
}