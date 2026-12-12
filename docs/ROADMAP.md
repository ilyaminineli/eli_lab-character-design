# Development Roadmap

## M0 — Canonical specification
- [x] Establish 10-unit height concept and shared normalized unit.
- [x] Draft geometry, face and mouth component vocabulary.
- [ ] Reconcile every body segment against the 10.00 u total.
- [ ] Approve canonical front / side / back orthographic drawings.
- [ ] Define joint landmarks and tolerances.

## M1 — Constructor foundation
- [x] Browser constructor shell.
- [x] Canonical body preview.
- [x] Initial body morphology presets and parameter controls.
- [x] Modular eye, eyelid, iris and mouth selectors.
- [x] Optional hair and clothing overlays.
- [x] Local session persistence and character library.
- [x] Character JSON import/export.
- [x] SVG and PNG preview export.
- [x] ZIP character package.
- [ ] Full body segment editing and per-side controls.
- [ ] Undo / redo and deterministic reset.
- [ ] Geometry validation and automated tests.

## M2 — Face and expression studio
- [ ] Dedicated face editor with independent eye placement.
- [ ] Brows, nose, ears and asymmetry controls.
- [ ] Mouth editor with editable vector points.
- [ ] Full phoneme chart and timed lip-sync preview.
- [ ] Expression presets and exportable mouth sheets.

## M3 — Production-grade 2D assets
- [ ] Stable semantic SVG layer contract.
- [ ] Per-layer SVG and transparent PNG export.
- [ ] Layer manifest and naming convention.
- [ ] PSD-compatible layered package workflow.
- [ ] Head turn / alternate views and registration marks.
- [ ] Validate imports in target 2D applications.

## M4 — Rig and motion
- [ ] Explicit joint and pivot map.
- [ ] Deformation zones and constraints.
- [ ] Face parameter bindings.
- [ ] Semi-2D animation-oriented part segmentation.
- [ ] Validate puppet workflow in target rigging application.

## M5 — Blender adapter
- [ ] Versioned JSON importer.
- [ ] Geometry generators for body and face parts.
- [ ] Semantic collections and depth order.
- [ ] Camera / orthographic setup.
- [ ] Optional armature and pivots.
- [ ] Round-trip and scene validation.

## M6 — Asset library and production
- [ ] Reusable preset library with versioning.
- [ ] Character comparison and variant branching.
- [ ] Shared asset catalog.
- [ ] Batch export.
- [ ] Reference documentation and examples.

## Release principle

A milestone is complete only when a feature works with real character data and its export/import behavior has been tested. UI presence alone is not completion.
