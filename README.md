# ELI LAB Character Design

A geometric, parametric character construction system for creating a consistent semi-2D character universe and exporting editable assets for downstream illustration and 3D workflows.

**Current version:** 0.1.0  
**Status:** Constructor foundation / experimental

## Open the application

This is a dependency-free browser application. Open `index.html` directly or serve the repository root with any static HTTP server.

## Implemented in v0.1

- Canonical body preview with morphology presets and parameter controls.
- Modular eye, eyelid, iris and phoneme-mouth selections.
- Optional hair and clothing overlays.
- Local session storage and browser-local character library.
- Character JSON import/export.
- SVG, PNG and ZIP package export.

This is an early construction prototype. It does not yet provide full anatomical vector editing, a production rig, PSD export or Blender scene generation.

## Project structure

```text
index.html
src/
  app.js          UI state, controls and local library
  geometry.js     canonical constants and character defaults
  renderer.js     SVG character construction
  export.js       JSON, SVG, PNG and ZIP package exports
  styles.css      interface and responsive layout
docs/
  PHILOSOPHY.md
  GEOMETRY_STANDARD.md
  CHARACTER_SCHEMA.md
  EXPORT_PIPELINE.md
  ROADMAP.md
```

## Design principle

**Geometry is the common language.** Character identity varies through controlled morphology and modular appearance while remaining grounded in a shared construction system.

Read the [design philosophy](docs/PHILOSOPHY.md), [geometry standard](docs/GEOMETRY_STANDARD.md) and [export pipeline](docs/EXPORT_PIPELINE.md) before extending the system.
