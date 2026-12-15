# Geometry Standard — Stylized Head and Face

**Version:** 1.0.0  
**Schema:** 2.4.0  
**Completed implementation stages:** M0.9 Head Construction / M1.0 Face Layout

## 1. Coordinate frame

The assembled character uses normalized units (`u`). Preview pixels are not written into the definition. The origin is the head centreline at the crown; positive Y points down and positive X points to character-right.

| Measurement | Standard |
|---|---:|
| Head width | 1.10 u |
| Head height | 1.50 u |
| Hairline landmark | Y = .25 u |
| Eye line | Y = .75 u |
| Nose line | Y = 1.00 u |
| Mouth line | Y = 1.25 u |
| Chin | Y = 1.50 u |
| Eye component bounds | .28 × .13 u |
| Eye centre-to-centre span | .52 u |
| Mouth source reference width | 176 component units |
| Mouth face reference width | .34 u |
| Source-to-face mouth scale | .34 / 176 |

These are the ELI LAB reference-sheet coordinates, not universal anime proportions.

## 2. M0.9 — Parametric head construction

The outer head contour is continuous so its transitions remain connected, but it is driven by independent regional measurements. The shape model separates upper skull mass from lower-face and neck behaviour.

### Parameters and limits

| Region | Field | Default | Allowed range |
|---|---|---:|---:|
| Cranium | Width | 1.00 | .88–1.06 |
| Cranium | Height | .65 | .58–.75 |
| Forehead | Width | .94 | .80–1.02 |
| Temples | Width | .87 | .72–.98 |
| Cheekbones | Width | .97 | .82–1.04 |
| Cheekbones | Height | .77 | .69–.87 |
| Mandible | Width | .64 | .46–.82 |
| Mandible | Taper | .54 | .20–.85 |
| Chin | Width | .22 | .12–.40 |
| Chin | Roundness | .45 | .10–.90 |
| Neck | Width | .32 | .20–.44 |
| Neck | Length | .27 | .16–.38 |

The cheekbone-height value is kept at least .04 u below cranium height. Width and height of the whole head are separate outer transforms. This lets the artist change the regional contour without changing the canonical face component coordinate systems.

### Jaw profile initialization

- **Angular:** firmer mandibular transition and narrower chin.
- **Standard:** balanced cheek-to-jaw transition.
- **Soft:** fuller cheeks, broader jaw and rounder chin.
- **Narrow:** tapered lower-face silhouette.

These profiles initialize geometry parameters; they are not fixed path substitutions. After changing an individual regional slider, the definition uses `jawStyle: "custom"`.

### Named construction groups

The renderer emits these SVG groups under `head-base`:

- `head-neck`
- `head-ears`
- `head-silhouette`
- `head-cranium`
- `head-temples`
- `head-cheeks`
- `head-mandible`
- `head-chin`

The outer silhouette is one continuous connected contour. Internal volume planes and transitions are separate named groups. This is a 2D front construction; a volumetric skull, side plane or projected 3/4 geometry is not yet implemented.

## 3. M1.0 — Constraint-aware face layout

The layout stores landmark relationships instead of independent screen positions.

```text
browLine  = eyeLine + browOffset
noseLine  = eyeLine + eyeToNose
mouthLine = noseLine + noseToMouth
eyeCentres = ± (eyeSpan / 2 × eyeSpacing × headWidthScale)
```

Default relationships:

| Value | Default |
|---|---:|
| Eye line | .75 u |
| Brow offset | −.09 u |
| Eye span | .52 u |
| Eye → nose | .25 u |
| Nose → mouth | .25 u |

The eye pair is mirrored around X = 0. Eye component bounds, eye spacing, head width and centre span are separate data. Head width shifts the eye pair proportionally, but it does not scale the original AdjustableEye geometry.

The nose uses the derived nose landmark. The mouth uses the derived mouth landmark plus its independent fine offset. The mouth source geometry remains in its native eight-value component tuple.

The normalizer clamps the relationship ranges. When a short head would otherwise place the lower landmarks beyond the chin, available vertical space is allocated in order from the eye line to nose, then mouth. Validation checks:
- eye symmetry;
- eye bounds within head width;
- mouth bounds within head height;
- brow < eye < nose < mouth < chin;
- face fit within the selected head dimensions.

## 4. Construction and stylization rules

1. Use the head contour and the feature layout together. A frontal layout must not be combined with a contour that implies a different turn or angle.
2. Use the cranium/temple/cheek/jaw regions as shape controls; do not scale the whole face indiscriminately.
3. Treat the reference landmarks as a reproducible starting grid. A style profile may deliberately move them.
4. Simplify the nose by choosing which structural marks to retain, rather than merely reducing its stroke width.
5. Keep eye shape, eye size, upper-lid weight, eye spacing and face curvature conceptually distinct.
6. Do not encode binary gender categories as mandatory geometry presets. Keep shape axes adjustable and character-specific.

Source findings and distinctions are documented in [Japanese Stylization Research](JAPANESE_STYLIZATION_RESEARCH.md). Practical visual constraints are documented in [Style Guide](STYLE_GUIDE.md).

## 5. AdjustableEye source geometry

The source component uses viewBox `0 0 1024 512` and thumbnail viewBox `105 125 814 285`. The aperture, lid, clipped iris, gradients and pupil are retained. Face placement is an outer translation/scale transform.

## 6. AdjustableMouth source geometry

The source component uses preview viewBox `-155 -92 310 184` and thumbnail viewBox `-108 -53 216 106`. Its source tuple is:

`[width, height, taper, radius, upper, lower, insert, tilt]`

The source silhouette and clipped insert are unchanged. The assembled mouth is uniformly mapped to face units through `.34 / 176`.

## 7. SVG contract

Aligned face layers:
- `head.svg`
- `eyes.svg`
- `nose.svg`
- `mouth.svg`

These share one viewBox and origin and exclude the optional measurement guide. Standalone component exports `eye.svg` and `mouth-component.svg` preserve their source-local viewBoxes.

## 8. Next stages

M1.1 adds eyebrow/eye visual construction modules. M1.2 adds a separate visual nose/mouth bank. M1.3 adds coordinated expressions and style profiles. M1.4 introduces multi-angle head construction and curved-surface feature wrapping. M1.5 completes production layering and registration tooling.
