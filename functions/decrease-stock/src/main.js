/**
 * Appwrite Function: decrease-stock
 *
 * Customers cannot edit products (only the "admin" label can), so the real stock
 * has to be lowered on the server. This function runs every time an order row is
 * created, lowers the stock of each ordered product, and marks a product as out of
 * stock (inStock = false) when it reaches 0.
 *
 * Stock 0 on a product that is "not tracked" is left alone.
 *
 * Setup (Appwrite console -> Functions -> Create function, Node 18+):
 *   Events:     databases.<DATABASE_ID>.tables.bridal_dream_orders_table.rows.*.create
 *   Scopes:     databases.read, databases.write (tables/rows read and write)
 *   Variables:  DATABASE_ID, PRODUCTS_TABLE_ID (bridal_dream_products_table)
 *   Deploy this folder (src/main.js + package.json).
 */
import { Client, TablesDB } from "node-appwrite";

export default async ({ req, res, log, error }) => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(req.headers["x-appwrite-key"] ?? "");
  const db = new TablesDB(client);
  const databaseId = process.env.DATABASE_ID;
  const tableId = process.env.PRODUCTS_TABLE_ID;

  const order = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body ?? {};
  if (!order.items || order.status === "cancelled") return res.empty();

  let items = [];
  try {
    items = JSON.parse(order.items);
  } catch {
    error("Could not read the items of order " + order.orderNumber);
    return res.empty();
  }

  // total quantity per product (the same product may be in the order in several colours)
  const sold = new Map();
  for (const item of items) {
    sold.set(item.productId, (sold.get(item.productId) ?? 0) + Number(item.quantity || 0));
  }

  for (const [productId, quantity] of sold) {
    try {
      const product = await db.getRow({ databaseId, tableId, rowId: productId });
      if (!(product.stock > 0)) continue; // not tracked
      const left = Math.max(0, product.stock - quantity);
      await db.updateRow({
        databaseId,
        tableId,
        rowId: productId,
        data: { stock: left, inStock: left > 0 },
      });
      log(`${product.name}: stock ${product.stock} -> ${left}`);
    } catch (e) {
      error(`Could not update stock of ${productId}: ${e.message}`);
    }
  }

  return res.json({ ok: true });
};
