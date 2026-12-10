import { Account, Client, ID, Permission, Query, Role, Storage, TablesDB } from "appwrite";
import envVars from "../../../env/var";

/**
 * One shared Appwrite connection for the whole app (singleton).
 * Customers never register: the first time they place or track an order,
 * Appwrite gives this browser an anonymous guest session. Each order row is
 * readable only by that guest, so nobody else can list other people's orders.
 */
class AppwriteClient {
  static #instance = null;

  #guestPromise = null;

  constructor() {
    if (AppwriteClient.#instance) return AppwriteClient.#instance;

    this.config = envVars;
    this.client = new Client()
      .setEndpoint(envVars.projectEndPoint)
      .setProject(envVars.projectId);

    this.tablesDB = new TablesDB(this.client);
    this.account = new Account(this.client);
    this.storage = new Storage(this.client);

    AppwriteClient.#instance = this;
  }

  static getInstance() {
    return new AppwriteClient();
  }

  /** Returns the guest account, creating an anonymous session only if needed. */
  ensureGuest() {
    if (!this.#guestPromise) {
      this.#guestPromise = this.#resolveGuest().catch((error) => {
        this.#guestPromise = null; // allow a retry next time
        throw error;
      });
    }
    return this.#guestPromise;
  }

  async #resolveGuest() {
    try {
      return await this.account.get();
    } catch {
      await this.account.createAnonymousSession();
      return this.account.get();
    }
  }

  /** Turns any Appwrite error into a short message the UI can show. */
  static toMessage(error, fallback = "Something went wrong. Please try again.") {
    if (!error) return fallback;
    if (error.code === 404) return "We could not find that.";
    if (error.code === 429) return "Too many requests. Please wait a minute and try again.";
    if (error.code === 401 || error.code === 403) return "You do not have access to this.";
    if (typeof navigator !== "undefined" && !navigator.onLine) return "You are offline. Check your internet connection.";
    return error.message || fallback;
  }
}

export const appwrite = AppwriteClient.getInstance();
export { ID, Permission, Query, Role };
export default AppwriteClient;
