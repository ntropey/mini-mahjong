// Lightweight assertion over the built website output.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');

const home = readFileSync(path.join(dist, 'index.html'), 'utf8');
const checks = [
  ['home has title', home.includes('Mahjong solitaire')],
  ['home links to play', home.includes('href="play/"')],
  ['home endorses Revisited Labs', home.includes('revisitedlabs.com')],
  ['app index copied', existsSync(path.join(dist, 'play', 'index.html'))],
  ['app manifest copied', existsSync(path.join(dist, 'play', 'manifest.json'))],
];

let failed = 0;
for (const [name, ok] of checks) {
  if (!ok) {
    console.error('FAIL:', name);
    failed++;
  } else {
    console.log('ok:', name);
  }
}
if (failed > 0) process.exit(1);
console.log('website check passed');
