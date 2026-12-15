# Milestone Acceptance Record — Character Design Studio 1.0

**Current schema:** 2.4.0  
**Current implementation:** 1.0.0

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
| M1.1 | Eyebrow component, four face-eye constructions, lash/corner presentation | M0.9 + M1.0 |
| M1.2 | Visual nose variants and six visual mouth shapes | M1.0; preserve AdjustableMouth phoneme bank |
| M1.3 | Coordinated expressions and six-axis stylization profiles | M1.1 + M1.2 |
| M1.4 | Front/three-quarter/profile view model, curved face surface and far-eye compression | M0.9 + M1.0 |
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
