> **ARCHIVED — superseded by the face-only scope decision.**  
> This document records an earlier whole-body exploration and is not part of the active Face Element Studio specification.

# Stage 01 — Base Anatomy

**Specification:** 0.2 visual refinement draft  
**Implementation:** Constructor Stage 01  
**Approval:** Pending visual review

## Purpose

Establish one stylized, androgynous, hairless and unclothed base body that can serve as the anatomical source for every later character. This is not intended to be a realistic anatomy simulator. It is a repeatable illustrated body language that remains compatible with the existing 10.00 u vertical schedule and the semi-2D production direction.

## Visual target

The base should sit between a technical mannequin and a finished illustrated character:

- a continuous outer silhouette with distinct ribcage and pelvic construction zones;
- restrained angular geometry softened by deliberate curves, with readable shoulder, waist, iliac and crotch transitions;
- a readable shoulder-to-waist-to-pelvis transition;
- long, tapered limbs and clearly articulated hands and feet;
- a limited flat palette with selective shadow planes and a clear line-weight hierarchy;
- thin charcoal contours and no decorative surface texture at this stage.

The body must remain androgynous. Do not introduce strongly gender-coded chest, waist, pelvis or shoulder exaggerations as defaults. Morphology controls should produce controlled variation, not gender presets.

## Stage 01 scope

Included:

- front, right-facing side and back orthographic views;
- one shared vertical landmark schedule;
- bare head, neck, torso/pelvis, arms, hands, legs and feet;
- shoulder, elbow, wrist, hip, knee and ankle construction points;
- head-width, shoulder-width, hip-width, torso-length and leg-length controls;
- live segment readout and pivot overlay.

Excluded until later stages:

- eyes, eyebrows, nose and mouth as editable face components;
- hair silhouettes and hair-layer rigging;
- garments, footwear and accessories;
- facial expressions and lip-sync;
- rotation controls, deformation zones and a production armature;
- native PSD and Blender scene export.

A simple head profile contour in the side view is part of the head silhouette, not a face-design system.

## Orthographic contract

All three views share the same total height:

- crown: Y = 0.00 u;
- chin: Y = 1.50 u;
- neck base: Y = 1.90 u;
- shoulder joint line: Y = 2.05 u;
- hip joint line: Y = 4.90 u;
- knee joint line: Y = 6.90 u;
- ankle joint line: Y = 9.35 u;
- sole: Y = 10.00 u.

The front and back use reflected left/right construction. The side view is a depth/profile projection with matching Y landmarks. It must not be treated as a separately scaled or independently proportioned figure.

## Morphology parameters

| Control        | Default |     Range | Effect                                   |
| -------------- | ------: | --------: | ---------------------------------------- |
| Head width     |    1.00 | 0.88–1.12 | Width only; head height stays 1.50 u     |
| Shoulder width |    1.00 | 0.82–1.18 | Shoulder span                            |
| Hip width      |    1.00 | 0.88–1.12 | Pelvic span                              |
| Torso length   |    1.00 | 0.88–1.12 | Relative share of fixed torso/leg budget |
| Leg length     |    1.00 | 0.88–1.12 | Relative share of fixed torso/leg budget |

Torso and leg controls redistribute their shared 6.55 u budget. Total height must remain 10.00 u. Width controls must not affect vertical closure.

## Layer intention

The current preview groups body geometry semantically, but it is not yet a finished animation rig. Future production segmentation should allow:

- head and neck;
- upper torso and pelvis;
- left/right upper arm, forearm and hand;
- left/right thigh, lower leg and foot;
- separate shadow planes and optional contour overlays.

Hidden overlaps and deformation allowances must be designed before parts are exported as independent animation layers.

## Acceptance criteria

Stage 01 is ready for approval when:

1. Front, side and back silhouettes read as the same body.
2. The body reads as illustrated anatomy rather than clothing or a collection of primitives.
3. The shape remains neutral and androgynous.
4. Shoulder, waist, hip, knee and ankle transitions feel intentional.
5. Hands and feet remain legible at both full-body and close-up scales.
6. Total height remains exactly 10.00 u for all supported presets and tested control limits.
7. All views align to the same vertical landmarks.
8. The body can be split into 2D parts without inventing a second set of proportions.

## Refinement pass 0.2

The latest renderer pass replaces the capsule-like shoulder and limb look with slimmer deltoid-to-elbow transitions, a more tapered forearm, a separate pelvic mass under one continuous external contour, defined thigh/calf/ankle transitions, and a more layered side profile. The front chest construction uses restrained clavicle marks; the back uses subtle scapular and spine landmarks. The profile arms and legs are drawn behind the torso so their roots integrate into the body silhouette.

The style target remains the supplied turnaround reference: illustrated androgynous anatomy, fine charcoal contour, controlled warm-grey planes, and no ornamental details. This draft is intentionally not frozen. Artistic review of the silhouette takes precedence over adding more constructor controls.
