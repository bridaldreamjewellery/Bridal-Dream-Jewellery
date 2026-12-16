import { Fragment } from "react";

const SITE_URL = "https://jewellery.bridaldream.workers.dev";
const DEFAULT_IMAGE = `${SITE_URL}/og.png`;

export default function SEO({
  title,
  description,
  path = "/",
  noindex = false,
  image = DEFAULT_IMAGE,
  type = "website",
  jsonLd,
}) {
  const canonical = `${SITE_URL}${path}`;

  return (
    <Fragment>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? "noindex,nofollow" : "index,follow"} />
      <link rel="canonical" href={canonical} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="Bridal Dream" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []).map((item, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Fragment>
  );
}
