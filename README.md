# eli_lab — Character Design Studio

The studio is moving to a **3D-source character workflow with 2D facial emotions**.

## Core direction

- The rigged 3D model is the canonical source for the entire character: body, head, proportions, skeleton, skinning and motion.
- Facial acting remains the existing eli_lab 2D emotion system: eyes, brows, nose, mouth and coordinated emotional artwork.
- The 2D face attaches to the 3D head and follows its movement and camera projection. It is not converted into facial bones or blendshapes.
- Characters can be rendered as 3D with 2D emotions, traced into 2D derivatives, or produced as a hybrid.

The old M1.6 2D body and M1.7 2D pose systems are retired from the active workflow for new characters. Legacy character files remain supported during migration; the old body must not continue as a parallel authoring path.

## Current source asset

`Char-rigged.glb` is the initial integration target. Its inspected structure includes 69 nodes, 3 skinned meshes, 65 joints per skin, 40 `RB_Pose_*` morph targets per mesh and five clips: Idle, Jog, Sprint, Walk and Jump. These are body/pose channels, not facial-emotion channels.

## Development plan

See:
- `docs/M3_3D_SOURCE_WORKFLOW.md` — architecture decision and M3.0–M3.5 implementation plan.
- `docs/ROADMAP.md` — active roadmap and legacy milestone status.
- `docs/MILESTONES.md` — historical implementation and acceptance record.
- `docs/M2_MILESTONE_PLAN.md` — legacy 2D presentation work and compatibility boundary.

The 3D viewer/importer and the 2D emotion attachment are planned; they are not yet implemented.
