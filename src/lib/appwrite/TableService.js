import { appwrite } from "./AppwriteClient";

/**
 * Base class for one Appwrite table. ProductService, SaleService and
 * OrderService extend it, so the low-level calls live in one place.
 */
export default class TableService {
  constructor(tableId) {
    if (new.target === TableService) {
      throw new Error("TableService is a base class. Extend it instead.");
    }
    this.appwrite = appwrite;
    this.databaseId = appwrite.config.databaseId;
    this.tableId = tableId;
  }

  get db() {
    return this.appwrite.tablesDB;
  }

  getRow(rowId, queries = []) {
    return this.db.getRow({ databaseId: this.databaseId, tableId: this.tableId, rowId, queries });
  }

  listRows(queries = []) {
    return this.db.listRows({ databaseId: this.databaseId, tableId: this.tableId, queries });
  }

  createRow(rowId, data, permissions) {
    return this.db.createRow({ databaseId: this.databaseId, tableId: this.tableId, rowId, data, permissions });
  }

  /** Safe JSON parse for string columns that hold JSON. */
  static parseJSON(value, fallback) {
    if (typeof value !== "string" || !value) return fallback;
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
}
