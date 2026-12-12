# Export and Assembly Pipeline

**Version:** 0.2.0  
**Status:** JSON, per-view SVG, orthographic SVG sheet, PNG and ZIP package implemented; DCC integration planned.

## 1. Source of truth

Character JSON is authoritative. The canonical anatomy schedule, landmarks and pivots are derived from that JSON through `deriveRig()`. Exported artwork is generated from the same data. Do not manually edit a generated SVG and expect those edits to round-trip into JSON.

## 2. Current exports

### Character JSON
Contains schema version, identity, morphology, face selections and appearance parameters. It can be reopened in the constructor.

### Per-view SVG
Three individual vectors are generated:
- `front.svg`
- `side.svg`
- `back.svg`

Each SVG contains semantic groups for anatomy and appearance. These are editable starting assets; they are not yet the final split-part rig package.

### Orthographic SVG sheet
`orthographic.svg` places front, side and back drawings on a common labelled sheet.

### PNG
A flattened 1800 × 1120 orthographic reference sheet for quick review, thumbnails or moodboards. It is not a source geometry format.

### Character package ZIP
Contains:
- `character.json`
- `anatomy.json`
- `front.svg`
- `side.svg`
- `back.svg`
- `orthographic.svg`
- `README.md`
- `MANIFEST.txt`

## 3. Geometry handoff

The package's `anatomy.json` keeps the normalized unit, 10.00 u segment closure, vertical landmarks, named pivots, width schedule and validation flags with the character. This is the key bridge between a 2D illustrator workflow and a future Blender adapter.

## 4. Suggested 2D assembly

1. Export the character package.
2. Open the orthographic SVG sheet to inspect alignment.
3. Import the individual SVG view matching the target drawing angle.
4. Preserve semantic group names when separating or refining parts.
5. Refine linework, palette, custom features and overlays in the target art application.
6. Keep character JSON and anatomy JSON beside the native application file for provenance.

The SVGs currently contain semantic groups but do not yet implement per-part transparent export or full PSD round-tripping. PSD-native export is not implemented.

## 5. Blender / 3D assembly direction

Planned adapter:
1. Read versioned character JSON and anatomy JSON.
2. Resolve normalized segment lengths, landmarks and pivot IDs.
3. Generate curves or meshes for semantic body and face parts.
4. Create front, side and back orthographic reference planes.
5. Place parts on a shared plane or assign shallow depth offsets.
6. Create named collections mirroring semantic layer IDs.
7. Build an armature using exported pivots and future joint-axis metadata.
8. Save a native `.blend` scene.

The present pivot coordinates are positional landmarks, not yet a complete rig: rotation axes, parent relationships, limits, skinning and deformation weights are future work.

## 6. Export contract

- Deterministic geometry for identical character parameters.
- Explicit schema version and normalized units.
- Named semantic groups and stable pivot IDs.
- Shared vertical schedule across three orthographic views.
- No external runtime dependency in exported SVG assets.
- Clear distinction between editable vectors and flattened raster preview.
- Never claim PSD or Blender export until those adapters exist.
