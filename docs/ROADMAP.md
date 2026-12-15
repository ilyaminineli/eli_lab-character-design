# Development Roadmap — Character Design Studio

## M0 — Face scope and coordinate standard
- [x] Establish normalized face coordinate system.
- [x] Define independent head and face geometry groups.
- [x] Keep the source Eye and Mouth component coordinate systems intact.
- [x] Separate production head geometry from optional construction guides.

## M1 — Shared face construction
- [x] Shared normalized face definition and face assembly.
- [x] Head, paired eyes, nose and mouth as independent SVG groups.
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

## M4 — Head geometry foundation
- [x] Add normalized 1.50 u head height and 1.00 / 1.10 / 1.20 u width ratios.
- [x] Add Angular, Standard, Soft and Narrow jaw/chin profiles.
- [x] Add the hairline, eye, nose, mouth and chin landmarks.
- [x] Add Head Lab and Construct controls with local-library persistence.
- [x] Keep head, eyes, nose and mouth as aligned export layers.
- [ ] Artist review of the head profiles and proportions.
- [ ] Validate head-layer alignment in the target illustration application.

## M5 — Visual and production review
- [ ] Compare the integrated workspaces against the linked Figma mockups once the Figma file is accessible.
- [ ] Review the source reference plates in the target browser environment (the source repositories store these images with Git LFS).
- [ ] Test the exported layers in the target illustration application.
- [ ] Add optional registration marks and independent left-eye/right-eye exports.

## M6 — Additional geometry
- [ ] Add eyebrow components as independent layers.
- [ ] Add hair and detailed ear systems as independent geometry groups.
- [ ] Add body/torso component geometry only after the head and face layers are artist-approved.

## Release principle

A milestone is complete only when exported assets align and remain editable in the intended production tools. UI presence alone is not completion.
