# ARIFKHASBIRYANI — Arif Khaas Biryani Restaurant Website

Ultra-premium, fully functional website for Arif Khaas Biryani Restaurant,
Allah Chowk, Saidu Sharif, Swat. Owner/admin: Sanan Nasir (nsanan160@gmail.com).

## Features
- 4 switchable themes, owner-avatar logo, real shop photos
- Menu + WhatsApp order builder (Chicken Biryani Rs. 300, starting Rs. 100, White Biryani Rs. 350)
- Floating WhatsApp button (0317-8952936), Facebook / Instagram / TikTok links
- Google Maps / Get Directions, fully responsive (mobile, tablet, PC)
- SEO meta, Open Graph/Twitter, favicon, Restaurant structured data

## Admin panel
- Open `/admin` and log in with the owner email + admin password.
- Add/remove people (team), set announcement bar and prices.
- Password is stored only as a Vercel environment variable
  (`ADMIN_PASSWORD`), never in this repo. Data is saved in Vercel Blob
  (`site-data.json`) via `/api/admin`; the site reads it from `/api/data`.

## Deploy
Static site + Vercel serverless functions (`api/`). No build command needed.
Custom domain: add later in Vercel → Project → Settings → Domains, then
update Open Graph / structured-data URLs in `index.html` to the domain.

## Dynamic upgrade
Admin manages menu items, prices, settings, promotions, testimonials and
recorded orders; customers check out on-site and confirm on WhatsApp.
Docs: AUDIT.md, OWNER_MANUAL.md, DEVELOPER_HANDOVER.md, HANDOVER.md,
TESTING.md. Env vars: see .env.example (never commit real secrets).
