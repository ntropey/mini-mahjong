// Generate raster PWA icons + og-image from public/icon.svg.
// Run: pnpm --filter @mahjong/app node scripts/gen-icons.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pub = path.resolve(here, '../public');
const svg = path.join(pub, 'icon.svg');

const raster = {
  'apple-touch-icon.png': 180,
  'icon-192.png': 192,
  'icon-512.png': 512,
  'icon-maskable-512.png': 512,
};

for (const [name, size] of Object.entries(raster)) {
  await sharp(svg, { density: 384 }).resize(size, size).png().toFile(path.join(pub, name));
  console.log('wrote', name, size);
}

await sharp(svg, { density: 384 })
  .resize(1200, 630, { fit: 'contain', background: '#F5F2EA' })
  .png()
  .toFile(path.join(pub, 'og-image.png'));
console.log('wrote og-image.png');
