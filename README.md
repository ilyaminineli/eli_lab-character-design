# eli_lab — Facial Design & Performance System

eli_lab is becoming a **2D facial design and performance system**. Its core is the editable face: eyes, brows, nose, mouth, expressions and the future lip-sync/performance layer. A face can be used directly as a drawing, sticker, SVG asset or sprite source.

## Current direction

- The face editor is the default workspace. Existing AdjustableEye and AdjustableMouth instruments remain the source of the eye and mouth components.
- Facial features are authored as independent 2D layers in a shared normalized coordinate system.
- Emotional expression and speech articulation are separate tracks. An expression such as tired, smiling or surprised can coexist with a spoken mouth viseme.
- 3D models are optional visual sources, not runtime character containers or prerequisites for facial authoring.
- Imported reference plates provide a consistent visual basis: full-body T-pose front/side, head front, three-quarter and profile.
- Later exports will extend the existing SVG/JSON foundation toward transparent sprite sheets and Blender-facing 2D planes/rig metadata.

## Current app state

**FACE / EMOTIONS** opens by default. The existing Construct, Eye Lab and Mouth Lab remain the active authoring tools.

**REFERENCE PLATES** currently supports five local image slots:
- Head front (with adjustable eyes/brows/nose/mouth artwork overlay).
- Head three-quarter.
- Head profile.
- Full-body front T-pose.
- Full-body side T-pose.

Images are stored in this browser profile using IndexedDB. They are not uploaded and are not yet embedded in face project packages. Overlay alignment values are stored locally in localStorage. The overlay is a calibration guide; it does not rewrite the face geometry.

**Transparent sticker PNG** exports the current assembled face with alpha transparency. The existing paper-background preview PNG, assembled SVG, per-feature SVG and face package exports remain available.

**3D REFERENCE** keeps the earlier GLB inspector as an optional source-inspection utility. It can load a local GLB and inspect animation/skeleton data, but it does not generate reference plate renders automatically and does not attach the 2D face to the 3D head.

## Architecture boundaries

- Do not restore the old 2D body/pose system as a parallel character authoring path. Its code/data remain for legacy compatibility only.
- Do not treat a single flat facial sticker as a complete 3D projection solution. Front, three-quarter and profile artwork need separate view calibration or another controlled projection workflow.
- Keep emotion state separate from phoneme/viseme state.
- Do not label the existing phoneme mouth presets as a complete lip-sync engine. Timing, coarticulation, audio synchronization and a performance timeline remain future work.
- Keep the 2D face usable independently of Blender or any 3D renderer.

## Milestones

See docs/FACIAL_PERFORMANCE_SYSTEM.md for the F1–F7 sequence and acceptance boundaries, docs/ROADMAP.md for the active roadmap, and docs/MILESTONES.md for historical implementation records.

## Optional 3D reference utility

The viewer uses Three.js 0.187.0 and its GLTFLoader / OrbitControls addons through a pinned jsDelivr import map. The previously inspected Char-rigged.glb remains an example source, but the app does not bundle it.
