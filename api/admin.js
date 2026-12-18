const crypto = require('crypto');
const { put } = require('@vercel/blob');

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, password, action, data } = req.body || {};
  const okEmail = safeEqual(String(email || '').trim().toLowerCase(), String(process.env.ADMIN_EMAIL || '').trim().toLowerCase());
  const okPass = safeEqual(password, process.env.ADMIN_PASSWORD);
  if (!okEmail || !okPass) return res.status(401).json({ error: 'Wrong email or password' });

  if (action === 'login') {
    return res.status(200).json({ ok: true, owner: process.env.ADMIN_OWNER_NAME || 'Owner', email: process.env.ADMIN_EMAIL });
  }

  if (action === 'save') {
    const clean = {
      announcement: String((data && data.announcement) || '').slice(0, 200),
      people: Array.isArray(data && data.people)
        ? data.people.slice(0, 50).map((p) => ({
            name: String(p.name || '').slice(0, 60),
            role: String(p.role || '').slice(0, 60),
          })).filter((p) => p.name)
        : [],
      prices: {
        starting: Number(data && data.prices && data.prices.starting) || 100,
        chicken: Number(data && data.prices && data.prices.chicken) || 300,
        white: Number(data && data.prices && data.prices.white) || 350,
        tikka: Number(data && data.prices && data.prices.tikka) || 0,
        chargha: Number(data && data.prices && data.prices.chargha) || 0,
        degi: Number(data && data.prices && data.prices.degi) || 0,
        kg: Number(data && data.prices && data.prices.kg) || 0,
      },
      categories: Array.isArray(data && data.categories)
        ? data.categories.slice(0, 30).map((c) => ({
            name: String(c.name || '').slice(0, 60),
            items: Array.isArray(c.items) ? c.items.slice(0, 50).map((i) => ({
              name: String(i.name || '').slice(0, 80),
              price: Number(i.price) || 0,
              desc: String(i.desc || '').slice(0, 160),
            })).filter((i) => i.name) : [],
          })).filter((c) => c.name)
        : [],
      updatedAt: new Date().toISOString(),
    };
    await put('site-data.json', JSON.stringify(clean), {
      access: 'public',
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0,
    });
    return res.status(200).json({ ok: true, data: clean });
  }

  return res.status(400).json({ error: 'Unknown action' });
};
