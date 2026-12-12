# Face Element Export Pipeline

**Version:** 0.5.0

## 1. Source of truth

The face JSON stores parameter values for eyes, nose and mouth. `deriveFace()` generates the normalized feature geometry. SVGs are generated from the same source. Editing an exported SVG does not change the source JSON.

## 2. Individual elements

The package contains three independent transparent SVGs:

- `eyes.svg` — paired eye artwork only;
- `nose.svg` — nose artwork only;
- `mouth.svg` — mouth artwork only.

All three use the same face viewBox and coordinate origin. They are intended to align when imported as separate layers in a 2D or semi-2D application.

The individual SVGs do not contain the head guide, skin, hair, body, clothing or a background.

## 3. Assembled preview

`face-preview.svg` includes the light head-placement guide plus the three feature groups. The guide is for visual review and is not part of the production feature assets.

A flattened `face-preview.png` can be exported for quick reference. PNG is not the editable source.

## 4. JSON and geometry

- `face.json`: editable normalized source parameters.
- `geometry.json`: derived feature dimensions and validation flags.
- `README.md`: package instructions.
- `MANIFEST.txt`: version and package contents.

## 5. ZIP package

The ZIP archive contains:
- `face.json`;
- `geometry.json`;
- `eyes.svg`;
- `nose.svg`;
- `mouth.svg`;
- `face-preview.svg`;
- `README.md`;
- `MANIFEST.txt`.

## 6. Production limitations

The current SVGs are editable vector assets, not PSD-native layers or Blender objects. A future adapter may import each SVG as a named layer or curve, but native PSD/Blend export is not implemented. No body, head mesh, hair or clothing assets are generated.
