# M3 — Optional 3D Reference Viewer

**Status:** Optional reference utility; no longer the main architecture  
**Primary architecture:** [Facial Design & Performance System](FACIAL_PERFORMANCE_SYSTEM.md)

## Why this document changed

The earlier M3 plan treated a rigged 3D character as the canonical character source and proposed attaching 2D facial emotions to its head. That direction has been superseded.

The core product is now a model-independent 2D facial system. The editor should work without a 3D asset, and the immediate outputs include SVG layers and transparent sticker PNGs. A 3D model can still be useful for preparing reference material, but a live model viewer or a runtime head attachment is not a prerequisite.

## Retained viewer

The existing MODEL / 3D workspace is retained as **3D REFERENCE**:
- Load a local GLB file.
- Inspect front/left/right/back views.
- Inspect skeleton and model statistics.
- Play, loop and scrub available body animation clips.

It does not produce static reference plate images, export render passes or attach the 2D face. Those are not currently implemented.

## Reference plate preparation

For the five reference slots, prepare images externally and import them through Reference Plates:

1. Full body, front T-pose.
2. Full body, side T-pose.
3. Head, front.
4. Head, three-quarter.
5. Head, profile.

For consistency, use a fixed camera, neutral pose, repeatable orthographic scale and neutral lighting. The front head image is currently the only plate with a facial feature overlay.

## Previously reviewed GLB

The supplied Char-rigged.glb was inspected as a possible reference source. Its structure included a humanoid joint hierarchy, three skinned meshes, 65 joints per skin, 40 RB_Pose_* morph targets per mesh and body clips named Idle, Jog, Sprint, Walk and Jump. The pose morph targets were not identified as facial-expression channels.

This analysis remains useful for source selection, but it does not require the application to render the model as its main preview or bind facial stickers to its head.

## Deferred, not active

- Runtime 2D facial overlay attached to a 3D head.
- Per-model head-local facial binding and camera projection.
- GLB-to-reference-plate render automation.
- 3D facial bones, blendshapes or a facial mesh.
- A 3D character production pipeline.

The next active work is defined by F1–F7 in [FACIAL_PERFORMANCE_SYSTEM.md](FACIAL_PERFORMANCE_SYSTEM.md).
