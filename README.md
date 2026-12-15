# Bridal Dream Jewellery

Bridal Dream Jewellery is a React storefront for an artificial jewellery shop
in Ichhra Bazar, Lahore. The public home page is currently a Coming Soon page.
The project includes reusable UI scaffolds, static information pages, an
Appwrite data layer, and Redux state for products, cart, and orders.

## Getting started

Install dependencies:

```powershell
npm install
```

Create a local environment file from the sample:

```powershell
Copy-Item .env.sample .env
```

Fill in the Appwrite project, database, bucket, and table identifiers in `.env`,
then start the Vite development server:

```powershell
npm run dev
```

Restart the dev server after changing environment values.

## Appwrite configuration

`env/var.js` reads the `BRIDAL_DREAM_*` variables documented in `.env.sample`.
Vite exposes this prefix to client-side code, so these variables must contain
only public Appwrite project configuration. Do not put an API key or other
secret in `.env` under this prefix. The local `.env` file is git-ignored.

The root `appwrite.config.json` describes the Appwrite project resources:
Products, Sales, and Orders tables, plus the product-image bucket.

The Appwrite client and services live in `src/lib/appwrite/`. Product and sale
services read catalog data and calculate active discounts. The order service
revalidates product prices and availability at checkout and uses an anonymous
guest session, so customers do not need to register to order.

## Application structure

- `src/main.jsx` mounts the app with Redux and theme providers.
- `src/App.jsx` defines routes and wraps each page with its document title.
- `src/layouts/SiteLayout.jsx` provides the shared header and footer for public
  pages. Account routes use `src/layouts/AccountLayout.jsx`.
- `src/store/store.js` configures Redux reducers and persists cart updates.
- `src/store/features/` contains the user, product, cart, and order slices.
- `src/lib/local/LocalStore.js` wraps browser localStorage for cart and order
  history.
- `src/components/` contains reusable home, shop, site-structure, and user
  components.
- `src/pages/` contains shop, static, and account pages.

See [websiteFileStructure.txt](./websiteFileStructure.txt) for the full tree and
[websiteGuide.txt](./websiteGuide.txt) for the detailed data and feature flow.

## Cart and product cards

The cart data layer is stored in the visitor's browser using the
`bridal-dream:cart` localStorage key. Redux loads the saved cart when the app
starts and writes changes back to localStorage. Each cart line is keyed by
product ID and selected color; checkout gets current prices from Appwrite
rather than trusting the cart's saved display snapshot. Order history is also
cached locally under `bridal-dream:orders`.

`src/components/shop/ProductCard.jsx` and `FeaturedCard.jsx` are currently
empty scaffolds, and the All Products and Cart page UIs are placeholders.
When implementing the cards, use the normalized product object from the
products slice. Useful fields include:

- `id`, `name`, `slug`, `description`, `category`
- `thumbnailUrl`, `imageUrls`
- `price`, `finalPrice`, `compareAtPrice`, `saleBadge`, `onSale`
- `available`, `stock`, `maxQuantity`, `colors`
- `featured`, `newArrival`, `tags`

For add-to-cart behavior, dispatch
`addToCart({ product, quantity, color })` with the product object and selected
color. Product cards should use `finalPrice` when present, show availability,
and respect the product's `maxQuantity`. Featured cards can use the same
product data, emphasizing the image, featured/new-arrival state, and any sale.

## Routes

- `/`: Coming Soon
- `/products`: All Products
- `/p/privacy`, `/p/faqs`, `/p/contact`, `/p/disclaimer`, `/p/terms`:
  information pages
- `/p/components`: UI component showcase
- `/user/profile`, `/user/settings`, `/user/cart`: account pages

Older shop and product paths redirect to `/products`. A product detail page is
not implemented yet.

## Available scripts

```powershell
npm run dev      # Start the development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build
npm run lint     # Run Oxlint
```

## Deploying to Vercel

Import this repository in Vercel and keep the detected Vite settings:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

Add the public Appwrite variables from `.env.sample` to the Vercel project
under **Settings > Environment Variables**. Configure them for Production,
Preview, and Development as needed. Never add an Appwrite API key or other
secret to a `BRIDAL_DREAM_*` variable because Vite exposes it to the browser.

The checked-in `vercel.json` routes direct browser requests back to
`index.html`, so React Router paths work when users refresh or open them
directly.
