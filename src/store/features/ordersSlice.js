import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import AppwriteClient from "../../lib/appwrite/AppwriteClient";
import { OrderError, orderService } from "../../lib/appwrite/order";
import { orderHistoryStore } from "../../lib/local/LocalStore";

const toMessage = (error) =>
  error instanceof OrderError
    ? { message: error.message, field: error.field }
    : { message: AppwriteClient.toMessage(error), field: null };

/**
 * payload: { customer, paymentMethod, lines? }
 * Without `lines` the whole cart is ordered. With `lines` ([{ productId, quantity, color }])
 * only those are ordered ("Buy now") and the cart is left alone.
 */
export const placeOrder = createAsyncThunk(
  "orders/place",
  async ({ customer, paymentMethod, lines: directLines }, { getState, rejectWithValue }) => {
    try {
      const lines =
        directLines ??
        getState().cart.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          color: i.color,
        }));
      return await orderService.place({ customer, lines, paymentMethod });
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

/** Track one order by its id (from localStorage or a link). */
export const fetchOrder = createAsyncThunk("orders/fetchOne", async (orderId, { rejectWithValue }) => {
  try {
    return await orderService.getById(orderId);
  } catch (error) {
    return rejectWithValue(toMessage(error));
  }
});

/** All orders this browser has placed. */
export const fetchMyOrders = createAsyncThunk("orders/fetchMine", async (_, { rejectWithValue }) => {
  try {
    return await orderService.listMine();
  } catch (error) {
    return rejectWithValue(toMessage(error));
  }
});

const initialState = {
  history: orderHistoryStore.all(), // [{ id, orderNumber, total, status, createdAt }]
  byId: {},
  place: { status: "idle", error: null, field: null, lastOrderId: null },
  track: { status: "idle", error: null },
  mine: { status: "idle", error: null },
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    resetPlaceState(state) {
      state.place = { ...initialState.place };
    },
    forgetOrder(state, { payload: orderId }) {
      state.history = orderService.forget(orderId);
      delete state.byId[orderId];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.place = { status: "loading", error: null, field: null, lastOrderId: null };
      })
      .addCase(placeOrder.fulfilled, (state, { payload }) => {
        state.place = { status: "succeeded", error: null, field: null, lastOrderId: payload.id };
        state.byId[payload.id] = payload;
        state.history = orderHistoryStore.all();
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.place.status = "failed";
        state.place.error = action.payload?.message ?? action.error.message;
        state.place.field = action.payload?.field ?? null;
      })

      .addCase(fetchOrder.pending, (state) => {
        state.track = { status: "loading", error: null };
      })
      .addCase(fetchOrder.fulfilled, (state, { payload }) => {
        state.track = { status: "succeeded", error: null };
        state.byId[payload.id] = payload;
        state.history = orderHistoryStore.all();
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.track = { status: "failed", error: action.payload?.message ?? action.error.message };
      })

      .addCase(fetchMyOrders.pending, (state) => {
        state.mine = { status: "loading", error: null };
      })
      .addCase(fetchMyOrders.fulfilled, (state, { payload }) => {
        state.mine = { status: "succeeded", error: null };
        payload.forEach((o) => (state.byId[o.id] = o));
        state.history = orderHistoryStore.all();
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.mine = { status: "failed", error: action.payload?.message ?? action.error.message };
      });
  },
});

export const { resetPlaceState, forgetOrder } = ordersSlice.actions;

export const selectOrderHistory = (state) => state.orders.history;
export const selectOrderById = (id) => (state) => state.orders.byId[id] ?? null;
export const selectPlaceState = (state) => state.orders.place;
export const selectTrackState = (state) => state.orders.track;
export const selectMyOrdersState = (state) => state.orders.mine;

export default ordersSlice.reducer;
