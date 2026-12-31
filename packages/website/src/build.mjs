// Mahjong Revisited static site generator. Emits the home page (index.html),
// a robots.txt, and copies the built app into /play/.
import { mkdirSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(here, '..');
const dist = path.join(websiteRoot, 'dist');
const appDist = path.resolve(here, '../../app/dist');

mkdirSync(path.join(dist, 'play'), { recursive: true });

writeFileSync(path.join(dist, 'index.html'), homeHtml());
writeFileSync(
  path.join(dist, 'robots.txt'),
  'User-agent: *\nAllow: /\nSitemap: https://mahjongrevisited.com/sitemap.xml\n',
);
writeFileSync(
  path.join(dist, '.nojekyll'),
  '',
);

if (existsSync(appDist)) {
  cpSync(appDist, path.join(dist, 'play'), { recursive: true });
  console.log('copied app -> dist/play');
} else {
  console.warn('WARNING: app not built; run `pnpm --filter @mahjong/app build` first.');
}

console.log('website built ->', dist);

function homeHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mahjong Revisited — a clean, zero-ads Mahjong solitaire</title>
<meta name="description" content="Mahjong solitaire, remastered for the modern web. Zero ads, themeable tiles, saved progress, works offline.">
<link rel="icon" href="play/icon.svg" type="image/svg+xml">
<style>
  :root { --bg:#F5F2EA; --card:#FFFDF8; --ink:#1C1B18; --muted:#55524A; --line:#D9D3C5; --accent:#A855F7; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:'IBM Plex Sans',system-ui,sans-serif; background:var(--bg); color:var(--ink); line-height:1.6; }
  header { border-bottom:1px solid var(--line); padding:16px 20px; display:flex; align-items:center; gap:10px; }
  header img { width:34px; height:34px; }
  header .wordmark { font-family:Georgia,'Times New Roman',serif; font-weight:800; font-size:19px; }
  header .wordmark small { color:var(--accent); display:block; font-size:0.7em; font-weight:600; }
  main { max-width:880px; margin:0 auto; padding:40px 20px 80px; }
  .hero h1 { font-family:Georgia,serif; font-size:44px; line-height:1.1; margin:0 0 14px; }
  .hero p { font-size:19px; color:var(--muted); max-width:600px; margin:0 0 26px; }
  .cta { display:inline-block; background:var(--accent); color:#fff; padding:14px 26px; border-radius:10px; text-decoration:none; font-weight:600; font-size:17px; }
  .cta:hover { filter:brightness(1.06); }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px; margin-top:44px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:18px; }
  .card h2 { font-size:16px; margin:0 0 8px; }
  .card p { font-size:14px; color:var(--muted); margin:0; }
  footer { border-top:1px solid var(--line); padding:24px 20px; text-align:center; font-size:13px; color:var(--muted); }
  footer a { color:var(--ink); }
</style>
</head>
<body>
<header>
  <img src="play/icon.svg" alt="">
  <span class="wordmark">Mahjong<small>Revisited</small></span>
</header>
<main>
  <div class="hero">
    <h1>Mahjong solitaire, the way it should be.</h1>
    <p>Match pairs of free tiles to clear the layered board — without ads, gimmicks, or pay-to-win
    power-ups. Your progress is saved automatically, it plays offline, and you can choose the tile style.</p>
    <a class="cta" href="play/">Play Mahjong Solitaire</a>
  </div>
  <div class="grid">
    <div class="card"><h2>Zero ads, forever</h2><p>No banners, no interstitials, no tracking. Just the game.</p></div>
    <div class="card"><h2>Themeable tiles</h2><p>Classic symbols or high-contrast numerals — pick what reads best on your screen.</p></div>
    <div class="card"><h2>Saved progress</h2><p>Close the tab and pick up exactly where you left off.</p></div>
    <div class="card"><h2>Offline play</h2><p>Runs entirely on your device. Works with no connection.</p></div>
  </div>
</main>
<footer>
  Part of <a href="https://revisitedlabs.com">Revisited Labs</a> &middot; Remasters of classic software.
</footer>
</body>
</html>`;
}
