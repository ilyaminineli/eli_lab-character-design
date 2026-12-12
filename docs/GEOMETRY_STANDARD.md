# Geometry Standard — Face Elements

**Version:** 0.5.0  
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

The eye controls are multipliers applied to the canonical dimensions. The eye pair is derived from one shape and reflected across the centerline.

## 3. Feature ownership

`deriveFace()` is the canonical geometry derivation function. It returns:
- paired eye centers and dimensions;
- eye construction parameters;
- nose style, position and dimensions;
- mouth phoneme, mode, position and dimensions;
- validation flags for eye symmetry and containment.

The assembled renderer uses all three groups. A feature renderer emits one group only.

## 4. SVG contract

All feature SVGs share:
- the exact same viewBox;
- the same origin and normalized scale;
- no background rectangle;
- stable group IDs: `eyes`, `nose`, `mouth`;
- child eye IDs: `eye-left` and `eye-right`.

The assembled preview may include `head-placement-guide`. That guide must never appear in individual feature exports.

## 5. Validation

The current runtime validates:
- left/right eye-center symmetry;
- eye-pair containment within the 1.10 u guide width;
- known eye, nose and mouth style keys.

Supported controls are intentionally constrained so the eyes remain inside the guide and mouth opening stays near the head/chin boundary.

## 6. Extension policy

New elements must not be added to the core scope without an explicit decision. Future extensions can add alternate eye parts, more nose constructions or additional phoneme shapes while preserving the existing feature IDs, coordinate frame and schema compatibility.
