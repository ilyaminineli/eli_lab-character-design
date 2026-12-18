# Character Construction Standard

**Specification:** 1.1.0  
**Schema:** 2.6.0  
**Status:** M0.9 Head Construction, M1.0 Face Layout and M1.1 Eyebrows/Eye Presentation implemented

## 1. Purpose

eli_lab is a front-facing stylized character-construction instrument. It establishes a head silhouette, face-placement relationships and source-owned feature components. Its aim is not to encode one generic anime face, but to provide a measurable base that can be stylized through deliberate regional and proportional decisions.

## 2. Geometry ownership

- **Head:** owns cranium, forehead, temples, cheeks, mandible, chin, neck and outer contour.
- **Face layout:** owns brow, eye, nose and mouth landmark relationships.
- **Brows:** own independent pair geometry, style, width, thickness, curve, angle, offset and opacity.
- **Face-eye presentation:** owns Soft/Open/Narrow/Focused assembled-eye profiles; source Eye Lab geometry remains separate.
- **Eyes:** original AdjustableEye source component owns aperture, iris, pupil, lid, palette and blink behavior.
- **Nose:** owns its presentation construction and independent scale/offset.
- **Mouth:** original AdjustableMouth owns the source phoneme and expression contours. A separate visual-mouth bank is planned.

The head base and face layout must not rewrite the original Eye and Mouth source component paths.

## 3. M0.9 — Head construction

The continuous front contour is generated from separate regional controls. Named SVG regions expose:

- cranium mass;
- forehead and temple transition;
- cheekbone position and width;
- jaw width and taper;
- chin width and roundness;
- neck connection;
- ears and lower-face plane.

The base measurement frame is 1.10 × 1.50 u, with 1.00 / 1.10 / 1.20 u width variants. Four jaw profiles initialize the regional parameters; every region remains manually editable.

## 4. M1.0 — Face layout

The layout is driven by five relationships:

- eye line;
- brow offset from eye line;
- eye centre span;
- eye-to-nose distance;
- nose-to-mouth distance.

The default landmarks preserve the eli_lab reference sheet's hairline .25 u, eye line .75 u, nose line 1.00 u, mouth line 1.25 u and chin 1.50 u. The layout system validates symmetry, head containment and landmark order.

The front view uses symmetric paired eyes. Curved-surface eye compression and profile/three-quarter projection are intentionally deferred to M1.4 rather than simulated with misleading front-view offsets.

## 5. M1.1 — Brows and eye presentation

The face assembly has a separate paired eyebrow layer. Four styles (Straight, Soft, Arched and Angled) are available, with independent geometry and presentation controls. Four face-eye profiles (Soft, Open, Narrow and Focused) adjust the assembled component bounds/tilt only. The original AdjustableEye SVG construction and standalone editor remain unchanged. These options are independently mixable visual cues, not gender presets.

## 6. Stylization

The system must keep proportion, shape and line language separate. The initial reference direction is restrained graphic anime. Other profiles should be expressed by different combinations of cranium emphasis, eye prominence, jaw treatment, feature reduction, line character and detail density.

Do not treat age, gender, ethnicity or personality as deterministic consequences of one slider or one binary template. Artistic character identity comes from the combination of proportion, silhouette, expression, details and authored choices.

## 7. Component source contracts

### AdjustableEye

- Source viewBox: `0 0 1024 512`.
- Source thumbnail viewBox: `105 125 814 285`.
- Original aperture/lid geometry, clipped iris, pupil, gradients, palette, presets and blink interactions remain component-owned.
- Face layout only changes the paired eye's outer transform and component presentation scale.

### AdjustableMouth

- Source viewBox: `-155 -92 310 184`.
- Source thumbnail viewBox: `-108 -53 216 106`.
- Original eight-value silhouette tuple and clipped insert layer remain component-owned.
- Phoneme/expression bank is retained for articulation and lip-sync; a visual mouth library is a separate future requirement.

## 8. Current scope and future work

Included: front head construction, front face layout, paired source-faithful eyes, independent brows, four face-eye presentation profiles, one nose construction, source mouth component, library and aligned SVG exports.

Not yet included: detailed lash emphasis and inner/outer eye-corner geometry, visual mouth bank, coordinated expression rig, three-quarter/profile projection, curved-surface far-eye compression, hair, detailed ears, body, PSD-native export or Blender-native export.
