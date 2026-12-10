import { configureStore } from "@reduxjs/toolkit";
import { cartStore } from "../lib/local/LocalStore";
import cartReducer from "./features/cartSlice";
import ordersReducer from "./features/ordersSlice";
import productsReducer from "./features/productsSlice";
import userReducer from "./features/userSlice";

const store = configureStore({
  reducer: {
    user: userReducer,
    products: productsReducer,
    cart: cartReducer,
    orders: ordersReducer,
  },
});

// Save the cart to localStorage whenever it changes
let lastCart = store.getState().cart.items;
store.subscribe(() => {
  const items = store.getState().cart.items;
  if (items !== lastCart) {
    lastCart = items;
    cartStore.write(items);
  }
});

export default store;
