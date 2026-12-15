# Development Roadmap — Face Element Studio

## M0 — Face-only scope and coordinate standard
- [x] Narrow the product to eyes, nose and mouth.
- [x] Establish normalized face coordinate system.
- [x] Define independent feature geometry and stable SVG groups.
- [x] Keep head outline as a non-exported placement guide.

## M1 — Shared face construction
- [x] Shared normalized face definition and face assembly.
- [x] Independent eyes, nose and mouth vector groups.
- [x] Local face library and JSON import/export.
- [x] Paired-eye symmetry and feature placement validation.

## M2 — Eye Lab
- [x] Dedicated Eye Lab workspace.
- [x] Aperture, gaze X/Y, pupil scale, curve and tilt controls.
- [x] Five iris palette choices.
- [x] Ten expression states.
- [x] Manual blink, auto blink and pointer-follow interaction.
- [x] Standalone single-eye SVG plus paired-eye face-layer export.

## M3 — Mouth Lab
- [x] Dedicated Mouth Lab workspace.
- [x] Nine speaking phoneme shapes plus consonant grouping.
- [x] Ten expression states.
- [x] Width, opening, corner radius and curve controls.
- [x] Eased shape interpolation and pose loop.
- [x] Shared-coordinate mouth SVG export.

## M4 — Production asset handoff
- [x] Assembled face SVG and PNG reference.
- [x] Paired eyes, standalone eye, nose and mouth SVGs.
- [x] Face JSON and self-describing ZIP package.
- [ ] Validate layer alignment in the user's target illustration application.
- [ ] Add optional registration marks.
- [ ] Add independent left-eye and right-eye export.

## M5 — Visual master integration
- [ ] Compare the editor visually against the linked Figma mockups once the file is accessible.
- [ ] Replace approximate eye and mouth paths with the user's supplied vector masters.
- [ ] Freeze the first approved eye and mouth visual standards.

## M6 — Additional geometry
- [ ] Add modular head shapes.
- [ ] Add body/torso component geometry only after the face system is approved.

## Release principle

A milestone is complete only when exported assets align and remain editable in the intended production tools. UI presence alone is not completion.
