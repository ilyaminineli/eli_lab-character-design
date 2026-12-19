# M2 — Legacy 2D Presentation System

**Status:** Legacy compatibility / optional 2D finishing only. M3 supersedes M2 as the active whole-character architecture.

The M2 hair, accessory and clothing construction work was built around the old 2D body/head/pose representation. It is not the canonical presentation system for new 3D-source characters. Do not extend it into a second whole-character authoring workflow.

Existing records and rendering may remain available for older 2D character files and for selected 2D finishing tasks. New whole-character presentation must use the 3D source model. Any future 3D hair, clothing or accessory work must bind to the 3D model/skeleton as a separate M3+ feature, not use the retired M1.6/M1.7 landmarks.

## Compatibility boundary

- Preserve old `presentation` records and their schema migration where needed to load existing character definitions.
- Keep legacy 2D hair/accessory/clothing exports available only where existing projects depend on them.
- Do not add new body-derived sockets, 2D garment deformation or pose-driven presentation features.
- Do not treat the old M1.7.1 artist review gate as a prerequisite for M3.
- New model-bound presentation data belongs beside the GLB import metadata and uses 3D model/skeleton anchors.

## Historical implementation record

The sections below describe the completed M2 foundation. They are retained for provenance and compatibility reference; they are not a current feature roadmap.

## M2.0 — Presentation schema foundation

- [x] Define separate hair, accessory, clothing and rig-inspector records in a dedicated module.
- [x] Define stable attachment socket identifiers for head and body regions.
- [x] Add finite/clamped transforms, IDs, visibility, palettes and item limits.
- [x] Add empty defaults so schema 3.0 definitions can migrate without changing appearance.
- [x] Integrate top-level `presentation` and `rig` fields into the character definition normalizer.
- [x] Bump the schema additively from 3.0.0 to 3.1.0; older characters receive empty presentation defaults.
- [x] Add legacy migration and JSON round-trip tests; preserve body, pose and face geometry.
- [x] Document import/export compatibility and the non-deforming rig-inspector boundary.

## M2.1 — Attachment socket inspector

- [x] Derive stable socket positions from the live `derivePose()` anchor output.
- [x] Render named socket markers as an optional Pose Lab overlay without changing character artwork.
- [x] Support per-socket visibility and a selected socket label/coordinate readout.
- [x] Keep socket marker state out of normal previews and production exports.
- [ ] Artist review of cranial anchor placement across head widths, heights and turned head previews.

## M2.2 — Hair construction

- [x] Define editable `none`, `short`, `bob`, `long`, `twin-tails`, `bun` and `custom` starting presets.
- [x] Render rear mass behind the head, with side locks, crown and fringe as separate foreground SVG layers.
- [x] Derive the hair silhouette from AdjustableHead construction rings and reuse its source coordinate frame, head scaling and view projection.
- [x] Add Hair Lab controls for preset, fringe type, rear/side length, crown volume, fringe depth, palette and visibility.
- [x] Include hair in assembled character rendering and add an aligned standalone `hair.svg` export/package layer.
- [ ] Artist review across narrow/wide heads and front/three-quarter/profile views; refine offsets without changing head geometry.
- [ ] Add freeform point editing and sanitized custom-path import in a later construction stage.

## M2.3 — Accessory laboratory

- [x] Add glasses, earrings, headwear, neckwear and handheld-prop construction families.
- [x] Add source-controlled variants: rectangular/round frames, drop/hoop earrings, cap/beanie, tie/scarf and wand/phone/book.
- [x] Attach each item to a stable socket ID; expose local translation, rotation, independent X/Y scale, visibility, palette and accessory stack order.
- [x] Support multiple independently selectable instances with stable item IDs and add/remove controls.
- [x] Render accessories in assembled character output without mutating body, pose, head or face geometry.
- [x] Export each accessory as an individual aligned SVG and include all items under `accessories/` in the character package.
- [ ] Artist review of attachment offsets, overlap and silhouette at working and thumbnail scales.
- [ ] Add freeform accessory path editing after the primitive shapes are visually accepted.

## M2.4 — Clothing construction

- [x] Add upper garments (`tee`, `shirt`, `sweater`), lower garments (`trousers`, `shorts`, `skirt`), one-piece (`dress`, `jumpsuit`), outerwear (`coat`, `jacket`) and footwear (`shoes`, `boots`).
- [x] Derive garment geometry from existing body dimensions and articulated pose landmarks without mutating body/pose/head source data.
- [x] Keep torso/back/front construction in the torso-local transform and lower/sleeve/footwear geometry on pose-derived world landmarks.
- [x] Add six explicit occlusion groups: back, lower, torso, sleeves, footwear and front, with deterministic back-to-front rendering and per-garment order.
- [x] Add multi-garment inventory, stable IDs, type-constrained variants, attachment reference, local transform, visibility, palette and occlusion controls.
- [x] Provide assembled-character, no-garment body and garment-only preview modes.
- [x] Export each garment as a transparent SVG aligned to the character viewBox and include it under `garments/` in the character package.
- [ ] Artist review of garment silhouettes, body fit, sleeve/hem overlap and leg/foot alignment at working and thumbnail scale.
- [ ] True depth-aware interleaving with individual body/limb parts and freeform garment drawing remain future refinement.

## M2.5 — Assembly & interchange

- Assemble hair, body, head, face, garments and accessories with deterministic ordering.
- Export aligned named layers plus JSON source definition.
- Verify import/export round trips, missing-field migrations and deterministic SVG output.
- Keep user-authored paths sanitized and preserve IDs across save/load.
