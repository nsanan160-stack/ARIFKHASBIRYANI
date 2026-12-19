// Public order submission. Totals are computed server-side from the stored
// menu/prices + delivery settings (client prices are never trusted).
// The order is recorded in Blob (orders.json) and a WhatsApp message is
// returned for the customer to send; the restaurant confirms on WhatsApp.
// Opening WhatsApp does NOT mean the order is accepted.
const crypto = require('crypto');
const { getSiteData, getOrders, writeJsonBlob, str, rateLimited, clientIp } = require('./_shared');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (rateLimited('order:' + clientIp(req), 20, 60 * 60 * 1000)) {
    return res.status(429).json({ error: 'Too many orders from this connection. Please order on WhatsApp directly.' });
  }
  const body = req.body || {};
  if (body.website) return res.status(400).json({ error: 'Invalid order.' }); // honeypot

  const name = str(body.name, 80).trim();
  const phone = str(body.phone, 30).trim();
  const address = str(body.address, 300).trim();
  const instructions = str(body.instructions, 300).trim();
  const itemsIn = Array.isArray(body.items) ? body.items.slice(0, 30) : [];

  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  if (address.length < 8) return res.status(400).json({ error: 'Please enter your delivery address.' });
  if (!itemsIn.length) return res.status(400).json({ error: 'Your cart is empty.' });

  try {
    const site = await getSiteData();
    const menu = Array.isArray(site.menuItems) ? site.menuItems : [];
    const catItems = [];
    (site.categories || []).forEach((c) => (c.items || []).forEach((i) => catItems.push(i)));

    const lines = [];
    let subtotal = 0; let askPrice = false;
    for (const it of itemsIn) {
      const qtyRaw = Math.round(Number(it && it.qty));
      if (!Number.isFinite(qtyRaw) || qtyRaw < 1) {
        return res.status(400).json({ error: 'Please choose a valid quantity for every item.' });
      }
      const qty = Math.min(50, qtyRaw);
      const found = menu.find((m) => m.id === str(it && it.id, 40))
        || menu.find((m) => m.name.toLowerCase() === str(it && it.name, 80).trim().toLowerCase())
        || catItems.find((m) => m.name.toLowerCase() === str(it && it.name, 80).trim().toLowerCase());
      if (!found) return res.status(400).json({ error: 'One item in your cart is no longer on the menu. Please refresh and try again.' });
      if (found.available === false) return res.status(400).json({ error: found.name + ' is currently unavailable.' });
      const price = Number(found.price) || 0;
      if (!price) askPrice = true;
      subtotal += price * qty;
      lines.push({ id: found.id || '', name: found.name, qty, price, lineTotal: price * qty });
    }
    if (!lines.length) return res.status(400).json({ error: 'Your cart is empty.' });

    const s = site.settings || {};
    if (s.minOrder && subtotal > 0 && subtotal < s.minOrder) {
      return res.status(400).json({ error: 'Minimum order is Rs. ' + s.minOrder + '.' });
    }
    let delivery = Number(s.deliveryCharge) || 0;
    if (s.freeDeliveryAbove && subtotal >= s.freeDeliveryAbove) delivery = 0;
    const total = subtotal + delivery;

    const order = {
      id: 'AKB-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
      createdAt: new Date().toISOString(),
      customer: { name, phone, address },
      instructions,
      items: lines,
      subtotal, delivery, total, askPrice,
      status: 'new',
    };
    const orders = await getOrders();
    orders.push(order);
    await writeJsonBlob('orders.json', orders.slice(-500));

    const msgLines = lines.map((l) => l.qty + ' × ' + l.name + (l.price ? ' (Rs. ' + l.lineTotal + ')' : ' (price please)'));
    const message = 'Assalamualaikum! I want to order from Arif Khaas Biryani.\n'
      + 'Order ID: ' + order.id + '\n' + msgLines.join('\n')
      + '\nSubtotal: Rs. ' + subtotal
      + '\nDelivery: ' + (delivery ? 'Rs. ' + delivery : 'Free')
      + '\nTotal: Rs. ' + total + (askPrice ? ' (+ items to price)' : '')
      + '\nName: ' + name + '\nPhone: ' + phone + '\nAddress: ' + address
      + (instructions ? '\nInstructions: ' + instructions : '');
    const wa = String(s.whatsapp || '923178952936').replace(/\D/g, '');
    return res.status(200).json({
      ok: true, orderId: order.id, subtotal, delivery, total, askPrice,
      message, whatsappUrl: 'https://wa.me/' + wa + '?text=' + encodeURIComponent(message),
    });
  } catch (e) {
    return res.status(500).json({ error: 'Could not record your order. Please order on WhatsApp directly.' });
  }
};
