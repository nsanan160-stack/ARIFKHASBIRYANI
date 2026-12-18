# Technical Audit — Arif Khaas Biryani Website

Live: https://arifkhasbiryani.vercel.app · Admin: /admin
Repo: github.com/nsanan160-stack/ARIFKHASBIRYANI (currently Sanan's account)

## Architecture (before this upgrade)
- **Frontend:** one static `index.html` (~1.0 MB after image compression/dedup;
  images inlined once in `window.__IMG`, lazy-loaded). Vanilla HTML/CSS/JS,
  4 themes, menu + WhatsApp order builder, SEO/OG meta, JSON-LD, favicon.
  No framework, no build step.
- **Admin:** static `admin.html`; login checked email+password on every request.
- **Backend:** Vercel serverless functions `api/admin.js`, `api/data.js`
  (Node ≥18, only dependency `@vercel/blob` in `package.json`).
- **Data:** Vercel Blob JSON document `site-data.json`
  (announcement, people, prices, categories). No database, no Supabase.
- **Auth:** `ADMIN_EMAIL` / `ADMIN_PASSWORD` Vercel env vars, timing-safe
  compare. No sessions, no rate limiting, password sent with every save.
- **Deployment:** Vercel project `arifkhasbiryani` (Sanan's team), deployed
  manually from GitHub `main` (Vercel↔GitHub integration not installed, so
  pushes do not auto-deploy). `vercel.json`: clean URLs + security headers.
- **Integrations:** WhatsApp deep links (0317-8952936), Facebook / Instagram /
  TikTok links, Google Maps search link (no verified Maps listing/coordinates
  were found — the link is a Maps search, labelled as such on the site).
- **Personal-account dependencies:** GitHub repo, Vercel project/team, Blob
  store and admin email are all Sanan's. Transfer steps: HANDOVER.md.

## Gaps / vulnerabilities found
1. Admin price fields saved but were not applied to the public menu (fixed
   before this upgrade; now also synced with menu items).
2. No session: password transmitted on every admin request; no logout,
   no failed-login rate limiting.
3. No order recording, checkout form, delivery settings, promotions,
   testimonials, image upload, menu-item CRUD (only category text blocks),
   restaurant settings, analytics, 404/privacy pages, sitemap.
4. Dynamic content (categories/people) was rendered with textContent (safe),
   but new dynamic features needed systematic HTML escaping.
5. Public Blob JSON: site content is public by design; orders must never be
   exposed via a public endpoint (they are only returned by authed admin API).
   Note: Blob object URLs are unguessable but public — see limitations.
6. No input size/type validation on uploads (none existed); order endpoint
   (new) needs server-side totals, validation, honeypot, rate limiting.

## What this upgrade changed
- `api/_shared.js` (new): defaults/seed menu, sanitizers, Blob helpers,
  HMAC-SHA256 session tokens, rate limiter.
- `api/admin.js`: session-token login (12 h, `SESSION_SECRET` env or
  `ADMIN_PASSWORD` fallback), legacy email+password still accepted,
  failed-login rate limit (10/15 min/IP, in-memory), extended save
  (settings, menuItems, promotions, testimonials + legacy fields),
  image upload (JPEG/PNG/WebP, magic-byte check, ≤1.5 MB, Blob `uploads/`),
  order list/status/delete.
- `api/order.js` (new): public checkout; server-side totals from stored
  menu + delivery settings; validation, honeypot, rate limit; records order
  in Blob `orders.json`; returns WhatsApp message/URL. WhatsApp opening is
  not order acceptance — restaurant confirms on WhatsApp.
- `api/data.js`: merged defaults incl. settings + seeded 6-item menu with
  owner's saved prices applied.
- `index.html`: checkout form, dynamic menu rebuild with category filter /
  availability / featured, settings applied (phone/WhatsApp/hours/address/
  socials/Maps/SEO/footer), promotions + testimonials sections, all dynamic
  content HTML-escaped. Design, branding, 4 themes preserved.
- `admin.html`: token session + logout, menu-item CRUD with reorder,
  availability/featured, photo upload, settings, promotions, testimonials,
  orders with search/status/delete, analytics from recorded orders
  (labelled recorded value, not collected revenue).
- `404.html`, `privacy.html`, `sitemap.xml`, `robots.txt`, `.env.example`,
  OWNER_MANUAL.md, DEVELOPER_HANDOVER.md, TESTING.md.

## Why no Supabase
The site has one admin, one settings document, a small menu and modest order
volume. Vercel Blob JSON meets this reliably with zero extra accounts, cost
or credentials to hand over, and the owner only needs GitHub + Vercel.
Trade-offs are documented in DEVELOPER_HANDOVER.md (JSON concurrency,
in-memory rate limits, public Blob URLs). If order volume/multi-admin needs
grow, migrate `site-data.json`/`orders.json` entities to Supabase Postgres
with RLS; the entity shapes in `_shared.js` map directly to tables.

## External services & costs
- Vercel (hosting, serverless, Blob): free Hobby tier is sufficient at this
  scale; owner should hold the project on their own account after transfer.
- GitHub: free. Domain (optional, not yet bought): registrar cost only.
- No Supabase, no payment gateway, no paid APIs. Online payment is NOT
  implemented and must not be advertised.
