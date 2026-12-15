# Development Roadmap — Face Element Studio

## M0 — Face-only scope and coordinate standard
- [x] Keep the active product scoped to eyes, nose and mouth.
- [x] Establish normalized face coordinate system.
- [x] Define independent feature geometry and stable SVG layer names.
- [x] Keep the head outline as a non-exported placement guide.

## M1 — Shared face construction
- [x] Shared normalized face definition and face assembly.
- [x] Independent eyes, nose and mouth vector groups.
- [x] Local face library and JSON import/export.
- [x] Paired-eye symmetry and feature placement validation.

## M2 — AdjustableEye source port
- [x] Port the original aperture, lid, clipped iris, tone gradient and pupil geometry.
- [x] Preserve the source standalone and thumbnail viewBoxes.
- [x] Port five iris colors and ten expression presets.
- [x] Port lid opening, horizontal gaze and pupil-size controls.
- [x] Port pointer-follow gaze, manual blink and auto blink.
- [x] Port reduced-motion behavior, reset and reference dialog.
- [x] Generate the face eye pair from the same source component.

## M3 — AdjustableMouth source port
- [x] Port the original eight-value silhouette and clipping/insert layer.
- [x] Preserve source preview and thumbnail viewBoxes.
- [x] Port nine phoneme poses and ten expression poses.
- [x] Port width, opening, corner-radius and curve controls.
- [x] Port guide overlay, pose thumbnails, morphing, loop and pause.
- [x] Port source reference-plate section.
- [x] Preserve current pose when resetting geometry controls.

## M4 — Production asset handoff
- [x] Assembled face SVG and PNG reference.
- [x] Aligned paired-eye, nose and mouth face-layer SVGs.
- [x] Standalone eye and mouth component SVGs.
- [x] Face JSON and self-describing ZIP package.
- [ ] Validate layer alignment in the target illustration application.
- [ ] Add optional registration marks.
- [ ] Add independent left-eye and right-eye exports.

## M5 — Visual and reference review
- [ ] Compare the integrated workspaces against the linked Figma mockups once the Figma file is accessible.
- [ ] Review the copied source reference plates in the target browser environment (the source repositories store these images with Git LFS).
- [ ] Artist review of the source component proportions when placed in several face shapes.

## M6 — Additional geometry
- [ ] Add modular head shapes.
- [ ] Add body/torso component geometry only after the face system is approved.

## Release principle

A milestone is complete only when exported assets align and remain editable in the intended production tools. UI presence alone is not completion.
