# Export and Assembly Pipeline

**Version:** 0.1.0  
**Status:** JSON, SVG, PNG and ZIP package implemented; DCC integration planned.

## 1. Source of truth

Character JSON is authoritative. Exported artwork is generated from it. Do not manually edit a generated SVG and expect changes to round-trip into JSON.

## 2. Current exports

### Character JSON
Contains schema version, identity, morphology, face selections and appearance parameters. Use this to reopen and continue editing in the constructor.

### SVG
A scalable vector render with named semantic groups. It can be opened in vector editors and imported into illustration workflows. Check group and editability behavior in the target application.

### PNG
A flattened preview for reference, review, thumbnails or moodboards. It does not replace source geometry.

### Character package ZIP
Contains `character.json`, `character.svg`, `README.md` and `MANIFEST.txt`.

## 3. Suggested 2D assembly

1. Export the character package.
2. Open SVG in a vector application or import it into a raster painting application.
3. Preserve semantic layer names when separating parts.
4. Refine linework, colors and character-specific details.
5. Save the assembled working file in the target application's native format.
6. Keep source JSON beside the assembled artwork for provenance.

The current SVG is a preview-oriented vector asset. Full fidelity layered PSD export is not implemented. If the target application discards SVG groups, import the SVG and split named groups or use future per-layer SVG export.

## 4. Blender / 3D assembly direction

Planned adapter:
1. Read the versioned character JSON.
2. Resolve normalized landmarks and morphology.
3. Generate curves or meshes for semantic body and face parts.
4. Place components on a shared 2D plane or assign shallow depth offsets.
5. Create named collections mirroring semantic layer order.
6. Add pivots / armature controls from rig metadata.
7. Save a native `.blend` scene.

Do not infer a production rig from the current preview SVG. A Blender adapter requires explicit part geometry, pivots, depth and deformation rules.

## 5. Export contract

- Deterministic geometry for identical input data.
- Explicit schema version.
- Semantic object / layer names.
- No external runtime dependencies in the exported assets.
- Clear distinction between editable vector source and flattened raster preview.
- Never claim native PSD or Blender exports until those adapters exist.
