import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve("dist");
const template = await fs.readFile(path.join(dist, "index.html"), "utf8");
const serverUrl = pathToFileURL(path.join(dist, "server", "entry-server.js")).href;
const { render } = await import(serverUrl);

const routes = [
  "/",
  "/products",
  "/p/privacy",
  "/p/faq",
  "/p/faqs",
  "/p/contact",
  "/p/disclaimer",
  "/p/terms",
  "/p/terms-and-conditions",
];

for (const route of routes) {
  let app = render(route);
  const headTags = [...app.matchAll(/<(title|meta|link)\b[^>]*?(?:\/?>)/gi)]
    .map((match) => match[0])
    .join("\n");
  app = app.replace(/<(title|meta|link)\b[^>]*?(?:\/?>)/gi, "");
  const ldJson = app.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  if (ldJson) app = app.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");
  const html = template
    .replace("</head>", `${headTags}\n${ldJson?.join("\n") ?? ""}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${app}</div>`);
  const output = route === "/" ? path.join(dist, "index.html") : path.join(dist, route, "index.html");
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, html);
}
