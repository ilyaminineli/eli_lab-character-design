# Development Roadmap — Face Element Studio

## M0 — Face-only scope and coordinate standard
- [x] Narrow the product to eyes, nose and mouth.
- [x] Establish normalized face coordinate system.
- [x] Define independent feature geometry and stable SVG groups.
- [x] Keep head outline as a non-exported placement guide.
- [x] Replace the full-body app with a face-only workspace.

## M1 — Editable feature constructor
- [x] Eye construction styles and mirrored pair.
- [x] Eyelid and iris treatments.
- [x] Eye width, height, spacing, iris scale and gaze controls.
- [x] Four minimal nose styles and placement controls.
- [x] Ten mouth / phoneme groups.
- [x] Mouth width, opening and vertical offset controls.
- [x] Live assembled preview and independent feature previews.
- [x] Local face library and JSON import/export.

## M2 — Production asset handoff
- [x] Separate transparent SVG export for eyes, nose and mouth.
- [x] Shared normalized viewBox and origin.
- [x] Assembled face SVG and PNG reference export.
- [x] Self-describing ZIP package.
- [ ] Validate SVG imports and alignment in the user's target illustration application.
- [ ] Optional independent left-eye and right-eye export.
- [ ] Add feature registration marks as an optional non-artwork layer.

## M3 — Visual refinement
- [ ] Artist review of eye construction styles.
- [ ] Tune nose forms to the approved face aesthetic.
- [ ] Refine mouth phoneme shapes against actual voice / lip-sync use.
- [ ] Add controlled asymmetry only where it improves expressiveness.
- [ ] Freeze the first approved face-element visual standard.

## M4 — Semi-2D handoff
- [ ] Define layer naming / ordering contract for 2D tools.
- [ ] Add PSD-compatible layered workflow.
- [ ] Add Blender SVG/curve import helper.
- [ ] Validate feature transforms and registration after import.

## Release principle

A milestone is complete only when the exported assets align and remain editable in the intended production tools. UI presence alone is not completion.
