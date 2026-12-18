// Public read of site content (settings, menu, promotions, testimonials...).
// Stored in Vercel Blob as site-data.json; defaults/seed live in _shared.js.
const { getSiteData } = require('./_shared');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const data = await getSiteData();
  return res.status(200).json(data);
};
