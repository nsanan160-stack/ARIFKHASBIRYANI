# Developer Handover — Arif Khaas Biryani

## Stack
Static HTML/CSS/JS (`index.html`, `admin.html`, `404.html`, `privacy.html`)
+ Vercel serverless functions (Node ≥18, CommonJS). Only dependency:
`@vercel/blob`. No build step; framework preset “Other”; clean URLs.

## Files
- `index.html` — public site. Images inlined once in `window.__IMG`
  (i0–i11), `data-img` attributes assigned at end of body. Globals `MENU`,
  `cart`, `renderCart()` used by the dynamic-menu/checkout script appended
  before `</body>`. Legacy price-apply script runs before it.
- `admin.html` — owner dashboard (session token in sessionStorage).
- `api/_shared.js` — defaults/seed, sanitizers, Blob JSON helpers,
  HMAC session tokens, in-memory rate limiter. Not a route (underscore).
- `api/data.js` — GET public site data (defaults merged with Blob).
- `api/admin.js` — POST admin actions: `login`, `me`, `save`,
  `uploadImage`, `listOrders`, `updateOrderStatus`, `deleteOrder`.
  Auth: `token` in body or `Authorization: Bearer`, or legacy
  email+password. Failed logins rate-limited 10/15min/IP (in-memory).
- `api/order.js` — POST public checkout. Server-side totals, validation,
  honeypot (`website` field), 20 orders/hour/IP (in-memory).
- `vercel.json` — cleanUrls, security headers, index cache revalidation.
- Docs: AUDIT.md, OWNER_MANUAL.md, HANDOVER.md, TESTING.md, .env.example.

## Data model (Vercel Blob)
- `site-data.json`: `{announcement, people[], prices{starting,chicken,white,
  tikka,chargha,degi,kg}, categories[{name,items[]}], menuItems[{id,name,
  urdu,price,desc,category,available,featured,imgKey,imageUrl,flag,alt,
  proof,proofUrl}], promotions[{title,desc,active,validUntil}],
  testimonials[{name,text}], settings{phone,whatsapp,hours,closedDays,
  address,mapsUrl,deliveryCharge,freeDeliveryAbove,minOrder,facebook,
  instagram,tiktok,seoTitle,seoDesc,footerText}, updatedAt}`
- `orders.json`: array (capped 500) of `{id,createdAt,customer{name,phone,
  address},instructions,items[{id,name,qty,price,lineTotal}],subtotal,
  delivery,total,askPrice,status}`; statuses new/confirmed/preparing/
  delivered/rejected/cancelled.
- `uploads/<ts>-<rand>.<ext>`: owner images, public, immutable cache.
Price fields and seed menu items are kept in sync on save (admin UI also
syncs them live); menuItems are authoritative for ordering.

## Environment variables
`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_OWNER_NAME`, optional
`SESSION_SECRET` (falls back to ADMIN_PASSWORD), `BLOB_READ_WRITE_TOKEN`
(auto-added when Blob store is linked). See `.env.example`. Password reset =
change `ADMIN_PASSWORD` in Vercel + redeploy (also invalidates tokens if
SESSION_SECRET unset). No email-based reset exists — do not promise one.

## Deploy / fresh setup
1. Import repo into owner's Vercel account (framework: Other, no build cmd).
2. Storage → create Blob store → link to project (adds token env var).
3. Set env vars above. Deploy. Site works with seed defaults immediately;
   first admin Save persists `site-data.json`.
4. Install Vercel GitHub integration for auto-deploy on push (currently not
   installed; deploys are manual from `main`).
5. Custom domain: Vercel → Domains; then update sitemap.xml, robots.txt
   Sitemap line, and OG/JSON-LD URLs in index.html to the domain.

## Backups / rollback / recovery
- Data backup: Vercel dashboard → Storage → Blob → download
  `site-data.json` / `orders.json` periodically (or GET /api/data for site
  content; orders only via authed admin). Restore = upload same pathnames.
- Code rollback: Vercel → Deployments → promote previous deployment;
  or revert the Git commit and redeploy. Failed deploys don't replace prod.
- Account recovery: owner GitHub/Vercel account recovery flows; keep 2FA on.
- Monitoring: Vercel dashboard analytics/logs; no external monitor set up.

## Security notes & known limitations
- Single shared admin account; no roles, no email password reset.
- Session tokens are stateless HMAC (12 h); logout discards the token
  client-side — a copied token stays valid until expiry. Rotate
  SESSION_SECRET/ADMIN_PASSWORD to revoke all tokens.
- Rate limits are in-memory per serverless instance (best-effort).
- Blob objects are public with unguessable URLs: site content is public by
  design, but `orders.json` contains customer PII and its URL is not
  published anywhere; treat this as a residual risk. For stronger privacy,
  migrate orders to Supabase/Postgres with RLS or Vercel Blob private access
  when available on the plan.
- JSON document store: concurrent admin saves are last-write-wins; order
  append is read-modify-write (small race window at high volume).
- No online payments. No verified Google Maps listing (search link only).
- White Tikka Biryani could not be verified on the restaurant's socials;
  owner to confirm availability/prices for tikka/chargha/degi/kg items.
- Analytics = recorded orders only, not collected revenue.

## Troubleshooting
- Admin save not showing: hard-refresh; check /api/data; confirm Blob store
  linked and `BLOB_READ_WRITE_TOKEN` present.
- Login 429: wait 15 min. Login 401: env vars changed without redeploy.
- Checkout error: item unavailable/removed, min order, or validation —
  message shown to customer is specific; check admin Orders after test.
- Images: upload ≤1.5 MB JPEG/PNG/WebP only (magic bytes verified).

## Static assets & security headers (2026-12-19 audit fixes)
- Built-in images are real files under `/assets/*.webp` (referenced by
  `window.__IMG` in index.html), plus `/favicon.ico`,
  `/assets/favicon-192.png`, `/assets/apple-touch-icon.png` and branded
  `/assets/og-image.jpg` (1200x630, used by og/twitter/JSON-LD).
- In GitHub they are stored as text in `assets-src/*.b64` (the push tool is
  UTF-8 only). `vercel.json` buildCommand runs `scripts/decode-assets.js`
  at deploy time to write the real binary files. To change a built-in
  image, replace its `.b64` source (base64 of the new file) and redeploy.
- Content-Security-Policy is set in `vercel.json`. `unsafe-inline` is
  required by the inline scripts/styles; `img-src`/`media-src` allow
  `https:` because admin-set dynamic photos/videos can be any HTTPS URL.
  Fonts: Google Fonts; embeds: youtube-nocookie only; connect: same-origin.
