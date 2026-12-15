# Face Element Standard

**Specification:** 0.3.0  
**Implementation:** Face Element Studio 0.7.0  
**Status:** Source-faithful AdjustableEye and AdjustableMouth components integrated

## 1. Purpose

ELI LAB defines a reusable geometric language for three facial elements: eyes, nose and mouth. Individual faces are instances of that language. The face system owns placement and assembly; the two component laboratories own their original source geometry and interaction models.

## 2. Scope

Included:
- a mirrored pair of AdjustableEye components;
- one minimal nose feature;
- one AdjustableMouth component;
- optional head placement guide;
- dedicated Eye Lab and Mouth Lab workspaces;
- face-layer and standalone component SVG exports;
- JSON face definitions and a local face library.

Body anatomy, hair, eyebrows, ears, clothing, head-turn rigs, PSD-native export and Blender-native export remain outside the current scope.

## 3. Shared face coordinates

All assembled face elements use normalized face units (`u`).

- Head guide: 1.10 × 1.50 u.
- Eye center line: Y = 0.76 u.
- Nose center: Y = 1.02 u.
- Mouth center: Y = 1.24 u.
- Positive Y points down.
- Positive X points to character-right.

The head outline is a placement guide, not production artwork. It is excluded from all feature exports.

## 4. AdjustableEye component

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

## 5. Nose

The nose remains intentionally minimal:
- A / Line;
- B / Angular plane;
- C / Soft;
- D / Minimal point.

Scale and horizontal offset remain independent from eyes and mouth.

## 6. AdjustableMouth component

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

## 7. Geometry and rendering rules

- Eye and mouth source paths are not redrawn as substitute geometry.
- Face placement is an outer transform and does not alter source component path definitions.
- `eyes.svg`, `nose.svg` and `mouth.svg` share the same face viewBox and origin.
- `eye.svg` and `mouth-component.svg` use their original local component viewBoxes.
- The head-placement guide appears only in assembled previews.
- SVG outputs have transparent backgrounds.

## 8. Acceptance criteria

The component port is considered integrated when:
1. All ten eye presets use the same source SVG component.
2. Eye palette, pointer-follow, blink, auto blink and reduced-motion behavior work.
3. All nine source phoneme poses and ten source expression poses render.
4. All four mouth controls modify the original eight-value shape tuple.
5. Mouth pose selection, morphing, loop and pause share the same face definition.
6. Face-layer exports share one coordinate frame.
7. Standalone exports retain source component viewBoxes.
8. Earlier schema 2.1 face definitions remain importable.

The Figma visual comparison and target illustration-application import validation remain separate review steps.
