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

- Separate rear mass, side locks, crown/top mass and fringe.
- Define a scalp-relative attachment frame.
- Add several editable construction presets, then freeform geometry.
- Preserve line, fill and optional highlight as independent layer properties.

## M2.3 — Accessory laboratory

- Start with glasses, earrings, headwear, neckwear and handheld props.
- Attach by stable socket ID; expose translation, rotation, scale, visibility and draw order.
- Use stable item IDs so duplicate instances remain independently editable.
- Export each accessory as a named transparent SVG layer.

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
