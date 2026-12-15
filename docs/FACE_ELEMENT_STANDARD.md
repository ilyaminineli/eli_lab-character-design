# Face Element Standard

**Specification:** 0.2.0  
**Implementation:** Face Element Studio v0.6.0  
**Status:** Editable Eye Lab and Mouth Lab foundation

## 1. Purpose

Create a small, consistent collection of reusable geometric face elements. The system constructs only eyes, nose and mouth so those elements can be assembled into different characters in a 2D or semi-2D workflow.

The visual language follows the established ELI LAB direction:
- minimal shapes with deliberate silhouettes;
- geometric construction and measured proportions;
- thin charcoal contours;
- restrained warm neutrals and dark feature fills;
- one muted red accent reserved for the interface and guides;
- no decorative texture in source feature artwork.

## 2. Scope boundary

Included:
- paired eyes;
- a single nose;
- a mouth / phoneme shape;
- an optional head-placement guide for assembled preview;
- independent SVG and JSON exports;
- dedicated adjustable Eye Lab and Mouth Lab workspaces.

Excluded:
- body anatomy and body proportions;
- hair, eyebrows, ears, clothing and accessories;
- head-turn systems;
- full facial expression rigs;
- PSD-native and Blender-native export.

The head guide is only a coordinate reference. It is not included in standalone feature exports.

## 3. Coordinate system

The coordinate system uses normalized face units (`u`), not preview pixels.

- Head guide width: 1.10 u.
- Head guide height: 1.50 u.
- Origin: horizontal centerline at the crown.
- Positive Y points down.
- Positive X points to character-right.
- Eye centers are mirrored across X = 0.
- Feature-layer SVGs share the same face viewBox and origin.

Canonical feature placement:
- Eye center line: Y = 0.76 u.
- Nose center: Y = 1.02 u.
- Mouth center: Y = 1.24 u.

## 4. Eye Lab

The paired eye remains derived from one mirrored vector definition. Eye Lab exposes a focused single-eye stage for editing the shared eye component:

- lid opening;
- horizontal and vertical gaze;
- pupil size;
- upper aperture curve;
- eye tilt;
- five iris palette colors;
- ten expression presets;
- manual blink and optional auto blink;
- optional pointer-follow gaze.

The expression states are Neutral, Tired, Relaxed, Focused, Surprised, Smile, Doubt, Thinking, Down and Closed.

The eye's normalized width and height remain governed by the shared face geometry controls. Lab preview pixels are never written to the face definition.

## 5. Nose

The nose remains intentionally minimal. It supports line, angular, soft and minimal-point constructions, with scale and horizontal offset.

There are no nostril, bridge or shading editors in this first version.

## 6. Mouth Lab

The phoneme library preserves the nine speaking base groups: A/I, E, O, U, F/V, L, M/B/P, W/Q and Rest, alongside the consonant grouping C/G/K/N/R/S/T/Y/Z already present in the face schema.

The expression bank includes Neutral, Slight Open, Speaking, Laugh, Soft Smile, Tired, Surprised, Murmur, Doubt and Closed.

Mouth Lab exposes four controls:
- width (55–145%);
- opening (0–100%);
- corner radius (0–30 px in the prototype control language, mapped to face units in geometry);
- upper/lower curve (-35–35%).

Expression poses use an eight-value shape tuple: width, opening, taper, corner radius, upper bow, lower bow, insert and tilt. The tuple is normalized to face units using the canonical mouth-width reference. Morph transitions are eased; the pose bank can be played in a loop. Looping respects reduced-motion preferences.

The phoneme and expression banks are different uses of the same mouth feature, not separate objects.

## 7. Geometry and rendering rules

- Feature geometry is authored in normalized units.
- Preview pixels are never written back into the face definition.
- Eye symmetry is generated rather than manually maintained.
- SVG feature files contain only their own semantic group.
- Paired eyes, nose and mouth use the same face viewBox for aligned assembly.
- Dedicated standalone eye previews may use a local component viewport; paired and feature-layer exports retain the shared face coordinate system.
- The head guide appears only in assembled preview.
- Linework remains independent from feature geometry wherever possible.

## 8. Acceptance criteria

The system is ready for visual refinement when:
1. The assembled preview updates from Eye Lab and Mouth Lab changes.
2. The eye pair remains mirrored and its standalone preview is visible.
3. All ten eye expression states render.
4. Phoneme and expression banks update the same mouth geometry.
5. Mouth expressions remain within the face guide.
6. Eye, paired-eye, nose and mouth exports retain their intended viewBox contracts.
7. Face JSON round-trips without losing editor state.
8. The output package describes all included SVGs and source parameters.

Visual presets remain editable, not frozen final artwork. The user's own vector master should replace approximate component paths once supplied.
