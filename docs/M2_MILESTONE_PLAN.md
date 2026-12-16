# M2 — Rig, Hair, Accessories & Clothing

This plan extends the current M1.6 body / M1.7 static pose architecture. It does not replace it.

## Entry gate

M1.7.1 remains open until every authored pose-review frame is inspected at thumbnail and working scale, `body.svg` and `character.svg` are inspected in the target illustration application, defects are resolved, and artist sign-off is recorded. Until then, M2 is limited to non-deforming schema and presentation work. No IK, depth, dynamic gait or deformation expansion is permitted.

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

- Start with upper garment, lower garment, dress/one-piece, outerwear and footwear.
- Keep garment volume and body dimensions independent.
- Define draw-order/occlusion groups rather than encoding garment shape into the body renderer.
- Provide garment-only and body-only previews for silhouette comparison.

## M2.5 — Assembly & interchange

- Assemble hair, body, head, face, garments and accessories with deterministic ordering.
- Export aligned named layers plus JSON source definition.
- Verify import/export round trips, missing-field migrations and deterministic SVG output.
- Keep user-authored paths sanitized and preserve IDs across save/load.
