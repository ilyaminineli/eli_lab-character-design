# Face Element Export Pipeline

**Version:** 0.7.0  
**Schema:** 2.2.0

## 1. Source of truth

Face JSON stores eye, nose and mouth parameters. AdjustableEye and AdjustableMouth component geometry is rendered directly from their source parameters. The face renderer applies only the placement transforms needed to assemble them.

Editing an exported SVG does not change the source JSON.

## 2. Aligned face-layer exports

- `eyes.svg`: paired eyes in shared face coordinates;
- `nose.svg`: nose in shared face coordinates;
- `mouth.svg`: mouth in shared face coordinates.

These files share the same face viewBox and origin. They are intended to be imported as aligned transparent layers.

## 3. Standalone component exports

- `eye.svg`: one AdjustableEye component with source viewBox `0 0 1024 512`;
- `mouth-component.svg`: one AdjustableMouth component with source viewBox `-155 -92 310 184`.

These preserve the original component-local coordinate systems for refinement or reuse. They are distinct from the paired and aligned face-layer files.

## 4. Assembled preview

`face-preview.svg` includes the optional placement guide and all three features. The guide is visual-only. `face-preview.png` is a flattened reference, not the editable source.

## 5. ZIP package

The ZIP contains:
- `face.json` — schema 2.2.0 source parameters;
- `geometry.json` — derived normalized geometry and validation;
- `eyes.svg`, `eye.svg`, `nose.svg`, `mouth.svg`, `mouth-component.svg`;
- `face-preview.svg`, `README.md`, `MANIFEST.txt`.

## 6. Limitations

The SVGs are editable vector interchange assets, not PSD-native layers or Blender objects. Native PSD/Blend export and target-application import validation remain separate future work.
