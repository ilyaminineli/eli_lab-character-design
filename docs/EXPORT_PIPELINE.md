# Character Layer Export Pipeline

**Version:** 1.1.0  
**Schema:** 2.6.0

## 1. Source of truth

Character JSON stores parametric head geometry, face-layout relationships and feature parameters. Derived SVG and PNG previews are outputs; editing them does not update the source definition.

## 2. Aligned face layers

- `head.svg` — head silhouette and regional head groups;
- `eyes.svg` — paired source AdjustableEye components;
- `brows.svg` — independent paired eyebrow geometry;
- `nose.svg` — selected nose construction;
- `mouth.svg` — source AdjustableMouth mouth layer.

All five layers share the same face viewBox and origin. The optional construction guide is editor-only by default and excluded from production face previews and individual layer exports. The Face Layout workspace can display it on demand.

## 3. Standalone components

- `eye.svg` — one AdjustableEye component, source viewBox `0 0 1024 512`;
- `mouth-component.svg` — one AdjustableMouth component, source viewBox `-155 -92 310 184`.

Standalone exports preserve source component-local coordinates. They are not the same as aligned face layers.

## 4. Preview

`face-preview.svg` includes the production head and face layers, with optional front-view construction guides. `face-preview.png` is a flattened visual reference.

## 5. ZIP package

The package includes:
- `face.json` — schema 2.6.0 character definition;
- `geometry.json` — derived head dimensions, landmark positions and validation;
- `head.svg`, `eyes.svg`, `brows.svg`, `eye.svg`, `nose.svg`, `mouth.svg`, `mouth-component.svg`;
- `face-preview.svg`, `README.md`, `MANIFEST.txt`.

## 6. Compatibility and limitations

Older face definitions are normalized with default head-region parameters and face-layout relationships. Existing source Eye/Mouth values and component coordinate systems remain importable.

SVG files are editable vector interchange assets, not native PSD layers or Blender objects. Multi-angle output, registration marks, detailed lash/corner geometry and independent left/right eye exports remain future milestones.
