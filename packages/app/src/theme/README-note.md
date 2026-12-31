# Theme notes — Mahjong Revisited

- tokens.css: palette (parchment #F5F2EA, ink #1C1B18, violet accent #A855F7), light default with `.dark` and prefers-color-scheme dark variants, spacing/radius/tile-size scale, safe-area env vars, font stacks (Newsreader / IBM Plex Sans / IBM Plex Mono).
- tiles.css: `.tile` chrome (bevel + drop shadow), `.tile--free` (raised, accent border), `.tile--blocked` (dimmed/inset), `.tile--selected` (violet ring + tint bg), `.tile--matched`, `.tile--removing` (scale/fade animation). Put the TileFace SVG inside `.tile`.
- facets.tsx: exports `TileFace({ suit, rank, group, index?, theme, className?, size? })`. theme = 'classic' (traditional symbols) or 'simple' (big numerals + suit colors). Inline SVG, currentColor, no assets or network. `index` is reserved, unused.
- Orchestrator slots: toggle `.dark` on root for dark mode; engine sets `.tile--free/blocked/selected/matched/removing`; pass `theme` to `TileFace` to pick face style.
