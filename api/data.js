const { list } = require('@vercel/blob');

const DEFAULTS = {
  announcement: '',
  people: [{ name: 'Arif Khaas', role: 'Owner' }],
  prices: { starting: 100, chicken: 300, white: 350, tikka: 0, chargha: 0, degi: 0, kg: 0 },
  categories: [],
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { blobs } = await list({ prefix: 'site-data.json' });
    const blob = blobs.find((b) => b.pathname === 'site-data.json');
    if (!blob) return res.status(200).json(DEFAULTS);
    const r = await fetch(blob.url + '?t=' + Date.now());
    if (!r.ok) return res.status(200).json(DEFAULTS);
    const data = await r.json();
    return res.status(200).json({ ...DEFAULTS, ...data });
  } catch (e) {
    return res.status(200).json(DEFAULTS);
  }
};
