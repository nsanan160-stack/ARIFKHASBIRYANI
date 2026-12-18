// Admin API: login (signed session token), site-data save, image upload,
// order management. Auth: Bearer/session token from login, OR the legacy
// email+password pair (back-compat). Credentials live only in Vercel env
// vars ADMIN_EMAIL / ADMIN_PASSWORD; SESSION_SECRET optionally signs tokens.
const crypto = require('crypto');
const { put } = require('@vercel/blob');
const {
  cleanSiteData, writeJsonBlob, getOrders, signToken, verifyToken,
  safeEqual, rateLimited, clientIp, str,
} = require('./_shared');

const ORDER_STATUSES = ['new', 'confirmed', 'preparing', 'delivered', 'rejected', 'cancelled'];

function checkCredentials(email, password) {
  const okEmail = safeEqual(String(email || '').trim().toLowerCase(), String(process.env.ADMIN_EMAIL || '').trim().toLowerCase());
  const okPass = safeEqual(password, process.env.ADMIN_PASSWORD);
  return okEmail && okPass && !!process.env.ADMIN_PASSWORD;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = req.body || {};
  const { email, password, action, data, token } = body;

  // Authenticate: session token first, then email+password.
  let authed = false;
  const payload = verifyToken(token || (req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  if (payload) authed = true;
  else if (email || password) {
    if (checkCredentials(email, password)) authed = true;
    else if (rateLimited('login:' + clientIp(req), 10, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many failed login attempts. Try again in 15 minutes.' });
    }
  }
  if (!authed) return res.status(401).json({ error: 'Wrong email or password' });

  try {
    if (action === 'login' || action === 'me') {
      return res.status(200).json({
        ok: true,
        owner: process.env.ADMIN_OWNER_NAME || 'Owner',
        email: process.env.ADMIN_EMAIL,
        token: signToken(process.env.ADMIN_EMAIL || 'admin'),
      });
    }

    if (action === 'save') {
      const clean = cleanSiteData(data);
      await writeJsonBlob('site-data.json', clean);
      return res.status(200).json({ ok: true, data: clean });
    }

    if (action === 'uploadImage') {
      const dataUrl = String(body.dataUrl || '');
      const m = dataUrl.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return res.status(400).json({ error: 'Only JPEG, PNG or WebP images are allowed.' });
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 1500000) return res.status(400).json({ error: 'Image too large (max 1.5 MB).' });
      // Verify magic bytes match the declared type.
      const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
      const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
      const isWebp = buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP';
      if ((m[1] === 'jpeg' && !isJpeg) || (m[1] === 'png' && !isPng) || (m[1] === 'webp' && !isWebp)) {
        return res.status(400).json({ error: 'Image file does not match its type.' });
      }
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const name = 'uploads/' + Date.now() + '-' + crypto.randomBytes(6).toString('hex') + '.' + ext;
      const blob = await put(name, buf, { access: 'public', contentType: 'image/' + m[1], cacheControlMaxAge: 31536000 });
      return res.status(200).json({ ok: true, url: blob.url });
    }

    if (action === 'uploadVideo') {
      const dataUrl = String(body.dataUrl || '');
      const m = dataUrl.match(/^data:video\/(mp4|webm|quicktime);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return res.status(400).json({ error: 'Only MP4, WebM or MOV videos are allowed. Short video max 3 MB, or paste a TikTok/YouTube link for longer videos.' });
      const buf = Buffer.from(m[2], 'base64');
      // 3 MB cap: base64 inflates by ~33%, staying under the ~4.5 MB function payload limit.
      if (buf.length > 3000000) return res.status(413).json({ error: 'Video too large — max 3 MB, or paste a TikTok/YouTube link for longer videos.' });
      // Verify magic bytes: MP4 has 'ftyp' at offset 4; WebM starts 1A 45 DF A3.
      const isMp4 = buf.length > 12 && buf.slice(4, 8).toString() === 'ftyp';
      const isMov = isMp4 && buf.slice(8, 12).toString().startsWith('qt');
      const isWebm = buf.length > 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
      if ((m[1] === 'mp4' && !isMp4) || (m[1] === 'quicktime' && !isMov) || (m[1] === 'webm' && !isWebm)) {
        return res.status(400).json({ error: 'Video file does not match its type (expected MP4, WebM or MOV).' });
      }
      const ext = m[1] === 'quicktime' ? 'mov' : m[1];
      const name = 'uploads/' + Date.now() + '-' + crypto.randomBytes(6).toString('hex') + '.' + ext;
      const blob = await put(name, buf, { access: 'public', contentType: 'video/' + m[1], cacheControlMaxAge: 31536000 });
      return res.status(200).json({ ok: true, url: blob.url });
    }

    if (action === 'listOrders') {
      const orders = await getOrders();
      return res.status(200).json({ ok: true, orders: orders.slice().reverse() });
    }

    if (action === 'updateOrderStatus') {
      const id = str(body.id, 60); const status = str(body.status, 20);
      if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
      const orders = await getOrders();
      const order = orders.find((o) => o.id === id);
      if (!order) return res.status(404).json({ error: 'Order not found.' });
      order.status = status; order.statusUpdatedAt = new Date().toISOString();
      await writeJsonBlob('orders.json', orders);
      return res.status(200).json({ ok: true, order });
    }

    if (action === 'deleteOrder') {
      const id = str(body.id, 60);
      const orders = await getOrders();
      const next = orders.filter((o) => o.id !== id);
      if (next.length === orders.length) return res.status(404).json({ error: 'Order not found.' });
      await writeJsonBlob('orders.json', next);
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
