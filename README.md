# Mahjong Revisited

A clean, zero-ads **Mahjong solitaire** (tile-matching) Progressive Web App. Tap matching
free tiles to clear the layered board — no ads, no gimmicks, no pay-to-win. Save progress,
play offline, and pick from themeable tile faces. Part of the [Revisited Labs](https://revisitedlabs.com) suite.

Licensed **GPL-3.0-or-later**.

## Repository layout

pnpm workspace, Node >= 20, TypeScript (strict), ESM throughout.

- `packages/core` — the engine. Pure TypeScript: **no DOM, no Node APIs.** Tile deck,
  half-offset board geometry, a solvability-preserving reverse-play generator, and the
  game state (select/remove, undo, hint, reshuffle).
- `packages/app` — the PWA (React 19 + Vite 8). The game UI, `localStorage` persistence,
  themeable tile faces (`src/theme/`), and the service worker (`public/sw.js`).
- `packages/website` — a dependency-free static site generator: home page and the app copied
  to `/play/`.

## Common commands

Run from the repository root:

```sh
pnpm install
pnpm typecheck            # tsc across packages
pnpm test                 # every package
pnpm --filter @mahjong/core test
pnpm --filter @mahjong/app dev      # dev server
pnpm --filter @mahjong/app build    # tsc + vite build -> packages/app/dist
```

## Architecture notes

- **Tile set.** 144 tiles = 108 suited (Dots/Bamboo/Characters 1–9 ×4) + 28 honors
  (4 winds + 3 dragons ×4) + 4 seasons + 4 flowers. Match rule: same suit **and** same rank;
  any two seasons match, any two flowers match.
- **Geometry.** Half-offset grid: a tile at `(x, y, z)` is covered by a tile at `z+1` in the
  2×2 upper-left block `{(x-1,y-1),(x-1,y),(x,y-1),(x,y)}`; a tile is blocked on a side by a
  same-level neighbor. A tile is free if uncovered and has an open left **or** right side.
- **Solvable generation.** Reverse-play: start with all cells occupied, repeatedly remove a
  matching pair from two currently-free cells; the reverse order is a valid full solution.
  The generator returns a removal trace used by tests to prove solvability in O(n).
- **State is a contract.** The saved game and settings live in `localStorage` under versioned
  keys (`mahjong.game.v1`, `mahjong.settings.v1`). Do not rename keys without migration.
- **Themes.** `packages/app/src/theme/facets.tsx` renders tile faces inline (SVG, no assets or
  network) for `classic` and `simple` themes; the engine is theme-agnostic.

## Coding conventions

- TypeScript `strict`. Prefer named exports. 2-space indent, single quotes, semicolons.
- UI text in **American spelling** (color, behavior, center).
- Pure engine logic stays in `packages/core`; keep DOM/React out of it.
- Zero ads, 100% client-side, no accounts or telemetry (studio policy).

See `AGENTS.md` for full guidance and `docs/` for the roadmap.
