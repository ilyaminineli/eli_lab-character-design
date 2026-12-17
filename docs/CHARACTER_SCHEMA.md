# Character Definition Schema

**Schema:** 3.1.0  
**Implementation:** Character Design Studio 1.7.0

## 1. Principles

The character definition is the editable source of truth. Body geometry, head geometry and face-layout relationships are stored as normalized values. Preview pixels, pointer coordinates, timers, derived body landmarks and animation-frame handles are not serialized.

The top-level `body`, `pose`, `rig` and `presentation` objects are independent. Pose stores editable torso and joint controls; endpoints and support diagnostics are derived. The rig object stores inspector visibility only at this stage, not a second skeleton. Presentation stores hair, accessories and clothing without modifying body or face geometry. The canonical face geometry groups remain `head`, `view`, `layout`, `eyes`, `brows`, `nose` and `mouth`. The view transform is independent of authored head proportions. The Balanced profile is a moderate design starting point, not a gender classification or anatomical standard.

## 2. Example

```json
{
  "schemaVersion": "3.0.0",
  "id": "eli-character-example",
  "name": "Untitled character",
  "rig": { "version": 1, "showSockets": false, "hiddenSockets": [] },
  "presentation": {
    "hair": { "style": "none", "color": "#34313a", "accent": "#6b5665", "visible": true, "layers": [] },
    "accessories": [],
    "clothing": []
  },
  "body": {
    "shoulderSpan": 1.36,
    "shoulderSlope": 8,
    "ribcageWidth": 1.1,
    "ribcageHeight": 1.2,
    "waistWidth": 0.8,
    "waistPosition": 0.62,
    "pelvisWidth": 1.04,
    "pelvisHeight": 0.78,
    "armSpread": 0.3,
    "upperArmLength": 1.04,
    "forearmLength": 0.98,
    "upperArmWidth": 0.31,
    "forearmWidth": 0.25,
    "handWidth": 0.24,
    "handLength": 0.36,
    "legSpacing": 0.27,
    "thighLength": 1.3,
    "calfLength": 1.25,
    "thighWidth": 0.46,
    "calfWidth": 0.32,
    "ankleWidth": 0.18,
    "footWidth": 0.4,
    "footHeight": 0.18
  },
  "face": {
    "head": {
      "width": 1.1,
      "height": 1.5,
      "jawStyle": "neutral",
      "geometry": {
        "craniumWidth": 0.97,
        "craniumHeight": 0.49,
        "foreheadWidth": 0.94,
        "templeWidth": 0.9,
        "cheekboneWidth": 0.91,
        "cheekboneHeight": 0.78,
        "jawWidth": 0.75,
        "jawTaper": 0.52,
        "chinWidth": 0.32,
        "chinRoundness": 0.68,
        "neckWidth": 0.28,
        "neckLength": 0.16
      }
    },
    "view": {
      "yaw": 0,
      "pitch": 0,
      "roll": 0
    },
    "layout": {
      "browOffset": -0.09,
      "eyeLine": 0.75,
      "eyeSpan": 0.44,
      "eyeToNose": 0.25,
      "noseToMouth": 0.25
    },
    "eyes": {
      "presentation": "soft",
      "width": 1,
      "height": 1,
      "spacing": 1,
      "opening": 72,
      "gazeX": 0,
      "gazeY": 0,
      "pupilSize": 52,
      "lidWeight": 1.0,
      "tilt": 0,
      "curve": 0,
      "irisColor": "#a19895",
      "expression": "neutral"
    },
    "brows": {
      "style": "soft",
      "width": 0.92,
      "thickness": 0.006,
      "curve": 0.014,
      "angle": 0,
      "offsetY": 0,
      "opacity": 0.68
    },
    "nose": {
      "style": "point",
      "scale": 0.72,
      "offsetX": 0
    },
    "mouth": {
      "phoneme": "REST",
      "offsetY": 0,
      "expression": "neutral",
      "customShape": null,
      "editor": {
        "width": 100,
        "opening": 50,
        "cornerRadius": 0,
        "curve": 0
      },
      "bank": "phonemes"
    }
  },
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

## 3. Field semantics

### Head

- `width`: 1.00–1.20 u; standard 1.10 u.
- `height`: 1.35–1.65 u; standard 1.50 u.
- `jawStyle`: `angular`, `neutral`, `soft`, `narrow` or `custom`.
- `geometry`: independently editable regional parameters.

| Field             | Default |    Range | Region                    |
| ----------------- | ------: | -------: | ------------------------- |
| `craniumWidth`    |     .97 | .88–1.06 | Upper skull mass          |
| `craniumHeight`   |     .49 |  .36–.58 | Cranium side-break height |
| `foreheadWidth`   |     .94 | .80–1.02 | Forehead                  |
| `templeWidth`     |     .90 |  .72–.98 | Temple transition         |
| `cheekboneWidth`  |     .91 | .82–1.04 | Cheek width               |
| `cheekboneHeight` |     .78 |  .70–.90 | Cheek fullness height     |
| `jawWidth`        |     .75 |  .60–.88 | Lower-face width          |
| `jawTaper`        |     .52 |  .20–.85 | Cheek-to-chin transition  |
| `chinWidth`       |     .32 |  .20–.44 | Chin width                |
| `chinRoundness`   |     .68 |  .10–.90 | Chin curvature            |
| `neckWidth`       |     .28 |  .20–.44 | Neck attachment           |
| `neckLength`      |     .16 |  .14–.38 | Neck length below chin    |

The cheekbone-height field is constrained to remain below the cranium side-break. Profiles initialize these values but do not determine other face parts. Editing regional sliders changes the style to `custom`; the values remain serialized. The current default contour is rendered from ordered head stations using shape-preserving cubic interpolation with C1 joins. Untouched schema 2.6 Balanced definitions containing the previous default values are migrated to the current baseline; definitions with authored geometry changes retain those values.

### View orientation

`face.view` stores the viewing orientation separately from head geometry and facial identity. Angles affect projection only; they do not rewrite cranium, jaw, eye, brow, nose or mouth parameters.

| Field   | Default |    Range | Meaning                                            |
| ------- | ------: | -------: | -------------------------------------------------- |
| `yaw`   |      0° | −90°–90° | Left/right head turn; 0° is front, ±90° is profile |
| `pitch` |      0° | −30°–30° | Vertical head tilt                                 |
| `roll`  |      0° | −25°–25° | Lateral head tilt                                  |

The renderer maps each front-view landmark onto a shared ellipsoid/wedge surface derived from the head contour. It then applies yaw, pitch and roll, and computes an outer projected silhouette from the same cross-section. Surface normals determine near/far visibility; the far eye and ear are hidden as their side turns away. Eye and mouth source viewBoxes and path data remain untouched: face assembly applies an outer projected feature matrix.

### Face layout

The five layout fields are relationships, not screen pixels:

| Field         | Default |        Range | Meaning                                                 |
| ------------- | ------: | -----------: | ------------------------------------------------------- |
| `eyeLine`     |   .75 u |      .60–.88 | Eye pair vertical anchor                                |
| `browOffset`  |  −.09 u | −.18 to −.03 | Brow landmark relative to eye line                      |
| `eyeSpan`     |   .44 u |      .40–.68 | Eye centre-to-centre span before eye-spacing multiplier |
| `eyeToNose`   |   .25 u |      .12–.36 | Eye line to nose line                                   |
| `noseToMouth` |   .25 u |      .12–.34 | Nose line to mouth line                                 |

Derived positions:

- Brow = eye line + brow offset.
- Nose = eye line + eye-to-nose.
- Mouth = nose + nose-to-mouth.

The eye pair remains symmetric in the front view. Head width, eye span, eye-spacing multiplier and component dimensions remain separate parameters. Downstream vertical spacing is constrained to the available head height.

### Eyes

- `presentation`: `soft`, `open`, `narrow` or `focused`. These alter face-level component bounds/tilt only; they do not replace AdjustableEye source paths.
- `width`, `height`: face-level component scale multipliers; default bounds are .30 × .145 u.
- `spacing`: multiplier applied to the centre-to-centre eye span.
- `opening`: AdjustableEye lid opening, 0–100.
- `gazeX`, `gazeY`: source component translation values.
- `pupilSize`: source pupil scale, 10–100.
- `lidWeight`: assembled-face opacity for the original upper-lid layer, 0.35–1.0; default .48. Construct provides a live control for this face-only value. Standalone Eye Lab rendering remains source-faithful and does not use this face-level presentation opacity.
- `tilt`: independent assembled-face eye rotation, clamped to −18°–18°; it does not alter source eye path geometry.
- `curve`: source component value.
- `irisColor`: one of the five source palette colors.
- `expression`: source preset id or `custom`.

Blink amount, auto-blink timer, pointer-follow state and pointer coordinates are runtime-only.

### Face-eye presentation

- `presentation`: one of `soft`, `open`, `narrow` or `focused`. This face-level profile adjusts overall component bounds and a small presentation tilt without rewriting the AdjustableEye source paths.
- `lidWeight`: 0.35–1.0; default .48. This controls upper-lid opacity only in the assembled face. Standalone Eye Lab remains source-faithful.

Named face-eye presentation values (`soft`, `open`, `narrow`, `focused`) are backward-compatible starting combinations, not gender or identity categories. Face-level width, height, spacing and tilt remain independently editable. The standalone Eye Lab retains its source-local rendering behavior.

### Brows

The brow pair is a separate geometry group and export layer. Its fields are independent from the source AdjustableEye component.

| Field       | Default |                             Range | Meaning                                         |
| ----------- | ------: | --------------------------------: | ----------------------------------------------- |
| `style`     |  `soft` | straight / soft / arched / angled | Curve family                                    |
| `width`     |     .92 |                          .65–1.35 | Width relative to presented eye width           |
| `thickness` |    .006 |                         .003–.014 | Stroke width in face units                      |
| `curve`     |    .014 |                             0–.04 | Curve magnitude                                 |
| `angle`     |      0° |                       −12° to 12° | Independent brow rotation                       |
| `offsetY`   |     0 u |                          −.06–.06 | Fine vertical adjustment from the brow landmark |
| `opacity`   |     .68 |                           .20–1.0 | Brow stroke opacity                             |

The layout's `browOffset` establishes the brow row relative to the eye line; `brows.offsetY` is an additional fine adjustment. These are visual parameters, not gender labels.

### Nose

- `style`: line, angular, soft or point.
- `scale`: nose feature multiplier; default .72.
- `offsetX`: horizontal placement offset. The Balanced point mark is centered by default.

### Mouth

- `phoneme`: source phoneme key: `AI`, `E`, `O`, `U`, `FV`, `L`, `MBP`, `WQ` or `REST`. Legacy `CGKNRSTYZ` remains accepted.
- `bank`: `phonemes` or `expressions`.
- `editor.width`: 55–145%.
- `editor.opening`: 0–100%.
- `editor.cornerRadius`: 0–30 px.
- `editor.curve`: −35–35%.
- `customShape`: optional source tuple `[width, height, taper, radius, upper, lower, insert, tilt]`.

The mouth tuple remains in AdjustableMouth component units and is mapped into face coordinates by the source scale factor. A future visual-mouth library must remain separate from this phoneme bank.

### Body

The top-level `body` object contains independent, normalized front-view construction parameters. Each value is clamped to the documented range during import. Missing body objects in older files receive the current default; existing face/head values are preserved.

| Field          | Default |     Range | Meaning                         |
| -------------- | ------: | --------: | ------------------------------- |
| shoulderSpan   |    1.36 | 1.00–1.75 | Shoulder span × head width      |
| shoulderSlope  |      8° |   −4°–24° | Shoulder slope                  |
| armSpread      |     .30 |   .08–.62 | Arm reach × head width          |
| ribcageWidth   |    1.10 |  .78–1.48 | Ribcage width × head width      |
| ribcageHeight  |    1.20 |  .82–1.72 | Ribcage height × head height    |
| waistWidth     |     .80 |  .52–1.28 | Waist width × head width        |
| waistPosition  |     .62 |   .36–.84 | Waist position within thorax    |
| pelvisWidth    |    1.04 |  .70–1.42 | Pelvis width × head width       |
| pelvisHeight   |     .78 |  .52–1.18 | Pelvis height × head height     |
| upperArmLength |    1.04 |  .72–1.42 | Upper-arm length × head height  |
| forearmLength  |     .98 |  .68–1.38 | Forearm length × head height    |
| upperArmWidth  |     .31 |   .20–.50 | Upper-arm width × head width    |
| forearmWidth   |     .25 |   .16–.42 | Forearm width × head width      |
| handWidth      |     .24 |   .14–.38 | Hand width × head width         |
| handLength     |     .36 |   .24–.54 | Hand length × head height       |
| legSpacing     |     .27 |   .12–.46 | Leg centre spacing × head width |
| thighLength    |    1.30 |  .92–1.72 | Thigh length × head height      |
| calfLength     |    1.25 |  .90–1.68 | Calf length × head height       |
| thighWidth     |     .46 |   .30–.68 | Thigh width × head width        |
| calfWidth      |     .32 |   .20–.48 | Calf width × head width         |
| ankleWidth     |     .18 |   .12–.28 | Ankle width × head width        |
| footWidth      |     .40 |   .28–.62 | Foot width × head width         |
| footHeight     |     .18 |   .10–.28 | Foot height × head height       |

The model uses head-relative drawing units, not universal body norms. Body-only geometry is separate from clothing, hair/accessories, pose, camera and identity. Derived landmarks and validation values are runtime outputs, not serialized source fields.

The current renderer only produces a symmetric front-reference body. Whole-character preview forces a cloned front head view for alignment; it does not mutate the stored face.view values. The face-only renderer remains unchanged unless includeBody is requested.

## 4. Compatibility

Definitions from schema 3.0.0 and earlier normalize to schema 3.1.0. Existing body, pose, authored head geometry, face views, feature parameters and source component tuples remain importable. Missing `rig` and `presentation` objects receive neutral defaults: the socket inspector is hidden, hair is set to none, and accessory/clothing collections are empty. Existing presentation records are validated and clamped without changing body, pose or face geometry. For schema 2.x files only, an untouched default eye span of .52 u migrates to the AdjustableHead reference value of .44 u; any custom eye span is preserved. The old untouched assembled-eye lid weight (.48) migrates to the source-weighted default (1.0); other authored values are preserved.

New exports always use schema 3.1.0.

## 5. Visual review metadata

The Visual Review workspace is an inspection surface, not part of the character definition. Review notes are ephemeral and are not stored in face.json or package exports. It compares a single definition at front, left/right three-quarter and left/right profile, with head-only and assembled-face inspections. Grayscale is a presentation filter, not a destructive color conversion.

Identity and interpretation remain outside the geometry schema. Do not store inferred gender or other identity categories as derived visual data.

## Pose layer (introduced in schema 2.9)

The optional top-level `pose` object defaults to Standing when absent, so schema 2.8 and earlier definitions retain their body and face data.

```json
{
  "pose": {
    "preset": "standing",
    "torsoLean": 0,
    "ribcageTilt": 0,
    "pelvisTilt": 0,
    "supportFoot": "both",
    "joints": {
      "left": { "shoulder": 0, "elbow": 0, "hip": 0, "knee": 0, "ankle": 0 },
      "right": { "shoulder": 0, "elbow": 0, "hip": 0, "knee": 0, "ankle": 0 }
    }
  }
}
```

Angles are degrees in the front-view coordinate frame. Presets initialize editable controls; pose never rewrites body dimensions. Projected support is a drawing diagnostic, not a physical or 3D balance result.


## Presentation & attachment layer (introduced in schema 3.1)

The top-level `presentation` object contains:
- `hair`: a style identifier, base/accent colors, visibility and optional semantic path layers (`back`, `side-left`, `side-right`, `top`, `fringe`).
- `accessories[]`: stable item IDs, type, name, socket key, visibility, local translation, rotation, scale, draw order, colors and optional type-specific geometry.
- `clothing[]`: stable garment IDs, family type (`top`, `bottom`, `one-piece`, `outerwear`, `footwear`), name, semantic attachment reference (`torso`, `waist`, `hips`, `feet`), visibility, local offset/rotation/scale, garment order, main/detail colours, independent occlusion flags (`back`, `lower`, `torso`, `sleeves`, `footwear`, `front`) and a type-constrained construction variant.

The top-level `rig` object currently contains only inspector state: `version`, `showSockets` and `hiddenSockets`. It does not contain bone transforms, inverse-kinematics targets or deformation data. Runtime joint coordinates continue to be derived from `body` and `pose` by the existing front-view system.

Attachment socket IDs are a compatibility contract: `headTop`, `forehead`, `earLeft`, `earRight`, `neck`, `shoulderLeft`, `shoulderRight`, `wristLeft`, `wristRight`, `waist`, `hipLeft` and `hipRight`. The present positions are front-reference placement anchors, not depth-aware bone sockets. The M2.1 inspector will derive posed placements from the actual runtime landmarks.

Presentation records normalize independently from the face and body. Missing or invalid values use safe defaults; numeric transforms are clamped and unknown socket keys fall back to `headTop`. SVG path text is stored as data only; it must be sanitized before any future renderer inserts it into the DOM.


## Clothing construction (M2.4)

Garment records are normalized independently from body and pose. Garment geometry reads the existing derived body metrics and pose landmarks but never writes to `body`, `pose`, `face.head` or the body silhouette. Torso/back/front shapes use the same torso transform as the articulated body; lower garments, sleeves and footwear are built from the current pose-derived hip, knee, ankle, shoulder, elbow, wrist and toe points.

Garment families and variants are constrained: tops (`tee`, `shirt`, `sweater`), bottoms (`trousers`, `shorts`, `skirt`), one-piece outfits (`dress`, `jumpsuit`), outerwear (`coat`, `jacket`) and footwear (`shoes`, `boots`). Each item stores six boolean occlusion-group flags. The renderer paints the deterministic sequence back → body → lower → torso → sleeves → footwear → front, with each garment's layer value ordering items inside a stage. This is a 2D front-reference overlap model, not depth-aware 3D cloth simulation or per-pixel occlusion.
