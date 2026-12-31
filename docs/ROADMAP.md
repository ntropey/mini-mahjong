# Roadmap & known issues

Pass 1 (sketch) shipped: a playable, solvable Mahjong solitaire PWA with zero ads, save/resume,
themeable tiles, undo/hint/reshuffle, and offline service worker.

## Known issues (ranked)

1. **Visual/board polish not eyeballed.** The half-offset layout, tile overlap, and turtle
   silhouette are correct by construction and unit-tested, but have not been inspected in a real
   browser. Next: open `pnpm --filter @mahjong/app dev` and tune spacing/aspect. Tiles render
   square; classic mahjong uses a slightly taller tile (aspect ~1.32, already in tokens).
2. **Fonts are loaded from Google Fonts** (`tokens.css` `@import`). Offline it falls back to system
   fonts; for a strict offline claim, self-host Newsreader + IBM Plex.
3. **Mobile tile size.** The turtle fits screen width (~22–26px tiles on a 390px phone) — small for
   the classic theme. The "high contrast" theme is the legible option; consider adding landscape
   hint or pinch-zoom.
4. **Deferred math.** No full DFS solver to verify boards after a reshuffle (reshuffle is a re-roll,
   not a solve). Only relevant in rare dead-end states; undo covers it.
5. **Match-removal animation** (`.tile--removing`) not yet wired; tiles just disappear.

## Next passes

- **Deeper layouts & themes.** More layouts (dragon, wall), a third tile theme, sound, a move timer.
- **Capacitor iOS (later).** `capacitor.config.ts` + deno deps already scaffolded; run
  `npx cap add ios` when ready.
- **Deploy/domain.** `mahjongrevisited.com` and CI (GitHub Pages workflow) need the owner's infra;
  website is built to `packages/website/dist` and ready to publish.
