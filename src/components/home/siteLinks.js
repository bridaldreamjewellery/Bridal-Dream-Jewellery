import paths from "../../router/path";
import { shop, waLink } from "../../data/shop";

/* One place for the links the home page needs, so no home component has to know where they live. */
export const PRODUCTS_PATH = paths.allProducts; // "/products", from src/router/path.js

/* WhatsApp: the first contact in src/data/shop.js */
const first = shop.contacts?.[0];
export const WHATSAPP_URL = first ? waLink(first.wa) : "#";
export const WHATSAPP_SHOWN = first?.display ?? "";

export const BRAND = shop.name;