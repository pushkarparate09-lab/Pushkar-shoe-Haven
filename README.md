# Pushkar Shoe Haven

A full-stack Indian footwear e-commerce web application built with **Node.js, Express, EJS, SQLite (`node:sqlite`), and Tailwind CSS**.

## Features

- **Brand & Logo**: Original SVG crest and wordmark (`public/images/logo.svg`, `public/images/logo-mark.svg`) displayed across the header, hero shoe showcase, product cards, and product detail frames.
- **24 Curated Footwear Products**: Across 7 categories (`sneakers`, `running`, `formal`, `casual`, `sandals`, `heels`, `flats`) for `men`, `women`, and `kids`, priced in INR (`₹`) with UK/India sizing.
- **Variant-Level Inventory**: Stock is tracked individually per **size** and **colour** (`product_variants`).
- **Customer Flows**:
  - Register & Sign In (SHA-1 password hashing as specified)
  - Search, multi-attribute filter (category, department, size, colour, price range), and sort
  - Accessible UK/India Size Guide modal (`<dialog>`)
  - Wishlist, Shopping Bag, and **Cash on Delivery (COD)** checkout with Indian PIN code validation
  - Order history & **Cancel Before Shipping** (automatically restores variant stock)
- **Admin Dashboard (`/admin`)**:
  - Credentials read from `ADMIN_EMAIL` / `ADMIN_PASSWORD` environment variables (defaults: `admin@gmail.com` / `admin@123`)
  - Revenue, orders, and low-stock KPIs
  - Create/edit/archive products, upload images (`multer`), manage per-size & per-colour stock
  - Manage customer accounts and update order statuses (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`)
- **SEO & Legal**:
  - Per-page meta title, description, keywords, Open Graph, canonical URLs via `SITE_URL`, `GOOGLE_SITE_VERIFICATION`, JSON-LD structured data, `/sitemap.xml`, `/robots.txt`
  - 5 original footwear journal blog posts (`/blog`)
  - Terms, Privacy Policy, Cookie Policy, GDPR page, and Accept/Reject cookie consent banner
- **Security**:
  - Parameterised SQLite queries, session-bound CSRF token verification, `HttpOnly` session cookies, input validation, and admin route guards.

## Local Setup

```bash
npm install
npm run build:css
npm start
```

Copy `.env.example` to `.env` and adjust values as needed.

## Deploying on Render

1. Create a **Web Service** on Render pointing to this repository.
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start`
4. Environment Variables:
   - `NODE_ENV=production`
   - `SITE_URL=https://your-app-name.onrender.com`
   - `SESSION_SECRET=<long-random-string>`
   - `ADMIN_EMAIL=admin@gmail.com`
   - `ADMIN_PASSWORD=admin@123`
   - `GOOGLE_SITE_VERIFICATION=<optional-token>`
   - Note: `PORT` is automatically injected by Render and read via `process.env.PORT`.

## Product Images

All **24** product photographs (`1024x1024` JPEG) are saved in `public/images/shoes/` and feature the **Pushkar Shoe Haven** brand mark directly on the footwear. Admins can also upload replacement or new product photos anytime via **Admin > Products**.
