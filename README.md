# ELI LAB — Face Element Studio

A geometric, reusable facial-feature constructor for building a consistent semi-2D character language.

**Current version:** 0.6.0  
**Schema:** 2.1.0  
**Status:** Face Element Studio with dedicated Eye Lab and Mouth Lab workspaces (browser smoke checks passed)

## Scope

The active product constructs only three reusable feature groups: eyes, nose and mouth. A faint head outline is available as an optional placement guide in the assembled preview; it is never included in production feature layers.

## Workspaces

- **Construct** — shared face instance, live assembly, nose controls and quick eye/mouth settings.
- **Eye Lab** — aperture opening, gaze X/Y, pupil size, curve, tilt, iris palette, ten expression presets, blink, optional auto blink and pointer-follow.
- **Mouth Lab** — phoneme bank, expression bank, width, opening, corner radius, upper/lower curve, eased shape transitions and pose loop.
- **Library** — browser-local reusable face definitions.
- **System** — current scope, coordinate contract and documentation.

## Feature libraries

### Eye
Four construction styles remain available in the face definition: Standard, Narrow, Open and Slanted. Eye Lab adds ten states: Neutral, Tired, Relaxed, Focused, Surprised, Smile, Doubt, Thinking, Down and Closed, plus five iris palette options.

### Nose
Four minimal constructions: Line, Angular, Soft and Point. Scale and horizontal offset remain independent of the other features.

### Mouth
Nine speaking shapes: A/I, E, O, U, F/V, L, M/B/P, W/Q and Rest. The consonant grouping C/G/K/N/R/S/T/Y/Z remains in the face phoneme vocabulary. The expression bank adds Neutral, Slight Open, Speaking, Laugh, Soft Smile, Tired, Surprised, Murmur, Doubt and Closed.

The Mouth Lab shape tuple is normalized to the shared face unit. The eight values are width, height, taper, corner radius, upper bow, lower bow, insert and tilt.

## Coordinate contract

- Normalized face unit: `u`.
- Head placement guide: 1.10 × 1.50 u.
- Eye center line: Y = 0.76 u.
- Nose center: Y = 1.02 u.
- Mouth center: Y = 1.24 u.
- All assembled feature layers share one face viewBox and origin.

The standalone single-eye SVG is a local component viewport for eye refinement. The paired `eyes.svg` remains the aligned face-layer asset.

## Export

- `face.json` — canonical editable parameters.
- `geometry.json` — derived geometry and validation.
- `eyes.svg` — paired eyes in shared face coordinates.
- `eye.svg` — standalone eye close-up.
- `nose.svg` — nose in shared face coordinates.
- `mouth.svg` — mouth in shared face coordinates.
- `face-preview.svg` — assembled face and optional guide.
- `face-preview.png` — flattened visual reference.

The ZIP package contains all of the above plus a README and manifest. The SVG files are editable interchange assets; PSD-native and Blender-native export are not implemented.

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

The repository includes 16 Node tests covering normalized face geometry, eye/mouth preset banks, layer rendering and local viewport placement. Source syntax and renderer smoke checks were also run during implementation; the Node suite has not yet been executed in a local checkout.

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

Read the [Face Element Standard](docs/FACE_ELEMENT_STANDARD.md), [Geometry Standard](docs/GEOMETRY_STANDARD.md), [Face Schema](docs/CHARACTER_SCHEMA.md) and [Export Pipeline](docs/EXPORT_PIPELINE.md) before extending the system.
