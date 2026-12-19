# Facial Design & Performance System

**Status:** Active architecture  
**Primary output:** Model-independent 2D facial artwork and performance assets  
**Optional source material:** Rendered/reference views from 3D models or other image sources

## Core decision

The project is not primarily a 3D character editor. The central product is the facial system: construction, feature relationships, expression, articulation and reusable 2D output.

A 3D model may be used as a source for reference renders. It is not the canonical runtime character, and the editor does not need a live 3D viewport to design a face. Static multi-angle head plates are enough for the initial calibration workflow.

The face must remain useful without a 3D model. Sticker output is a valid immediate use, not merely a temporary fallback.

## Reference plate workflow

The reference set uses five views of the same head, matching the artist-provided transparent renders:

| Plate | Yaw | Purpose |
|---|---:|---|
| Head / front | 0° | Primary facial feature calibration |
| Head / left 45° | −45° | Left three-quarter feature projection |
| Head / right 45° | +45° | Right three-quarter feature projection |
| Head / left profile | −90° | Left profile feature projection |
| Head / right profile | +90° | Right profile feature projection |

Reference images are imported by the user. The Reference Plates workspace supports filename-aware batch import for front.webp, l45.webp, r45.webp, l.webp and r.webp. The optional GLB viewer does not currently render or export these plates automatically. For a stable reference set, use a fixed camera, consistent orthographic scale, neutral lighting and a repeatable neutral pose when preparing the source images.

The current Reference Plates workspace stores each image and its vector trace in browser-local IndexedDB. Image bytes and traced paths stay in the current browser profile; they are not uploaded or included in a face package. Per-view overlay calibration and the active main-preview selection are stored separately in localStorage.

Each plate can display the live 2D feature artwork (brows, eyes, nose and mouth) with the matching yaw already supported by the face renderer. Scale, horizontal/vertical position and opacity are adjustable and saved independently for each view.

**Trace to Vector** converts the transparent alpha silhouette and dark line art into two SVG path layers in the shared HeadRig source frame. **Use Vector in Face Assembly** replaces the procedural head base with that traced vector while keeping the facial features editable. The same per-view calibration is applied to the feature group in the main Face Assembly. Switching off the vector preview restores the procedural head.

## Facial construction

The existing face system remains the construction source:
- AdjustableEye remains the eye component instrument.
- AdjustableMouth remains the mouth component instrument.
- Brows, nose, face layout and head construction stay separate from those source components.
- Feature SVGs share the face coordinate frame and can be used as independent layers.

Do not create a second editor for the same eye or mouth geometry. Extend the current controls and rendering path.

## Emotion is not speech

Two data tracks must remain independent:

1. **Emotion / expression:** eye aperture, gaze, brow position/shape, cheek or other non-speech facial cues, and emotional mouth contribution.
2. **Speech / viseme:** the mouth shape required by a spoken sound at a specific time.

They must compose rather than overwrite each other. A smiling expression can speak; tired eyes can speak; surprise can speak. Speech should control the mouth articulation layer while expression remains active in the other features and may contribute an emotional mouth modifier.

The current mouth presets are a useful shape bank, not a complete lip-sync engine. Full phoneme/viseme mapping, timing, coarticulation, audio synchronization and timeline editing are future milestones.

## Output contract

The current outputs are:
- Editable face definition JSON.
- When a traced reference is active, the assembled SVG, PNG/sticker PNG, individual facial SVG layers and face package use that traced head and active calibration. The ZIP includes reference-head.json and preview-calibration.json alongside the assembled SVG.
- Assembled face SVG.
- Individual head/eye/brow/nose/mouth SVGs.
- Face package ZIP.
- Paper-background face PNG.
- Transparent sticker PNG.

Future output metadata should describe:
- Stable feature IDs and layer order.
- Shared coordinate frame and view/angle identifier.
- Per-feature anchors and pivots.
- Expression preset data.
- Viseme identity and timing.
- Playback frame rate and sequence duration.
- Export dimensions, transparent bounds and atlas layout.

A future Blender adapter may turn the exported 2D assets into separate planes, a sprite sequence or a controllable 2D rig. It must not require facial geometry to be rebuilt as a 3D mesh. A single flat front sticker should not be presented as a solution for a rotating 3D head; view-specific sets or an explicit projection method are required.

## Milestones

### F1 — Reference plates & calibration
- [x] Make face authoring the default workspace.
- [x] Keep the 3D viewer optional and separate from face construction.
- [x] Import five static reference views.
- [x] Store plate images in browser-local IndexedDB.
- [x] Add a five-angle head reference set: front, left/right 45°, left/right profile.
- [x] Add per-view feature overlays using the existing face yaw projection.
- [x] Add per-view opacity, scale and X/Y calibration.
- [x] Trace transparent head renders into editable vector silhouette and line-art paths.
- [x] Use a traced reference head as the Face Assembly base while preserving live feature editing.
- [x] Apply reference alignment to the main assembled preview.
- [ ] Add plate sets/projects that can be exported and transferred between browsers.
- [ ] Add reusable camera/scale/landmark metadata for prepared render sets.

**Acceptance:** the artist can return to the same browser and reopen the five imported head plates and independent angle alignments without affecting face geometry.

### F2 — Modular facial feature system
- [x] Preserve separate eye, brow, nose and mouth artwork layers.
- [x] Preserve the existing AdjustableEye and AdjustableMouth editors.
- [x] Keep one AdjustableEye renderer shared by Eye Lab and the assembled face; verify live gaze, pupil scale, iris colour and lid opening.
- [x] Add full-face live context previews inside Eye Lab and Mouth Lab.
- [ ] Normalize feature pivots/anchors and stable export IDs.
- [ ] Add independent upper/lower eyelid and pupil/gaze layer controls where required.
- [ ] Validate layer interchange in an external SVG editor.

**Acceptance:** each feature can be edited, hidden, repositioned and exported without changing unrelated features.

### F3 — Coordinated expression system
- [ ] Establish an expression schema independent from mouth phonemes/visemes.
- [ ] Compose brows, eyes, gaze and emotional mouth modifiers into one expression.
- [ ] Provide expression preview and a reusable preset library.
- [ ] Test cross-composition, e.g. smile + speaking, tired + speaking and surprise + speaking.

**Acceptance:** emotion remains active while speech articulation changes independently.

### F4 — Viseme bank & lip-sync foundation
- [ ] Review the existing mouth phoneme bank against the target visual style.
- [ ] Define phoneme-to-viseme groups and language-neutral viseme IDs.
- [ ] Add timed viseme events and neutral/rest transitions.
- [ ] Implement coarticulation/interpolation between adjacent mouth shapes.
- [ ] Keep raw phoneme labels separate from visual mouth pose identities.

**Acceptance:** a timed viseme sequence plays predictably and can be edited without changing the expression track.

### F5 — Facial performance timeline
- [ ] Add a timeline with expression and speech tracks.
- [ ] Add keyframe/event editing, playback, scrubbing and loop regions.
- [ ] Support manual timing first; audio-driven analysis remains an optional later input.
- [ ] Define deterministic frame-rate export.

**Acceptance:** the same timeline produces repeatable preview and frame sequences.

### F6 — Sprite/SVG/PNG export
- [x] Export assembled face SVG and independent feature SVG layers.
- [x] Export transparent face PNG for sticker use.
- [ ] Add transparent-bound cropping and resolution controls.
- [ ] Add per-expression sprite sequences and atlas packing.
- [ ] Export a manifest containing coordinate, pivot, frame-rate and timing metadata.

**Acceptance:** an exported package can be consumed outside the editor without hand-reconstructing layer order or timing.

### F7 — Blender integration
- [ ] Define a simple Blender-facing metadata contract.
- [ ] Import layered SVG/PNG assets as separate planes or sprite elements.
- [ ] Provide optional control objects for expression and viseme selection.
- [ ] Validate orientation, scale, pivots and frame timing in Blender.
- [ ] Keep the Blender integration as an adapter; the face system remains the source of truth.

**Acceptance:** a face performance package can be brought into Blender as editable 2D elements without rebuilding the facial design.
