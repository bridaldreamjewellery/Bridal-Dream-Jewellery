import { orderHistoryStore } from "../local/LocalStore";
import { appwrite, ID, Permission, Query, Role } from "./AppwriteClient";
import { productService } from "./product";
import { SaleService, saleService } from "./sale";
import TableService from "./TableService";

/** Error with a message that is safe to show to the customer. */
export class OrderError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = "OrderError";
    this.field = field;
  }
}

/**
 * Places and tracks orders without any registration.
 *
 * Placing an order:
 *  1. the browser gets an anonymous guest session (AppwriteClient.ensureGuest)
 *  2. a unique id is made with ID.unique() and used as the order ROW id
 *  3. prices are re-read from Appwrite, so old prices in the cart are never trusted
 *  4. the customer's details are saved as JSON in the "customer" column
 *  5. the row is readable only by this guest, and its id is saved in localStorage
 */
export class OrderService extends TableService {
  static PAYMENT_METHODS = ["cod", "advance"];
  static STATUSES = ["pending", "confirmed", "processing", "dispatched", "delivered", "cancelled", "returned"];
  static DELIVERY_CHARGE = 0; // set your delivery charge in rupees
  static MAX_ITEMS_JSON = 20000;
  static MAX_CUSTOMER_JSON = 2000;

  constructor() {
    super(appwrite.config.orders_tableId);
    this.history = orderHistoryStore;
  }

  /* ---------------- validation ---------------- */

  /** Accepts 03xx..., +923xx..., 923xx... and returns 03XXXXXXXXX. */
  static normalizePhone(phone) {
    const digits = String(phone ?? "").replace(/[^\d+]/g, "");
    const match = digits.match(/^(?:\+92|0092|92|0)?(3\d{9})$/);
    return match ? `0${match[1]}` : null;
  }

  static cleanCustomer(input = {}) {
    const text = (v, max) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);

    const customer = {
      name: text(input.name, 100),
      phone: OrderService.normalizePhone(input.phone),
      whatsapp: input.whatsapp ? OrderService.normalizePhone(input.whatsapp) : null,
      email: text(input.email, 255) || null,
      city: text(input.city, 80),
      address: text(input.address, 500),
      notes: text(input.notes, 500) || null,
    };

    if (customer.name.length < 2) throw new OrderError("Please enter your full name.", "name");
    if (!customer.phone) throw new OrderError("Please enter a valid Pakistani mobile number, like 0300 1234567.", "phone");
    if (input.whatsapp && !customer.whatsapp) throw new OrderError("Please enter a valid WhatsApp number.", "whatsapp");
    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      throw new OrderError("Please enter a valid email address.", "email");
    }
    if (customer.city.length < 2) throw new OrderError("Please enter your city.", "city");
    if (customer.address.length < 10) throw new OrderError("Please enter your full delivery address.", "address");

    return customer;
  }

  /** Short human-friendly number for WhatsApp, e.g. BD-261210-K7Q2. */
  static makeOrderNumber() {
    const d = new Date();
    const date = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()]
      .map((n) => String(n).padStart(2, "0"))
      .join("");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    const code = [...bytes].map((b) => chars[b % chars.length]).join("");
    return `BD-${date}-${code}`;
  }

  /* ---------------- placing ---------------- */

  /**
   * @param {object} args
   * @param {object} args.customer  { name, phone, whatsapp?, email?, city, address, notes? }
   * @param {Array}  args.lines     [{ productId, quantity, color? }]
   * @param {"cod"|"advance"} args.paymentMethod
   */
  async place({ customer, lines, paymentMethod = "cod" }) {
    if (!OrderService.PAYMENT_METHODS.includes(paymentMethod)) {
      throw new OrderError("Please choose a payment method.", "paymentMethod");
    }
    const cleanCustomer = OrderService.cleanCustomer(customer);
    if (!Array.isArray(lines) || !lines.length) throw new OrderError("Your cart is empty.");

    // fresh prices and stock from Appwrite
    const [products, sales] = await Promise.all([
      productService.getByIds(lines.map((l) => l.productId)),
      saleService.listActive({ force: true }),
    ]);
    const byId = new Map(products.map((p) => [p.id, p]));

    const checked = lines.map((line) => {
      const product = byId.get(line.productId);
      if (!product) throw new OrderError("An item in your cart is no longer available. Please remove it.");
      if (!product.available) throw new OrderError(`${product.name} is out of stock.`);
      const quantity = Math.floor(Number(line.quantity));
      if (!(quantity >= 1)) throw new OrderError(`Please check the quantity of ${product.name}.`);
      if (quantity > product.maxQuantity) {
        throw new OrderError(`Only ${product.maxQuantity} of ${product.name} can be ordered.`);
      }
      const color = line.color && product.colors.includes(line.color) ? line.color : null;
      return { product, quantity, color };
    });

    const pricing = SaleService.priceCart(checked, sales);
    const deliveryCharge = OrderService.DELIVERY_CHARGE;
    const total = pricing.subtotal - pricing.discountTotal + deliveryCharge;

    // snapshot of each item, so the order stays correct even if the product changes later
    const items = pricing.lines.map((l) => ({
      productId: l.product.id,
      name: l.product.name,
      slug: l.product.slug,
      sku: l.product.sku,
      thumbnail: l.product.thumbnailUrl,
      color: l.color,
      quantity: l.quantity,
      unitPrice: l.unitPrice,
      finalPrice: l.finalPrice,
      lineTotal: l.lineTotal,
    }));

    const itemsJson = JSON.stringify(items);
    const customerJson = JSON.stringify(cleanCustomer);
    if (itemsJson.length > OrderService.MAX_ITEMS_JSON) {
      throw new OrderError("Your cart is too large for one order. Please split it into two orders.");
    }
    if (customerJson.length > OrderService.MAX_CUSTOMER_JSON) {
      throw new OrderError("Your details are too long. Please shorten the address or notes.");
    }

    const guest = await this.appwrite.ensureGuest();
    const orderId = ID.unique(); // this becomes the order row id

    const data = {
      customer: customerJson,
      items: itemsJson,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: pricing.subtotal,
      discountTotal: pricing.discountTotal,
      deliveryCharge,
      total,
      appliedSaleIds: pricing.appliedSaleIds,
      paymentMethod,
      paymentStatus: paymentMethod === "advance" ? "advance_requested" : "pending",
      status: "pending",
    };

    const row = await this.#createWithUniqueNumber(orderId, data, [Permission.read(Role.user(guest.$id))]);
    const order = OrderService.normalize(row);

    this.history.add(OrderService.toHistoryEntry(order));
    return order;
  }

  /** Retries once with a new order number if it ever collides. */
  async #createWithUniqueNumber(orderId, data, permissions) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.createRow(orderId, { ...data, orderNumber: OrderService.makeOrderNumber() }, permissions);
      } catch (error) {
        const duplicate = error?.code === 409 && /orderNumber|index/i.test(error.message ?? "");
        if (!duplicate || attempt === 2) throw error;
      }
    }
    throw new OrderError("Could not place the order. Please try again.");
  }

  /* ---------------- tracking ---------------- */

  /** One order by its id (the id saved in localStorage). */
  async getById(orderId) {
    await this.appwrite.ensureGuest();
    try {
      const order = OrderService.normalize(await this.getRow(orderId));
      this.history.merge([OrderService.toHistoryEntry(order)]);
      return order;
    } catch (error) {
      if (error?.code === 404) {
        throw new OrderError("We could not find this order on this device. Please contact us on WhatsApp with your order number.");
      }
      throw error;
    }
  }

  /** All orders this browser placed, newest first. Also refreshes localStorage. */
  async listMine(limit = 50) {
    await this.appwrite.ensureGuest();
    const res = await this.listRows([Query.orderDesc("$createdAt"), Query.limit(limit)]);
    const orders = res.rows.map((row) => OrderService.normalize(row));
    this.history.merge(orders.map((o) => OrderService.toHistoryEntry(o)));
    return orders;
  }

  /** Order ids saved in this browser. */
  savedIds() {
    return this.history.ids();
  }

  forget(orderId) {
    return this.history.remove(orderId);
  }

  /* ---------------- helpers ---------------- */

  static toHistoryEntry(order) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    };
  }

  static normalize(row) {
    return {
      id: row.$id,
      orderNumber: row.orderNumber,
      customer: TableService.parseJSON(row.customer, {}),
      items: TableService.parseJSON(row.items, []),
      itemCount: row.itemCount,
      subtotal: row.subtotal,
      discountTotal: row.discountTotal ?? 0,
      deliveryCharge: row.deliveryCharge ?? 0,
      total: row.total,
      appliedSaleIds: row.appliedSaleIds ?? [],
      paymentMethod: row.paymentMethod,
      paymentStatus: row.paymentStatus ?? "pending",
      advanceAmount: row.advanceAmount ?? 0,
      status: row.status ?? "pending",
      courier: row.courier ?? null,
      trackingNumber: row.trackingNumber ?? null,
      cancelReason: row.cancelReason ?? null,
      returnStatus: row.returnStatus ?? "none",
      createdAt: row.$createdAt,
      confirmedAt: row.confirmedAt ?? null,
      dispatchedAt: row.dispatchedAt ?? null,
      deliveredAt: row.deliveredAt ?? null,
    };
  }
}

export const orderService = new OrderService();
export default orderService;
