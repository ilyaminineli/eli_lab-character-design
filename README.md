# eli_lab — Character Design Studio

The studio is moving to a **3D-source character workflow with 2D facial emotions**.

## Core direction

- The rigged 3D model is the canonical source for the entire character: body, head, proportions, skeleton, skinning and motion.
- Facial acting remains the existing eli_lab 2D emotion system: eyes, brows, nose, mouth and coordinated emotional artwork.
- The 2D face will attach to the 3D head and follow its movement and camera projection. It is not converted into facial bones or blendshapes.
- Characters can be rendered as 3D with 2D emotions, traced into 2D derivatives, or produced as a hybrid.

The old M1.6 2D body and M1.7 2D pose systems are retired from the active workflow for new characters. Legacy character files remain supported as needed for migration; the old body must not continue as a parallel authoring path.

## Current app state

The default workspace is **MODEL / 3D**. Choose the local `Char-rigged.glb` file with LOAD RIGGED GLB (or drop it onto the viewport). The viewer supports orbit, pan, zoom, front/left/right/back camera views, animation selection, playback, looping, timeline scrubbing and an optional skeleton display.

The GLB is not bundled in the repository yet, so select it again after a fresh browser session. The 2D face/emotion tools remain available under FACE / EMOTIONS, EYE LAB and MOUTH LAB. Their attachment to the 3D head is the next integration milestone (M3.2–M3.3).

The full-character SVG export was removed from the active UI. Face packages now export only the 2D emotion/face assets, not the retired 2D body.

## Current source asset

`Char-rigged.glb` is the initial integration target. Its inspected structure includes 69 nodes, 3 skinned meshes, 65 joints per skin, 40 `RB_Pose_*` morph targets per mesh and five clips: Idle, Jog, Sprint, Walk and Jump. These are body/pose channels, not facial-emotion channels.

## Development plan

See:
- `docs/M3_3D_SOURCE_WORKFLOW.md` — architecture decision and M3.0–M3.5 implementation plan.
- `docs/ROADMAP.md` — active roadmap and legacy milestone status.
- `docs/MILESTONES.md` — historical implementation and acceptance record.
- `docs/M2_MILESTONE_PLAN.md` — legacy 2D presentation work and compatibility boundary.

## Runtime dependency

The browser viewer uses Three.js `0.187.0` and its GLTFLoader / OrbitControls addons through a pinned jsDelivr import map. Core and addons are pinned to the same version.
