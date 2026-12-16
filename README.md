# ELI LAB — Character Design Studio

This working package contains the M2 presentation-system foundation prepared against the current `main` baseline. The current face preview is deliberately frozen; no head-contour or face-layout implementation is changed here.

## M2 work

- `src/presentation.js` — independent hair, accessory, clothing and rig-inspector records; stable socket IDs; basic normalization and body-landmark socket derivation.
- `tests/presentation.test.js` — isolated unit tests for record normalization and socket stability.
- `docs/PRESENTATION_SYSTEM.md` — system boundary and data contract.
- `docs/M2_MILESTONE_PLAN.md` — staged development and acceptance plan.

## Important boundary

This is a foundation module, not yet integrated into the production character normalizer, renderer, UI or exports. M1.7.1 artist acceptance remains an explicit entry gate for any rig deformation, IK or depth-aware work.
