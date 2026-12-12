# ELI LAB Character Design

A geometric, parametric character construction system for building a consistent semi-2D character universe and exporting editable assets for illustration and 3D workflows.

**Current version:** 0.4.0  
**Status:** Stage 01 — illustrated anatomy refinement / visual approval pending

## Open the application

This is a dependency-free browser application. Serve the repository root over HTTP (ES modules may be blocked when opening the file directly):\n\n```bash\npy -m http.server 8000\n```\n\nThen open `http://localhost:8000`.

## Implemented

- Dedicated Stage 01 base-anatomy workspace with mandatory front, side and back previews from one shared geometry model.\n- Hair and clothing are excluded from the Stage 01 body preview; face and appearance construction are reserved for later stages.
- Closed 10.00 u vertical anatomy schedule.
- Twenty named canonical joint / rig landmarks.
- Height-preserving morphology controls: head width, shoulder width and hip width vary horizontally; torso / leg ratio redistributes a fixed 6.55 u height budget.\n- Separate ribcage and pelvic construction groups, continuous silhouette contour, tapered limb shapes, and integrated profile layering.
- Live seven-segment readout and geometry-closure status.
- Optional pivot marker overlay.
- Modular eye, eyelid, iris and phoneme-mouth selections.
- Optional hair and clothing overlays (off by default for base anatomy review).
- Local session persistence and browser-local character library.
- Character JSON import/export.
- Orthographic SVG sheet, individual front/side/back SVG assets, PNG contact sheet and ZIP package.
- Package anatomy metadata containing segments, landmarks, pivots and validation.

## Run geometry tests

Node.js is only needed for the built-in geometry tests; the browser constructor itself has no runtime dependencies.

```bash
npm test
```

## Export contract

The character JSON is the canonical editable source. The derived `anatomy.json` contains measured segments and pivot coordinates. SVGs are editable interchange assets; PNG is a flattened reference. Native PSD and Blender scene export are not implemented yet.

## Structure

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
  GEOMETRY_STANDARD.md
  CHARACTER_SCHEMA.md
  EXPORT_PIPELINE.md
  ROADMAP.md
```

## Design principle

**Geometry is the common language.** Character identity varies through controlled morphology and modular appearance while remaining grounded in one normalized body model.

Read [the design philosophy](docs/PHILOSOPHY.md), [geometry standard](docs/GEOMETRY_STANDARD.md), [character schema](docs/CHARACTER_SCHEMA.md), and [export pipeline](docs/EXPORT_PIPELINE.md) before extending the system.
