# Face Element Standard

**Specification:** 0.4.0  
**Implementation:** Character Design Studio 0.8.0  
**Status:** Normalized head base integrated with source-faithful AdjustableEye and AdjustableMouth components

## 1. Purpose

ELI LAB defines a reusable geometric language for a head base and three independent face elements: eyes, nose and mouth. Individual characters are instances of that language. The head owns the silhouette and proportion frame; the face system owns feature placement and assembly; the component laboratories own their original source geometry and interaction models.

## 2. Scope

Included:
- one normalized head base with neck connection and simple ear forms;
- three head-width ratios: 1.00, 1.10 and 1.20 u;
- four jaw/chin profiles: Angular, Standard, Soft and Narrow;
- five named vertical construction landmarks;
- a mirrored pair of AdjustableEye components;
- one minimal nose feature;
- one AdjustableMouth component;
- optional head placement/measurement guides;
- dedicated Head Lab, Eye Lab and Mouth Lab workspaces;
- aligned face-layer SVGs and standalone source-component SVGs;
- JSON face definitions and a local face library.

Separate eyebrow, hair, eye-brow, detailed ear, body, clothing, head-turn rig, PSD-native export and Blender-native export remain outside this stage.

## 3. Shared face coordinates

All assembled geometry uses normalized face units (`u`).

| Property | Value |
|---|---:|
| Standard head width | 1.10 u |
| Head height | 1.50 u |
| Hairline | Y = 0.25 u |
| Eye center line | Y = 0.75 u |
| Nose center line | Y = 1.00 u |
| Mouth center line | Y = 1.25 u |
| Chin | Y = 1.50 u |
| Default eye component width | 0.44 u |
| Mouth reference width | 0.34 u |

Positive Y points down. Positive X points to character-right. The origin is the centerline at the crown.

## 4. Head base

The head base is always part of the assembled preview and is independent of the optional placement guide. Its silhouette is generated from one of four symmetric contour paths:
- **A / Angular** — straighter jaw and defined chin.
- **B / Standard** — balanced cheek and jaw transition.
- **C / Soft** — rounder cheeks and chin.
- **D / Narrow** — tapered lower face and chin.

The width control changes from 1.00 to 1.20 u. The 1.10 u Standard width is the default. The reference height remains 1.50 u. The face renderer scales the head base and proportionally repositions the paired eyes while preserving the Eye and Mouth source component paths and their dimensions.

The neck connection and simple ear forms are drawn behind the main silhouette. The measurement guide is a separate SVG group and contains the centerline plus the hairline, eye, nose, mouth and chin landmarks.

## 5. AdjustableEye component

The Eye Lab ports the eye construction in `AdjustableEye/src/App.tsx`:

- original SVG viewBox: `0 0 1024 512`;
- original thumbnail viewBox: `105 125 814 285`;
- aperture points and trapezoid geometry driven by lid opening and curve;
- clipped iris path, color fill, tone gradient and pupil rectangle;
- aperture contour and gradient upper lid;
- source rotation around (512, 255);
- the same source component used for the two mirrored face eyes.

Source controls and interactions:
- Lid opening, 0–100.
- Horizontal gaze, -100–100.
- Pupil size, 10–100.
- Five source iris colors: Graphite, Sand, Sage, Slate and Rose.
- Ten source expression presets: Neutral, Tired, Relaxed, Focused, Surprised, Smile, Doubt, Thinking, Down and Closed.
- Follow pointer: source mapping to horizontal and vertical component translations; touch pointer movement is ignored.
- Manual blink with the original 300 ms requestAnimationFrame envelope.
- Auto blink every 4.2 seconds; disabled when reduced motion is requested.
- Reset to Neutral, Graphite, pointer-follow off and auto blink off.
- Source design-reference dialog.

The face renderer wraps the original eye component in an outer transform for face placement. The aperture, iris, pupil, gradients and lid remain the source paths.

## 6. Nose

The nose remains intentionally minimal:
- A / Line;
- B / Angular plane;
- C / Soft;
- D / Minimal point.

Scale and horizontal offset remain independent from eyes and mouth.

## 7. AdjustableMouth component

The Mouth Lab ports the source `Mouth` component and `silhouette()` geometry in `AdjustableMouth/src/App.tsx`.

Source component viewBoxes:
- preview: `-155 -92 310 184`;
- thumbnail: `-108 -53 216 106`.

The source contour retains its eight values:
1. width;
2. height;
3. taper;
4. corner radius;
5. upper bow;
6. lower bow;
7. insert;
8. tilt.

The component renders the silhouette as a current-color path, clips the insert rectangle to that silhouette, and draws the source outline on top. The insert fill remains `#c8c0b8`.

Source phoneme poses:
- A / I;
- E;
- O;
- U;
- F / V;
- L;
- M / B / P;
- W / Q;
- Rest.

Source expression poses:
- Neutral;
- Slight open;
- Speaking;
- Laugh;
- Soft smile;
- Tired;
- Surprised;
- Murmur;
- Doubt;
- Closed.

Source controls:
- Width 55–145%;
- Opening 0–100%;
- Corner radius 0–30 px;
- Curve -35–35%.

Source interaction model:
- two pose banks;
- selected-pose state;
- source thumbnails generated from the same silhouette function;
- guide overlay with center axes and X/Y labels;
- eased 235 ms interpolation of all eight geometry values;
- 730 ms pose loop with pause;
- source reset semantics (restore geometry controls without replacing the current pose);
- reduced-motion preference skips interpolation;
- source reference-plate section.

## 8. Geometry and rendering rules

- Eye and mouth source paths are not redrawn as substitute geometry.
- The head base is a separate face layer; it never modifies the Eye or Mouth component path definitions.
- Face placement is an outer transform and does not alter source component path definitions.
- `head.svg`, `eyes.svg`, `nose.svg` and `mouth.svg` share the same face viewBox and origin.
- `eye.svg` and `mouth-component.svg` use their original local component viewBoxes.
- Placement landmarks are optional and appear only in assembled previews.
- SVG outputs have transparent backgrounds.

## 9. Acceptance criteria

The head geometry stage is integrated when:
1. The 1.00 / 1.10 / 1.20 u width variants serialize and render.
2. All four jaw/chin profiles produce distinct symmetric paths.
3. The five landmarks remain fixed at the defined head-relative positions.
4. The head base renders with guides both enabled and disabled.
5. Existing 10 eye presets and 9 mouth phonemes / 10 expressions remain unchanged.
6. Aligned face-layer exports share one coordinate frame.
7. Schema 2.2.0 and earlier face definitions import with the canonical Standard head.

Artist review of the contour shapes and target-application layer alignment remain separate acceptance steps.
