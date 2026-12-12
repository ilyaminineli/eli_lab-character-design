# Development Roadmap

## M0 — Canonical specification
- [x] Establish 10-unit height concept and shared normalized unit.
- [x] Define seven closed vertical segments summing to 10.00 u.
- [x] Define canonical vertical landmarks and 20 named pivots.
- [x] Keep total height closed while redistributing torso / leg proportions.
- [x] Render mandatory front / side / back orthographic views.
- [x] Implement Stage 01 dedicated bare-body constructor workspace.\n- [x] Define front, side and back illustrated anatomy draft.\n- [ ] Artist review and approve canonical front / side / back silhouettes.
- [x] Refine ribcage/pelvis construction, limb taper and orthographic layer order.\n- [ ] Refine hands, feet, side depth and back anatomical planes against owner review.
- [ ] Define joint tolerances and pivot rotation axes.

## M1 — Constructor foundation
- [x] Browser constructor shell.
- [x] Live three-view body preview.
- [x] Initial body morphology presets and parameter controls.
- [x] Modular eye, eyelid, iris and mouth selectors.
- [x] Optional hair and clothing overlays.
- [x] Local session storage and character library.
- [x] Character JSON import/export.
- [x] Three-view SVG sheet and PNG preview export.
- [x] ZIP package with per-view SVG and derived anatomy JSON.
- [x] Pivot overlay and per-segment measurement readout.
- [ ] Full body part editing and per-side controls.
- [ ] Undo / redo and deterministic reset.
- [ ] Browser automated tests for every supported morphology combination.

## M2 — Face and expression studio
- [ ] Dedicated face editor with independent eye placement.
- [ ] Brows, nose, ears and asymmetry controls.
- [ ] Mouth editor with editable vector points.
- [ ] Full phoneme chart and timed lip-sync preview.
- [ ] Expression presets and exportable mouth sheets.

## M3 — Production-grade 2D assets
- [ ] Stable semantic SVG layer contract.
- [ ] Per-part SVG and transparent PNG export.
- [ ] Layer manifest and naming convention.
- [ ] PSD-compatible layered package workflow.
- [ ] Head turns / alternate views and registration marks.
- [ ] Validate imports in target 2D applications.

## M4 — Rig and motion
- [x] Initial semantic joint / pivot IDs.
- [ ] Per-joint rotation axes and limits.
- [ ] Deformation zones and constraints.
- [ ] Face parameter bindings.
- [ ] Semi-2D animation-oriented part segmentation.
- [ ] Validate puppet workflow in a target rigging application.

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

A milestone is complete only when the feature works with real character data and its export/import behavior has been tested. UI presence alone is not completion.
