# Character Layer Export Pipeline

**Version:** 1.6.0  
**Schema:** 3.0.0

## 1. Source of truth

Character JSON stores independent body geometry, pose and joint controls, parametric head geometry, face-layout relationships and feature parameters. Pose is serialized independently and applied during character and body SVG rendering. Derived body/head landmarks, SVGs and previews are outputs; editing them does not update the source definition.

## 2. Whole-character layers

- `character.svg` — assembled front-reference body, connected head and face;
- `body.svg` — articulated body layer only, aligned to the expanded character coordinate frame and rendered in the saved pose.

Both share the expanded front-view character viewBox. The whole-character renderer uses a cloned front head view and does not change the saved `face.view` in the character definition. Body SVG contains no head or facial features.

## 3. Aligned face layers

- `head.svg` — AdjustableHead ring-derived silhouette, radial face fill, clipped planes, underjaw, organic ears and regional groups;
- `eyes.svg` — paired AdjustableHead-style prototype eye shapes, aligned to the shared face surface;
- `brows.svg` — independent paired eyebrow geometry;
- `nose.svg` — selected nose construction;
- `mouth.svg` — source AdjustableMouth mouth layer.

All five layers share the same face viewBox and origin. The optional construction guide is editor-only by default and excluded from production face previews and individual layer exports. The Face Layout workspace can display it on demand.

## 4. Standalone components

- `eye.svg` — one AdjustableEye component, source viewBox `0 0 1024 512`;
- `mouth-component.svg` — one AdjustableMouth component, source viewBox `-155 -92 310 184`.

Standalone exports preserve source component-local coordinates. The source HeadRig appearance is emitted as SVG path geometry by its React component rather than stored as a separate static SVG file; its assembled SVG shapes are ported into the studio renderer. The standalone AdjustableEye and AdjustableMouth tools remain independent and source-faithful.

## 5. Preview

`face-preview.svg` includes the production head and face layers, with optional front-view construction guides. `face-preview.png` remains a flattened face-only visual reference. Full-character SVG is exported separately as `character.svg`.

## 6. ZIP package

The package includes:

- `face.json` — schema 3.0.0 character definition with independent top-level body and pose parameters;
- `geometry.json` — derived face and body dimensions, landmarks and validation;
- `character.svg`, `body.svg`, `head.svg`, `eyes.svg`, `brows.svg`, `eye.svg`, `nose.svg`, `mouth.svg`, `mouth-component.svg`;
- `face-preview.svg`, `README.md`, `MANIFEST.txt`.

## 7. Compatibility and limitations

Older face definitions are normalized with default body/head parameters and face-layout relationships. Existing source Eye/Mouth values and component coordinate systems remain importable. Schema 2.7.0 and earlier characters receive body defaults without rewriting saved face/head values.

SVG files are editable vector interchange assets, not native PSD layers or Blender objects. The current body renderer is symmetric and front-reference only; articulated pose, body depth/projection, camera transforms, clothing and accessories remain separate future systems. Registration marks, detailed lash/corner geometry and independent left/right eye exports also remain future milestones.

## 8. Pose-sequence review boundary

The M1.7.1 Pose Sequence Review renders temporary, manually authored front-view configurations from the current character definition. These review configurations are not written into face.json, do not replace its saved pose object, and are not included in body.svg, character.svg or the ZIP package. Review notes and criterion statuses are stored separately in browser-local review data. The sequence review is an acceptance aid, not an animation export or timeline.
