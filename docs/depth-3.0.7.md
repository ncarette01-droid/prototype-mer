# 3.0.7 — depth candidate (phase 1)
The painter queue sorts ground, shadows, world objects (ground-anchor Y), then overlays. Ties use explicit priority and stable IDs. Context state and entries are released even if a draw fails.
The new workshop compares a fixed tree/folk order against the depth queue with native assets. The game renderer, physics, save format and published builds are deliberately unchanged pending review.
Unit tests exercise order, movement, tie stability, invalid values and cleanup. Browser tests inspect native overlap, six browser/DPR combinations and unchanged storage. The existing 3.0.6 regression suite remains required. Bestiary empty frames, animated equipment, boats and migration of world rendering remain separate follow-up work.
