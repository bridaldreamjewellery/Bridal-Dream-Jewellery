const paths = {
  home: "/",
  allProducts: "/shop/products",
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
