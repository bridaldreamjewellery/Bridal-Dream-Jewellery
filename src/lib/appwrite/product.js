import { appwrite, Query } from "./AppwriteClient";
import TableService from "./TableService";

/**
 * Reads products for the shop. Customers can only read; adding and editing
 * products is done by an admin (label "admin") from the Appwrite console.
 */
export class ProductService extends TableService {
  static PAGE_SIZE = 24;

  static SORTS = {
    featured: () => [Query.orderAsc("sortOrder"), Query.orderDesc("$createdAt")],
    newest: () => [Query.orderDesc("$createdAt")],
    priceLow: () => [Query.orderAsc("price")],
    priceHigh: () => [Query.orderDesc("price")],
  };

  constructor() {
    super(appwrite.config.products_tableId);
    this.bucketId = this.appwrite.config.bucketId;
  }

  /**
   * One page of active products.
   * @param {object} params page, limit, category, group, search, sort,
   *                        featured, newArrival, inStockOnly, minPrice, maxPrice
   */
  async list(params = {}) {
    const {
      page = 1,
      limit = ProductService.PAGE_SIZE,
      category,
      group,
      search,
      sort = "featured",
      featured,
      newArrival,
      inStockOnly,
      minPrice,
      maxPrice,
    } = params;

    const queries = [Query.equal("status", "active")];
    if (category) queries.push(Query.equal("category", category));
    if (group) queries.push(Query.equal("productGroup", group));
    if (featured) queries.push(Query.equal("featured", true));
    if (newArrival) queries.push(Query.equal("newArrival", true));
    if (inStockOnly) queries.push(Query.equal("inStock", true));
    if (Number.isFinite(minPrice)) queries.push(Query.greaterThanEqual("price", minPrice));
    if (Number.isFinite(maxPrice)) queries.push(Query.lessThanEqual("price", maxPrice));
    if (search?.trim()) queries.push(Query.search("name", search.trim()));

    const sortQueries = (ProductService.SORTS[sort] ?? ProductService.SORTS.featured)();
    const safePage = Math.max(1, Number(page) || 1);

    const res = await this.listRows([
      ...queries,
      ...sortQueries,
      Query.limit(limit),
      Query.offset((safePage - 1) * limit),
    ]);

    return {
      items: res.rows.map((row) => this.normalize(row)),
      total: res.total,
      page: safePage,
      limit,
      pages: Math.max(1, Math.ceil(res.total / limit)),
    };
  }

  async getById(productId) {
    const row = await this.getRow(productId);
    if (row.status !== "active") {
      const error = new Error("This product is not available.");
      error.code = 404;
      throw error;
    }
    return this.normalize(row);
  }

  async getBySlug(slug) {
    const res = await this.listRows([
      Query.equal("slug", slug),
      Query.equal("status", "active"),
      Query.limit(1),
    ]);
    if (!res.rows.length) {
      const error = new Error("Product not found.");
      error.code = 404;
      throw error;
    }
    return this.normalize(res.rows[0]);
  }

  /** Several products at once (used by the cart and checkout). */
  async getByIds(ids = []) {
    const unique = [...new Set(ids)].filter(Boolean);
    if (!unique.length) return [];
    const res = await this.listRows([Query.equal("$id", unique), Query.limit(unique.length)]);
    return res.rows.map((row) => this.normalize(row));
  }

  async listFeatured(limit = 8) {
    return (await this.list({ featured: true, limit })).items;
  }

  async listNewArrivals(limit = 8) {
    return (await this.list({ newArrival: true, sort: "newest", limit })).items;
  }

  /** Products from the same group (or category) as the given one. */
  async listRelated(product, limit = 4) {
    const filter = product.productGroup
      ? Query.equal("productGroup", product.productGroup)
      : Query.equal("category", product.category);
    const res = await this.listRows([
      Query.equal("status", "active"),
      filter,
      Query.notEqual("$id", product.id),
      Query.limit(limit),
    ]);
    return res.rows.map((row) => this.normalize(row));
  }

  /** The thumbnail/images columns hold bucket file IDs (or full URLs). */
  imageUrl(fileId) {
    if (!fileId) return null;
    if (/^https?:\/\//i.test(fileId)) return fileId;
    return String(this.appwrite.storage.getFileView({ bucketId: this.bucketId, fileId }));
  }

  /** Plain, Redux-safe product object. */
  normalize(row) {
    const images = (row.images ?? []).map((id) => this.imageUrl(id)).filter(Boolean);
    const thumbnailUrl = this.imageUrl(row.thumbnail) ?? images[0] ?? null;
    const stock = row.stock ?? 0;

    return {
      id: row.$id,
      name: row.name,
      slug: row.slug,
      sku: row.sku ?? null,
      description: row.description ?? "",
      category: row.category,
      productGroup: row.productGroup ?? null,
      tags: row.tags ?? [],
      price: row.price,
      compareAtPrice: row.compareAtPrice ?? null,
      colors: row.colors ?? [],
      material: row.material ?? null,
      sizeInfo: row.sizeInfo ?? null,
      thumbnailUrl,
      imageUrls: images.length ? images : thumbnailUrl ? [thumbnailUrl] : [],
      stock,
      // stock 0 means "not tracked", so inStock alone decides
      available: Boolean(row.inStock ?? true),
      maxQuantity: stock > 0 ? stock : ProductService.MAX_PER_LINE,
      featured: Boolean(row.featured),
      newArrival: Boolean(row.newArrival),
      returnable: Boolean(row.returnable),
      returnWindowDays: row.returnWindowDays ?? 0,
      createdAt: row.$createdAt,
    };
  }

  static MAX_PER_LINE = 20;
}

export const productService = new ProductService();
export default productService;
