# Owner Manual — Arif Khaas Biryani Website (simple guide)

Your website: https://arifkhasbiryani.vercel.app
Your admin panel: https://arifkhasbiryani.vercel.app/admin

## 1. Log in
Open the admin link, type your owner email and admin password, press **Login**.
Press **Logout** (top of the panel) when you finish, especially on a shared phone/computer.
Forgot the password? It cannot be emailed to you. Whoever controls the Vercel
project resets it: Vercel → Project → Settings → Environment Variables →
change `ADMIN_PASSWORD` → Redeploy. Keep the password private; never share it
on WhatsApp or social media.

## 2. Change a price
Admin → **Prices** (or the dish itself under **Menu items**) → type the new
price → **Save & publish changes**. Refresh the website — the new price shows
in the menu, hero and order total. Price **0** means “Ask price”.

## 3. Add a new dish
Admin → **Menu items** → **+ Add dish** → name, Urdu name, price, category,
description → tick **Available** → **Save & publish**. It appears on the
website menu and can be ordered. Use ↑ / ↓ to reorder dishes.

## 4. Remove / hide a dish
Delete: **Delete dish** → Save. Temporarily sold out: untick **Available** →
Save (customers see “Unavailable” and cannot order it).

## 5. Change a dish photo
In the dish block, **Upload photo** → choose a JPEG/PNG/WebP picture
(max 1.5 MB; a normal phone photo may need resizing first) → wait for
“Photo uploaded” → **Save & publish**.

## 5b. Change any other picture (logo, owner, shop gallery)
Admin → **Photos & Gallery**: logo, owner photo, location/map picture and
the original-logo picture each have **Replace photo** (JPEG/PNG/WebP,
max 1.5 MB) and **Remove — back to built-in**. Below that, the **Shop
gallery** lists the restaurant pictures in order (the 5th shows in the
wide card next to the map): edit title/caption/link, replace the photo,
delete, reorder with ↑ / ↓, or **+ Add gallery photo** for more.
Always press **Save & publish** after uploading, then refresh the website.

## 5c. Add a video to the shop gallery
Admin → **Photos & Gallery** → **+ Add video** → title and caption, then
either paste a **YouTube / TikTok / Facebook / Instagram video link**
(best for longer videos; YouTube plays on the website, the others show a
“Watch the video” card that opens the post) **or** upload a short
**MP4/WebM/MOV video, max 3 MB** (plays directly on the website). Reorder
with ↑ / ↓ or delete like a photo. Press **Save & publish**, then refresh
the website to check it plays.

## 6. Announcement & promotions
Announcement bar: type a short message (empty = hidden) → Save.
Promotions: **+ Add promotion** → title, description, optional end date,
tick **Active** → Save. Untick Active to hide it.

## 7. Hours, phone, WhatsApp, address, social links
Admin → **Restaurant settings** → edit → Save. WhatsApp number must include
the country code with digits only, e.g. `923178952936`. All order buttons
then open that number.

## 8. Delivery charge / minimum order
Restaurant settings: **Delivery charge** (0 = free), **Free delivery above**
(optional), **Minimum order** (optional) → Save. Checkout totals update
automatically.

## 9. Orders
When a customer checks out, the order is recorded and WhatsApp opens for
them to send it to you. **Always confirm the order with the customer on
WhatsApp** — a recorded order is not accepted until you confirm.
Admin → **Orders**: search by name/phone, change status
(new → confirmed → preparing → delivered, or rejected/cancelled), or delete.
The numbers at the top show recorded orders and recorded order value —
that is not the same as cash collected.

## 10. Testimonials & team
Add only real customer words under **Testimonials** — never invent reviews.
Team names go under **People / Team**. Save to publish.

## 11. Themes
Visitors switch the 4 colour themes themselves on the website (theme dots).
There is nothing to set in admin.

## 12. Domain & hosting (after handover)
The site runs on Vercel (hosting) with code on GitHub. After transfer both
accounts should be yours. To add your own domain (e.g. arifkhaasbiryani.com):
buy it from a registrar, then Vercel → Project → Settings → Domains → add it
and follow the DNS instructions shown. HTTPS is automatic.

## 13. If something stops working
1. Refresh the page; check your internet.
2. Check the change was Saved (green “Saved” message) and refresh the site.
3. If login fails, check email/password spelling; too many wrong tries
   locks login for ~15 minutes.
4. If the whole site is down, check Vercel dashboard → Deployments for a
   failed deployment and redeploy the last working one.
5. Still stuck: contact your developer with a screenshot of the error.

## 12. Website texts, Open/Closed badge, default theme
Admin → **Website Texts**: hero tagline/introduction, menu, Friday,
catering, owner story and shop-gallery wording. Change only what you
want; clear a box to return to the built-in text. Changed English text
will not auto-translate into Urdu/Pashto.
The website shows an **Open Now / Closed** badge automatically from
your opening hours (Pakistan time). For Eid/holidays, tick
**Holiday / temporarily closed** in Restaurant settings and add a
closed message; untick it when you reopen.
**Default theme** (Restaurant settings) is the colour theme new
visitors see first; visitors who picked their own theme keep theirs.

## 13. QR code poster for the shop counter
Admin → **QR Code & Backup**: check the website link, then
**Download QR PNG** (poster picture) or **Print poster**. Print it and
put it on the counter/table — customers scan with their phone camera
to open the menu and order on WhatsApp. If you later buy a custom
domain, change the link here and print a new poster.

## 14. Backup & restore
Admin → **QR Code & Backup** → **Download backup** saves one file with
all website data (menu, prices, photos, gallery, texts, settings).
Download one before big changes and keep it safe (e.g. in your email).
To restore: choose the backup file under **Restore from backup** and
confirm twice — it replaces the current website data with the backup.
