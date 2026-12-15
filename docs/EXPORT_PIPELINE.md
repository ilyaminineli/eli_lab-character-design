# Face Element Export Pipeline

**Version:** 0.6.0  
**Schema:** 2.1.0

## 1. Source of truth

Face JSON stores editable parameters for eyes, nose and mouth. `deriveFace()` converts them into normalized geometry. SVGs are generated from the same source. Editing exported SVG does not change source JSON.

## 2. Export contracts

- `eyes.svg`: paired eyes in shared face coordinates, transparent background.
- `eye.svg`: standalone single-eye component at its own local viewport, for close-up vector refinement.
- `nose.svg`: nose only, shared face coordinates.
- `mouth.svg`: mouth only, shared face coordinates.

The paired eyes, nose and mouth layer SVGs have identical viewBoxes and origins, allowing them to be imported as aligned layers in a 2D or semi-2D application. The standalone `eye.svg` is intentionally a local component export and is not the paired face-layer file.

No feature layer includes a head guide, skin, hair, body, clothing or background.

## 3. Assembled preview

`face-preview.svg` includes the head-placement guide and three facial features. The guide is visual-only. A flattened `face-preview.png` is a reference image, not the editable source.

## 4. Face package

The ZIP includes:
- `face.json`: editable schema 2.1.0 source;
- `geometry.json`: derived normalized geometry and validation;
- `eyes.svg`, `eye.svg`, `nose.svg`, `mouth.svg`;
- `face-preview.svg`;
- `README.md`, `MANIFEST.txt`.

## 5. Limitations

SVGs are editable vector interchange assets, not PSD-native layers or Blender objects. Native PSD/Blend export and direct target-application import validation remain future work.
