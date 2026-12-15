# ELI LAB — Stylized Character Construction Guide

**Guide version:** 1.0  
**Applies to:** M0.9 Head Construction / M1.0 Face Layout  
**Initial target:** restrained graphic anime from the supplied ELI LAB character-system sheet

## 1. Purpose

This guide defines how the construction system should be used and extended. It is not an attempt to define a universal anime style. Anime and manga contain different visual languages; the same anatomy can be simplified, exaggerated or rendered with very different line and feature choices.

The current reference target is restrained and graphic: a clear cranial mass, deliberate cheek-to-jaw transition, compact nose and mouth, and stylized eyes with strong upper-lid emphasis. Treat this as an authored profile, not as a rule for every character.

## 2. Construction order

Build from large forms to small forms:

1. **Cranium and head frame** — establish height, width, forehead fullness and upper skull curvature.
2. **Temple and cheek structure** — determine the front/side transition and cheekbone width/height.
3. **Mandible and chin** — define jaw width, taper and chin character independently from the upper skull.
4. **Neck connection** — attach the neck under the mandible; do not use a neck rectangle as a substitute for the jaw/under-chin plane.
5. **Face layout** — place the eye line, brow relation, eye span, nose and mouth as connected landmarks.
6. **Feature construction** — choose visual eye, nose, mouth and mark designs only after the head/layout is coherent.

This order follows the structural teaching in Palmie's Japanese head-construction lesson: the head can be understood through front, side and top planes, and stylized forms retain that base structure. The front-view system in 1.0 only exposes the frontal silhouette and landmarks; full side-plane and curved-surface projection belongs to M1.4.

## 3. M0.9 head-shape language

The head is a continuous silhouette driven by independent regions. Avoid treating each profile as a different disconnected outline.

### Cranium

The cranium establishes the upper mass. Adjust width and height before altering the jaw. A wide or tall cranium should remain coherent with the forehead and temple transitions.

### Forehead and temples

Forehead width controls the upper frontal plane; temple width controls how the upper skull transitions toward the cheek. Avoid making the side planes disappear completely. A head with a large front and extremely narrow sides reads flat or skewed.

### Cheekbones

Cheekbone width and height determine the transition from temple to lower face. Fuller cheeks, sharper cheekbones and flatter cheek planes are different shape-language choices; they should not be collapsed into one “anime” preset.

### Mandible

Jaw width and taper control the path from cheekbone to chin. Angular profiles can use a more abrupt mandibular turn; soft profiles should transition gradually. The jaw may be narrow or broad without implying a fixed gender, age or personality.

### Chin

Chin width and roundness are independent from jaw width. A narrow jaw does not require a pointed chin, and a broad jaw does not require a flat one. Choose the combination that expresses the intended character.

### Neck

Neck width and length control the connection below the chin. In chibi-specific stylization, a shorter/slimmer neck can help support a large head; that is not a universal anime proportion.

## 4. M1.0 face-layout language

Use the relationship controls in FACE LAYOUT rather than positioning each feature independently.

- **Eye line:** vertical anchor for the pair.
- **Brow offset:** establishes the brow-to-eye interval. A brow component is a later feature module, so this is currently a construction landmark.
- **Eye span:** sets centre-to-centre distance. Do not use eye component scale as a substitute for spacing.
- **Eye line → nose:** controls the vertical relation from the eyes to the nose.
- **Nose → mouth:** controls the relation between the nose and mouth.

The initial frame preserves the reference sheet's hairline, eye, nose, mouth and chin levels. These values are a reproducible baseline, not universal facial proportions. Change the relationships deliberately and check the full face rather than optimizing one feature in isolation.

## 5. Six stylization axes

Do not add a single `anime=true` setting. Future style profiles should combine independent axes:

| Axis | One end | Other end | Design effect |
|---|---|---|---|
| Cranium emphasis | Compact | Tall / dominant | Changes forehead and upper-head presence |
| Eye prominence | Restrained | Exaggerated | Changes eye size relative to the face, not spacing by accident |
| Jaw treatment | Angular / planar | Soft / rounded | Changes cheek-to-jaw flow |
| Feature reduction | Structural detail | Minimal marks | Changes how much anatomy is retained in nose/mouth |
| Line character | Uniform | Tapered / varied | Changes contour hierarchy |
| Detail density | Sparse | Elaborated | Changes lashes, folds, marks and secondary accents |

M1.3 is responsible for implementing style axes as editable profile data and saving named combinations. M0.9 and M1.0 provide the geometry and relationship foundation on which those profiles can operate.

## 6. Feature-specific design rules for future modules

### Eyes — M1.1

Keep the original AdjustableEye component intact. A face-level presentation module may add alternative silhouettes, corner angle, lash emphasis and socket/brow relationship outside the source component. Eye size, eye span, eye spacing and eye shape must remain distinct.

### Eyebrows — M1.1

Create brows as an independent component, with shape, thickness, curvature, angle and vertical offset. The eyebrow landmark in M1.0 is only a placement guide and does not mean brows have already been implemented.

### Nose — M1.2

Use a selectable construction: minimal tip, line, angular plane or softer contour. Choose which structural marks to preserve. Simplification should be intentional, not simply a reduction in stroke size.

### Visual mouth — M1.2

Create a face-design bank of visual mouth shapes. Keep it separate from the AdjustableMouth phoneme bank, whose purpose includes articulation and lip-sync.

### Expressions — M1.3

Coordinate brows, eyes and visual mouth. A neutral face should not be the only composition that works. Expression presets must be combinations of feature parameters, not baked illustrations.

## 7. Perspective and head angles

The current editor is a front-facing construction. Do not imitate a three-quarter head by shifting one eye horizontally. A turned head requires:
- a curved face surface and a centreline that follows that surface;
- near/far eye projection;
- far-side eye compression;
- temple and ear displacement;
- coherent feature direction and contour direction.

These are M1.4 requirements. They should be implemented as a view/projection model rather than as unrelated per-feature offsets.

## 8. Editorial guardrails

- Do not make anime a single universal proportion preset.
- Do not encode masculine/feminine, age, ethnicity or personality as deterministic geometry labels.
- Do not confuse chibi-specific exaggeration with general anime construction.
- Do not change AdjustableEye or AdjustableMouth source paths to solve a face-layout problem.
- Do not add brows, visual mouth or 3/4 projection until their own data/render contracts are defined.
- Always judge the full head silhouette and feature layout together.
