# Whole-Character Body Architecture

**Implementation:** Character Design Studio 1.5.0  
**Schema:** 2.9.0  
**Stage:** M1.6 — Whole-Character Body Architecture & Silhouette

## Purpose

The body model extends the existing continuous head system into a connected front-view figure. It does not introduce masculine, feminine or neutral body templates. It stores regional proportions as independent parameters so the character can be shaped from their individual construction rather than selected from an identity category.

The design basis follows THE UNFIXED's distinction between body architecture, presentation, social reading and identity. Its body-architecture chapter separates the shoulder girdle, thorax, waist, pelvis, limbs and whole-body pose. Its silhouette chapter additionally separates body mass from garment volume, pose, hairstyle, accessories, camera angle and cropping.

## Coordinate and measurement convention

The body shares the existing character coordinate frame:

- The head origin remains at the crown.
- Positive Y points down; positive X points to character-right.
- Width dimensions use multiples of the authored head width.
- Vertical dimensions use multiples of the authored head height.
- The top of the body begins at the head's neck attachment, derived from the existing head neckWidth and neckLength values.

Head-relative measurements are drawing units for comparing one authored figure. They are not universal human proportions, medical measures or population norms. The derived figure-height-in-heads readout is descriptive, not a target to normalize every character toward.

## Parameter architecture

The canonical body object is stored at the character root as body, separate from face. It contains only editable source parameters. Derived landmarks, projected paths, preview pixels and validation results are not serialized.

### Shoulder girdle

| Field         | Default |     Range | Meaning                                     |
| ------------- | ------: | --------: | ------------------------------------------- |
| shoulderSpan  |    1.36 | 1.00–1.75 | Shoulder span relative to head width        |
| shoulderSlope |      8° |   −4°–24° | Sloped shoulder line                        |
| armSpread     |     .30 |   .08–.62 | Lateral reach used to place elbow and wrist |

### Thorax, waist and pelvis

| Field         | Default |    Range | Meaning                               |
| ------------- | ------: | -------: | ------------------------------------- |
| ribcageWidth  |    1.10 | .78–1.48 | Thorax width relative to head width   |
| ribcageHeight |    1.20 | .82–1.72 | Thorax height relative to head height |
| waistWidth    |     .80 | .52–1.28 | Waist width relative to head width    |
| waistPosition |     .62 |  .36–.84 | Waist position within thorax height   |
| pelvisWidth   |    1.04 | .70–1.42 | Pelvis width relative to head width   |
| pelvisHeight  |     .78 | .52–1.18 | Pelvis height relative to head height |

These values are independent. In particular, waist-to-pelvis width is not a binary switch, and changing one region must not rewrite the neighbouring stored values.

### Arms and hands

| Field          | Default |    Range | Meaning                                |
| -------------- | ------: | -------: | -------------------------------------- |
| upperArmLength |    1.04 | .72–1.42 | Upper-arm segment length               |
| forearmLength  |     .98 | .68–1.38 | Forearm segment length                 |
| upperArmWidth  |     .31 |  .20–.50 | Upper-arm width relative to head width |
| forearmWidth   |     .25 |  .16–.42 | Forearm width relative to head width   |
| handWidth      |     .24 |  .14–.38 | Hand width relative to head width      |
| handLength     |     .36 |  .24–.54 | Hand length relative to head height    |

### Legs and feet

| Field       | Default |    Range | Meaning                                   |
| ----------- | ------: | -------: | ----------------------------------------- |
| legSpacing  |     .27 |  .12–.46 | Leg centre spacing relative to head width |
| thighLength |    1.30 | .92–1.72 | Thigh segment length                      |
| calfLength  |    1.25 | .90–1.68 | Calf segment length                       |
| thighWidth  |     .46 |  .30–.68 | Thigh width relative to head width        |
| calfWidth   |     .32 |  .20–.48 | Calf width relative to head width         |
| ankleWidth  |     .18 |  .12–.28 | Ankle width relative to head width        |
| footWidth   |     .40 |  .28–.62 | Foot width relative to head width         |
| footHeight  |     .18 |  .10–.28 | Foot height relative to head height       |

## Rendering layers

The current front-view renderer creates semantic SVG groups for:

- character-body: shared body container.
- body-legs, leg-left, leg-right: paired leg masses.
- foot-left, foot-right: separate foot masses.
- body-arms, arm-left, arm-right: paired arm masses.
- body-hands, hand-left, hand-right: paired hand masses.
- body-torso: continuous shoulder, thorax, waist and pelvis contour.

The body is painted below the head. The existing head renderer draws the neck using the existing head geometry, allowing the torso to overlap the neck base without duplicating or replacing the head's neck parameters.

The preview provides a construction-guide overlay for the centre axis and major horizontal landmarks. A separate flat-value preview applies a black silhouette filter to the assembled head and body without modifying geometry or exports.

## Constraints and validation

Normalization clamps each parameter to its documented range and falls back to its own default when input is invalid. It does not select or infer a body type.

Derived checks currently confirm:

- all body dimensions are finite;
- pelvis, knee, ankle and foot levels remain ordered;
- the arm reach extends beyond the torso at the elbow;
- the authored left/right construction remains symmetric.

The current validation is a first-pass construction check. It does not validate anatomical realism, joint range of motion, balance, centre of mass or pose support.

## Separation of systems

The following are deliberately not part of body geometry:

- **Head and face:** continue to use face.head, face.view, face.layout and independent face feature groups.
- **Clothing:** will be a separate architecture for cut, seam, closure, fabric weight, stiffness, drape, padding, layering and movement. It must not rewrite body measurements.
- **Hair and accessories:** separate presentation layers.
- **Pose and acting:** the separate top-level `pose` layer now changes trunk orientation and joint positions without changing body proportions. See [Pose, Articulation & Balance](POSE_AND_BALANCE.md).
- **Camera:** a separate projection and framing layer.
- **Identity and interpretation:** remain narrative/contextual, never inferred from body proportions.

## Current limitations

M1.6 currently implements a symmetric front-reference body. It does not yet support:

- articulated pose or asymmetric stance;
- joint controls, support-foot logic or centre-of-mass calculations;
- three-quarter/profile body projection;
- perspective or depth-volume modelling;
- independent garment and hairstyle silhouette layers;
- detailed hands, fingers, feet, muscle groups, surface anatomy or age/stylization profiles.

The head's existing yaw/pitch/roll system is intentionally not applied to the body in this stage. The full-character renderer uses a cloned front-facing head view, then applies the shared upper-body transform to the head and body. The saved head view in the character definition is not modified.

## Artist acceptance sequence

1. Review the default body at thumbnail, working and presentation scales.
2. Change each regional control independently; confirm only its intended region changes.
3. Test non-matching relationships (for example broad shoulders with a wider waist, narrow shoulders with a broad thorax, or a narrower pelvis with wider thighs) without any preset or identity label.
4. Compare body-only and assembled head/body silhouettes.
5. Check the neck-to-shoulder connection and arm attachment.
6. Check the outline in flat black, not only the internal body masses.
7. Review the same character in multiple poses and camera angles once those separate systems exist.
8. Review in varied clothing without allowing garment volume to overwrite body dimensions.

Code completion does not constitute visual acceptance. The model's shape language, contour and attachment points still require artist review against the intended illustration practice.

## Pose relationship (M1.7)

Body geometry remains the source of segment lengths and widths. The independent top-level `pose` object supplies torso lean, ribcage/pelvis tilt and joint rotations. The posed renderer derives elbow, wrist, knee, ankle and foot endpoints from those controls. Body Lab previews the current pose; Pose Lab changes only the pose object.

The support readout is a front-view horizontal projection of graphic mass proxies. It does not establish physical balance or replace later depth-aware construction.

## M1.7.1 — Pose attachment and overlap order

The articulated renderer now keeps each foot inside its corresponding leg layer and each hand inside its corresponding arm layer. Both legs remain behind the torso. When one support foot is selected, that support leg is drawn behind the swing leg; with Both or None, a stable front-view convention is used. Arms retain a deterministic left-back/right-front order because this 2D model has no authored depth channel.

Small fill-only patches mask doubled end-cap strokes at shoulders, elbows, wrists, knees and ankles. They do not add a separate mechanical-joint style or change the stored body dimensions.

The renderer also exposes front-projected left/right centre-line ordering and minimum separation as SVG metadata. This catches side inversion in the paired limb paths; it does not prove that all thick silhouette contours are collision-free or infer 3D depth. An artist may still author deliberate crossings.
