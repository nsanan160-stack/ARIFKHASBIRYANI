// Decodes base64 asset sources (assets-src/*.b64) into real binary files.
// Assets are stored as text in GitHub because the repo push tool is UTF-8 only;
// Vercel runs this at build time so the live site serves real .webp/.jpg/.ico files.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'assets-src');
for (const name of fs.readdirSync(srcDir)) {
  if (!name.endsWith('.b64')) continue;
  const rel = name.slice(0, -4).replace(/__/g, '/');
  const dest = path.join(root, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(fs.readFileSync(path.join(srcDir, name), 'utf8').replace(/\s/g, ''), 'base64'));
  console.log('decoded', rel);
}
