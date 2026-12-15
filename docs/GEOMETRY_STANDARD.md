# Geometry Standard — Face Elements

**Version:** 0.6.0  
**Schema:** 2.1.0  
**Scope:** Eyes / nose / mouth only

## 1. Units and coordinate frame

All dimensions use normalized face units (`u`). Preview pixels are a rendering detail and are never stored in character definitions.

| Property | Value |
|---|---:|
| Unit | u |
| Head guide width | 1.10 u |
| Head guide height | 1.50 u |
| Eye center line | Y = 0.76 u |
| Nose center | Y = 1.02 u |
| Mouth center | Y = 1.24 u |
| Grid subdivision | 0.025 u |

Origin is the centerline at the crown. Positive Y points downward; positive X points to character-right.

## 2. Canonical feature dimensions

| Element | Dimension | Default |
|---|---|---:|
| Eye | Width | 0.44 u |
| Eye | Height | 0.16 u |
| Eye | Center X magnitude | 0.275 u |
| Eye pair | Symmetry axis | X = 0 |
| Nose | Length | 0.24 u |
| Nose | Width reference | 0.10 u |
| Mouth | Base width | 0.34 u |
| Mouth | Maximum height | 0.22 u |

## 3. Eye derivation

Eye Lab controls use 0–100 style values, but `deriveFace()` maps gaze, pupil and opening into face units. The eye path is centered at the canonical eye center. Both sides are generated from one vector and mirrored.

The default eye size remains 0.44 × 0.16 u. Eye Lab supports aperture opening, horizontal and vertical gaze, pupil size, upper curve, tilt and iris color. Expression states are parameter presets and do not create independent eye assets.

## 4. Mouth derivation

The mouth prototype's eight-value shape tuple is converted to normalized face units. The conversion scale is based on the canonical 0.34 u mouth width corresponding to the prototype's 176-unit A/I reference width.

Tuple order:
1. width;
2. height / opening;
3. lower taper;
4. corner radius;
5. upper bow;
6. lower bow;
7. insert selector;
8. tilt.

Maximum height is clamped to 0.22 u. UI control values and prototype-pixel-like source values are never interpreted directly as screen pixels in the canonical face JSON.

## 5. Feature ownership and SVG contract

`deriveFace()` is the canonical geometry derivation function. It returns paired eye centers, eye state parameters, nose position and dimensions, mouth shape and validation flags.

Paired eyes, nose and mouth layer SVGs use:
- the exact same viewBox;
- the same origin and normalized scale;
- no background rectangle;
- stable group IDs: `eyes`, `nose`, `mouth`;
- child eye IDs: `eye-left` and `eye-right`.

Eye Lab also provides a local single-eye preview/export. That component file is a close-up drawing asset; `eyes.svg` remains the paired layer intended for aligned face assembly.

The assembled preview may include `head-placement-guide`; the guide must never appear in individual feature exports.

## 6. Validation

The runtime validates eye-center symmetry, eye containment within the 1.10 u guide width, mouth height and vertical placement, and known feature style keys. Custom mouth dimensions are included in the same placement validation.

## 7. Extension policy

New elements must not be added without an explicit scope decision. Future geometry may add left/right independent eye export, registration marks, or shape-authoring points while preserving current feature IDs and coordinate frame.
