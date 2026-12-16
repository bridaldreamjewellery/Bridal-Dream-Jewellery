import fs from "node:fs/promises";
import { Client, Query, TablesDB } from "appwrite";

const SITE_URL = "https://jewellery.bridaldream.workers.dev";

async function readEnv() {
  const values = { ...process.env };
  try {
    const text = await fs.readFile(".env", "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match) values[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    // Environment variables from the build provider are used when .env is absent.
  }
  return values;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function dateOnly(value, fallback) {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? fallback : date.toISOString().slice(0, 10);
}

const env = await readEnv();
const endpoint = env.BRIDAL_DREAM_PROJECT_ENDPOINT;
const projectId = env.BRIDAL_DREAM_PROJECT_ID;
const databaseId = env.BRIDAL_DREAM_DATABASE_ID;
const tableId = env.BRIDAL_DREAM_PRODUCTS_TABLE_ID;
const fallback = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: "/", lastmod: fallback },
  { loc: "/products", lastmod: fallback },
  { loc: "/p/privacy", lastmod: "2026-12-16" },
  { loc: "/p/faq", lastmod: fallback },
  { loc: "/p/faqs", lastmod: fallback },
  { loc: "/p/contact", lastmod: fallback },
  { loc: "/p/disclaimer", lastmod: "2026-12-16" },
  { loc: "/p/terms", lastmod: "2026-12-16" },
  { loc: "/p/terms-and-conditions", lastmod: "2026-12-16" },
];

if (endpoint && projectId && databaseId && tableId) {
  try {
    const client = new Client().setEndpoint(endpoint).setProject(projectId);
    const tables = new TablesDB(client);
    const data = await tables.listRows({
      databaseId,
      tableId,
      queries: [Query.equal("status", "active"), Query.limit(500)],
    });
    for (const row of data.rows ?? []) {
      urls.push({
        loc: `/${encodeURIComponent(row.$id)}`,
        lastmod: dateOnly(row.$updatedAt, fallback),
      });
    }
  } catch (error) {
    console.warn(error.message);
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(({ loc, lastmod }) =>
  `  <url><loc>${escapeXml(`${SITE_URL}${loc}`)}</loc><lastmod>${lastmod}</lastmod></url>`
).join("\n")}
</urlset>
`;

await fs.writeFile("public/sitemap.xml", xml, "utf8");
