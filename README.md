# ELI LAB — Character Design Studio

ELI LAB Character Design Studio 1.10.0 / schema 3.1.0. The current face preview and head-contour controls remain deliberately independent from body, hair, accessory and clothing construction.

The M2.0 presentation schema is integrated into the character definition: independent hair, accessory, clothing and rig-inspector records with legacy migration and JSON round-trip tests. This is data integration only; hair, accessory and garment rendering are separate future milestones.

See `docs/M2_MILESTONE_PLAN.md` and `docs/PRESENTATION_SYSTEM.md` for the system boundaries and next implementation stages.

## M2 work

- `src/presentation.js` — independent hair, accessory, clothing and rig-inspector records; stable socket IDs; basic normalization and body-landmark socket derivation.
- `tests/presentation.test.js` — isolated unit tests for record normalization and socket stability.
- `docs/PRESENTATION_SYSTEM.md` — system boundary and data contract.
- `docs/M2_MILESTONE_PLAN.md` — staged development and acceptance plan.

## Important boundary

This is a foundation module, not yet integrated into the production character normalizer, renderer, UI or exports. M1.7.1 artist acceptance remains an explicit entry gate for any rig deformation, IK or depth-aware work.
