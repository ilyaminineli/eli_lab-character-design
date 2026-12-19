# Presentation & Attachment System — M2 legacy foundation

**Status:** Legacy 2D character compatibility. The active whole-character architecture is M3: a rigged 3D source with 2D facial emotions attached to its head. This document describes the previous 2D presentation system and must not be treated as the source of truth for new 3D characters.

For new characters, body/head geometry, skeletal attachment and motion come from the GLB. 2D facial emotions remain authored in eli_lab and bind to calibrated head-local anchors. Old 2D body-derived attachment sockets, hair and garment geometry are retained only for legacy character files or explicit 2D finishing; they are not the new model's rig.

## Normalized record

- `hair`: a preset family (`none`, `short`, `bob`, `long`, `twin-tails`, `bun`, `custom`), fringe mode, rear/side lengths, crown volume, fringe depth, part offset, palette, visibility and optional semantic layer records.
- `accessories[]`: independent records with stable ID, type, name, attachment socket, visibility, local translation, rotation, scale, draw order, palette and type-specific geometry.
- `clothing[]`: independent garment records with stable ID, family, semantic attachment reference, local transform, visibility, garment order, palette, type-constrained variant and six explicit occlusion flags.
- `rig`: inspector state only in the foundation; runtime joint transforms remain derived from `body` and `pose`.

## Attachment sockets

`ATTACHMENT_SOCKETS` defines the stable key set. `derivePose()` now returns an `anchors` map built from the same transformed landmarks used by the articulated figure. `deriveAttachmentSockets()` consumes those anchors so shoulders, wrists, waist and hips follow the current pose, while cranial anchors follow the shared head/trunk transform. The Pose Lab can display these markers and a selected-socket coordinate readout. This remains a front-reference 2D placement convention, not a depth-aware bone rig. Socket keys form a compatibility contract; positions may be refined without renaming them.

## Constraints

- Accessory transforms are clamped to finite values.
- Socket names must resolve to a known socket; malformed names fall back to `headTop`.
- User-authored SVG path payloads are bounded and must be sanitized before DOM insertion in a later rendering milestone.
- Layer collections have conservative item limits.
- No accessory can modify body or face source fields.
- Socket guides are inspection-only SVG output and are disabled in normal previews and production exports.
- Hair layers are ordered by semantic kind: back, side, top, fringe. Runtime ordering is defined by the renderer, not array order alone.

## Next implementation gates

1. Artist acceptance of M1.7.1 and editable SVG segment inspection.
2. M2.0 schema and migration, including export compatibility.
3. M2.1 socket overlay and editable placement inspector.
4. M2.2 source-free hair geometry primitives, then custom SVG import with sanitization.
5. M2.3 first accessory presets (glasses, earrings, headwear) and aligned layer exports.
6. M2.4 independent garment geometry and six-stage occlusion rendering (implemented; artist fit review open).
7. M2.5 complete layer package and round-trip validation.


## Hair construction (M2.2)

The Hair Lab creates rear mass, side locks, crown and fringe as independent SVG groups. Preset paths are derived from the same AdjustableHead construction rings used by the head renderer, then transformed through the same source frame and authored head scale. Rear mass is inserted before the head; side locks/crown follow the head base; fringe is inserted above facial features. Hair visibility and palette remain part of the character definition. `hair.svg` is exported in the same aligned source frame as the assembled character. The current `custom` option is a parameter-editable starting construction, not a freeform path editor; stored custom path strings are not inserted into the DOM.


## Accessory construction (M2.3)

Accessories are separate stable-ID records in `presentation.accessories[]`. Each record stores a family type, name, socket ID, local X/Y offset, rotation, independent X/Y scale, visibility, item stack order, main/detail colours and a family-specific variant. The Accessory Lab supports multiple instances, item selection, addition/removal, socket reassignment and per-item editing.

The current source-controlled primitives cover rectangular/round glasses; drop/hoop earrings; cap/beanie headwear; tie/scarf neckwear; and wand/phone/book handheld props. Accessory shapes are emitted from fixed SVG primitive descriptors; arbitrary `geometry.path` or other user markup is never inserted into the DOM. Body-scoped items use pose-derived neck, shoulder, wrist, waist or hip sockets; head-scoped items use headTop, forehead or ear sockets. The current renderer stacks accessories above the assembled character in item-layer order; `layer` orders accessories relative to other accessories, not behind/between body and head layers.

`renderAccessoryElement()` emits one item in the same front-projection viewBox as `character.svg`. Standalone export creates one SVG per accessory; the character package includes them under `accessories/` using stable item IDs. The assembled renderer includes every visible accessory, while head-only face previews omit body-scoped items.


## Clothing construction (M2.4)

The Clothing Lab supports five independent garment families: upper garments, lower garments, one-piece outfits, outerwear and footwear. Variants are `tee`/`shirt`/`sweater`, `trousers`/`shorts`/`skirt`, `dress`/`jumpsuit`, `coat`/`jacket` and `shoes`/`boots` respectively. Garment paths are derived from existing head-relative body measurements and the current articulated pose landmarks. Torso-local garment paths inherit `posed.transform`; sleeves, lower garments and footwear use the same shoulder/elbow/wrist, hip/knee/ankle/toe points as the body renderer. The body geometry remains an unchanged substrate.

Each garment record keeps a semantic anchor, offset/rotation/scale, main/detail colours, visibility, item order and independent occlusion flags for `back`, `lower`, `torso`, `sleeves`, `footwear` and `front`. The renderer paints these stages in a deterministic sequence around the existing body pass. The `garment-only` preview and individual SVGs use the same viewBox as the assembled character; body-only comparison suppresses the clothing pass. Package exports place stable-ID SVGs under `garments/`.

The current overlap model is 2D and stage-based. It does not yet split arms/legs into independently occludable garment/body fragments, infer back-vs-front depth for crossing limbs, or simulate fabric. These are explicit follow-up refinements, not implied by the current stage controls.
