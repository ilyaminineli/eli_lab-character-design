# Active architecture — Facial Design & Performance System

The active product direction is the model-independent 2D facial system documented in [FACIAL_PERFORMANCE_SYSTEM.md](FACIAL_PERFORMANCE_SYSTEM.md). Face construction, expressions, speech articulation and reusable sticker/SVG/sprite output are the core. 3D models are optional sources for static reference plates; the old runtime face-attachment plan is superseded.

The legacy M1.6 body and M1.7 pose systems are retained only for compatibility. Do not extend them as a parallel character authoring workflow.

## Active F-series milestones

- [x] **F1 start:** face workspace is the default; optional 3D viewer retained; five local head-angle plates and matching feature overlays with independent per-view calibration are available.
- [x] **F6 foundation:** editable SVG layers and transparent sticker PNG export are available.
- [ ] Complete transferable reference plate sets with bundled image assets and reusable calibration profiles.
- [ ] Normalize facial feature anchors and pivots.
- [ ] Build coordinated emotion presets independent from viseme states.
- [ ] Build timed viseme events, coarticulation and lip-sync preview.
- [ ] Add facial performance timeline and deterministic sequence export.
- [ ] Add sprite atlas packaging and Blender adapter.

# Development Roadmap — Character Design Studio

## Completed foundation

- [x] Define the normalized `u` coordinate frame and shared face-layer viewBox.
- [x] Port source AdjustableEye and AdjustableMouth geometry and interaction models.
- [x] Keep source component local coordinates separate from face placement.
- [x] Build the front-facing head + feature assembly and browser-local library.
- [x] Preserve older face definitions through normalization.

## M1.4 / M1.5 — AdjustableHead visual SVG integration (**implemented in 1.6.0 / schema 3.0.0**)

- [x] Port the source HeadRig Catmull–Rom ring outline into the studio geometry model.
- [x] Use the same rings for the visible silhouette, feature surface projection, width sampling and visibility checks.
- [x] Port the source radial skin gradient, clipped midface/jaw/temple planes, underjaw mass, organic ears and contour linework.
- [x] Port source prototype-eye SVG geometry plus the default source nose and resting-mouth marks into assembled face output.
- [x] Keep AdjustableEye and AdjustableMouth standalone instruments source-faithful.
- [x] Migrate untouched schema 2.x layout and lash defaults to the source reference values while preserving authored values.
- [ ] Artist review of front, three-quarter and profile visual output at working and thumbnail scale.
- [ ] Validate SVG editability and layer order in the target illustration application.

**Current limit:** the port is an illustration-oriented SVG/2.5D surface, not a true 3D head mesh.

## M0.9 — Parametric Head Construction (**implemented in 1.0.2**)

- [x] Replace the four hard-coded outline choices with a continuous contour driven by head-region parameters.
- [x] Add an intermediate chin-shoulder station and broaden the lower chin arc to avoid a pointed terminal convergence (AdjustableHead adaptation; shared front/projected contour).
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
- [x] Preserve the eli_lab reference-sheet landmark values as the default construction grid.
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
- [x] Add independent face-level eye tilt to existing width/height/spacing controls.
- [x] Keep named eye presentation profiles as backward-compatible starting combinations, not identity labels.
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

## M1.4 — Multi-angle Head Surface Projection (**implemented in 1.2.0 / schema 2.7.0**)

- [x] Store yaw, pitch and roll independently under `face.view`.
- [x] Preserve the existing zero-angle front construction as the reference view.
- [x] Derive an illustration-oriented 2.5D ellipsoid/wedge surface from the same continuous head contour.
- [x] Generate a view-dependent outer contour from head-depth cross-sections.
- [x] Project eyes, brows, nose and mouth through the shared surface transform.
- [x] Attach ears to the lateral surface and cull far-side ears/eyes by transformed surface visibility.
- [x] Wrap centreline and landmark guides around the head in turned views.
- [x] Add direct FRONT, ¾ LEFT, ¾ RIGHT, PROFILE LEFT and PROFILE RIGHT view presets in Head Lab.
- [x] Keep view orientation independent from head geometry and gender presentation.
- [x] Preserve AdjustableEye and AdjustableMouth source-local paths and viewBoxes.
- [x] Export aligned face layers in the saved view orientation.
- [x] Test front identity, three-quarter foreshortening, profile silhouette, far-side occlusion and pitch/roll.
- [ ] Artist review across broad, narrow, angular and soft head shapes.
- [ ] Validate profile nose/ear construction and aligned layer editing in the target illustration application.

The current head surface is an artist-directed 2.5D projection model, not a full anatomical mesh or perspective-calibrated 3D character rig.

## Visual Reading & Presentation Review (implemented in 1.3.0)

- [x] Compare the same character in front, left/right three-quarter and left/right profile.
- [x] Compare head-only silhouette against the assembled face.
- [x] Add non-destructive grayscale inspection.
- [x] Add an ephemeral worksheet separating intended design, observed reading, dominant cues and interpretation limits.
- [x] Keep review notes outside character JSON and exports.
- [x] Keep identity and inferred social categories outside geometry.
- [ ] Review complete characters in body, clothing, gesture, props, voice and narrative context.

## M1.5 — Production Layering

- [ ] Complete head, eye, eyebrow, nose, visual-mouth and mark layers.
- [ ] Add registration marks and independent left/right eye exports.
- [ ] Validate imports and alignment in the target illustration application.

## M1.6 — Whole-Character Body Architecture & Silhouette (**retired for new characters; historical implementation**)

- [x] Add a top-level body geometry object independent from face geometry.
- [x] Expose separate continuous parameters for shoulders, thorax, waist, pelvis, arms, hands, thighs, calves, ankles and feet.
- [x] Express widths and vertical segments as head-relative drawing units, not universal anatomical standards.
- [x] Derive torso and limb landmarks from the stored body parameters.
- [x] Compose a connected front-reference figure beneath the existing head and neck.
- [x] Add a body-only SVG layer and full-character SVG/package output.
- [x] Add a flat-black silhouette preview and optional body construction guides.
- [x] Migrate older character definitions by supplying body defaults without rewriting face/head geometry.
- [x] Keep body, face, clothing, hair/accessories, pose, camera and identity as separate systems.
- [ ] Artist acceptance of regional body proportions, neck/shoulder attachment and silhouette language.
- [ ] Review the same parameter set at thumbnail, working and presentation scales.
- [ ] Validate body-only and assembled character layers in the target illustration application.
- [ ] Add pose and support-foot/centre-of-mass validation as a later, separate system.
- [ ] Add three-quarter/profile body projection only after a coherent body depth model exists.

**Current limit:** M1.6 is a symmetric front-reference body, not an articulated rig or a complete anatomical 3D model. The full-character renderer uses a cloned front-facing head view and does not alter the saved head orientation.

## M1.7 — Pose, Articulation & Balance (**retired for new characters; historical implementation**)

- [x] Add a top-level pose object independent from body proportions and face geometry.
- [x] Store torso lean, separate ribcage/pelvis tilt and independent left/right shoulder, elbow, hip, knee and ankle rotations.
- [x] Add standing, asymmetric, walking-study and expressive arrangements using the same body parameters.
- [x] Derive articulated limb endpoints from existing body segment dimensions.
- [x] Apply a shared trunk transform to the upper section and head; articulate lower limbs from the pelvis.
- [x] Keep selected pose in character JSON and render it in character.svg and body.svg.
- [x] Add a front-view projected centre/support-interval diagnostic with explicit limitations.
- [x] Migrate pre-2.9 definitions to Standing without rewriting body or face values.
- [ ] Artist acceptance of joint attachments, segment overlap, silhouette continuity and gesture readability.
- [x] Exercise all four arrangements across four contrasting body-proportion studies (M1.7.1 front-view review).
- [ ] Validate editable segment layers in the target illustration application.
- [ ] Add depth-aware support contacts, 3D body projection and inverse kinematics only as later systems.

**Current limit:** M1.7 is a static front-view 2D articulation layer. Its support diagnostic uses graphic mass proxies and a horizontal support interval; it is not a physical centre-of-mass solver or dynamic gait model.

## M1.7.1 — Gesture Continuity & Joint Attachment Review (**legacy review record; no longer an M3 entry gate**)

- [x] Review Standing, Asymmetric, Walking Study and Expressive against narrow/long, wide/short, wide/long and narrow/short body proportions.
- [x] Correct preset joint angles that inverted paired arm or leg centre-line order.
- [x] Add fill-only shoulder, elbow, wrist, knee and ankle attachment patches to mask doubled segment end-cap strokes.
- [x] Keep hands within their arm layers and feet within their corresponding leg layers.
- [x] Draw the selected support leg behind the swing leg, with a stable front-view fallback for Both/None.
- [x] Expose front-projected left/right centre-line order and minimum separation as SVG metadata.
- [x] Preserve custom crossings; report them rather than rewriting artist-authored joint values.
- [ ] Artist visual acceptance in the target illustration application, including thumbnail-scale silhouette review.

**Current limit:** this is a front-view overlap convention and centre-line order check. It does not solve all thick-contour intersections, infer depth for custom crossings, or provide 3D occlusion.

## M2 — Rig, Hair, Accessories & Clothing

### M2.0 — Presentation schema foundation (**implemented in 1.7.0 / schema 3.1.0**)

- [x] Add independent hair, accessory and clothing records.
- [x] Add rig-inspector state and stable attachment socket identifiers.
- [x] Integrate normalized presentation data into character definitions.
- [x] Migrate schema 3.0 files without changing existing appearance or geometry.
- [x] Verify JSON round trips and clamped accessory values.
- [ ] Artist visual review remains separate from automated schema acceptance.

### M2.1 — Attachment socket inspector

- [x] Derive socket positions from current body and pose landmarks.
- [x] Render optional labeled markers without changing production artwork.
- [ ] Artist review of head, torso, wrist and hip attachment placement.

### M2.2 — Hair construction (**implemented in 1.8.0; artist review open**)

- [x] Add editable hairstyle and fringe presets.
- [x] Build independent rear mass, side locks, crown and fringe layers from AdjustableHead rings.
- [x] Add Hair Lab controls, visibility, palette and adjustable construction dimensions.
- [x] Include aligned hair.svg in standalone export and character packages.
- [ ] Artist visual review across head proportions and head orientations.
- [ ] Add freeform path editing and sanitized custom geometry import.

### M2.3 — Accessory laboratory (**implemented in 1.9.0; artist review open**)

- [x] Add glasses, earrings, headwear, neckwear and handheld props with stable socket attachment.
- [x] Add family-specific construction variants and multiple independently editable instances.
- [x] Add socket, transform, visibility, palette and accessory stack-order controls.
- [x] Include each accessory as an aligned SVG layer in individual export and character packages.
- [ ] Artist review of alignment, style, overlap and prop orientation.
- [ ] Add freeform path editing and depth-aware occlusion after primitive acceptance.

### M2.4 — Clothing construction (**implemented in 1.10.0; artist fit review open**)

- [x] Add upper/lower/one-piece/outerwear/footwear construction families and typed variants.
- [x] Derive garment silhouettes from unchanged body metrics and current pose landmarks.
- [x] Add six deterministic occlusion stages: back, lower, torso, sleeves, footwear and front.
- [x] Add multi-item Clothing Lab, local transforms, attachment references, palettes, visibility and occlusion toggles.
- [x] Add assembled, body-only and garment-only previews plus aligned individual SVG/package layers.
- [ ] Artist review of silhouette, joint fit, hem overlap and target-application rendering.
- [ ] Depth-aware body/garment interleaving and freeform garment paths remain future refinements.

### M2.5 — Assembly & interchange

- [ ] Export aligned production layers and verify deterministic package round trips.

## Release principle

A milestone is complete when its parameters are stored, rendering is deterministic, constraints validate, migration is tested and exports remain aligned. Code completion does not substitute for visual acceptance by the artist or validation in the target illustration application.

## M1.7.1 — Visual and Temporal Acceptance (**review workspace implemented; artist sign-off pending**)

- [x] Add a Pose Sequence Review workspace inside the existing Character Design Studio.
- [x] Add two manually authored six-configuration studies: reach/return and step/support transfer.
- [x] Render every configuration through the current whole-character renderer using the selected character's actual body proportions.
- [x] Add keyframe selection, discrete frame scrubbing, silhouette-only display and construction guides.
- [x] Keep sequence poses temporary; selecting a frame must not modify the saved character pose or schema.
- [x] Add a manual worksheet for silhouette, joint attachment, overlap/occlusion, gesture, support/contact and temporal continuity.
- [x] Store review records separately from character definitions and exports.
- [x] Require all six criteria to pass and target-application inspection to be confirmed before artist sign-off can be recorded.
- [ ] Inspect every frame at thumbnail and working scale.
- [ ] Inspect body.svg and character.svg in the target illustration application.
- [ ] Resolve visual defects, then record artist acceptance.

**M1.8 status:** superseded by M3. The former 2D body/pose progression is retired for new characters; M1.7.1 artist sign-off is not an entry gate for the 3D-source workflow. M3 now governs model import, body animation and 2D facial-emotion attachment.

## M0.9 — Parametric Head Construction (**implemented in 1.0.2**)

- [x] Replace the four hard-coded outline choices with a continuous contour driven by head-region parameters.
- [x] Add an intermediate chin-shoulder station and broaden the lower chin arc to avoid a pointed terminal convergence (AdjustableHead adaptation; shared front/projected contour).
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
- [x] Preserve the eli_lab reference-sheet landmark values as the default construction grid.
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
- [x] Add independent face-level eye tilt to existing width/height/spacing controls.
- [x] Keep named eye presentation profiles as backward-compatible starting combinations, not identity labels.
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

## M1.4 — Multi-angle Head Surface Projection (**implemented in 1.2.0 / schema 2.7.0**)

- [x] Store yaw, pitch and roll independently under `face.view`.
- [x] Preserve the existing zero-angle front construction as the reference view.
- [x] Derive an illustration-oriented 2.5D ellipsoid/wedge surface from the same continuous head contour.
- [x] Generate a view-dependent outer contour from head-depth cross-sections.
- [x] Project eyes, brows, nose and mouth through the shared surface transform.
- [x] Attach ears to the lateral surface and cull far-side ears/eyes by transformed surface visibility.
- [x] Wrap centreline and landmark guides around the head in turned views.
- [x] Add direct FRONT, ¾ LEFT, ¾ RIGHT, PROFILE LEFT and PROFILE RIGHT view presets in Head Lab.
- [x] Keep view orientation independent from head geometry and gender presentation.
- [x] Preserve AdjustableEye and AdjustableMouth source-local paths and viewBoxes.
- [x] Export aligned face layers in the saved view orientation.
- [x] Test front identity, three-quarter foreshortening, profile silhouette, far-side occlusion and pitch/roll.
- [ ] Artist review across broad, narrow, angular and soft head shapes.
- [ ] Validate profile nose/ear construction and aligned layer editing in the target illustration application.

The current head surface is an artist-directed 2.5D projection model, not a full anatomical mesh or perspective-calibrated 3D character rig.

## Visual Reading & Presentation Review (implemented in 1.3.0)

- [x] Compare the same character in front, left/right three-quarter and left/right profile.
- [x] Compare head-only silhouette against the assembled face.
- [x] Add non-destructive grayscale inspection.
- [x] Add an ephemeral worksheet separating intended design, observed reading, dominant cues and interpretation limits.
- [x] Keep review notes outside character JSON and exports.
- [x] Keep identity and inferred social categories outside geometry.
- [ ] Review complete characters in body, clothing, gesture, props, voice and narrative context.

## M1.5 — Production Layering

- [ ] Complete head, eye, eyebrow, nose, visual-mouth and mark layers.
- [ ] Add registration marks and independent left/right eye exports.
- [ ] Validate imports and alignment in the target illustration application.

## M1.6 — Whole-Character Body Architecture & Silhouette (**implemented in 1.4.0 / schema 2.8.0**)

- [x] Add a top-level body geometry object independent from face geometry.
- [x] Expose separate continuous parameters for shoulders, thorax, waist, pelvis, arms, hands, thighs, calves, ankles and feet.
- [x] Express widths and vertical segments as head-relative drawing units, not universal anatomical standards.
- [x] Derive torso and limb landmarks from the stored body parameters.
- [x] Compose a connected front-reference figure beneath the existing head and neck.
- [x] Add a body-only SVG layer and full-character SVG/package output.
- [x] Add a flat-black silhouette preview and optional body construction guides.
- [x] Migrate older character definitions by supplying body defaults without rewriting face/head geometry.
- [x] Keep body, face, clothing, hair/accessories, pose, camera and identity as separate systems.
- [ ] Artist acceptance of regional body proportions, neck/shoulder attachment and silhouette language.
- [ ] Review the same parameter set at thumbnail, working and presentation scales.
- [ ] Validate body-only and assembled character layers in the target illustration application.
- [ ] Add pose and support-foot/centre-of-mass validation as a later, separate system.
- [ ] Add three-quarter/profile body projection only after a coherent body depth model exists.

**Current limit:** M1.6 is a symmetric front-reference body, not an articulated rig or a complete anatomical 3D model. The full-character renderer uses a cloned front-facing head view and does not alter the saved head orientation.

## M1.7 — Pose, Articulation & Balance (**implemented in 1.5.0 / schema 2.9.0**)

- [x] Add a top-level pose object independent from body proportions and face geometry.
- [x] Store torso lean, separate ribcage/pelvis tilt and independent left/right shoulder, elbow, hip, knee and ankle rotations.
- [x] Add standing, asymmetric, walking-study and expressive arrangements using the same body parameters.
- [x] Derive articulated limb endpoints from existing body segment dimensions.
- [x] Apply a shared trunk transform to the upper section and head; articulate lower limbs from the pelvis.
- [x] Keep selected pose in character JSON and render it in character.svg and body.svg.
- [x] Add a front-view projected centre/support-interval diagnostic with explicit limitations.
- [x] Migrate pre-2.9 definitions to Standing without rewriting body or face values.
- [ ] Artist acceptance of joint attachments, segment overlap, silhouette continuity and gesture readability.
- [x] Exercise all four arrangements across four contrasting body-proportion studies (M1.7.1 front-view review).
- [ ] Validate editable segment layers in the target illustration application.
- [ ] Add depth-aware support contacts, 3D body projection and inverse kinematics only as later systems.

**Current limit:** M1.7 is a static front-view 2D articulation layer. Its support diagnostic uses graphic mass proxies and a horizontal support interval; it is not a physical centre-of-mass solver or dynamic gait model.

## M1.7.1 — Gesture Continuity & Joint Attachment Review (**implemented in 1.5.0 / schema 2.9.0**)

- [x] Review Standing, Asymmetric, Walking Study and Expressive against narrow/long, wide/short, wide/long and narrow/short body proportions.
- [x] Correct preset joint angles that inverted paired arm or leg centre-line order.
- [x] Add fill-only shoulder, elbow, wrist, knee and ankle attachment patches to mask doubled segment end-cap strokes.
- [x] Keep hands within their arm layers and feet within their corresponding leg layers.
- [x] Draw the selected support leg behind the swing leg, with a stable front-view fallback for Both/None.
- [x] Expose front-projected left/right centre-line order and minimum separation as SVG metadata.
- [x] Preserve custom crossings; report them rather than rewriting artist-authored joint values.
- [ ] Artist visual acceptance in the target illustration application, including thumbnail-scale silhouette review.

**Current limit:** this is a front-view overlap convention and centre-line order check. It does not solve all thick-contour intersections, infer depth for custom crossings, or provide 3D occlusion.

## M2 — Rig, Hair, Accessories & Clothing

### M2.0 — Presentation schema foundation (**implemented in 1.7.0 / schema 3.1.0**)

- [x] Add independent hair, accessory and clothing records.
- [x] Add rig-inspector state and stable attachment socket identifiers.
- [x] Integrate normalized presentation data into character definitions.
- [x] Migrate schema 3.0 files without changing existing appearance or geometry.
- [x] Verify JSON round trips and clamped accessory values.
- [ ] Artist visual review remains separate from automated schema acceptance.

### M2.1 — Attachment socket inspector

- [x] Derive socket positions from current body and pose landmarks.
- [x] Render optional labeled markers without changing production artwork.
- [ ] Artist review of head, torso, wrist and hip attachment placement.

### M2.2 — Hair construction (**implemented in 1.8.0; artist review open**)

- [x] Add editable hairstyle and fringe presets.
- [x] Build independent rear mass, side locks, crown and fringe layers from AdjustableHead rings.
- [x] Add Hair Lab controls, visibility, palette and adjustable construction dimensions.
- [x] Include aligned hair.svg in standalone export and character packages.
- [ ] Artist visual review across head proportions and head orientations.
- [ ] Add freeform path editing and sanitized custom geometry import.

### M2.3 — Accessory laboratory (**implemented in 1.9.0; artist review open**)

- [x] Add glasses, earrings, headwear, neckwear and handheld props with stable socket attachment.
- [x] Add family-specific construction variants and multiple independently editable instances.
- [x] Add socket, transform, visibility, palette and accessory stack-order controls.
- [x] Include each accessory as an aligned SVG layer in individual export and character packages.
- [ ] Artist review of alignment, style, overlap and prop orientation.
- [ ] Add freeform path editing and depth-aware occlusion after primitive acceptance.

### M2.4 — Clothing construction (**implemented in 1.10.0; artist fit review open**)

- [x] Add upper/lower/one-piece/outerwear/footwear construction families and typed variants.
- [x] Derive garment silhouettes from unchanged body metrics and current pose landmarks.
- [x] Add six deterministic occlusion stages: back, lower, torso, sleeves, footwear and front.
- [x] Add multi-item Clothing Lab, local transforms, attachment references, palettes, visibility and occlusion toggles.
- [x] Add assembled, body-only and garment-only previews plus aligned individual SVG/package layers.
- [ ] Artist review of silhouette, joint fit, hem overlap and target-application rendering.
- [ ] Depth-aware body/garment interleaving and freeform garment paths remain future refinements.

### M2.5 — Assembly & interchange

- [ ] Export aligned production layers and verify deterministic package round trips.

## Release principle

A milestone is complete when its parameters are stored, rendering is deterministic, constraints validate, migration is tested and exports remain aligned. Code completion does not substitute for visual acceptance by the artist or validation in the target illustration application.

## M1.7.1 — Visual and Temporal Acceptance (**review workspace implemented; artist sign-off pending**)

- [x] Add a Pose Sequence Review workspace inside the existing Character Design Studio.
- [x] Add two manually authored six-configuration studies: reach/return and step/support transfer.
- [x] Render every configuration through the current whole-character renderer using the selected character's actual body proportions.
- [x] Add keyframe selection, discrete frame scrubbing, silhouette-only display and construction guides.
- [x] Keep sequence poses temporary; selecting a frame must not modify the saved character pose or schema.
- [x] Add a manual worksheet for silhouette, joint attachment, overlap/occlusion, gesture, support/contact and temporal continuity.
- [x] Store review records separately from character definitions and exports.
- [x] Require all six criteria to pass and target-application inspection to be confirmed before artist sign-off can be recorded.
- [ ] Inspect every frame at thumbnail and working scale.
- [ ] Inspect body.svg and character.svg in the target illustration application.
- [ ] Resolve visual defects, then record artist acceptance.

**M1.8 gate:** postponed and blocked until M1.7.1 artist sign-off is recorded. No new rig controls, IK, depth model, dynamic gait or deformation system should be added before this gate closes.
