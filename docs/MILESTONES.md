# Milestone Acceptance Record — Character Design Studio

## Current architecture supersession

**Active direction:** M3 — rigged 3D character source with 2D facial emotions. See [M3_3D_SOURCE_WORKFLOW.md](M3_3D_SOURCE_WORKFLOW.md).

M1.6 (2D body construction), M1.7 (2D pose/articulation) and M1.7.1 (2D gesture review) are historical implementation records. They are retired from the active workflow for new characters. Their artist-acceptance checklists must not block M3. The 3D rig and animation clips now provide whole-character anatomy and movement.

The existing 2D facial components and emotion artwork remain active and are to be composited onto the 3D head. Existing character files may retain their old body/pose data for compatibility during migration; no new functionality should be added to those systems.

---

# Milestone Acceptance Record — Character Design Studio 1.6

**Current schema:** 3.0.0  
**Current implementation:** 1.6.0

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

| Milestone | Scope                                                          | Depends on                                  |
| --------- | -------------------------------------------------------------- | ------------------------------------------- |
| M1.2      | Visual nose variants and six visual mouth shapes               | M1.0; preserve AdjustableMouth phoneme bank |
| M1.3      | Coordinated expressions and six-axis stylization profiles      | M1.1 + M1.2                                 |
| M1.5      | Complete independent production layers, marks and registration | M1.1–M1.4                                   |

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

## M1.6 — Whole-Character Body Architecture & Silhouette

**Status:** Implemented as a front-reference construction layer; artist acceptance remains open.

### Implemented

- Added a top-level body object, independent from face geometry, with schema 2.8 migration defaults.
- Added continuous regional parameters for shoulder girdle, thorax, waist, pelvis, arms, hands, thighs, calves, ankles and feet.
- Used head-relative drawing units for widths and vertical segment lengths; these are not human norms.
- Derived shoulder, ribcage, waist, pelvis, knee, ankle and foot landmarks from editable parameters.
- Added a connected front-view body with semantic SVG layers beneath the existing head and neck.
- Added a Body Lab with independent sliders, construction landmarks, figure-height readout and a flat silhouette preview.
- Added body.svg and character.svg exports and included both in the portable character package.
- Kept clothing, hair/accessories, pose, camera and identity separate from body geometry.

### Automated acceptance checks

- Missing body data in older definitions normalizes to the current body defaults.
- Each body value is clamped independently to its own documented bounds.
- Changing one body parameter does not rewrite neighbouring body fields or any face field.
- Derived body landmarks are finite and preserve lower-body segment order.
- The full-character renderer paints the body beneath the existing head.
- Body-only SVG contains body regions without head or facial layers.
- Full-character export uses a cloned front-facing head view and does not mutate the saved face.view.

### Current limitations

- Symmetric front-reference only; no pose rig, asymmetric stance or body yaw/pitch/roll.
- No joint range-of-motion, centre-of-mass, support-foot or balance calculations.
- No perspective or body depth model.
- Clothing, hair, accessories, expression/acting and camera remain separate future layers.
- Hands, feet and limb surfaces are simplified stylized masses, not detailed anatomy.

### Still requires artist acceptance

- Review proportions at thumbnail, working and presentation scales.
- Test a broad range of independently mixed body dimensions, not two bundled body templates.
- Review neck-to-torso and arm attachment at the silhouette boundary.
- Inspect body.svg and character.svg in the target illustration application.
- Evaluate body-only, garment-only, pose-only and camera-only silhouette conditions once those independent layers are implemented.

The implementation boundary follows THE UNFIXED distinction between body architecture, clothing, pose, camera and social interpretation. A parameterized body is not automatically inclusive; the range must remain coherent, the controls must not carry binary stereotypes, and the result still requires artist review.

## M1.7 — Pose, Articulation & Balance

**Status:** Implemented as a static front-view 2D articulation layer; artist acceptance remains open.

### Implemented

- Added a root-level `pose` object independent from body proportions and face geometry.
- Added torso lean, ribcage/pelvis tilt and separate left/right shoulder, elbow, hip, knee and ankle rotations.
- Added standing, asymmetric, walking-study and expressive arrangements; presets initialize the same controls rather than selecting different body types.
- Rebuilt limb rendering as joint-connected segments whose lengths and widths remain sourced from M1.6 body parameters.
- Applied shared upper-body orientation to head and trunk; lower limbs articulate from pelvis.
- Added joint landmarks, support-foot selection and projected centre/support interval diagnostic.
- Kept pose in JSON and applied it to character.svg and body.svg exports.
- Migrated missing pose data to Standing without rewriting existing body/head/face values.

### Automated acceptance checks

- Joint controls clamp independently and leave all body parameters unchanged.
- Presets create different endpoints from the same body definition.
- Head and upper-body transform remains shared.
- Rendering does not mutate source body, pose or saved head view.
- Derived joint coordinates and support diagnostics remain finite.
- Support result is explicitly labelled a front-view projection.

### Current limitations

- Front-view 2D only; no depth axis, perspective, body yaw/pitch or 3D rig.
- No inverse kinematics, collision handling, floor-contact solver, detailed foot roll, fingers, animation timeline or continuous gait cycle.
- Centre/support calculation uses graphic mass proxies and a horizontal interval only.

### Still requires artist acceptance

- Review silhouette continuity at shoulder, elbow, wrist, hip, knee and ankle joints.
- Test four arrangements against varied independent body dimensions.
- Review gesture readability and walking as an illustration study, not gait simulation.
- Inspect SVG segment editability and layer order in the target illustration application.

## M1.7.1 — Gesture Continuity & Joint Attachment Review

- Rechecked all four M1.7 arrangements across four contrasting body-proportion combinations: narrow/long, wide/short, wide/long and narrow/short.
- Corrected the preset joint values that caused left/right arms or legs to reverse their projected centre-line order under narrow spacing and long-limb proportions.
- Added subtle fill-only joint attachment patches at shoulders, elbows, wrists, knees and ankles. They hide doubled endpoint strokes without introducing outlined mechanical joints.
- Grouped each hand with its arm and each foot with its leg so limb depth ordering remains coherent.
- Used the selected support side to place the support leg behind the swing leg; retained a stable left-back/right-front fallback when both or neither foot is selected.
- Added front-projected centre-line separation diagnostics to derived pose validation and SVG metadata. Deliberate custom crossings are preserved and reported, not automatically corrected.
- Added automated coverage for four arrangements × four contrasting body studies, attachment-layer presence, support-dependent leg ordering and custom crossing reporting.
- Kept schema 3.0.0 and body/face/pose independence unchanged.

**Remaining acceptance:** visual review in the target illustration application. Automated centre-line ordering is not a substitute for inspecting contour quality, especially in deliberately crossed or unusually overlapping custom poses.

## M1.7.1 — Visual and Temporal Acceptance Workspace

### Implemented

- Added a dedicated Pose Review navigation view in the existing Character Design Studio.
- Added two six-frame, manually authored front-projection studies: Reach and Return; Step and Support Transfer.
- Each frame is derived from the current character definition and body proportions, then rendered by the existing whole-character renderer.
- Added keyframe thumbnails, discrete frame scrubbing, selected-frame inspection, silhouette-only preview and optional joint/support guides.
- Kept sequence configurations outside the character schema. Changing review frames does not write to the saved pose, body or face.
- Added a six-part manual acceptance worksheet: silhouette and negative space; joint attachment; limb overlap and occlusion; gesture readability; support/contact readability; temporal continuity.
- Added local per-character review records, target-application inspection confirmation, printable acceptance sheet and gated artist sign-off.
- Automated tests validate all 12 authored configurations across four contrasting body-proportion studies and confirm finite derived geometry.

### Acceptance still required

- Inspect every configuration at thumbnail and working scale.
- Compare start, intermediate and recovery silhouettes in sequence, not only as isolated cards.
- Inspect joint attachment, occlusion and support/contact readability in the target illustration application.
- Confirm the same body proportions remain coherent throughout both action studies.
- Record observations and corrections; all six criteria must pass before the artist sign-off control becomes available.
- Record artist sign-off only after target-application inspection.

**Status:** review workflow implemented; milestone remains OPEN pending manual visual acceptance. Passing tests or marking worksheet fields does not establish visual correctness on its own.

**M1.8 is postponed and blocked until M1.7.1 is artist-accepted.** No further rig complexity should be implemented before this exit gate is complete.

## M1.4 / M1.5 — AdjustableHead visual SVG integration

**Status:** Implemented; artist visual acceptance remains open.

- Ported the source ring-derived Catmull–Rom outline and shared multi-angle projection into the existing renderer.
- Ported the source radial gradient, clipped midface/jaw/temple planes, underjaw mass, organic ears and source linework.
- Ported the source prototype eye geometry and default nose/rest-mouth marks into assembled character rendering.
- Preserved the standalone AdjustableEye and AdjustableMouth component editors and their original SVG coordinate contracts.
- Kept the character definition independent from preview SVG output; schema 3.0 changes only the default layout and assembled-eye presentation baselines.
- Automated tests validate SVG structure, source-layer presence, face projection and unchanged body/pose rendering.

**Still required:** artist review of front, three-quarter and profile exports at working and thumbnail scales, followed by inspection in the target illustration application.


## M2.0 — Presentation schema foundation

**Status:** Integrated in 1.7.0 / schema 3.1.0; rendering intentionally not started.

### Implemented
- Added top-level `presentation` records for hair, accessories and clothing.
- Added top-level `rig` inspector state with stable socket visibility settings.
- Integrated normalization and compatibility defaults into the character definition.
- Preserved the existing body, pose and face objects during 3.0.0 → 3.1.0 migration.
- Kept user-authored SVG path strings as bounded data; no direct DOM insertion is performed.
- Added schema migration and JSON round-trip coverage.

### Acceptance boundary
- Presentation data survives normalize → JSON export/import → normalize.
- Schema 3.0 characters load with empty hair, accessory and clothing collections.
- Existing body, pose, head and face data remain unchanged by migration.
- The rig object remains an inspector-state container; it does not introduce new deformation or IK behavior.

### Still required
- M2.1 runtime socket positions must derive from current pose output, including torso and limb articulation.
- Artist review of socket placement and draw order before accessories are rendered.


## M2.1 — Attachment socket inspector

**Status:** Implemented as an optional, non-exported Pose Lab inspection overlay.

### Implemented
- Derived head, neck, shoulder, wrist, waist and hip anchors from `derivePose()` output.
- Ensured body-connected sockets follow the same torso and limb transforms as the rendered figure.
- Added individually hideable socket markers and a selected socket readout in Pose Lab.
- Kept markers out of default previews and production SVG exports.

### Still requires artist review
- Check cranial socket positions against the current head construction at narrow and wide head dimensions.
- Inspect socket overlap and marker legibility at working and thumbnail scales.
- Refine cranial attachment offsets without changing the frozen head contour.


## M2.2 — Hair construction

**Status:** Implemented in Character Design Studio 1.8.0; artist visual acceptance remains open.

### Implemented
- Added editable starting presets: None, Short/Crop, Bob, Long, Twin Tails, Bun and Custom Construction.
- Built independent rear mass, left/right side locks, crown and fringe SVG layers.
- Derived scalp-relative paths from AdjustableHead construction rings; authored head width/height and current head view feed the same source frame.
- Added Hair Lab controls for preset/fringe type, rear and side length, crown volume, fringe depth, palette and visibility.
- Included hair in assembled character rendering and added an aligned standalone `hair.svg` export to the package.
- Extended hair bounds so long styles and buns remain inside the preview viewBox.
- Added geometry, layer-order, visibility, head-independence and export tests.

### Still requires artist review
- Inspect short, bob, long, twin-tail and bun silhouettes against the intended drawing style.
- Check side-lock/ear overlap and fringe placement at working and thumbnail scales.
- Review front, three-quarter and profile exports; refine hair projection and silhouette offsets without changing AdjustableHead geometry.
- Freeform path editing and sanitized custom SVG import remain future work.


## M2.3 — Accessory Laboratory

**Status:** Implemented in Character Design Studio 1.9.0; artist visual acceptance remains open.

### Implemented
- Added an Accessory Lab with multi-item inventory, add/remove, item selection and live whole-character preview.
- Added glasses, earrings, headwear, neckwear and handheld-prop families.
- Added variants: rectangular/round glasses, drop/hoop earrings, cap/beanie headwear, tie/scarf neckwear and wand/phone/book props.
- Added socket reassignment, local X/Y offsets, rotation, independent X/Y scale, visibility, palette and accessory-to-accessory draw order.
- Added stable item IDs and normalized family-specific variants.
- Rendered each item through the existing attachment socket system; accessory records do not modify body, pose, head or face geometry.
- Added individual aligned SVG export and `accessories/` package layers.
- Added tests for all accessory families, variants, normalization, safe primitive generation, multi-instance rendering, visibility, head-only scope and export viewBox alignment.

### Still requires artist review
- Inspect glasses alignment with eye position and three-quarter head projection.
- Check earrings against ear outline and side-lock overlaps.
- Review headwear crown silhouette and neckwear alignment.
- Check handheld prop scale and orientation against posed wrists.
- Refine source-controlled primitives to match the intended line weight and drawing style before adding freeform paths.

**Rendering boundary:** current accessories are rendered above the assembled character. Their `layer` parameter orders items relative to each other; it is not yet a full depth/occlusion system between body, hair, head and accessory layers.


## M2.4 — Clothing Construction

**Status:** Implemented in Character Design Studio 1.10.0; artist visual acceptance remains open.

### Implemented
- Added independent upper garment, lower garment, one-piece outfit, outerwear and footwear families.
- Added variants: tee/shirt/sweater; trousers/shorts/skirt; dress/jumpsuit; coat/jacket; shoes/boots.
- Derived garment shapes from existing body measurements and articulated pose landmarks without changing body, pose or head source data.
- Added six rendering/occlusion groups in deterministic order: back, lower, torso, sleeves, footwear and front.
- Added an editable garment inventory with type-constrained variants, semantic attachment reference, local transform, visibility, item order, palette and per-group occlusion switches.
- Added assembled-character, no-garment body and garment-only preview modes.
- Added individual aligned garment SVG export and `garments/` package output.
- Added tests for construction families, variants, articulated pose response, body immutability, layer order, visibility, occlusion and viewBox alignment.

### Still requires artist review
- Inspect top and outerwear fit around the shoulder and neck construction.
- Check sleeves against bent elbows and crossed-arm poses.
- Review trousers and skirt hems across walking/asymmetric poses.
- Check footwear against foot angle and toe direction.
- Refine outlines, seam details, fabric silhouette and layer overlaps to match the intended character drawing style.

**Rendering boundary:** occlusion is a deterministic 2D stage model. It is not yet depth-aware limb interleaving, per-segment clipping or cloth simulation.
