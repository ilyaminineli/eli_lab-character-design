# ELI LAB — Face Element Studio

A geometric, reusable facial-feature constructor for building a consistent semi-2D character language.

**Current version:** 0.7.0  
**Schema:** 2.2.0  
**Status:** Face Element Studio with source-faithful AdjustableEye and AdjustableMouth component editors

## Scope

The active product constructs three reusable face elements: eyes, nose and mouth. The face uses a normalized coordinate system (`u`). Its head outline is an optional placement guide and is never included in production feature layers.

## Workspaces

- **Construct** — shared face definition, live assembly, face-level eye size/spacing, nose controls and a phoneme selector.
- **Eye Lab** — the original AdjustableEye SVG component and its aperture, iris, lid, pupil, palette, preset, pointer-follow and blink interactions.
- **Mouth Lab** — the original AdjustableMouth silhouette and its phoneme/expression banks, four controls, guide overlay, morphing and pose loop.
- **Library** — browser-local reusable face definitions.
- **System** — the geometry and export specification.

## AdjustableEye port

The eye renderer preserves the original component geometry from `AdjustableEye/src/App.tsx`:

- 1024 × 512 component viewBox and the original thumbnail viewBox;
- trapezoidal aperture and lid paths derived from opening and curve;
- clipped iris path, tone gradient, pupil rectangle, aperture stroke and lid gradient;
- ten original expression presets;
- five original iris colors;
- lid opening, horizontal gaze and pupil-size controls;
- pointer-follow (including source X/Y pointer mapping);
- manual blink, automatic blink every 4.2 seconds, and reduced-motion behavior;
- design-reference dialog.

The two eyes in the face are generated from the same component and mirrored around the face centerline. The face renderer applies only an outer placement/scale transform; it does not replace the component paths.

## AdjustableMouth port

The mouth renderer preserves the original eight-parameter `silhouette()` path and clipped insert layer from `AdjustableMouth/src/App.tsx`:

`[width, height, taper, radius, upper, lower, insert, tilt]`

The original nine phoneme poses are retained: A/I, E, O, U, F/V, L, M/B/P, W/Q and Rest. The original ten expression poses are also retained: Neutral, Slight open, Speaking, Laugh, Soft smile, Tired, Surprised, Murmur, Doubt and Closed.

The four source controls retain their ranges:
- Width: 55–145%.
- Opening: 0–100%.
- Corner radius: 0–30 px.
- Curve: -35–35%.

The editor preserves the original thumbnail and preview viewBoxes, guide overlay, source pose thumbnails, eased 235 ms morph, 730 ms pose loop, pause behavior, reset behavior and reference-plate section. Morphing respects `prefers-reduced-motion`.

## Shared face geometry

The face definition stores eye controls and the mouth component's original raw shape tuple. The face renderer maps those component units into the face coordinate system without rewriting the shape itself.

- Head placement guide: 1.10 × 1.50 u.
- Eye center line: Y = 0.76 u.
- Nose center: Y = 1.02 u.
- Mouth center: Y = 1.24 u.
- Mouth reference width: 176 component units = 0.34 u.
- Mouth scale into face units: 0.34 / 176.

The standalone editors use the original local component viewBoxes. Paired eye, nose and mouth face layers retain the common face viewBox.

## Export

- `face.json` — canonical editable parameters (schema 2.2.0).
- `geometry.json` — derived normalized geometry and validation.
- `eyes.svg` — paired source-faithful eyes, aligned in face coordinates.
- `eye.svg` — standalone AdjustableEye component, source viewBox.
- `nose.svg` — nose layer, face coordinates.
- `mouth.svg` — mouth layer, face coordinates.
- `mouth-component.svg` — standalone AdjustableMouth component, source viewBox.
- `face-preview.svg` — assembled face and optional guide.
- `face-preview.png` — flattened visual reference.

The ZIP package also includes README and manifest files. SVGs are editable vector interchange assets; PSD-native and Blender-native export are not implemented.

## Reference artwork

The editor includes the original component reference sections. The source repositories store these images with Git LFS, so the page links to the original private repository assets; if a browser session cannot retrieve the private LFS media, the UI displays a link fallback instead of a broken image.

- [AdjustableEye](https://github.com/ilyaminineli/AdjustableEye)
- [AdjustableMouth](https://github.com/ilyaminineli/AdjustableMouth)

## Run locally

The browser app has no runtime dependencies. Serve the repository root over HTTP:

```bash
py -m http.server 8000
```

Open `http://localhost:8000`.

Run the Node test suite with:

```bash
npm test
```

The test files cover source pose values, shape-control transforms, schema migration, the source SVG paths/layers, component viewBoxes, all presets, and face-layer rendering. During this integration I also ran module syntax, geometry/render smoke checks, and DOM-binding checks through the connected repository source; `npm test` has not been run in a local checkout.

## Project structure

```text
index.html
src/
  app.js
  geometry.js
  renderer.js
  export.js
  styles.css
tests/
  geometry.test.js
  renderer.test.js
docs/
  PHILOSOPHY.md
  FACE_ELEMENT_STANDARD.md
  GEOMETRY_STANDARD.md
  CHARACTER_SCHEMA.md
  EXPORT_PIPELINE.md
  ROADMAP.md
```
