# Maintainability track — 3.1
The 3.0.11 candidate remains the gameplay/visual reference; the checkpoint is built without changing any source byte. The original source is approximately 3.3 MB and shares lexical scope, so a wholesale import/export rewrite is unsafe. This first structural phase isolates nineteen named canonical registry declarations and splits the remaining engine into ordered fragments. The manifest contains hashes, paths and source order. Fragments are not independently executable modules. Future domain extraction must be small, tested and preserve behavior.

## Build
The initial workflow reconstructs the archived chain once. Run node tools/checkpoint.cjs init Prototype-3.0.11.html, then node tools/checkpoint.cjs build Prototype-3.0.11-reassembled.html. On subsequent checkouts with src/checkpoint/ available, build needs only the checkpoint and pinned parser dependencies; no historical build chain. Use check-edits to check proposed edits against the baseline. This accepts intentional fragment edits but rejects newly unresolved identifiers and new duplicate literal keys in tracked registries. It is not a full type system or reference resolver; computed/dynamic keys, legacy unresolved globals and cross-registry foreign keys need more tests.

## Validation
Compare source SHA-256 and template SHA-256. Native tree and bestiary reference images are compared per browser using exact PNG data hashes with deterministic random seed. Dynamic scenery and full-game visual paths remain follow-ups. Save compatibility test uses actual synthetic beta saves from 3.0.10, reloads in 3.0.11 and the reassembled build, verifies gold/inventory and restores a corrupt primary from backup. No real player save data is collected. Old-world schema migrations and interrupted-write fault injection remain open.
The workflow archives only after all steps pass; it may commit the checkpoint and code map to the development branch only. No live site publishing. If reference comparisons fail, investigate rather than weakening them.

## Next modular boundaries
1. Data: canonical registries, explicit IDs and typed validation.
2. Rendering: pure geometry, frame queues, cache/surface/animation policy (existing src/graphics).
3. Workshop: isolated entry points and draw adapters (existing src/studio).
4. Game systems: navigation, fishing, combat, crafting, world, with explicit state APIs.
5. Saves: read/validate/migrate/recovery, preserving existing key/version semantics.
Each extraction needs a dependency map and regression test. Avoid changing physics/art in technical commits.

The inventory also maps original loader blocks, checks new literal resource references in selected recipe/building tables, and rejects removal of existing tracked gameplay keys (a deliberate migration requires a reviewed baseline change). Subsequent edits use a separate short workflow and the stored browser-specific visual hashes and synthetic historical save fixtures. The initial workflow is for checkpoint creation, not repeated builds. A deliberate visual redesign requires a reviewed reference update; the tests must not be bypassed silently.
