# ELI LAB Character System — Design Philosophy

**Version:** 0.1.0  
**Status:** Foundational principles

## 1. A visual language, not a preset pack

The system begins with one canonical construction grammar. Individual characters are instances of that grammar. Their identity can vary, while the underlying visual logic remains recognizable. A preset is a starting configuration, not the definition of the style.

## 2. Geometry before decoration

The body is described through a shared coordinate system and explicit landmarks. Facial elements are modular constructions. Hair, garments and accessories are overlays that attach to known regions rather than redefining the anatomy underneath.

The aim is not anatomical realism. It is repeatable, legible, purposeful form.

## 3. Mathematical consistency with authored character

Measurements establish relationships, constraints and predictable placement. They do not need to eliminate artistic judgment. Parameters should be exposed when a change has a meaningful visual effect; incidental points remain internal to the construction model.

Canonical height is 10.00 units. A quarter-unit grid provides a practical base subdivision. Current values are a draft specification and should be revised through drawing tests, not treated as biological facts.

## 4. Identity through controlled variation

Characters should be distinguishable through morphology within defined ranges; eye construction and eyelid behavior; iris and pupil treatment; mouth and phoneme shape; hair and clothing silhouettes; and a limited accent/detail language. A shared base must not force identical expression or personality.

## 5. 2D first, depth-aware

The canonical asset is layered vector geometry. It should be easy to edit in a 2D application and organized so layers can later become planes, meshes or curves in a 3D application. Do not bake shadows, highlights or facial components into one bitmap when they can remain separate objects.

## 6. Portability and ownership

Project JSON is the canonical editable definition. SVG is an interchange and assembly format. Raster previews are convenience outputs. Future Blender support should read the same schema, not require a second manually maintained character definition.

## 7. System principles

1. Keep a stable normalized coordinate system.
2. Name every semantic layer.
3. Separate anatomy, morphology and appearance.
4. Use parameters with explicit ranges and defaults.
5. Make exports deterministic and inspectable.
6. Keep source data human-readable.
7. Document implemented behavior separately from planned behavior.
