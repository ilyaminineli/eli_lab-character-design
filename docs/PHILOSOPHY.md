# ELI LAB Face Element Studio — Design Philosophy

**Version:** 0.6.0  
**Status:** Face-only system with dedicated component laboratories

## 1. A visual language, not a preset pack

ELI LAB defines a reusable geometric language for three facial elements: eyes, nose and mouth. Individual faces are instances of that language. Identity comes from controlled choices and proportions, while the construction logic remains recognizable.

A preset is a starting configuration, not the definition of the style. The Eye Lab and Mouth Lab are focused instruments for shaping those primitives, not separate applications or independent data sources.

## 2. Geometry before decoration

Each feature is described through normalized dimensions and named semantic groups. The editor exposes parameters when they create a meaningful visual difference; incidental construction points remain internal.

The head outline is only a placement guide. It is not part of the reusable feature assets.

## 3. Mathematical consistency with authored character

Measurements establish relationships, constraints and predictable placement. They do not eliminate artistic judgment. Geometry provides a common coordinate system; drawing decisions provide character.

All feature geometry uses normalized face units (`u`). Preview pixels are never written back into the source definition.

## 4. Three elements, three responsibilities

- **Eyes** establish gaze, attention and much of the character's expression.
- **Nose** provides a restrained center feature and helps anchor the face.
- **Mouth** carries phoneme shape, speech articulation and a compact expression signal.

These parts remain independently editable and exportable. The system does not generate body anatomy, hair, eyebrows, ears, clothing or accessories.

## 5. 2D first, depth-aware

The canonical assets are layered vector geometry. They should be easy to edit in a 2D application and organized so they can later become planes, curves or objects in a 3D application.

Do not bake separate features into one bitmap when they can remain independent objects.

## 6. Portability and ownership

Face JSON is the canonical editable definition. Each SVG is a transparent interchange asset. The eye, nose and mouth SVGs share the same viewBox, origin and normalized scale. The assembled preview may include a head-placement guide, but the guide is excluded from individual feature exports.

## 7. System principles

1. Keep a stable normalized coordinate system.
2. Name every semantic feature group.
3. Separate feature geometry from preview guides.
4. Use parameters with explicit ranges and defaults.
5. Make exports deterministic and inspectable.
6. Keep source data human-readable.
7. Document implemented behavior separately from planned behavior.
8. Avoid adding feature families without a deliberate scope decision.

## 8. Expression without over-design

The target is a minimal, graphic face language. Eyes should remain readable at small sizes; nose constructions should be deliberately restrained; mouth shapes should communicate phoneme groups without unnecessary detail.

Asymmetry can be introduced when it contributes to expression, but the default eye pair remains mirrored and balanced.

## 9. Component laboratories

The Eye Lab exposes aperture, gaze, pupil, curvature, tilt, color and expression states around one canonical eye geometry. The Mouth Lab exposes phoneme and expression banks around one eight-parameter contour model. Both edit the same face definition used by the assembled preview, library and exports. A temporary animation loop or pointer state is interface state, not a second source of truth.

## 10. Future production

The current output is a feature library, not a complete animation rig. Future work may add registration marks, independent left/right eye exports, layer-order conventions and import helpers for illustration or 3D software. Native PSD and Blender export must not be claimed until those workflows are implemented and tested.
