import { createSelector, createSlice } from "@reduxjs/toolkit";
import { cartStore } from "../../lib/local/LocalStore";
import { placeOrder } from "./ordersSlice";

const MAX_PER_LINE = 20;
const lineKey = (productId, color) => `${productId}::${color ?? ""}`;

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: cartStore.all() },
  reducers: {
    /** payload: { product, quantity?, color? } (product from productsSlice) */
    addToCart(state, { payload }) {
      const { product, quantity = 1, color = null } = payload;
      const max = Math.min(product.maxQuantity ?? MAX_PER_LINE, MAX_PER_LINE);
      const existing = state.items.find((i) => lineKey(i.productId, i.color) === lineKey(product.id, color));

      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, max);
        existing.price = product.price;
        existing.finalPrice = product.finalPrice ?? product.price;
      } else {
        state.items.unshift({
          productId: product.id,
          color,
          quantity: Math.min(quantity, max),
          maxQuantity: max,
          // display snapshot only; checkout always re-reads real prices
          name: product.name,
          slug: product.slug,
          thumbnailUrl: product.thumbnailUrl,
          price: product.price,
          finalPrice: product.finalPrice ?? product.price,
        });
      }
    },
    updateQuantity(state, { payload: { productId, color = null, quantity } }) {
      const line = state.items.find((i) => lineKey(i.productId, i.color) === lineKey(productId, color));
      if (!line) return;
      const q = Math.floor(Number(quantity));
      if (!(q > 0)) {
        state.items = state.items.filter((i) => i !== line);
      } else {
        line.quantity = Math.min(q, line.maxQuantity ?? MAX_PER_LINE);
      }
    },
    removeFromCart(state, { payload: { productId, color = null } }) {
      state.items = state.items.filter((i) => lineKey(i.productId, i.color) !== lineKey(productId, color));
    },
    clearCart(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    // "Buy now" orders pass their own lines and must not empty the cart
    builder.addCase(placeOrder.fulfilled, (state, action) => {
      if (!action.meta.arg?.lines) state.items = [];
    });
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = createSelector(selectCartItems, (items) =>
  items.reduce((sum, i) => sum + i.quantity, 0)
);
/** Estimate for the cart page; the real total is worked out when the order is placed. */
export const selectCartEstimate = createSelector(selectCartItems, (items) =>
  items.reduce((sum, i) => sum + (i.finalPrice ?? i.price) * i.quantity, 0)
);

export default cartSlice.reducer;
