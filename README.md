# eli_lab — Character Design Studio

eli_lab Character Design Studio 1.10.0 / schema 3.1.0. The current face preview and head-contour controls remain deliberately independent from body, hair, accessory and clothing construction.

The M2.0 presentation schema is integrated into the character definition: independent hair, accessory, clothing and rig-inspector records with legacy migration and JSON round-trip tests. This is data integration only; hair, accessory and garment rendering are separate future milestones.

See `docs/M2_MILESTONE_PLAN.md` and `docs/PRESENTATION_SYSTEM.md` for the system boundaries and next implementation stages.

## M3 direction

The studio is transitioning to a 3D-source workflow: a rigged 3D model becomes the canonical source for form, body pose and camera. The existing coded facial system remains the reusable expression layer. Characters can be rendered directly in 3D, traced/simplified into 2D, or used in a hybrid workflow. See `docs/M3_3D_SOURCE_WORKFLOW.md` for the architecture decision, inspection of the supplied GLB, system boundaries and milestones.

## M2 retained foundation

The existing 2D head/body construction, presentation schema, hair, accessory and clothing work remains available for legacy characters and 2D finishing. It is no longer the required anatomy-authoring path for new 3D-source characters.

## Important boundary

This is a foundation module, not yet integrated into the production character normalizer, renderer, UI or exports. M1.7.1 artist acceptance remains an explicit entry gate for any rig deformation, IK or depth-aware work.

## M1.4 Head Playground

The Figma HeadRig is integrated as a native studio view and edits the same saved character definition as Construct, Head Lab and Visual Review.

- `src/head-playground.js` — maps the five Figma controls and four compound proportion presets into the shared head/view schema.
- `src/renderer.js` — draws the shared continuous head, actual eli_lab eye/mouth components, construction guides and the M1.4 region-plane palette.
- `assets/head-base-m1.4-reference.svg` — editable vector reconstruction of the supplied M1.4 reference plate.
- `tests/head-playground.test.js`, `tests/head-reference.test.js` — geometry round-trip, preset and reference asset tests.

Use **HEAD PLAYGROUND** for the Figma control surface, **HEAD LAB** for detailed construction parameters, and **VISUAL REVIEW** for the six-view matrix.


### Head System

The Figma M1.4 HeadRig is the primary **HEAD SYSTEM** editor. The previous detailed contour controls remain under **ADVANCED HEAD**. The source eight-ring construction and parent tilt transform are shared by normal face rendering and head exports; AdjustableEye and AdjustableMouth render into the HeadRig feature slots.

## M3 architecture plan

### M3 — 3D Character Source, Facial Performance & 2D Derivatives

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
