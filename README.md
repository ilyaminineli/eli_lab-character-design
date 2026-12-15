# ELI LAB — Character Design Studio

A normalized geometric character-face constructor with a measured head base and independent, reusable eye, nose and mouth layers.

**Current version:** 0.8.0  
**Schema:** 2.3.0  
**Status:** Head geometry integrated with source-faithful AdjustableEye and AdjustableMouth component editors

## Scope

The face definition contains four independently described geometry groups: head, eyes, nose and mouth. The head is a real base layer, not a placement guide. Eye and mouth component geometry retains the original source construction models.

The coordinate system uses normalized units (`u`). The reference head is 1.10 u wide × 1.50 u high. Width variants are 1.00, 1.10 and 1.20 u; jaw/chin profiles are Angular, Standard, Soft and Narrow.

## Workspaces

- **Construct** — shared definition, live assembly, head width/jaw controls, face-level eye size/spacing, nose controls and mouth phoneme selection.
- **Head Lab** — head proportion controls, three width ratios, four jaw/chin profiles and the five vertical construction landmarks.
- **Eye Lab** — the original AdjustableEye SVG component and its aperture, iris, lid, pupil, palette, preset, pointer-follow and blink interactions.
- **Mouth Lab** — the original AdjustableMouth silhouette and its phoneme/expression banks, four controls, guide overlay, morphing and pose loop.
- **Library** — browser-local reusable face definitions.
- **System** — geometry and export specification.

## Head geometry

The head base is rendered behind the face elements. Its normalized construction contains a neck connection, ear forms and one symmetric head contour. Jaw profiles change the lower-face contour while preserving the head coordinate frame.

- Height: 1.50 u.
- Width: 1.00–1.20 u; standard 1.10 u.
- Jaw/chin: Angular, Standard, Soft or Narrow.
- Vertical landmarks: hairline 0.25 u, eye line 0.75 u, nose line 1.00 u, mouth line 1.25 u and chin 1.50 u.
- Width changes proportionally reposition the paired eyes; source component dimensions remain unchanged.
- Placement guides are optional and are not included in the head layer export.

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

The original nine phoneme poses and ten expression poses are retained. The four source controls retain their ranges: width 55–145%, opening 0–100%, corner radius 0–30 px and curve -35–35%.

The editor preserves the original thumbnail and preview viewBoxes, guide overlay, source pose thumbnails, eased 235 ms morph, 730 ms pose loop, pause behavior, reset semantics and reference plates. Morphing respects `prefers-reduced-motion`.

## Shared face geometry

- Head base: 1.10 × 1.50 u by default.
- Eye center line: Y = 0.75 u.
- Nose center: Y = 1.00 u.
- Mouth center: Y = 1.25 u.
- Mouth reference width: 176 component units = 0.34 u.
- Mouth scale into face units: 0.34 / 176.

The standalone editors use the original local component viewBoxes. Head, paired eye, nose and mouth face layers retain the common face viewBox.

## Export

- `face.json` — canonical editable parameters (schema 2.3.0).
- `geometry.json` — derived normalized geometry and validation.
- `head.svg` — head base aligned to the shared face coordinate system.
- `eyes.svg` — paired source-faithful eyes, aligned in face coordinates.
- `eye.svg` — standalone AdjustableEye component, source viewBox.
- `nose.svg` — nose layer, face coordinates.
- `mouth.svg` — mouth layer, face coordinates.
- `mouth-component.svg` — standalone AdjustableMouth component, source viewBox.
- `face-preview.svg` — assembled head and features with optional placement landmarks.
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

GitHub Actions parses the application modules and runs the geometry and renderer suite on pushes and pull requests.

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
