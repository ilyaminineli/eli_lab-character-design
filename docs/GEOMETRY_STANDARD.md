# Geometry Standard — Head and Face Elements

**Version:** 0.8.0  
**Schema:** 2.3.0  
**Scope:** Head base / eyes / nose / mouth

## 1. Face coordinate frame

The assembled character face uses normalized units (`u`). Preview pixels are not written into the face definition.

| Property | Value |
|---|---:|
| Head width range | 1.00–1.20 u |
| Standard head width | 1.10 u |
| Head height | 1.50 u |
| Hairline | Y = 0.25 u |
| Eye center line | Y = 0.75 u |
| Nose center line | Y = 1.00 u |
| Mouth center line | Y = 1.25 u |
| Chin | Y = 1.50 u |
| Default eye component width | 0.44 u |
| Mouth reference width | 0.34 u |
| Mouth source reference width | 176 component units |
| Source-to-face mouth scale | 0.34 / 176 |

Origin is the centerline at the crown. Positive Y points down; positive X points to character-right.

## 2. Head base geometry

The head width is stored as a normalized face-unit value and is constrained to 1.00–1.20 u. The three reference ratios are 1.00, 1.10 and 1.20 u. Height defaults to 1.50 u.

The jaw/chin profile is one of four symmetric contour definitions:
- `angular`: straighter jaw sides and a more defined chin;
- `standard`: balanced cheek-to-jaw transition;
- `soft`: rounder cheeks and chin;
- `narrow`: tapered lower face.

The head base includes a neck connection and simple ear forms behind the primary contour. Width is applied as a horizontal outer transform. The paired eye centers are proportionally shifted by the same width ratio; the eye components retain their 0.44 × 0.16 u dimensions. Eye and mouth source geometry is not changed.

Landmarks are stored in `SPEC.landmarks`:
- hairline: 0.25 u;
- eye: 0.75 u;
- nose: 1.00 u;
- mouth: 1.25 u;
- chin: 1.50 u.

The `head-placement-guide` SVG group draws the centerline and horizontal landmark lines. It is optional and independent of the production `head-base` group.

## 3. AdjustableEye source geometry

The source component uses viewBox `0 0 1024 512` and thumbnail viewBox `105 125 814 285`.

Its aperture and lid paths are derived from opening amount, upper curve, tilt and source constants for aperture inset and lid width.

Its clipped interior contains the source iris path, color fill, tone gradient and pupil rectangle. The upper lid uses its own linear gradient. When the source opening reaches the closed state, the component draws its source flat lid line.

In face assembly, the source drawable bounds (526 × 175 units at the default opening) are scaled to the canonical 0.44 × 0.16 u eye dimensions. The outer component transform applies the face eye center, side mirroring and scale. The component path data itself remains in source coordinates.

The eye pair is derived from one source component and mirrored around X = 0. Validation checks center symmetry and containment within the current head width.

## 4. AdjustableMouth source geometry

The source component uses preview viewBox `-155 -92 310 184` and thumbnail viewBox `-108 -53 216 106`.

Its canonical source shape is an eight-value tuple:

`[width, height, taper, radius, upper, lower, insert, tilt]`

The source control transform is:
- `width' = width × controlWidth / 100`
- `height' = max(1.5, height + (opening - 50) × 1.1)`
- `radius' = radius + cornerRadius`
- `upper' = upper + curve`
- `lower' = lower + curve`

Taper, insert and tilt remain unchanged.

The source silhouette computes half-width, lower half-width, half-height, a clamped corner radius and corner taper correction. The source path is used directly. The insert rectangle is clipped to the path and the component outline is redrawn over it.

In the face layer, the component is scaled uniformly by `0.34 / 176` and translated to the canonical mouth center. The raw tuple remains in component units in schema 2.3.0.

## 5. Feature ownership and SVG contract

`deriveFace()` returns normalized head dimensions, the selected jaw profile and feature placement.

Aligned face layers:
- `head.svg` — head base, neck connection and ear forms;
- `eyes.svg` — paired eye components;
- `nose.svg` — nose feature;
- `mouth.svg` — mouth feature.

These share the face viewBox and origin, have transparent backgrounds and exclude `head-placement-guide`.

Standalone source components:
- `eye.svg` — AdjustableEye source viewBox;
- `mouth-component.svg` — AdjustableMouth source viewBox.

## 6. Validation and compatibility

The runtime checks eye symmetry, eye containment and mouth vertical placement. Definitions from schema 2.2.0 and earlier receive a default Standard head when the head object is absent. Schema 2.1 normalized custom-mouth tuples are converted back into source component units. Earlier eye gaze values and iris scale are converted into the source eye control ranges. Previous face-schema mouth width/opening multipliers are translated into AdjustableMouth width/opening control values.

## 7. Extension policy

Keep the head base independent from the source face components. New geometry families such as brows, hair, detailed ears and body/torso must be added as separate data and renderer groups rather than being baked into the head outline.
