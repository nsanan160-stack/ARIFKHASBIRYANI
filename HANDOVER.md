# Handover — Arif Khaas Biryani Website

Live: https://arifkhasbiryani.vercel.app
Admin: https://arifkhasbiryani.vercel.app/admin
Repo: https://github.com/nsanan160-stack/ARIFKHASBIRYANI

## What the owner can edit (no code needed)
Log in at `/admin` with the owner email + admin password:
- Add / remove menu **categories** and items (name, price, description)
- Add / remove **people** (team)
- Announcement bar, starting / chicken / white biryani prices
Changes save to Vercel Blob and appear on the live website immediately.
All pictures are owner-editable in admin (**Photos & Gallery**: logo,
owner, map, original logo, shop gallery add/delete/reorder/replace;
dish photos inside each dish). The shop gallery also accepts **videos**
(`type:'video'`): uploaded MP4/WebM/MOV max 3 MB (Blob `uploads/`, plays
inline) or a YouTube/TikTok/Facebook/Instagram link (allowlisted in
`cleanGallery`; YouTube embeds via youtube-nocookie, others render a
“Watch the video” link card). Only design/themes/page layout are in
code (`index.html`) and need a developer edit + redeploy to change.

## Authentication
There is **no Supabase**. Admin login is a serverless function
(`api/admin.js`) checking `ADMIN_EMAIL` + `ADMIN_PASSWORD` stored as
Vercel environment variables (never in this repo). Data is stored in
Vercel Blob (`site-data.json`), read publicly via `/api/data`.

## Transferring ownership (nothing breaks if done in this order)
1. **GitHub repo**: Settings → Transfer ownership to the owner's GitHub
   account. The live website keeps running; only the repo URL changes.
2. **Vercel project**: transfer the `arifkhasbiryani` project to the
   owner's Vercel team (Project → Settings → Transfer), including the
   Blob store and environment variables. Keep the same project name so
   `arifkhasbiryani.vercel.app` stays the same.
3. **Admin email/password**: in Vercel → Project → Settings →
   Environment Variables, change `ADMIN_EMAIL` to the owner's email and
   set a new `ADMIN_PASSWORD`, then redeploy. Old login stops working,
   new login works; website does not break.
4. **Custom domain** (when bought): Vercel → Project → Settings →
   Domains → add domain, follow the DNS instructions, then update the
   Open Graph / structured-data URLs in `index.html`.
5. After transfer, install the Vercel GitHub integration on the owner's
   accounts so every push to `main` auto-deploys.

## Redeploy manually
Vercel dashboard → project → Deployments → Redeploy, or deploy the
`main` branch of this repo. No build command; framework preset: Other.

## Update — dynamic upgrade (admin, orders, settings)
The admin now also manages: menu items (add/edit/delete/reorder,
available/featured, photo upload), restaurant settings (phone/WhatsApp,
hours, address, Maps, delivery charge/minimum order, social links, SEO,
footer), promotions, testimonials, and recorded orders with statuses and
simple analytics. Photos/gallery: `photos` slot overrides +
`gallery` array in site-data.json (null gallery = built-in gallery). Customers can check out on the website; the order is
recorded and WhatsApp opens for them to send — the restaurant confirms on
WhatsApp. Login uses a 12-hour session token; Logout discards it.
See OWNER_MANUAL.md (owner guide), DEVELOPER_HANDOVER.md (technical),
AUDIT.md (architecture/security) and TESTING.md (tests run).
Transfer order is unchanged: GitHub repo → Vercel project + Blob store →
change ADMIN_EMAIL/ADMIN_PASSWORD (and set SESSION_SECRET) → redeploy →
install Vercel GitHub integration → optional custom domain.

## Update — texts, open badge, QR, backup, default theme
Admin also manages: **Website Texts** (`texts` object in site-data.json;
empty/unchanged = built-in wording, overridden English does not
auto-translate), **Open Now/Closed badge** (computed client-side from
`settings.hours` in Asia/Karachi, plus `settings.holidayClosed` +
`closedMessage` holiday switch), **QR poster** (offline QR encoder
inlined in admin.html — byte mode, level M, versions 1–10, mask 0;
editable URL, PNG download + print view; no external API),
**backup download / restore** (JSON export of `/api/data`; restore
imports through the existing authenticated save flow after double
confirm + shape validation), and **default theme**
(`settings.defaultTheme`; visitor's saved `akb_theme` choice wins).
