/**
 * Appwrite Function: notify-order
 *
 * 1. EVENT mode: runs every time an order row is created and emails the shop owner
 *    the order (through Appwrite Messaging).
 * 2. PAGE mode: the email has a button that opens this same function as a web page.
 *    The page shows every detail with its own Copy button, plus "Copy order" for everything.
 *    (Gmail and other mail apps block scripts, so Copy buttons cannot live inside the email itself.)
 *    The link carries a signed token, so only people who got the email can open an order.
 *
 * Setup: see the steps in the chat. Variables:
 *   DATABASE_ID, ORDERS_TABLE_ID (bridal_dream_orders_table),
 *   OWNER_USER_ID (Appwrite user whose email is bridaldreamjewellery@gmail.com),
 *   LINK_SECRET (long random text), PAGE_BASE_URL (this function's domain, no trailing slash)
 */
import { Client, ID, Messaging, TablesDB } from "node-appwrite";
import { createHmac, timingSafeEqual } from "node:crypto";

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const money = (n) => `Rs ${Number(n ?? 0).toLocaleString("en-PK")}`;
const parse = (v, fallback) => {
  if (typeof v !== "string") return v ?? fallback;
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
};

const sign = (id) => createHmac("sha256", process.env.LINK_SECRET ?? "").update(id).digest("hex").slice(0, 32);
const validToken = (id, token) => {
  if (!process.env.LINK_SECRET || !id || !token) return false;
  const a = Buffer.from(sign(id));
  const b = Buffer.from(String(token));
  return a.length === b.length && timingSafeEqual(a, b);
};

/* ---------- what the order looks like, as sections of rows ---------- */

function buildSections(order) {
  const customer = parse(order.customer, {});
  const items = parse(order.items, []);
  const placed = order.$createdAt
    ? new Date(order.$createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })
    : "";
  // copy = what the Copy button next to the row puts on the clipboard
  const row = (label, value, copy = value) => ({ label, value: String(value), copy: String(copy) });
  const keep = (rows) => rows.filter((r) => r.value && r.value !== "null" && r.value !== "undefined");

  const sections = [
    {
      title: "Order",
      rows: keep([
        row("Order number", order.orderNumber),
        row("Placed", placed),
        row("Payment", order.paymentMethod === "advance" ? "Advance payment" : "Cash on delivery"),
      ]),
    },
    {
      title: "Customer",
      rows: keep([
        row("Name", customer.name ?? ""),
        row("Phone", customer.phone ?? ""),
        row("WhatsApp", customer.whatsapp ?? ""),
        row("Email", customer.email ?? ""),
        row("City", customer.city ?? ""),
        row("Address", customer.address ?? ""),
        row("Notes", customer.notes ?? ""),
      ]),
    },
    {
      title: "Items",
      rows: items.map((i) => {
        const name = `${i.name}${i.color ? ` (${i.color})` : ""}`;
        const detail = `${i.quantity} × ${money(i.finalPrice)} = ${money(i.lineTotal)}`;
        return row(name, detail, `${name}: ${detail}${i.sku ? ` [SKU ${i.sku}]` : ""}`);
      }),
    },
    {
      title: "Totals",
      rows: keep([
        row("Subtotal", money(order.subtotal)),
        order.discountTotal > 0 ? row("Discount", `- ${money(order.discountTotal)}`) : row("Discount", ""),
        order.deliveryCharge > 0 ? row("Delivery", money(order.deliveryCharge)) : row("Delivery", "Free"),
        row("Total", money(order.total)),
      ]),
    },
  ];
  return sections.filter((s) => s.rows.length);
}

const toText = (sections) =>
  sections.map((s) => `${s.title.toUpperCase()}\n${s.rows.map((r) => `${r.label}: ${r.value}`).join("\n")}`).join("\n\n");

/* ---------- the email ---------- */

function emailHtml(order, sections, pageUrl) {
  const rows = sections
    .map(
      (s) => `
      <tr><td colspan="2" style="padding:18px 0 6px;font-size:16px;font-weight:700;border-bottom:1px solid #ddd">${esc(s.title)}</td></tr>
      ${s.rows
        .map(
          (r) => `<tr>
            <td style="padding:8px 12px 8px 0;color:#666;vertical-align:top;width:35%">${esc(r.label)}</td>
            <td style="padding:8px 0;vertical-align:top">${esc(r.value)}</td>
          </tr>`
        )
        .join("")}`
    )
    .join("");

  const button = pageUrl
    ? `<p style="margin:20px 0"><a href="${esc(pageUrl)}" style="display:inline-block;padding:12px 20px;background:#151515;color:#fff;text-decoration:none;border-radius:10px">Open order with copy buttons</a></p>`
    : "";

  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#151515;max-width:560px;margin:0 auto">
    <h1 style="font-size:22px;margin:0 0 4px">New order ${esc(order.orderNumber)}</h1>
    <p style="margin:0;color:#666">Total ${esc(money(order.total))}</p>
    ${button}
    <table role="presentation" style="width:100%;border-collapse:collapse">${rows}</table>
    <p style="margin:24px 0 6px;color:#666">Plain text (press and hold to select, or use the button above to copy):</p>
    <pre style="white-space:pre-wrap;background:#f4f4f4;padding:12px;border-radius:8px;font-size:13px">${esc(toText(sections))}</pre>
  </div>`;
}

/* ---------- the page with Copy buttons ---------- */

function pageHtml(order, sections) {
  const text = toText(sections);
  const body = sections
    .map(
      (s) => `<section><h2>${esc(s.title)}</h2>${s.rows
        .map(
          (r) => `<div class="row"><div class="info"><div class="l">${esc(r.label)}</div><div class="v">${esc(r.value)}</div></div><button type="button" data-copy="${esc(r.copy)}">Copy</button></div>`
        )
        .join("")}</section>`
    )
    .join("");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Order ${esc(order.orderNumber)}</title>
<style>
  :root{color-scheme:light dark;--bg:#fff;--fg:#151515;--muted:#666;--line:#ddd;--btn:#151515;--btnfg:#fff}
  @media (prefers-color-scheme:dark){:root{--bg:#151515;--fg:#f3f3f3;--muted:#aaa;--line:#333;--btn:#f3f3f3;--btnfg:#151515}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.4 system-ui,Arial,sans-serif}
  main{max-width:36rem;margin:0 auto;padding:1.25rem 1rem 3rem}
  h1{font-size:1.4rem;margin:0 0 .75rem}
  h2{font-size:1rem;margin:1.5rem 0 .25rem;padding-bottom:.35rem;border-bottom:1px solid var(--line)}
  .row{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.6rem 0;border-bottom:1px solid var(--line)}
  .info{min-width:0}.l{font-size:.8rem;color:var(--muted)}.v{overflow-wrap:anywhere}
  button{flex-shrink:0;min-height:2.75rem;min-width:5rem;padding:0 1rem;border-radius:.75rem;border:1px solid var(--line);background:transparent;color:var(--fg);font:inherit;cursor:pointer}
  button:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
  #all{width:100%;background:var(--btn);color:var(--btnfg);border-color:var(--btn)}
</style></head><body><main>
  <h1>Order ${esc(order.orderNumber)}</h1>
  <button id="all" type="button">Copy order</button>
  ${body}
</main>
<script>
  var FULL = ${JSON.stringify(text).replace(/</g, "\\u003c")};
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    var a = document.createElement("textarea");
    a.value = t; a.style.position = "fixed"; a.style.opacity = "0";
    document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove();
    return Promise.resolve();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-copy], #all");
    if (!b) return;
    var old = b.textContent;
    copyText(b.id === "all" ? FULL : b.getAttribute("data-copy")).then(function () {
      b.textContent = "Copied";
      setTimeout(function () { b.textContent = old; }, 1200);
    });
  });
</script></body></html>`;
}

/* ---------- entry point ---------- */

export default async ({ req, res, log, error }) => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(req.headers["x-appwrite-key"] ?? "");
  const db = new TablesDB(client);
  const databaseId = process.env.DATABASE_ID;
  const tableId = process.env.ORDERS_TABLE_ID;

  const loadOrder = (id) => db.getRow({ databaseId, tableId, rowId: id });

  // PAGE mode: someone opened the link from the email
  if (req.headers["x-appwrite-trigger"] !== "event") {
    const { id, t } = req.query ?? {};
    const headers = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" };
    if (!validToken(id, t)) return res.text("This link is not valid.", 403, headers);
    try {
      const order = await loadOrder(id);
      return res.text(pageHtml(order, buildSections(order)), 200, headers);
    } catch (e) {
      error(`Could not open order ${id}: ${e.message}`);
      return res.text("We could not find this order.", 404, headers);
    }
  }

  // EVENT mode: a new order row was created
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body ?? {};
  if (!body.$id) return res.empty();

  try {
    // read the real row instead of trusting the request body
    const order = await loadOrder(body.$id);
    const sections = buildSections(order);
    const base = (process.env.PAGE_BASE_URL ?? "").replace(/\/+$/, "");
    const pageUrl = base && process.env.LINK_SECRET ? `${base}/?id=${encodeURIComponent(order.$id)}&t=${sign(order.$id)}` : "";

    await new Messaging(client).createEmail({
      messageId: ID.unique(),
      subject: `New order ${order.orderNumber} - ${money(order.total)}`,
      content: emailHtml(order, sections, pageUrl),
      users: [process.env.OWNER_USER_ID],
      html: true,
    });
    log(`Email sent for order ${order.orderNumber}`);
  } catch (e) {
    error(`Could not email order ${body.$id}: ${e.message}`);
  }
  return res.json({ ok: true });
};