# Native render contract

- Separate logical object dimensions, transparent padding and anchor. Padding is not scale.
- Keep collision geometry, interaction points and save identifiers independent of graphic margins.
- Render complete silhouettes before applying a single outer contour. Keep depth ordering explicit.
- Reuse native draw functions in game and workshops; previews must not mutate gameplay state.
- Zoom changes display size inside a scrollable viewport, not the underlying sprite crop.
- Run padded-reference overflow audits at each release. For standalone sprites, nonzero lost pixels require investigation. Empty frames and intentional edges must be reported separately; they are not proof of success.
- Measure actual mobile rendering; avoid increasing all textures globally. Cache static objects and keep dynamic effects bounded.
- Add new assets to the native workshop registry and audit inventory.
- Current coverage: buildings, shop, NPC poses, decor, creature previews, tree parts. Not yet complete: player equipment, moving boats, all animation phases, world depth ordering.
