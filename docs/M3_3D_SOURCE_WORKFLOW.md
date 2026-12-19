# M3 — 3D Character Source & 2D Facial Emotions

**Status:** Active architecture decision / implementation plan  
**Source asset reviewed:** `Char-rigged.glb`  
**Canonical character source:** Rigged 3D model  
**Facial acting system:** Existing eli_lab 2D emotion artwork

## Architecture decision

The rigged 3D model becomes the canonical source for the entire character: body, head volume, proportions, skeleton, skinning, body motion and camera relationship.

Facial acting remains deliberately 2D. The character's emotions are made from the existing eli_lab facial components and artwork: eyes, eyelids, pupils/gaze, eyebrows, nose and mouth shapes. These 2D elements attach to the 3D head and follow its position, rotation and camera projection. They are not converted into facial bones, blendshapes or a newly invented 3D face rig.

This is a 3D character with a 2D emotional face—not a conventional 3D facial-animation pipeline.

The previous parametric 2D body and pose construction is retired from the active workflow for new characters. It must not remain a parallel body authoring system. Existing files and export code may be retained temporarily for backward compatibility and migration, but no further feature development is planned for the old 2D body.

## Three production modes

1. **3D character + 2D emotions** — render the rigged character and composite the 2D emotional face onto its head. This is the primary workflow.
2. **2D derivative** — render selected 3D camera views/frames, then trace or simplify the body and other visual regions into editable 2D layers. The 2D emotion system remains available as native editable artwork.
3. **Hybrid** — combine the 3D render with 2D traced layers, linework, colour regions and the 2D emotion artwork.

The source GLB and expression definitions remain non-destructive and independently editable.

## Current implementation status

The first active application slice is now in the repository:

- A dedicated MODEL / 3D workspace is the default landing view.
- A user can choose a local binary `.glb` file or drop it into the viewport.
- The viewer uses Three.js r187 with GLTFLoader and OrbitControls.
- It frames the loaded model, supports orbit/pan/zoom and front/left/right/back camera presets.
- It exposes available animation clips with play/pause, looping and timeline scrubbing.
- It provides an optional skeleton overlay and model statistics (nodes, meshes, skins, joints, morph target count and clips).
- The old BODY LAB, POSE LAB, POSE REVIEW and 2D hair/accessory/clothing panels are no longer in the active navigation.
- The full-character SVG export action was removed. The face package now contains only 2D face/emotion assets; it no longer emits the retired 2D body or assembled full-character SVG.

**Important limitation:** the GLB is loaded from a user-selected local file and is not bundled in the repository. Select it again after a new browser session. The 2D emotion artwork is not yet attached to the 3D head; that work is M3.2–M3.3.

## Source GLB inspection

The supplied GLB is glTF 2.0 and contains:

- 69 nodes, including a humanoid joint hierarchy rooted at `Hips`.
- 3 skinned mesh objects / skins, each with 65 joints.
- A dedicated `Head` joint parented under `Neck`.
- 40 morph targets on each mesh, named `RB_Pose_*`.
- Five animation clips: `Idle`, `Jog`, `Sprint`, `Walk`, `Jump`.

The `RB_Pose_*` morph targets are not named facial-emotion channels. The supplied asset has no identified dedicated facial bones or facial morph targets. This is not a blocker: facial emotion is intentionally supplied by eli_lab's 2D artwork.

## System boundaries

### 1. 3D character source

Owns:
- GLB/glTF import and validation.
- Complete body and head geometry, skeleton, skinning and body animation.
- Head joint transform and the coordinate frame used by facial attachment.
- Materials, textures, camera, lighting and render settings.
- Source asset preservation and project-side import settings.

The imported GLB is immutable source data. Store project-side settings separately; do not silently rewrite the model.

### 2. 2D emotion system

Reuse the existing eli_lab components and expression model:
- AdjustableEye, including eye opening, gaze, pupil, tilt and presentation controls.
- Eyebrows and their shape/position/opacity controls.
- Existing nose and mouth artwork.
- Coordinated 2D emotional expressions and mouth-shape artwork.

These remain 2D drawing components. They may be rendered as transparent sprites, SVG/canvas artwork or equivalent 2D layers, then composited in the 3D scene. Do not convert the emotion library into 3D blendshapes as part of this milestone.

Expression definitions remain model-independent. Per-character fitting data is stored separately from the emotion itself.

### 3. Facial attachment and projection

Each 3D model receives a small facial-binding profile calibrated in head-local space. It records:
- Left/right eye centres and local 2D feature frames.
- Left/right brow anchors and local frames.
- Nose position.
- Mouth centre, width and local frame.
- Optional offsets, scale, rotation and surface/depth ordering.

The 2D artwork follows the 3D head joint and the active camera. The implementation must preserve the artwork's 2D character while correctly tracking head movement, perspective and head turn.

Do not assume that a single flat screen-space overlay will remain aligned during head rotation. Validate a head-oriented projection/placement method against front, three-quarter and profile views. Any hidden/far-side handling should be deliberate and based on the actual head orientation, not generic assumptions.

Landmarks are calibrated per model. Never infer exact facial positions from generic humanoid proportions.

### 4. Retired 2D body construction

The old M1.6 body geometry and M1.7 pose/articulation system are no longer part of the active new-character workflow:
- No new body-proportion editor.
- No new 2D body pose presets or joint controls.
- No extension of the old front-view support/balance diagnostic.
- No parallel 2D body renderer as the canonical character source.

Keep only the minimum code and migration support required to open older character definitions or export their legacy content. Remove legacy body/pose panels from the active UI when the 3D workflow replaces them; do not delete compatibility data before migration behaviour is verified.

### 5. 2D tracing and output

From a selected camera, animation clip and frame:
- Capture deterministic renders.
- Generate available contour/line, flat-colour and depth/material passes.
- Trace or simplify selected regions into editable 2D layers.
- Keep the original 3D source untouched.
- Preserve camera, frame, scale and registration metadata.
- Allow the 2D emotion layer to remain editable and independent.

Tracing is a derivative/finishing operation, not a second body-construction system.

## Milestones

### M3.0 — 3D source acceptance and import contract
- [x] Add local `.glb` file selection and drag/drop import through GLTFLoader.
- [x] Keep the imported GLB data intact; the viewer applies a separate framing transform only.
- [x] Report node, mesh, skin, joint, morph-target and animation counts.
- [ ] Keep the supplied GLB in a durable project asset location (the current importer uses local file selection).
- [ ] Confirm visual orientation, scale, rest pose and material appearance in the studio.
- [ ] Inspect all five animation clips and document their intended use.
- [ ] Inspect the 40 pose morph targets and keep them distinct from facial emotions.
- [ ] Record glTF version, mesh/skin counts, joint names, animation names and source metadata.
- [ ] Handle missing skins, invalid joints, missing buffers and unsupported extensions safely.
- [ ] Store per-model import metadata separately from the GLB.

**Acceptance:** the supplied model loads without losing skinning, clips or morph targets.

### M3.1 — 3D viewer and animation transport
- [x] Add a model viewport with orbit, pan, zoom, front/side/back presets and reset.
- [x] Add clip selection, play/pause, looping and timeline scrubbing.
- [x] Add optional skeleton visualization and joint/mesh/animation count inspection.
- [ ] Add selected-joint transform readout and joint selection.
- [ ] Add a non-destructive rest-pose view.
- [ ] Verify viewer interaction does not mutate imported source data in browser-level review.

**Acceptance:** Idle/Jog/Sprint/Walk/Jump can be inspected and scrubbed while the mesh and skeleton remain aligned.

### M3.2 — 2D emotion anchors and head tracking
- [ ] Define a per-model facial-binding profile in head-local coordinates.
- [ ] Calibrate eye, brow, nose and mouth anchors manually.
- [ ] Add visible calibration guides in front and three-quarter views.
- [ ] Attach the 2D emotion layer to the Head joint and active camera.
- [ ] Establish head-turn behaviour for feature scale, perspective and far-side visibility.
- [ ] Verify that the 2D face remains aligned during all five body clips and head movement.

**Acceptance:** facial artwork follows the 3D head without becoming 3D geometry or drifting in screen space.

### M3.3 — Existing 2D emotion integration
- [ ] Reuse the existing AdjustableEye, eyebrow, nose, mouth and coordinated emotion definitions.
- [ ] Render them as 2D artwork composited into the 3D character viewport.
- [ ] Preserve the existing expression parameters and visual language.
- [ ] Allow emotion selection/preview while the body animation is playing or scrubbed.
- [ ] Keep emotion definitions separate from GLB, skeleton and animation data.
- [ ] Add regression tests proving the existing standalone 2D components still render as before.

**Acceptance:** the same saved 2D emotion can be previewed on the 3D character and in the standalone 2D face tools.

### M3.4 — 2D tracing and cleanup
- [ ] Capture deterministic 3D camera views and animation frames.
- [ ] Generate contour/line and optional flat/depth passes.
- [ ] Trace or simplify the body and selected visual regions into editable layers.
- [ ] Keep 2D facial emotions as native editable artwork.
- [ ] Preserve alignment and camera/frame metadata across exports.
- [ ] Provide comparison and non-destructive reset to the 3D source render.

**Acceptance:** front, three-quarter and profile derivatives remain aligned to the selected 3D frame.

### M3.5 — 3D / 2D / Hybrid production package
- [ ] Add output mode selection.
- [ ] Package the original GLB with project metadata and facial-binding profile.
- [ ] Package reusable 2D emotion definitions and per-model fitting data.
- [ ] Export rendered frames and/or aligned 2D derivative layers.
- [ ] Verify import/export round trips and legacy character migration.

**Acceptance:** a project reopens with its GLB, animation, bindings, emotions and derivatives intact.

## Technical constraints

- Body animation and 2D emotional acting are independent tracks.
- Do not rename or overload `RB_Pose_*` morph targets as emotion channels.
- Facial emotions remain 2D artwork; no facial bones, blendshape authoring or automatic facial deformation in M3.
- A 2D overlay must follow the head in 3D space; a fixed screen-space sticker is insufficient.
- Prefer a maintained glTF runtime that preserves skinning, animation and morph targets over a custom 3D engine.
- Retire old 2D body/pose construction for new characters. Preserve only migration and legacy compatibility until it is safe to remove.
- Keep per-model binding data separate from model-independent emotion definitions.

## Explicitly deferred

- Facial bones, blendshape generation and 3D facial deformation.
- Automated facial landmark inference.
- Arbitrary rig retargeting.
- Physics, IK and procedural gait.
- Automatic vectorization that claims to reproduce an illustration faithfully.
