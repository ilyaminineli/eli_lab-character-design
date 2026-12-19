# M3 — 3D Character Source, Facial Performance & 2D Derivatives

**Status:** Architecture decision / implementation plan  
**Source asset reviewed:** `Char-rigged.glb` (Rigbake export)  
**Target:** Make a rigged 3D character the canonical spatial source while retaining eli_lab's coded facial-expression system as a reusable performance layer.

## Architecture decision

The character's 3D model is the canonical source for volume, proportions, body rig, pose, camera and lighting. The existing 2D construction system is no longer the primary anatomy authoring path for new characters. Its useful work is retained as the facial feature and expression system, plus optional tracing and 2D finishing tools.

A character may be used in three equivalent output modes:

1. **3D —** render the rigged model directly, with facial performance applied.
2. **2D trace —** project/render chosen views and trace or simplify them into editable 2D layers.
3. **Hybrid —** keep the 3D body/head render and combine it with editable 2D facial features, linework, colour regions or composited elements.

Do not force every character through a destructive conversion. The source model and expression data remain editable and round-trippable.

## Source GLB inspection

The supplied GLB is glTF 2.0 and contains:

- 69 nodes, including a humanoid joint hierarchy rooted at `Hips`.
- 3 skinned mesh objects / skins, each with 65 joints.
- A dedicated `Head` joint parented under `Neck`.
- 40 morph targets on each mesh, named `RB_Pose_*`.
- Five animation clips: `Idle`, `Jog`, `Sprint`, `Walk`, `Jump`.

The morph targets are pose bake channels, not named facial controls. The animation clips animate body/joint transforms and weights. No facial bone rig, eye meshes or mouth meshes were identified in the asset. Treat facial animation as an independent layer until an explicitly authored facial rig is supplied.

## System boundaries

### 1. 3D character source

Owns:
- GLB/glTF import and validation.
- Skeleton, skinning, body animation, head transform and camera.
- Material and texture references.
- Model scale, coordinate-system conversion and root orientation.
- Original asset preservation and source fingerprint.

The imported model must not be silently rewritten. Import should keep the source file and store project-side settings separately.

### 2. Facial performance (reuse existing eli_lab components)

Reuse the existing `AdjustableEye`, `AdjustableMouth`, eyebrow, nose and coordinated-expression work. Do not rewrite these as a second independent expression editor.

The existing renderer stores expression inputs and creates 2D artwork. Add a projection/attachment adapter that positions these features relative to the 3D head, using stable facial landmarks and the live head transform.

Initial attachment targets:
- Left/right eye centre and eye frame.
- Left/right brow baseline and brow frame.
- Nose bridge/root and tip.
- Mouth centre, width and local surface frame.
- Optional cheek/ear landmarks for later extensions.

Landmarks should be authored or calibrated per model, then saved as a small rig-binding profile. Never infer their exact positions from generic humanoid proportions.

Expression values remain model-independent. A saved expression should be reusable across compatible characters, with per-character fitting adjustments stored separately.

### 3. 2D derivative pipeline

Support a non-destructive operation from a selected camera/view and frame:

- Render the 3D source with deterministic camera and output settings.
- Produce a clean line/contour pass and optional flat/material/normal/depth passes where available.
- Allow traced output to be simplified into editable paths/layers.
- Preserve registration, view/camera metadata and source references.
- Export aligned SVG/PNG/layered assets without modifying the 3D source.

Tracing is an output/finishing stage, not an alternative hand-authored anatomical model.

### 4. Output modes

A per-character output mode selects:
- `3d`: model and facial performance rendered together.
- `2d`: traced/finished 2D layers from a chosen camera or view.
- `hybrid`: 3D render plus selected editable 2D face/art layers.

Output mode must not duplicate or fork the character's canonical geometry or expression values.

## Milestones

### M3.0 — 3D source acceptance and import contract
- [ ] Keep the supplied GLB as an immutable source asset.
- [ ] Confirm visual orientation, scale, rest pose and material appearance in the studio viewer.
- [ ] Inspect all five source animations and document their intended use.
- [ ] Inspect the 40 pose morph targets and distinguish them from facial features.
- [ ] Record glTF version, mesh/skin counts, joint names, animation names and source metadata.
- [ ] Add robust import errors for missing skins, invalid joints, missing buffers and unsupported extensions.
- [ ] Store per-model metadata separately from the GLB.

**Acceptance:** the supplied model loads and renders correctly without losing skinning, animation clips or morph weights. No facial animation is claimed at this stage.

### M3.1 — 3D viewer and animation transport
- [ ] Add a model viewport with orbit, pan, zoom, front/side/rear camera presets and reset.
- [ ] Add clip selection, play/pause, looping and timeline scrubbing.
- [ ] Add skeleton/joint inspection and selected-joint transform readout.
- [ ] Add a neutral/rest-pose control that does not overwrite source animation data.
- [ ] Verify animation state and camera state do not mutate the imported source.

**Acceptance:** Idle/Jog/Sprint/Walk/Jump can be inspected and scrubbed; skeleton and mesh remain aligned.

### M3.2 — Facial landmark binding
- [ ] Define a per-model facial binding profile attached to the head joint/local head space.
- [ ] Add manual landmark calibration for eye centres, brows, nose and mouth.
- [ ] Display landmark guides over front and three-quarter views.
- [ ] Store local frames/orientation and optional surface offsets, not only screen-space pixels.
- [ ] Verify bindings follow head rotation and body animation.

**Acceptance:** all facial landmarks remain attached to the head through the five clips and camera movement.

### M3.3 — Existing expression engine integration
- [ ] Reuse AdjustableEye, AdjustableMouth, brows, nose and current coordinated expression definitions.
- [ ] Add a 3D attachment/projection adapter for those existing feature components.
- [ ] Preserve the current expression parameter model and phoneme/viseme capability.
- [ ] Support expression preview while scrubbing body clips.
- [ ] Keep face data separate from the imported GLB and body animation data.
- [ ] Add regression tests proving existing 2D face/eye/mouth output remains unchanged.

**Acceptance:** one expression can be previewed on the 3D character, then exported in the existing 2D format without changing its source values.

### M3.4 — 2D tracing and cleanup
- [ ] Capture deterministic views and frames from the 3D source.
- [ ] Generate line/contour and optional flat/depth passes.
- [ ] Trace or simplify chosen passes into editable 2D layers.
- [ ] Attach the coded 2D facial features as native editable layers when desired.
- [ ] Preserve alignment and camera metadata across exports.
- [ ] Provide a before/after comparison and non-destructive reset to the 3D render.

**Acceptance:** front, three-quarter and profile outputs align to the selected 3D frame and can be edited independently.

### M3.5 — 3D / 2D / Hybrid production and package
- [ ] Add per-character output mode selection.
- [ ] Export original GLB plus project metadata and facial binding profile.
- [ ] Export rendered frames and/or aligned 2D layers for 2D/hybrid workflows.
- [ ] Include expressions and model-independent expression presets in the package.
- [ ] Verify deterministic exports and import/export round trips.

**Acceptance:** a project can reopen with its 3D source, animation state, facial bindings, expressions and 2D derivatives intact.

## Technical constraints

- Keep body animation and facial performance as independent tracks.
- Do not rename or overload the GLB's `RB_Pose_*` morph targets as facial channels.
- The initial GLB has no named facial rig; do not promise blendshape lip-sync until an appropriate face rig or mesh deformation adapter exists.
- The first facial integration may be a 2D feature overlay attached to the 3D head. This is a valid hybrid workflow, not a temporary failure.
- Do not introduce a large custom 3D engine if a maintained glTF viewer/runtime can preserve the asset's skinning, animation and morph targets.
- Preserve the legacy 2D construction tools for existing character files and for direct 2D editing. Do not delete them as part of the transition.
- Keep all new model data optional and migration-safe for existing character JSON files.

## Explicitly deferred

- Automated rig retargeting across arbitrary GLB models.
- Automatic face landmark inference.
- Facial bone/morph generation.
- Physics, IK and procedural gait.
- Automatic vectorization that claims to reproduce an illustration faithfully.

These require separate evaluation after the source import and facial binding path is proven.
