// Shared defaults, sanitizers and Blob helpers for Arif Khaas Biryani.
// Storage model (documented in AUDIT.md / DEVELOPER_HANDOVER.md):
//   site-data.json  -> one JSON document: settings, prices, menuItems,
//                      categories, promotions, testimonials, people, announcement
//   orders.json     -> array of order records (newest last, capped)
//   uploads/*       -> owner-uploaded images (public Blob objects)
const crypto = require('crypto');
const { list, put } = require('@vercel/blob');

const SEED_MENU = [
  { id: 'sig', name: 'Chicken Biryani', urdu: 'چکن بریانی', price: 300, category: 'Biryani', available: true, featured: true, imgKey: 'i8', imageUrl: '', flag: 'SIGNATURE', alt: 'Signature chicken biryani plate', desc: 'The plate that made Swat talk. Deg-layered saffron rice, juicy chicken, mint & green chilli — taste with love.', proof: '▶ See it real: their famous promo video on Facebook', proofUrl: 'https://www.facebook.com/reel/1478726797194834/' },
  { id: 'white', name: 'White Biryani', urdu: 'وائٹ بریانی', price: 350, category: 'Biryani', available: true, featured: false, imgKey: 'i9', imageUrl: '', flag: 'NEW FAVOURITE', alt: 'White Biryani plate with chutney and salad', desc: 'Fragrant white masala biryani with tender chicken, crispy onions, green chutney & kachumber salad. Gentle heat, deep flavour.', proof: '▶ See it real: White Biryani launch on Instagram', proofUrl: 'https://www.instagram.com/reel/DgcM-CtCjke/' },
  { id: 'tikka', name: 'White Tikka Biryani', urdu: 'وائٹ ٹکا بریانی', price: 0, category: 'Biryani', available: true, featured: false, imgKey: 'i0', imageUrl: '', flag: 'CHEF SPECIAL', alt: 'Arif Khaas holding a steaming biryani bowl', desc: 'Smoky tikka pieces folded through white biryani rice. Their newest variety — ask today’s price on WhatsApp.', proof: '▶ See the White Biryani series on TikTok', proofUrl: 'https://www.tiktok.com/@arif.khas.biryani' },
  { id: 'chargha', name: 'Chargha Biryani', urdu: 'چرغا بریانی', price: 0, category: 'Family', available: true, featured: false, imgKey: 'i10', imageUrl: '', flag: 'FAMILY PLATTER', alt: 'Whole chargha chicken over biryani rice', desc: 'Whole golden chargha over saffron rice with raita — the celebration platter for the whole family. Promotional variety, pricing in-store.', proof: '▶ Latest varieties drop first on their Facebook page', proofUrl: 'https://facebook.com/people/Arif-Khas-biryani/61585176151206/' },
  { id: 'degi', name: 'Degi Biryani — Full Deg', urdu: 'دیگی بریانی', price: 0, category: 'Family', available: true, featured: false, imgKey: 'i8', imageUrl: '', flag: 'EVENTS & DAWAT', alt: 'Degi biryani served from the deg', desc: 'The famous degi offer — a full steaming deg for weddings, walimas and family daawats, cooked fresh at Allah Chowk and delivered across Swat.', proof: '▶ See it real: “ARIF KHAS digi biryani offer” on Facebook', proofUrl: 'https://www.facebook.com/reel/1437949287895557/' },
  { id: 'kg', name: '1 KG Family Pack', urdu: 'ایک کلو فیملی پیک', price: 0, category: 'Family', available: true, featured: false, imgKey: 'i9', imageUrl: '', flag: 'FAMILY SIZE', alt: 'One kilogram family biryani pack with salad and chutney', desc: 'A full kilo of Arif Khaas biryani for the whole family — the same 1 KG pack they gave away free in their Branch 02 location contest.', proof: '▶ See it real: “Win 1kg Arif khaas biryani FREE” on Instagram', proofUrl: 'https://www.instagram.com/reel/DbmlJcUCgPT/' },
];

const DEFAULTS = {
  announcement: '',
  people: [{ name: 'Arif Khaas', role: 'Owner' }],
  prices: { starting: 100, chicken: 300, white: 350, tikka: 0, chargha: 0, degi: 0, kg: 0 },
  categories: [],
  menuItems: SEED_MENU,
  promotions: [],
  testimonials: [],
  // photos: fixed picture slot overrides {logo, owner, map, originalLogo}
  // (empty/missing = built-in picture). gallery: null = built-in shop
  // gallery untouched; array = owner-managed gallery (may be empty).
  photos: {},
  gallery: null,
  // texts: owner overrides for main website wording (empty/missing = built-in)
  texts: {},
  settings: {
    phone: '0317-8952936',
    whatsapp: '923178952936',
    hours: 'Open daily 11:00 AM – 11:00 PM',
    closedDays: '',
    address: 'Allah Chowk, Saidu Sharif, Swat (opposite Commissioner House side)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Arif+Khaas+Biryani+Restaurant+Allah+Chowk+Saidu+Sharif+Swat',
    deliveryCharge: 0,
    freeDeliveryAbove: 0,
    minOrder: 0,
    facebook: 'https://facebook.com/people/Arif-Khas-biryani/61585176151206/',
    instagram: 'https://www.instagram.com/_u/arifkhasbiryani',
    tiktok: 'https://www.tiktok.com/@arif.khas.biryani',
    seoTitle: '',
    seoDesc: '',
    footerText: '',
    holidayClosed: false,
    closedMessage: '',
    defaultTheme: '',
  },
};

const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const num = (v, d) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? Math.round(x) : (d || 0); };
const httpsUrl = (v, n) => { const s = str(v, n || 500).trim(); return /^https:\/\//i.test(s) ? s : ''; };

function cleanSettings(s) {
  const d = DEFAULTS.settings; s = s || {};
  return {
    phone: str(s.phone, 30) || d.phone,
    whatsapp: str(s.whatsapp, 20).replace(/\D/g, '') || d.whatsapp,
    hours: str(s.hours, 120) || d.hours,
    closedDays: str(s.closedDays, 120),
    address: str(s.address, 200) || d.address,
    mapsUrl: httpsUrl(s.mapsUrl) || d.mapsUrl,
    deliveryCharge: num(s.deliveryCharge, 0),
    freeDeliveryAbove: num(s.freeDeliveryAbove, 0),
    minOrder: num(s.minOrder, 0),
    facebook: httpsUrl(s.facebook) || d.facebook,
    instagram: httpsUrl(s.instagram) || d.instagram,
    tiktok: httpsUrl(s.tiktok) || d.tiktok,
    seoTitle: str(s.seoTitle, 160),
    seoDesc: str(s.seoDesc, 320),
    footerText: str(s.footerText, 300),
    holidayClosed: !!(s.holidayClosed),
    closedMessage: str(s.closedMessage, 160),
    defaultTheme: ['royal','emerald','midnight','cream'].includes(s.defaultTheme) ? s.defaultTheme : '',
  };
}

function cleanMenuItems(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  return items.slice(0, 100).map((i, idx) => {
    let id = str(i && i.id, 40).replace(/[^a-zA-Z0-9_-]/g, '') || ('item' + idx);
    while (seen.has(id)) id += 'x';
    seen.add(id);
    return {
      id,
      name: str(i && i.name, 80),
      urdu: str(i && i.urdu, 80),
      price: num(i && i.price, 0),
      desc: str(i && i.desc, 400),
      category: str(i && i.category, 40) || 'Menu',
      available: !(i && i.available === false),
      featured: !!(i && i.featured),
      imgKey: str(i && i.imgKey, 10).replace(/[^a-zA-Z0-9]/g, ''),
      imageUrl: httpsUrl(i && i.imageUrl, 600),
      flag: str(i && i.flag, 40),
      alt: str(i && i.alt, 160),
      proof: str(i && i.proof, 160),
      proofUrl: httpsUrl(i && i.proofUrl, 500),
    };
  }).filter((i) => i.name);
}

const PHOTO_SLOTS = ['logo', 'owner', 'map', 'originalLogo'];
function cleanPhotos(photos) {
  const out = {};
  if (!photos || typeof photos !== 'object') return out;
  PHOTO_SLOTS.forEach((slot) => {
    const url = httpsUrl(photos[slot], 600);
    if (url) out[slot] = url;
  });
  return out;
}
const VIDEO_HOSTS = ['youtube.com', 'youtu.be', 'tiktok.com', 'facebook.com', 'fb.watch', 'instagram.com'];
function cleanVideoUrl(v) {
  const s = httpsUrl(v, 600);
  if (!s) return '';
  try {
    const host = new URL(s).hostname.toLowerCase();
    return VIDEO_HOSTS.some((h) => host === h || host.endsWith('.' + h)) ? s : '';
  } catch (e) { return ''; }
}
function cleanGallery(gallery) {
  if (!Array.isArray(gallery)) return null;
  const seen = new Set();
  return gallery.slice(0, 24).map((g, idx) => {
    let id = str(g && g.id, 40).replace(/[^a-zA-Z0-9_-]/g, '') || ('photo' + idx);
    while (seen.has(id)) id += 'x';
    seen.add(id);
    const type = (g && g.type) === 'video' ? 'video' : 'image';
    return {
      id,
      type,
      builtin: type === 'video' ? '' : str(g && g.builtin, 10).replace(/[^a-zA-Z0-9]/g, ''),
      url: httpsUrl(g && g.url, 600),
      videoUrl: type === 'video' ? cleanVideoUrl(g && g.videoUrl) : '',
      title: str(g && g.title, 80),
      caption: str(g && g.caption, 300),
      link: httpsUrl(g && g.link, 500),
      linkText: str(g && g.linkText, 60),
      alt: str(g && g.alt, 160),
    };
  }).filter((g) => g.url || g.builtin || g.videoUrl);
}

const TEXT_CAPS = { heroTagline:160, heroLead:500, menuHeading:120, menuIntro:500,
  fridayHeading:120, fridayText:600, cateringHeading:120, cateringText:500,
  ownerHeading:120, ownerText:900, galleryHeading:120, galleryIntro:500 };
function cleanTexts(texts) {
  const out = {};
  if (!texts || typeof texts !== 'object') return out;
  Object.keys(TEXT_CAPS).forEach((k) => {
    const v = str(texts[k], TEXT_CAPS[k]).trim();
    if (v) out[k] = v;
  });
  return out;
}

function cleanSiteData(data) {
  data = data || {};
  const prices = {
    starting: num(data.prices && data.prices.starting, 100) || 100,
    chicken: num(data.prices && data.prices.chicken, 300) || 300,
    white: num(data.prices && data.prices.white, 350) || 350,
    tikka: num(data.prices && data.prices.tikka, 0),
    chargha: num(data.prices && data.prices.chargha, 0),
    degi: num(data.prices && data.prices.degi, 0),
    kg: num(data.prices && data.prices.kg, 0),
  };
  const menuItems = cleanMenuItems(data.menuItems);
  // Keep the legacy price fields and the seeded menu items in sync:
  // if the owner edited a price field, it wins for the matching seed item.
  const byId = { sig: prices.chicken, white: prices.white, tikka: prices.tikka, chargha: prices.chargha, degi: prices.degi, kg: prices.kg };
  menuItems.forEach((m) => { if (byId[m.id] !== undefined && m.price !== byId[m.id]) m.price = byId[m.id]; });
  return {
    announcement: str(data.announcement, 200),
    people: Array.isArray(data.people)
      ? data.people.slice(0, 50).map((p) => ({ name: str(p && p.name, 60), role: str(p && p.role, 60) })).filter((p) => p.name)
      : [],
    prices,
    categories: Array.isArray(data.categories)
      ? data.categories.slice(0, 30).map((c) => ({
          name: str(c && c.name, 60),
          items: Array.isArray(c && c.items) ? c.items.slice(0, 50).map((i) => ({
            name: str(i && i.name, 80), price: num(i && i.price, 0), desc: str(i && i.desc, 160),
          })).filter((i) => i.name) : [],
        })).filter((c) => c.name)
      : [],
    menuItems,
    promotions: Array.isArray(data.promotions)
      ? data.promotions.slice(0, 20).map((p) => ({
          title: str(p && p.title, 100), desc: str(p && p.desc, 300),
          active: !!(p && p.active), validUntil: str(p && p.validUntil, 20),
        })).filter((p) => p.title)
      : [],
    testimonials: Array.isArray(data.testimonials)
      ? data.testimonials.slice(0, 30).map((t) => ({ name: str(t && t.name, 60), text: str(t && t.text, 400) })).filter((t) => t.name && t.text)
      : [],
    settings: cleanSettings(data.settings),
    photos: cleanPhotos(data.photos),
    gallery: cleanGallery(data.gallery),
    texts: cleanTexts(data.texts),
    updatedAt: new Date().toISOString(),
  };
}

async function readJsonBlob(pathname) {
  const { blobs } = await list({ prefix: pathname });
  const blob = blobs.find((b) => b.pathname === pathname);
  if (!blob) return null;
  const r = await fetch(blob.url + '?t=' + Date.now());
  if (!r.ok) return null;
  return r.json();
}

async function writeJsonBlob(pathname, value) {
  return put(pathname, JSON.stringify(value), {
    access: 'public', allowOverwrite: true,
    contentType: 'application/json', cacheControlMaxAge: 0,
  });
}

async function getSiteData() {
  try {
    const data = await readJsonBlob('site-data.json');
    if (!data) return JSON.parse(JSON.stringify(DEFAULTS));
    const merged = {
      ...DEFAULTS, ...data,
      prices: { ...DEFAULTS.prices, ...(data.prices || {}) },
      settings: { ...DEFAULTS.settings, ...(data.settings || {}) },
    };
    const priceById = { sig: merged.prices.chicken, white: merged.prices.white, tikka: merged.prices.tikka, chargha: merged.prices.chargha, degi: merged.prices.degi, kg: merged.prices.kg };
    if (!Array.isArray(data.menuItems) || !data.menuItems.length) {
      // Seed menu, with the owner's saved legacy prices applied.
      merged.menuItems = SEED_MENU.map((m) => ({ ...m, price: priceById[m.id] !== undefined ? priceById[m.id] : m.price }));
    } else {
      // Restore any seed dish missing from the saved menu (e.g. deleted
      // during admin testing): the homepage advertises all six varieties,
      // so they must stay visible and orderable. To hide a seed dish the
      // owner unticks "Available" in admin instead of deleting it.
      const have = new Set(merged.menuItems.map((m) => m.id));
      SEED_MENU.forEach((seed, idx) => {
        if (!have.has(seed.id)) {
          merged.menuItems.splice(Math.min(idx, merged.menuItems.length), 0,
            { ...seed, price: priceById[seed.id] !== undefined ? priceById[seed.id] : seed.price });
        }
      });
    }
    if (!Array.isArray(merged.promotions)) merged.promotions = [];
    if (!Array.isArray(merged.testimonials)) merged.testimonials = [];
    if (!merged.photos || typeof merged.photos !== 'object') merged.photos = {};
    if (!Array.isArray(merged.gallery)) merged.gallery = null;
    if (!merged.texts || typeof merged.texts !== 'object') merged.texts = {};
    return merged;
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
}

async function getOrders() {
  try {
    const orders = await readJsonBlob('orders.json');
    return Array.isArray(orders) ? orders : [];
  } catch (e) { return []; }
}

// --- session tokens (HMAC-SHA256, no external auth service) ---
function sessionSecret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
}
function b64url(buf) { return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function signToken(email) {
  const payload = b64url(JSON.stringify({ sub: email, exp: Date.now() + 12 * 60 * 60 * 1000 }));
  const sig = b64url(crypto.createHmac('sha256', sessionSecret()).update(payload).digest());
  return payload + '.' + sig;
}
function verifyToken(token) {
  if (!token || typeof token !== 'string' || !sessionSecret()) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const expected = b64url(crypto.createHmac('sha256', sessionSecret()).update(parts[0]).digest());
  const a = Buffer.from(parts[1]); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[0].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch (e) { return null; }
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || '')); const bb = Buffer.from(String(b || ''));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

// Best-effort in-memory rate limit (per serverless instance; documented limitation).
const hits = new Map();
function rateLimited(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  return arr.length > max;
}
function clientIp(req) {
  return String((req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || 'unknown').split(',')[0].trim();
}

module.exports = {
  DEFAULTS, SEED_MENU, str, num, httpsUrl,
  cleanSiteData, cleanSettings, cleanMenuItems, cleanPhotos, cleanGallery, cleanVideoUrl, cleanTexts, TEXT_CAPS, PHOTO_SLOTS,
  readJsonBlob, writeJsonBlob, getSiteData, getOrders,
  signToken, verifyToken, safeEqual, rateLimited, clientIp,
};
