# eli_lab — Character Design Studio

eli_lab Character Design Studio 1.10.0 / schema 3.1.0. The current face preview and head-contour controls remain deliberately independent from body, hair, accessory and clothing construction.

The M2.0 presentation schema is integrated into the character definition: independent hair, accessory, clothing and rig-inspector records with legacy migration and JSON round-trip tests. This is data integration only; hair, accessory and garment rendering are separate future milestones.

See `docs/M2_MILESTONE_PLAN.md` and `docs/PRESENTATION_SYSTEM.md` for the system boundaries and next implementation stages.

## M2 work

- `src/presentation.js` — independent hair, accessory, clothing and rig-inspector records; stable socket IDs; basic normalization and body-landmark socket derivation.
- `tests/presentation.test.js` — isolated unit tests for record normalization and socket stability.
- `docs/PRESENTATION_SYSTEM.md` — system boundary and data contract.
- `docs/M2_MILESTONE_PLAN.md` — staged development and acceptance plan.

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
