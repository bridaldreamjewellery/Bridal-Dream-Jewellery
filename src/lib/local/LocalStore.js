/**
 * Small wrapper around localStorage that never crashes the app
 * (private mode, full storage, or bad JSON just fall back to the default).
 */
export class LocalStore {
  static PREFIX = "bridal-dream:";

  constructor(key, fallback) {
    this.key = LocalStore.PREFIX + key;
    this.fallback = fallback;
  }

  get #storage() {
    try {
      return typeof window !== "undefined" ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  read() {
    try {
      const raw = this.#storage?.getItem(this.key);
      return raw ? JSON.parse(raw) : structuredClone(this.fallback);
    } catch {
      return structuredClone(this.fallback);
    }
  }

  write(value) {
    try {
      this.#storage?.setItem(this.key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  clear() {
    try {
      this.#storage?.removeItem(this.key);
    } catch {
      /* ignore */
    }
  }
}

/**
 * The customer's own order list. Each entry's id is the Appwrite order row id,
 * which is what we use to track the order later.
 */
export class OrderHistoryStore extends LocalStore {
  static LIMIT = 100;

  constructor() {
    super("orders", []);
  }

  all() {
    const list = this.read();
    return Array.isArray(list) ? list.filter((o) => o && typeof o.id === "string") : [];
  }

  ids() {
    return this.all().map((o) => o.id);
  }

  has(id) {
    return this.ids().includes(id);
  }

  /** entry: { id, orderNumber, total, createdAt } (newest first, no duplicates) */
  add(entry) {
    const next = [entry, ...this.all().filter((o) => o.id !== entry.id)].slice(0, OrderHistoryStore.LIMIT);
    this.write(next);
    return next;
  }

  /** Keeps saved entries and adds any the server knows that were missing here. */
  merge(entries) {
    const byId = new Map(this.all().map((o) => [o.id, o]));
    entries.forEach((e) => byId.set(e.id, { ...byId.get(e.id), ...e }));
    const next = [...byId.values()]
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, OrderHistoryStore.LIMIT);
    this.write(next);
    return next;
  }

  remove(id) {
    const next = this.all().filter((o) => o.id !== id);
    this.write(next);
    return next;
  }
}

/** Cart lines: { productId, quantity, color } plus a small display snapshot. */
export class CartStore extends LocalStore {
  constructor() {
    super("cart", []);
  }

  all() {
    const list = this.read();
    return Array.isArray(list) ? list.filter((l) => l && l.productId && l.quantity > 0) : [];
  }
}

/**
 * The customer's own details (name, phone, email, city, address), taken once at
 * checkout and kept in this browser only. No account is created anywhere.
 */
export class CustomerStore extends LocalStore {
  constructor() {
    super("customer", null);
  }

  /** Saved details, or null when nothing has been saved yet. */
  get() {
    const value = this.read();
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  }

  save({ name, phone, email, city, address }) {
    return this.write({ name, phone, email: email ?? "", city, address, savedAt: new Date().toISOString() });
  }
}

export const orderHistoryStore = new OrderHistoryStore();
export const cartStore = new CartStore();
export const customerStore = new CustomerStore();
