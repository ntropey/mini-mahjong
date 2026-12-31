# AGENTS.md

Guidance for AI coding agents (and humans) working in this repository. Read this before making
changes.

## What this is

Mahjong Revisited is a clean, zero-ads **Mahjong solitaire** (tile-matching) PWA. It combines a
pure TypeScript tile-matching engine with a responsive Progressive Web App and themeable tile
faces. Licensed **GPL-3.0-or-later**.

## Repository layout

pnpm workspace, Node >= 20, TypeScript, ESM throughout.

- `packages/core` — the engine. Pure TypeScript: **no DOM, no Node APIs.** Tile deck
  (`tiles.ts`), layouts (`layouts.ts`, 144-cell turtle + 128-cell pagoda), board geometry and the
  solvable generator (`board.ts`), game state (`game.ts`), and a seeded RNG (`rng.ts`).
- `packages/app` — the PWA (React 19 + Vite 8). `src/theme/` holds design tokens and tile-face
  rendering; `src/components/` the UI; `store.ts` the localStorage helpers; `public/sw.js` the
  service worker (plain JavaScript).
- `packages/website` — a dependency-free static site generator (plain `.mjs`).

## Common commands

Run from the repository root:

```sh
pnpm install
pnpm typecheck                                    # tsc across packages
pnpm test                                         # every package
pnpm --filter @mahjong/core test
pnpm --filter @mahjong/app test
pnpm --filter @mahjong/app dev                   # dev server
pnpm --filter @mahjong/app build                 # tsc + vite build -> packages/app/dist
```

Before finishing a change, run `pnpm typecheck` and `pnpm test`, and the affected package's
`build`.

## Architecture notes

- **Match rule.** Same suit **and** same rank; any two seasons match, any two flowers match.
  `matchKey` encodes this (`dots-5`, `season`, `flower`, …).
- **Geometry (half-offset).** Tile `(x,y,z)` covered by `z+1` in 2×2 upper-left block; blocked left/right
  by same-level neighbors. Free = uncovered + open left or right. See `board.ts`.
- **Solvable generation.** Reverse-play (`generateBoard`/`generateBoardTrace`): remove matching pairs
  from free cells from the full board; reverse order solves it. A geometric stall retries the whole
  attempt. Tests replay the removal trace to prove solvability in O(n).
- **Stored values are a contract.** `localStorage` keys `mahjong.game.v1`, `mahjong.settings.v1`,
  `mahjong.dark.v1`, all versioned. Do not rename keys without migration.
- **Themes are data, not logic.** `facets.tsx` renders `classic` and `simple` faces; the engine never
  knows the theme.
- **The service worker** (`public/sw.js`) fetches pages network-first and hashed assets cache-first.

## Coding conventions

- TypeScript `strict` (see `tsconfig.base.json`). Prefer named exports.
- Style: **2-space indent, single quotes, semicolons.**
- UI text in **American spelling** (color, behavior, center).
- Keep DOM/React out of `packages/core`; it must stay deterministic and run in pure Node.

## Branding

Part of **[Revisited Labs](https://revisitedlabs.com)** — the Editorial Remaster dialect (parchment).
- Brand tokens live in `packages/app/src/theme/tokens.css`; follow them for new UI.
- Zero ads, zero tracking, 100% client-side (studio policy).
- Maintain the footer/header endorsement link to `revisitedlabs.com`.
