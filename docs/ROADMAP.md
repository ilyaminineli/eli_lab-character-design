# Development Roadmap — Character Design Studio

## Completed foundation

- [x] Define the normalized `u` coordinate frame and shared face-layer viewBox.
- [x] Port source AdjustableEye and AdjustableMouth geometry and interaction models.
- [x] Keep source component local coordinates separate from face placement.
- [x] Build the front-facing head + feature assembly and browser-local library.
- [x] Preserve older face definitions through normalization.

## M0.9 — Parametric Head Construction (**implemented in 1.0.2**)

- [x] Replace the four hard-coded outline choices with a continuous contour driven by head-region parameters.
- [x] Expose cranium width/height and forehead width.
- [x] Expose temple width, cheekbone width and cheekbone height.
- [x] Expose mandible width/taper and chin width/roundness.
- [x] Expose neck width/length and simple ear attachment.
- [x] Render named SVG groups for cranium, temples, cheeks, mandible, chin, ears and neck.
- [x] Retain 1.10 × 1.50 u standard frame and 1.00 / 1.10 / 1.20 u width variants.
- [x] Make lower-face profile presets initialize parameters, then allow Custom / Manual editing.
- [x] Replace the prior hard default with the Balanced contour: higher cranium transition, moderate cheeks, rounder chin, smaller ears and shorter neck.
- [x] Lighten contour lines and center the default nose mark.
- [x] Keep the softer assembled-eye lid presentation separate from the source Eye Lab.
- [x] Expose assembled upper-lid opacity in Construct as a face-level presentation control.
- [x] Refine cheek/lower-face width and chin roundness after the first balanced preview review.
- [ ] Artist acceptance of head silhouette language and regional control response.
- [ ] Test head-layer appearance and contour editability in the target illustration application.

## M1.0 — Constraint-aware Face Layout (**implemented in 1.0.0**)

- [x] Store eye line, brow offset, eye span, eye-to-nose and nose-to-mouth relationships.
- [x] Derive eye centres symmetrically from the centre span.
- [x] Derive nose and mouth landmarks from adjacent feature distances.
- [x] Keep eye size/spacing distinct and the assembled lid weight face-level only.
- [x] Keep head width, eye component size, eye spacing and eye span as separate controls.
- [x] Add a dedicated Face Layout workspace with live preview/readouts.
- [x] Clamp feature spacing to available head height and validate landmark order.
- [x] Preserve the ELI LAB reference-sheet landmark values as the default construction grid.
- [ ] Artist review of face balance with a variety of character proportions.
- [ ] Review front-view head/feature alignment against the user's illustration references.

## M1.1 — Eyebrows and Eye Presentation (**implemented in 1.1.0**)

- [x] Add independent paired eyebrow geometry and SVG group.
- [x] Add Straight, Soft, Arched and Angled brow families.
- [x] Expose brow width, thickness, curve, angle, vertical offset and opacity in Construct.
- [x] Add Soft, Open, Narrow and Focused face-eye presentation profiles.
- [x] Keep assembled upper-lid weight as a face-level control, separate from standalone Eye Lab.
- [x] Add aligned `brows.svg` output and include it in the face package.
- [x] Migrate schema 2.5 definitions to 2.6 with default brow geometry and Soft eye presentation.
- [x] Keep AdjustableEye source controls, viewBoxes and component paths unchanged.
- [ ] Artist review of brow-to-eye spacing, brow shapes and eye presentation variants.
- [ ] Refine lash emphasis, inner/outer corner geometry and eye-socket/brow relationship after artist review.

## M1.2 — Visual Nose and Mouth

- [ ] Add the four nose constructions as visual-face variants with line/plane simplification.
- [ ] Add six visual mouth shapes from the character-system reference sheet.
- [ ] Keep visual mouth choice separate from the AdjustableMouth phoneme bank used for articulation/lip-sync.

## M1.3 — Expression and Stylization Profiles

- [ ] Coordinate brow, eye and visual-mouth changes into reusable expressions.
- [ ] Add style axes for cranium emphasis, eye prominence, jaw treatment, feature reduction, line character and detail density.
- [ ] Save reproducible style profiles without presenting anime as one universal preset.
- [ ] Test expression compatibility across the head and feature proportions.

## M1.4 — Multi-angle Construction

- [ ] Add front, three-quarter and profile head construction.
- [ ] Add front/side/top plane controls and head-turn parameters.
- [ ] Project features around the face curvature and compress the far-side eye.
- [ ] Validate brow, nose, mouth and ear displacement across view angles.

## M1.5 — Production Layering

- [ ] Complete head, eye, eyebrow, nose, visual-mouth and mark layers.
- [ ] Add registration marks and independent left/right eye exports.
- [ ] Validate imports and alignment in the target illustration application.

## M2 — Additional character geometry

- [ ] Add hair, detailed ears, accessories and marks as separate geometry families.
- [ ] Add body/torso components only after head and face construction are artist-approved.

## Release principle

A milestone is complete when its parameters are stored, rendering is deterministic, constraints validate, migration is tested and exports remain aligned. Code completion does not substitute for visual acceptance by the artist or validation in the target illustration application.
