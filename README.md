# eli_lab — Facial Design & Performance System

eli_lab is a **2D facial design and performance system**. Its core is the editable face: eyes, brows, nose, mouth, expressions and the future lip-sync/performance layer. A face can be used directly as a drawing, sticker, SVG asset or sprite source.

## Current direction

- The face editor is the default workspace. Existing AdjustableEye and AdjustableMouth instruments remain the source of the eye and mouth components.
- Facial features are authored as independent 2D layers in a shared normalized coordinate system.
- Emotional expression and speech articulation are separate tracks. An expression such as tired, smiling or surprised can coexist with a spoken mouth viseme.
- 3D models are optional visual sources, not runtime character containers or prerequisites for facial authoring.
- Reference plates use five views of the same head: front, left/right 45°, and left/right profile.
- Later exports will extend the existing SVG/JSON foundation toward transparent sprite sheets and Blender-facing 2D planes/rig metadata.

## Current app state

**FACE / EMOTIONS** opens by default. The existing Construct, Eye Lab and Mouth Lab remain the active authoring tools.

**REFERENCE PLATES** supports five head views:
- Front.
- Left 45° and right 45°.
- Left profile and right profile.

Use IMPORT FIVE-VIEW SET to load front.webp, l45.webp, r45.webp, l.webp and r.webp into their matching angle slots automatically, or import one image into the currently selected slot. Each imported plate can display the current brows, eyes, nose and mouth artwork rendered at the matching head yaw. Opacity, scale and X/Y alignment are calibrated separately per view. This is a visual reference overlay; it does not rewrite the face geometry or simulate a 3D projection.

Images are stored in this browser profile using IndexedDB. They are not uploaded and are not embedded in face packages. Overlay alignment values are stored locally in localStorage.

**Transparent sticker PNG** exports the current assembled face with alpha transparency. The existing paper-background preview PNG, assembled SVG, per-feature SVG and face package exports remain available.

**3D REFERENCE** keeps the earlier GLB inspector as an optional source-inspection utility. It can load a local GLB and inspect animation/skeleton data, but it does not generate reference plate renders automatically and does not attach the 2D face to the 3D head.

## Head renderer correction

The head source outline uses a 320-unit coordinate frame centered at X=160. The neck, ears and painted face planes had used local coordinates around X=0 before being placed inside that source frame, shifting parts of the head assembly out of alignment. The renderer now applies the same center offset to those parts.

The AdjustableEye renderer is shared by the standalone Eye Lab and the assembled face; gaze, pupil size, iris colour and opening are mapped through the same derived eye state. Eye Lab and Mouth Lab also show a full-face context preview driven by their live nested-editor state.

## Architecture boundaries

- Do not restore the old 2D body/pose system as a parallel character authoring path. Its code/data remain for legacy compatibility only.
- Do not treat a single flat facial sticker as a complete 3D projection solution. Front, three-quarter and profile artwork need view-specific calibration or another controlled projection workflow.
- Keep emotion state separate from phoneme/viseme state.
- Do not label the existing phoneme mouth presets as a complete lip-sync engine. Timing, coarticulation, audio synchronization and a performance timeline remain future work.
- Keep the 2D face usable independently of Blender or any 3D renderer.

## Milestones

See docs/FACIAL_PERFORMANCE_SYSTEM.md for the F1–F7 sequence and acceptance boundaries, docs/ROADMAP.md for the active roadmap, and docs/MILESTONES.md for historical implementation records.

## Optional 3D reference utility

The viewer uses Three.js 0.187.0 and its GLTFLoader / OrbitControls addons through a pinned jsDelivr import map. The previously inspected Char-rigged.glb remains an example source, but the app does not bundle it.
