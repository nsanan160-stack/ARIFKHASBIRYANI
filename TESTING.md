# Testing Report — Arif Khaas Biryani

Only tests actually executed are listed as passed. Authenticated live tests
require the admin password, which the implementing agent did not hold;
exact steps for the account holder are at the bottom.

## Local unit/integration tests (Node, Blob stubbed) — ALL PASSED
Run against `api/_shared.js`, `api/admin.js`, `api/order.js`, `api/data.js`
with an in-memory Blob stub and test env credentials:
1. Seed defaults: 6 menu items + settings present.
2. Wrong-password login → 401.
3. Correct login → session token issued; token verifies; tampered token rejected.
4. Save with token: chicken price field syncs to seed menu item; new dish
   persisted; settings/promotions/testimonials saved.
5. `/api/data` logic reflects saved prices/settings.
6. Empty order → 400 validation error.
7. Unavailable item order → 400.
8. Valid order: server-side totals (2×Rs.999 + Rs.50 delivery = Rs.2048),
   WhatsApp URL built for configured number.
9. listOrders / updateOrderStatus (valid + invalid status 400) / deleteOrder.
10. Image upload: fake PNG rejected by magic bytes; real 1×1 PNG accepted.
11. Unauthenticated save → 401.
12. `node --check` passes for all API files and all inline scripts in
    index.html / admin.html (excluding JSON-LD).

## Live tests (after deploy)
- Homepage, /admin, /api/data, /privacy, /sitemap.xml, /robots.txt → 200.
- Wrong admin login → 401.
- Empty order POST → 400 validation error.
- One real test order (customer name "TEST DELETE") recorded; ID reported
  to the account holder for deletion in admin → Orders.
Executed 2026-12-19 PKT after deployment dpl_6rXzHfVqAJnoJaT3oNyyAi3xmd6P
(commit 8e7ca8531c80d3f916e5140df7cf52e3de9c3e12):
- /, /admin, /api/data, /privacy, /sitemap.xml, /robots.txt → 200;
  unknown path → 404. /api/data returns settings + seeded menuItems with
  the owner's current saved prices applied (chicken was Rs.500 at test
  time — owner was actively testing prices; not changed by the agent).
- Wrong admin login → 401. Unauthenticated save → 401.
- Empty order POST → 400 "Please enter your name."
- Real test order recorded: ID AKB-MXTEGAE4-1EAF, customer "TEST DELETE",
  1 × Chicken Biryani, total Rs.500, WhatsApp URL correct.
  Account holder: delete it in admin → Orders.

## NOT tested by implementing agent (needs admin password / owner)
- Live admin login, save, image upload, order status/delete in production.
- Visual check of dynamic menu/checkout in a real browser at mobile+desktop
  widths, 4-theme switching after dynamic menu rebuild.
- Cross-device persistence after a live save.
- Custom domain / HTTPS on a domain (none bought yet).
- Fresh deployment into a different Vercel account.

## Exact authenticated tests for the account holder
1. Open /admin, log in with owner email + password (expect dashboard +
   orders/analytics load). Logout, confirm panel hides; log in again.
2. Change Chicken Biryani price by Rs.1 → Save → refresh homepage:
   menu card, hero/marquee and cart total show the new price. Change back.
   (Preserve the owner's current saved prices — note them before testing.)
3. Add a test dish (category "Test", price 111, available) → Save →
   homepage shows it with category filter; untick Available → Save →
   shows Unavailable, cannot add to cart; delete dish → Save → gone.
4. Upload a small JPEG photo to a dish → Save → homepage card shows it.
5. Settings: set delivery charge 50 → Save → checkout shows it and a test
   order total includes it; restore previous delivery settings after.
6. Add an active promotion + a testimonial → Save → both sections appear;
   deactivate/remove → Save → gone. (Use clearly-marked test text.)
7. Orders: find the "TEST DELETE" order, set status confirmed, then delete.
8. Place a checkout order from a phone: validation errors for empty
   fields; valid order opens WhatsApp with correct items/total and appears
   in admin Orders.
9. Wrong password several times: still 401 (429 after 10 failures/15 min).
