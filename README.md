# ELI LAB — Face Element Studio

A geometric, reusable facial-feature constructor for building a consistent semi-2D character language.

**Current version:** 0.5.0  
**Status:** Face-only constructor prototype

## Scope

The system is deliberately limited to three reusable feature groups:

1. **Eyes** — paired, mirrored vector geometry with construction style, eyelid, iris, scale, spacing and gaze controls.
2. **Nose** — minimal central feature with line, angular, soft and point constructions.
3. **Mouth** — phoneme-oriented shape library with width and opening controls.

A faint head outline is available as a placement guide in the assembled preview. It is not part of the feature assets. There is no body, hair, clothing, eyebrow or ear construction workflow.

## Run locally

The browser app has no runtime dependencies. Serve the repository root over HTTP:

```bash
py -m http.server 8000
```

Open `http://localhost:8000`.

Node.js is only required for the built-in tests:

```bash
npm test
```

## Current features

- Live face assembly preview.
- Independent eyes, nose and mouth vector previews.
- Four eye construction styles, three eyelid treatments and two iris treatments.
- Four minimal nose constructions.
- Ten mouth/phoneme groups: A/I, E, O, U, consonants, F/V, L, M/B/P, W/Q and rest.
- Normalized face-coordinate system and mirrored eye pair.
- Local face library and JSON import/export.
- Transparent standalone SVG export for each feature.
- Assembled face SVG and PNG reference export.
- ZIP package containing `face.json`, `geometry.json`, three feature SVGs and an assembled preview.

## Source of truth

The face JSON stores feature parameters. Geometry is derived through `deriveFace()`. Feature SVG files are transparent and share one viewBox, origin and normalized unit. The assembled preview's head outline is a placement guide only and is deliberately excluded from individual exports.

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

Read the [face element standard](docs/FACE_ELEMENT_STANDARD.md), [geometry standard](docs/GEOMETRY_STANDARD.md), [character schema](docs/CHARACTER_SCHEMA.md) and [export pipeline](docs/EXPORT_PIPELINE.md) before extending the system.
