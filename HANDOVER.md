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
Design, photos, themes and page layout are in code (`index.html`) and
need a developer edit + redeploy to change.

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
