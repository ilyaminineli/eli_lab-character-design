# Milestone Acceptance Record — Character Design Studio 1.2

**Current schema:** 2.7.0  
**Current implementation:** 1.3.0

This document records the implementation boundary and acceptance criteria for the character-construction stages. Roadmap completion means code, geometry and automated validation exist; it does not mean the visual result has been artist-approved.

## M0.9 — Parametric Head Construction

**Status:** Implemented; artist review remains open.

### Implemented
- Stored cranium width/height, forehead width, temple width, cheekbone width/height, jaw width/taper, chin width/roundness, neck width/length.
- Continuous contour generated from those regional parameters.
- Four named jaw presets initialize geometry rather than selecting unrelated hard-coded SVG paths.
- Regional controls are editable in Head Lab and persist with the character definition.
- Semantic SVG groups expose the head regions to downstream illustration tools.
- Old schema 2.3 and earlier definitions acquire compatible default head geometry.

### Acceptance checks
- Changing cranium width changes the upper contour without changing stored jaw/chin values.
- Changing jaw width/taper changes the lower contour without changing the cranium parameters.
- Chin width and roundness are independent.
- Neck width/length can be adjusted without replacing the head silhouette.
- Jaw preset selection initializes regional values; manual editing switches the preset state to Custom / Manual.
- Head SVG remains aligned to the common face coordinate system.

### Still requires artist acceptance
- Compare the regional controls and contour response against the intended illustration aesthetic.
- Review the balance between the forehead, cheekbone, jaw and chin at multiple combinations.
- Import head.svg into the target illustration application and inspect its editability.

## M1.0 — Constraint-aware Face Layout

**Status:** Implemented; artist review remains open.

### Implemented
- Eye line, brow offset, eye centre span, eye-to-nose and nose-to-mouth stored as relationships.
- Derived eye pair remains symmetric in the front view.
- Nose and mouth positions derive from adjacent landmark distances.
- Head width, eye span, eye component size and eye-spacing multiplier remain separate values.
- Normalization clamps values and constrains vertical relationships to the available head height.
- Face Layout workspace exposes live preview, numerical readouts and reset.
- Geometry validation reports eye symmetry, eye bounds, mouth bounds, face fit and landmark order.

### Acceptance checks
- Moving the eye line moves the pair together.
- Changing eye span moves both eyes equally in opposite directions.
- Changing eye component width does not change the centre span.
- Changing the eye-to-nose distance moves the nose and downstream mouth landmark.
- Changing nose-to-mouth distance moves only the mouth landmark.
- A shorter head cannot accept landmark settings that push the mouth beyond its chin boundary.
- Older character files load with default relationships when the layout object is missing.

### Still requires artist acceptance
- Review the current eye size and inter-eye gap against the intended anime drawing language.
- Test the layout with wide, narrow, short and tall head combinations.
- Inspect the overall face at both construction scale and small character-preview scale.

## Future stages

| Milestone | Scope | Depends on |
|---|---|---|
| M1.2 | Visual nose variants and six visual mouth shapes | M1.0; preserve AdjustableMouth phoneme bank |
| M1.3 | Coordinated expressions and six-axis stylization profiles | M1.1 + M1.2 |
| M1.5 | Complete independent production layers, marks and registration | M1.1–M1.4 |

## Release gate

Do not mark artist review or target-application import validation complete based on automated tests. Automated validation proves the code's declared relationships and SVG output; it cannot certify that the proportions are visually right for the intended character language.


## Visual refinement — Balanced baseline (1.0.2)

**Status:** Implemented in code; artist acceptance remains open.

- [x] Replace the prior low cranium break and heavy lower-face default with a higher upper cranium and gradual cheek-to-jaw contour.
- [x] Use moderate cheek width and a moderately wide, rounded chin.
- [x] Reduce ear protrusion; attach a shorter, slightly tapered neck beneath the chin.
- [x] Lighten outer contour and internal anatomy lines.
- [x] Center the default point nose and reduce its scale.
- [x] Add a face-only upper-lid opacity control while keeping standalone AdjustableEye source presentation unchanged.
- [x] Expose the upper-lid opacity control in Construct for quick visual balancing.
- [x] Refine cheek width, jaw taper and chin roundness in response to the next user review.
- [x] Migrate untouched schema 2.4 Standard heads to Balanced while retaining customized regional values.
- [ ] Artist acceptance against the intended character aesthetic and review with multiple androgynous character designs.


## M1.1 — Eyebrows and Eye Presentation

**Status:** Implemented in code; artist acceptance remains open.

### Implemented
- Independent eyebrow pair stored under `face.brows`.
- Four profile families: Straight, Soft, Arched and Angled.
- Independent width, thickness, curve, angle, fine vertical offset and opacity controls.
- Four assembled-face eye presentation profiles: Soft, Open, Narrow and Focused.
- Face-level upper-lid opacity remains separate from AdjustableEye source component geometry.
- `brows.svg` exports as a transparent layer aligned to the common face viewBox.
- Schema 2.5 definitions migrate to 2.6 with default brow geometry and Soft eye presentation.
- Standalone Eye Lab and Mouth Lab continue to use their source component coordinate systems and behavior.

### Acceptance checks
- Brow style changes only brow path geometry.
- Brow controls serialize and survive JSON export/import.
- Brow layer exports without head, eyes, nose or mouth geometry.
- Face-eye profiles change assembled feature bounds without changing standalone Eye Lab rendering.
- Original AdjustableEye viewBoxes and component paths remain source-faithful.
- Brow pair follows the shared brow landmark and remains bilaterally positioned.

### Still requires artist acceptance
- Review default brow spacing, thickness and opacity across several head/eye combinations.
- Review the four face-eye profiles against the intended androgynous character language.
- Decide whether inner/outer eye-corner and lash controls are needed before M1.2.

## M1.4 — Multi-angle Head Surface Projection

**Status:** Implemented in code; visual artist acceptance remains open.

### Implemented
- Added persistent `face.view` orientation: yaw, pitch and roll, independent from head proportions and facial feature design.
- Added a shared artist-directed 2.5D ellipsoid/wedge surface derived from the existing continuous head contour.
- Projected the head silhouette from depth cross-sections for three-quarter and profile views.
- Attached ears to the lateral head surface and gated far-side visibility.
- Projected eye, brow, nose and mouth feature frames through the same surface transform.
- Added a nose depth offset and a profile bridge-to-tip contour.
- Projected centreline and horizontal landmark guides around the head.
- Added Head Lab orientation controls and reset-to-front.
- Kept zero-angle front rendering as the reference view.
- Kept AdjustableEye and AdjustableMouth source paths and local viewBoxes unchanged.
- Updated aligned SVG exports to use the saved view orientation.
- Schema 2.6 definitions migrate to schema 2.7 with a default front view.

### Automated acceptance checks
- Zero-angle surface mapping preserves the canonical front landmark coordinates.
- The near/far eye and ear visibility changes with yaw.
- Three-quarter feature matrices are finite and differ from front-view matrices.
- Profile projection derives a side silhouette from cross-sectional depth.
- Pitch and roll affect projected positions without rewriting stored head geometry.
- Rendering keeps the shared contour, eye, mouth and nose in the same normalized face coordinate system.

### Still requires artist acceptance
- Review front, 25°/45° three-quarter, and 85°/90° profile results across broad, narrow, soft and angular head shapes.
- Review the nose bridge/tip and ear attachment in profile.
- Check perceived depth and foreshortening against the intended Japanese anime/manga construction language.
- Inspect aligned layers in the target illustration application; confirm the current turn can be continued in external illustration workflows.

The current surface is an illustration-oriented 2.5D projection model, not a full anatomical head mesh. Its purpose is coherent view-dependent construction while preserving independent, gender-neutral design controls.


## Visual Reading & Presentation Review (1.3.0)

**Status:** Implemented as an inspection layer; artist acceptance remains open.

### Implemented
- Added a five-view comparison: front, left/right three-quarter and left/right profile, all derived from the same character definition.
- Added head-only and assembled-face comparison to distinguish silhouette from feature arrangement.
- Added non-destructive grayscale inspection.
- Added an ephemeral review worksheet separating intended visual qualities, observed visual reading, dominant cues and what cannot be inferred from appearance.
- Added a face-level eye-tilt control alongside independent eye width, height, spacing and lid-weight controls.
- Kept review notes out of character JSON and package exports.
- Kept identity outside face geometry and preserved the standalone AdjustableEye source instrument.

### Acceptance checks
- Review view switching does not mutate saved face.view or head/feature geometry.
- All five comparison cells render one character definition with view-only yaw changes.
- Grayscale changes preview presentation only; export data and source palettes remain unchanged.
- Eye tilt is clamped to −18°–18° and applies to the assembled face layer.
- Review worksheet values do not appear in JSON exports or saved character definitions.

### Still requires artist acceptance
- Review each head profile at small, medium and large drawing scales.
- Compare silhouette and face-only readings with actual character references.
- Conduct a full-character review including body silhouette, clothing, pose, gesture, props and narrative context.
- Test interpretation across intended cultural and media contexts without treating readings as identity evidence.

This layer applies THE UNFIXED distinction between self-definition, presentation, social reading, narrative framing and context. It does not turn those dimensions into appearance presets.
