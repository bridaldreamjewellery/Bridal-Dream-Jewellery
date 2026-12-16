import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import AppwriteClient from "../../lib/appwrite/AppwriteClient";
import { productService } from "../../lib/appwrite/product";
import { SaleService, saleService } from "../../lib/appwrite/sale";
import { placeOrder } from "./ordersSlice";

const withSales = async (products) => {
  let sales = [];
  let salesError = null;
  try {
    sales = await saleService.listActive();
  } catch (error) {
    salesError = AppwriteClient.toMessage(error);
    console.error("Could not load active discounts from Appwrite.", error);
  }
  return { products: products.map((p) => SaleService.priceProduct(p, sales)), sales, salesError };
};

const setSalesState = (state, sales, error) => {
  state.sales = {
    items: sales,
    status: error ? "failed" : "succeeded",
    error,
  };
};

export const fetchProducts = createAsyncThunk("products/fetchList", async (params = {}, { rejectWithValue }) => {
  try {
    const page = await productService.list(params);
    const { products, sales, salesError } = await withSales(page.items);
    return { ...page, items: products, sales, salesError, params };
  } catch (error) {
    return rejectWithValue(AppwriteClient.toMessage(error));
  }
});

export const fetchProductBySlug = createAsyncThunk("products/fetchBySlug", async (slug, { rejectWithValue }) => {
  try {
    const product = await productService.getBySlug(slug);
    const related = await productService.listRelated(product).catch(() => []);
    const { products, sales, salesError } = await withSales([product, ...related]);
    return { product: products[0], related: products.slice(1), sales, salesError };
  } catch (error) {
    return rejectWithValue(AppwriteClient.toMessage(error));
  }
});

export const fetchProductById = createAsyncThunk("products/fetchById", async (productId, { rejectWithValue }) => {
  try {
    const product = await productService.getById(productId);
    const related = await productService.listRelated(product).catch(() => []);
    const { products, sales, salesError } = await withSales([product, ...related]);
    return { product: products[0], related: products.slice(1), sales, salesError };
  } catch (error) {
    return rejectWithValue(AppwriteClient.toMessage(error));
  }
});

export const fetchFeatured = createAsyncThunk("products/fetchFeatured", async (limit = 8, { rejectWithValue }) => {
  try {
    return await withSales(await productService.listFeatured(limit));
  } catch (error) {
    return rejectWithValue(AppwriteClient.toMessage(error));
  }
});

export const fetchOnSale = createAsyncThunk("products/fetchOnSale", async (limit = 8, { rejectWithValue }) => {
  try {
    // checks up to 100 products for a running discount
    const { items } = await productService.list({ limit: 100 });
    const { products, sales, salesError } = await withSales(items);
    return { products: products.filter((p) => p.onSale).slice(0, limit), sales, salesError };
  } catch (error) {
    return rejectWithValue(AppwriteClient.toMessage(error));
  }
});

export const fetchActiveSales = createAsyncThunk("products/fetchSales", async (_, { rejectWithValue }) => {
  try {
    return await saleService.listActive();
  } catch (error) {
    return rejectWithValue(AppwriteClient.toMessage(error));
  }
});


/**
 * After an order, lower the stock shown on every product copy in the store so the
 * pages update at once. Stock 0 means "not tracked", so those products are left alone.
 * (The real stock in Appwrite is lowered by the decrease-stock function.)
 */
const applySoldStock = (state, orderItems) => {
  const sold = new Map();
  orderItems.forEach((i) => sold.set(i.productId, (sold.get(i.productId) ?? 0) + i.quantity));
  const touch = (product) => {
    const qty = product && sold.get(product.id);
    if (!qty || !(product.stock > 0)) return;
    const left = Math.max(0, product.stock - qty);
    product.stock = left;
    product.maxQuantity = left;
    product.available = left > 0;
  };
  touch(state.detail.product);
  [state.list.items, state.featured.items, state.onSale.items].forEach((list) => list.forEach(touch));
  Object.values(state.bySlug).forEach(touch);
  Object.values(state.related).forEach((list) => list.forEach(touch));
};

const initialState = {
  list: { items: [], total: 0, page: 1, pages: 1, params: {}, status: "idle", error: null },
  bySlug: {}, // slug -> product
  related: {}, // slug -> product[]
  detail: { status: "idle", error: null, product: null },
  featured: { items: [], status: "idle", error: null },
  sales: { items: [], status: "idle", error: null },
  onSale: { items: [], status: "idle", error: null },
};

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.fulfilled, (state, { payload }) => {
        applySoldStock(state, payload.items);
      })
      .addCase(fetchProducts.pending, (state, action) => {
        state.list.status = "loading";
        state.list.error = null;
        state.list.params = action.meta.arg ?? {};
      })
      .addCase(fetchProducts.fulfilled, (state, { payload }) => {
        state.list = { ...state.list, ...payload, status: "succeeded" };
        delete state.list.sales;
        delete state.list.salesError;
        setSalesState(state, payload.sales, payload.salesError);
        payload.items.forEach((p) => (state.bySlug[p.slug] = p));
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.list.status = "failed";
        state.list.error = action.payload ?? action.error.message;
      })

      .addCase(fetchProductBySlug.pending, (state) => {
        state.detail = { status: "loading", error: null, product: null };
      })
      .addCase(fetchProductBySlug.fulfilled, (state, { payload }) => {
        state.detail = { status: "succeeded", error: null, product: payload.product };
        state.bySlug[payload.product.slug] = payload.product;
        state.related[payload.product.slug] = payload.related;
        setSalesState(state, payload.sales, payload.salesError);
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.detail = { status: "failed", error: action.payload ?? action.error.message, product: null };
      })

      .addCase(fetchProductById.pending, (state) => {
        state.detail = { status: "loading", error: null, product: null };
      })
      .addCase(fetchProductById.fulfilled, (state, { payload }) => {
        state.detail = { status: "succeeded", error: null, product: payload.product };
        state.bySlug[payload.product.slug] = payload.product;
        state.related[payload.product.slug] = payload.related;
        setSalesState(state, payload.sales, payload.salesError);
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detail = { status: "failed", error: action.payload ?? action.error.message, product: null };
      })

      .addCase(fetchFeatured.pending, (state) => {
        state.featured.status = "loading";
        state.featured.error = null;
      })
      .addCase(fetchFeatured.fulfilled, (state, { payload }) => {
        state.featured = { items: payload.products, status: "succeeded", error: null };
        setSalesState(state, payload.sales, payload.salesError);
      })
      .addCase(fetchFeatured.rejected, (state, action) => {
        state.featured.status = "failed";
        state.featured.error = action.payload ?? action.error.message;
      })

      .addCase(fetchOnSale.pending, (state) => {
        state.onSale.status = "loading";
        state.onSale.error = null;
      })
      .addCase(fetchOnSale.fulfilled, (state, { payload }) => {
        state.onSale = { items: payload.products, status: "succeeded", error: null };
        setSalesState(state, payload.sales, payload.salesError);
      })
      .addCase(fetchOnSale.rejected, (state, action) => {
        state.onSale.status = "failed";
        state.onSale.error = action.payload ?? action.error.message;
      })

      .addCase(fetchActiveSales.pending, (state) => {
        state.sales.status = "loading";
      })
      .addCase(fetchActiveSales.fulfilled, (state, { payload }) => {
        state.sales = { items: payload, status: "succeeded", error: null };
      })
      .addCase(fetchActiveSales.rejected, (state, action) => {
        state.sales.status = "failed";
        state.sales.error = action.payload ?? action.error.message;
      });
  },
});

export const selectProductList = (state) => state.products.list;
export const selectProductBySlug = (slug) => (state) => state.products.bySlug[slug] ?? null;
export const selectRelated = (slug) => (state) => state.products.related[slug] ?? [];
export const selectProductDetail = (state) => state.products.detail;
export const selectFeatured = (state) => state.products.featured;
export const selectOnSale = (state) => state.products.onSale;
export const selectActiveSales = (state) => state.products.sales.items;
export const selectSalesState = (state) => state.products.sales;

export default productsSlice.reducer;