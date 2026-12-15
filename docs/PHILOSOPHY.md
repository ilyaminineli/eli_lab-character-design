# ELI LAB Character Design Studio — Design Philosophy

**Version:** 0.8.0  
**Status:** Normalized head base with source-faithful eye and mouth components

## 1. A visual language, not a preset pack

ELI LAB defines a reusable geometric language for a head base and three independent face elements: eyes, nose and mouth. Individual characters are instances of that language. Identity comes from controlled choices and proportions, while construction logic remains recognizable.

A preset is a starting configuration, not the definition of the style. AdjustableEye and AdjustableMouth are component instruments; their source geometry remains distinct from face placement.

## 2. Geometry before decoration

Each part is described through normalized face placement and named semantic groups. Component-level geometry may use its own coordinate system. The face renderer maps it into the shared face frame without rewriting its internal paths.

The head base is production geometry. The centerline and vertical construction landmarks are a separate optional guide and are not included in the head layer export.

## 3. Mathematical consistency with authored character

Measurements establish relationships, constraints and predictable placement. They do not eliminate artistic judgment. Geometry provides a common coordinate system; drawing decisions provide character.

The face uses normalized units (`u`). AdjustableEye and AdjustableMouth keep their source component units and local viewBoxes. Preview pixels are never written back into the face definition.

## 4. Four geometry responsibilities

- **Head base** establishes the silhouette, width ratio, jaw/chin profile and vertical construction landmarks.
- **Eyes** establish gaze, attention and much of the character's expression.
- **Nose** provides a restrained center feature and helps anchor the face.
- **Mouth** carries phoneme shape, articulation and a compact expression signal.

These parts remain independently editable and exportable. Separate eyebrows, hair, detailed ear systems, body anatomy, clothing and accessories remain future component families.

## 5. 2D first, depth-aware

The canonical assets are layered vector geometry. They should be easy to edit in a 2D application and organized so they can later become planes, curves or objects in a 3D application.

Do not bake separate features into one bitmap when they can remain independent objects.

## 6. Source-faithful component ownership

Eye Lab preserves the AdjustableEye aperture, iris, lid, gradients, presets and blink interactions. Mouth Lab preserves the AdjustableMouth eight-value silhouette, insert clipping, pose libraries and morph behavior.

The component source defines its own drawing geometry. The face system owns outer placement, pairing, alignment and export. The head base is a separate geometry family and does not rewrite either source component.

## 7. System principles

1. Keep a stable normalized face coordinate system.
2. Name every semantic geometry group.
3. Separate production geometry from preview guides.
4. Use parameters with explicit ranges and defaults.
5. Make exports deterministic and inspectable.
6. Keep source data human-readable.
7. Document implemented behavior separately from planned behavior.
8. Avoid adding feature families without a deliberate scope decision.

## 8. Expression without over-design

The target is a minimal, graphic face language. Eyes should remain readable at small sizes; nose constructions should be deliberately restrained; mouth shapes should communicate phoneme groups without unnecessary detail. Head contour variants should remain structurally distinct but compatible with the same face-feature layout.

The source components are starting construction tools, not frozen character designs. The artist remains responsible for reviewing their proportions and combinations.

## 9. Future production

The current output is a character head/face layer system, not a complete animation rig. Future work may add eyebrows, hair, detailed ears, body geometry, registration marks, independent eye-layer export and import helpers for illustration or 3D software. Native PSD and Blender export must not be claimed until implemented and tested.
