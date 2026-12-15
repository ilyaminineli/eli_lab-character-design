# Geometry Standard — Face Elements

**Version:** 0.7.0  
**Schema:** 2.2.0  
**Scope:** Eyes / nose / mouth only

## 1. Face coordinate frame

The face assembly uses normalized units (`u`). Preview pixels are not written into the face definition.

| Property | Value |
|---|---:|
| Head guide width | 1.10 u |
| Head guide height | 1.50 u |
| Eye center line | Y = 0.76 u |
| Nose center | Y = 1.02 u |
| Mouth center | Y = 1.24 u |
| Mouth reference width | 0.34 u |
| Mouth source reference width | 176 component units |
| Source-to-face mouth scale | 0.34 / 176 |

Origin is the centerline at the crown. Positive Y points down; positive X points to character-right.

## 2. AdjustableEye source geometry

The source component uses viewBox `0 0 1024 512` and thumbnail viewBox `105 125 814 285`.

Its aperture and lid paths are derived from:
- opening amount;
- upper curve;
- tilt;
- source constants for aperture inset and lid width.

Its clipped interior contains the source iris path, color fill, tone gradient and pupil rectangle. The upper lid uses its own linear gradient. When the source opening reaches the closed state, the component draws its source flat lid line.

In face assembly, the source drawable bounds (526 × 175 units at the default opening) are scaled to the canonical 0.44 × 0.16 u eye dimensions. The outer component transform applies the face eye center, side mirroring and scale. The component path data itself remains in source coordinates.

The eye pair is derived from one source component and mirrored around X = 0. Validation checks center symmetry and face-guide containment.

## 3. AdjustableMouth source geometry

The source component uses:
- preview viewBox `-155 -92 310 184`;
- thumbnail viewBox `-108 -53 216 106`.

Its canonical source shape is an eight-value tuple:

`[width, height, taper, radius, upper, lower, insert, tilt]`

The source control transform is:

- `width' = width × controlWidth / 100`
- `height' = max(1.5, height + (opening - 50) × 1.1)`
- `radius' = radius + cornerRadius`
- `upper' = upper + curve`
- `lower' = lower + curve`

Taper, insert and tilt remain unchanged.

The source silhouette computes:
- half-width (a = width / 2);
- lower half-width (b = a × taper);
- half-height (y = height / 2);
- clamped corner radius (r = min(radius, y, b));
- corner taper correction (dx = (a-b) × r/height).

The source path is used directly. The insert rectangle is clipped to the path and the component outline is redrawn over it.

In the face layer, the component is scaled uniformly by `0.34 / 176` and translated to the canonical mouth center. The raw tuple remains in component units in schema 2.2.0.

## 4. Feature ownership and SVG contract

`deriveFace()` returns normalized face placement and the original source-component parameters.

Aligned face layers:
- `eyes.svg` — paired eye components;
- `nose.svg` — nose feature;
- `mouth.svg` — mouth feature.

These share the face viewBox and origin, have transparent backgrounds, and exclude `head-placement-guide`.

Standalone source components:
- `eye.svg` — AdjustableEye source viewBox;
- `mouth-component.svg` — AdjustableMouth source viewBox.

## 5. Validation and compatibility

The runtime checks eye symmetry, eye containment and mouth vertical placement. Schema 2.1 normalized custom-mouth tuples are converted back to source component units during import. Earlier eye gaze values and iris scale are converted into the source eye control ranges. Previous face-schema mouth width/opening multipliers are translated into AdjustableMouth width/opening control values so their derived face-space dimensions remain stable.

## 6. Extension policy

Do not add new feature families without a scope decision. Head and body construction remain subsequent geometry stages; they must not modify the face component coordinate contract.
