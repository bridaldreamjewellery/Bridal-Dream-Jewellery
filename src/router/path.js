const paths = {
  home: "/",
  allProducts: "/products",
  productDetail: "/:productId",
  productDetailHref: (productId) => `/${encodeURIComponent(productId)}`,
  productRedirects: [
    "/shop",
    "/shop/*",
    "/products",
    "/products/*",
    "/product",
    "/product/*",
    "/all-products",
    "/shop/all-products",
  ],
  profile: "/user/profile",
  settings: "/user/settings",
  cart: "/user/cart",
  wishlist: "/user/wishlist",
  unknown: "*",
};

export default paths;
