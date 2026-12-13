import { appwrite, Query } from "./AppwriteClient";
import TableService from "./TableService";

/**
 * Reads running sales and works out discounted prices.
 * Rules:
 *  - a sale applies by scope: all / category / group / products (minus excludedProductIds)
 *  - minOrderAmount is checked against the cart subtotal before discounts
 *  - non-stackable sales: the single best one is used
 *  - stackable sales: all of them are combined
 *  - the customer gets whichever of those two gives the bigger discount
 */
export class SaleService extends TableService {
  static CACHE_MS = 60_000;

  #cache = { at: 0, sales: null, promise: null };

  constructor() {
    super(appwrite.config.sales_tableId);
  }

  /** Sales running right now (cached for one minute). */
  async listActive({ force = false } = {}) {
    const fresh = Date.now() - this.#cache.at < SaleService.CACHE_MS;
    if (!force && fresh && this.#cache.sales) return this.#cache.sales;
    if (!force && this.#cache.promise) return this.#cache.promise;

    const now = new Date().toISOString();
    this.#cache.promise = this.listRows([
      Query.equal("active", true),
      Query.lessThanEqual("startsAt", now),
      Query.greaterThanEqual("endsAt", now),
      Query.orderDesc("priority"),
      Query.limit(100),
    ])
      .then((res) => {
        const sales = res.rows.map((row) => SaleService.normalize(row));
        this.#cache = { at: Date.now(), sales, promise: null };
        return sales;
      })
      .catch((error) => {
        this.#cache.promise = null;
        throw error;
      });

    return this.#cache.promise;
  }

  static normalize(row) {
    return {
      id: row.$id,
      title: row.title,
      description: row.description ?? "",
      bannerText: row.bannerText ?? null,
      badgeLabel: row.badgeLabel ?? null,
      discountType: row.discountType,
      discountValue: row.discountValue,
      scope: row.scope,
      categories: row.categories ?? [],
      groups: row.groups ?? [],
      productIds: row.productIds ?? [],
      excludedProductIds: row.excludedProductIds ?? [],
      minOrderAmount: row.minOrderAmount ?? 0,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      stackable: Boolean(row.stackable),
      priority: row.priority ?? 0,
    };
  }

  static appliesTo(sale, product) {
    if (sale.excludedProductIds.includes(product.id)) return false;
    switch (sale.scope) {
      case "all":
        return true;
      case "category":
        return sale.categories.includes(product.category);
      case "group":
        return Boolean(product.productGroup) && sale.groups.includes(product.productGroup);
      case "products":
        return sale.productIds.includes(product.id);
      default:
        return false;
    }
  }

  /** Discount (in rupees) one sale gives on one unit price. */
  static discountOn(sale, unitPrice) {
    const raw =
      sale.discountType === "percentage"
        ? Math.round((unitPrice * Math.min(sale.discountValue, 100)) / 100)
        : sale.discountValue;
    return Math.max(0, Math.min(raw, unitPrice));
  }

  /** Best unit price for a product, given the sales and the cart subtotal. */
  static bestPrice(product, sales = [], cartSubtotal = 0) {
    const unitPrice = product.price;
    const usable = sales.filter(
      (s) =>
        SaleService.appliesTo(s, product) &&
        s.minOrderAmount <= cartSubtotal &&
        (!s.endsAt || Date.parse(s.endsAt) > Date.now()) // a cached sale may have ended a moment ago
    );

    // Option A: the single best non-stackable sale
    let single = { discount: 0, saleIds: [] };
    for (const sale of usable.filter((s) => !s.stackable)) {
      const discount = SaleService.discountOn(sale, unitPrice);
      if (discount > single.discount) single = { discount, saleIds: [sale.id] };
    }

    // Option B: every stackable sale, one after another (highest priority first)
    let remaining = unitPrice;
    const stackIds = [];
    for (const sale of usable.filter((s) => s.stackable)) {
      const discount = SaleService.discountOn(sale, remaining);
      if (discount > 0) {
        remaining -= discount;
        stackIds.push(sale.id);
      }
    }
    const stacked = { discount: unitPrice - remaining, saleIds: stackIds };

    const best = stacked.discount > single.discount ? stacked : single;
    const badgeSale = usable.find((s) => best.saleIds.includes(s.id));
    // the sale that ends first decides when this price stops
    const ends = usable
      .filter((s) => best.saleIds.includes(s.id))
      .map((s) => Date.parse(s.endsAt))
      .filter(Number.isFinite);

    return {
      unitPrice,
      finalPrice: unitPrice - best.discount,
      discount: best.discount,
      saleIds: best.saleIds,
      badge: badgeSale ? badgeSale.badgeLabel || badgeSale.title : null,
      endsAt: ends.length ? new Date(Math.min(...ends)).toISOString() : null,
    };
  }

  /** Adds sale pricing to a product for the shop pages (no cart minimum). */
  static priceProduct(product, sales = []) {
    const pricing = SaleService.bestPrice(product, sales, 0);
    return {
      ...product,
      finalPrice: pricing.finalPrice,
      saleBadge: pricing.badge,
      saleEndsAt: pricing.endsAt,
      onSale: pricing.discount > 0,
    };
  }

  /**
   * Prices a whole cart.
   * @param {Array<{product: object, quantity: number, color?: string}>} lines
   */
  static priceCart(lines, sales = []) {
    const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
    const applied = new Set();
    let discountTotal = 0;

    const priced = lines.map((line) => {
      const p = SaleService.bestPrice(line.product, sales, subtotal);
      p.saleIds.forEach((id) => applied.add(id));
      discountTotal += p.discount * line.quantity;
      return { ...line, unitPrice: p.unitPrice, finalPrice: p.finalPrice, lineTotal: p.finalPrice * line.quantity };
    });

    return { lines: priced, subtotal, discountTotal, appliedSaleIds: [...applied] };
  }
}

export const saleService = new SaleService();
export default saleService;