# eli_lab — Stylized Character Construction Guide

**Guide version:** 1.3  
**Current baseline:** Independent head and body construction parameters  
**Applies to:** M0.9 Head Construction / M1.0 Face Layout / M1.1 Brows and Eye Presentation / M1.4 Head Projection / M1.6 Body Architecture

## 1. Purpose

eli_lab should support characters whose appearance is not forced into masculine/feminine templates. The default is therefore a **Balanced construction**, not a “female” preset, not an arithmetic midpoint between two gendered faces, and not a claim that androgynous faces share one anatomy.

Anime and manga contain many visual languages. A character can combine a rounded chin with a broad cheek, narrow eyes with curved brows, a small nose with a wider mouth, or other combinations. The system should let the artist combine these features independently.

## 2. Construction order

1. **Cranium and forehead:** establish upper skull mass and the turn into the temples.
2. **Temples and cheeks:** create a continuous transition from skull to cheek volume.
3. **Jaw and chin:** use a gradual transition as the default; avoid making a square mandibular corner or sharp V the default.
4. **Neck:** connect beneath the chin; avoid a long rectangular stem detached from the head.
5. **Face layout:** position eye, brow, nose and mouth landmarks through relationships.
6. **Feature presentation:** tune eye construction, brows, nose marks and visual mouth after the whole face reads coherently.

Japanese drawing tutorials discuss front/side/top head planes and the need for feature direction to agree with head direction. The current implementation is front-facing; curved-surface projection belongs to M1.4.

## 3. Balanced head construction

Balanced starts with:

- higher, rounder upper cranium transition;
- moderate cheek width rather than maximum-width cheeks;
- gradual cheek-to-jaw flow;
- moderately wide, rounder chin;
- smaller partially occluded ears;
- shorter neck with a slight base flare;
- restrained internal anatomy lines and lighter outer contour.

These are software defaults chosen after reviewing the user's exported SVG. They are not anatomical measurements or universal rules about gender-neutral characters.

### Regional controls

Cranium width and side-break height, forehead width, temple width, cheek width/height, lower-face width, cheek-to-chin transition, chin width/roundness and neck width/length remain independently editable.

The current Balanced contour uses a slightly narrower cheek and lower-face width than the previous refinement, while keeping a wider, round chin and a gradual cheek-to-chin transition. This helps avoid both a square jaw and a pointed V. The four lower-face profiles only initialize geometry. Balanced is the neutral starting profile; Angular, Soft and Narrow remain available for more specific authored designs. None of these presets determines the eyes, brows, nose, mouth or neck.

## 4. Face layout

Use the five relationship controls:

- eye line;
- brow offset from eye line;
- eye centre span;
- eye line to nose;
- nose to mouth.

Eye size, eye separation, spacing multiplier and head width are separate. Avoid changing component size as a workaround for incorrect feature placement.

The brow landmark is currently a construction line, not a rendered eyebrow.

## 5. Independent visual axes, not gender presets

Future style profiles should expose independently combinable dimensions:

| Axis    | Examples                                     |
| ------- | -------------------------------------------- |
| Cranium | compact ↔ broad / tall                       |
| Cheeks  | flat ↔ full                                  |
| Jaw     | angular ↔ gradual                            |
| Chin    | flat ↔ rounded; narrow ↔ wide                |
| Brows   | straight ↔ curved; close ↔ spaced            |
| Eyes    | narrow ↔ open; low ↔ high upper-lid emphasis |
| Nose    | reduced mark ↔ articulated plane             |
| Mouth   | compact ↔ expressive                         |
| Neck    | broad ↔ narrow; short ↔ long                 |
| Line    | heavy ↔ light; uniform ↔ varied              |

A character can combine any of these. Do not automatically add large eyes, tiny nose, narrow jaw or long neck to make a design “more androgynous”. Avoid stereotyped correction in either direction.

## 6. Feature modules

### Eyes and brows — M1.1 (implemented)

The face system provides four brow shapes (Straight, Soft, Arched, Angled) and four face-eye presentation profiles (Soft, Open, Narrow, Focused). Brow thickness, curve, angle, offset and opacity are independent. Face assembly may adjust outer transform and its face-level upper-lid opacity (default .48, adjustable in Construct). Keep AdjustableEye's source paths and standalone editor intact.

Further refinements—lash emphasis, inner/outer eye-corner geometry and detailed socket/brow relationships—remain open for artist review.

### Nose and visual mouth — M1.2

Nose simplification is a choice of mark: centered point, short curve, underside, angular plane or soft contour. The visual-mouth bank must stay separate from AdjustableMouth's phoneme bank, which serves articulation and lip-sync.

### Expressions — M1.3

Coordinate brows, eyes and visual mouth. Neutral, curious, thinking, surprised, confused, soft smile and tired should work across several head silhouettes. Expressions should be parameter combinations, not baked illustrations.

## 7. Perspective

Do not imitate a three-quarter view by arbitrarily shifting one eye. A turned head requires a curved face surface, a projected centreline, far-side eye compression, and coherent temple/ear/feature displacement. Implement those in M1.4.

## 8. Editorial guardrails

- Do not make anime a single universal preset.
- Do not use gender as a geometry switch or infer gender from jaw/eye/neck values.
- Do not confuse chibi-specific exaggeration with general anime construction.
- Do not overcorrect a masculine-looking face by adding every stereotypically feminine cue.
- Do not change AdjustableEye/Mouth source paths to solve face-level styling.
- Judge the whole silhouette and feature arrangement, not isolated sliders.

## 9. Visual review and interpretation limits

Review a design through front, both three-quarter angles, both profiles, silhouette-only and assembled-face views. Repeat at different display sizes and inspect grayscale to check whether value structure carries the image independently from hue.

Record intended visual qualities separately from the reading the design actually produces. Identify which observable cues dominate (head silhouette, eye aperture, brow direction, feature spacing, line weight and so on). Do not write inferred identity as a visual result. A viewer's reading can inform design legibility, but it is not evidence of the character's self-definition.

The current tool only renders head and face components. Body silhouette, clothing, gesture, pose, accessories, props, voice and narrative framing must be reviewed in the wider character artwork.

## 10. Whole-body silhouette construction

Construct the body through independent regions: shoulder girdle, ribcage, waist, pelvis, upper/lower arms, hands, thighs, calves, ankles and feet. Head-relative units are convenient comparison measures for one drawing system, not universal anatomical targets.

Do not encode a body type as a package of shoulder, waist and pelvis values. The artist should be able to edit each region independently and preserve unusual or contradictory combinations when they are intentional. Do not turn shoulder breadth, waist definition, pelvis width, limb mass or posture into identity controls.

### Separate the silhouette tests

Use the following layers as distinct evaluations:

1. **Body-only:** examine the underlying body masses without gender/identity claims.
2. **Garment-only:** evaluate cut, fabric weight, padding, drape, length and layering independently.
3. **Pose-only:** vary stance, gesture and weight shift while holding body dimensions constant.
4. **Camera-only:** compare camera angle, distance and crop without changing the body model.

The current Body Lab renders a symmetric front-reference body. It does not yet provide articulated posing, centre-of-mass calculations, profile/three-quarter body projection or clothing geometry. Keep those limitations visible rather than approximating them with body proportion edits.

Review the flat silhouette at thumbnail size and compare it with the assembled figure. A successful parameter range must remain coherent across many combinations; a large slider range by itself is not a guarantee of useful or inclusive output.
