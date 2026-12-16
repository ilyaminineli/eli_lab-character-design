# Character Definition Schema

**Schema:** 2.6.0  
**Implementation:** Character Design Studio 1.1.0

## 1. Principles

The character definition is the editable source of truth. Head geometry and face-layout relationships are stored as normalized values. Preview pixels, pointer coordinates, timers and animation-frame handles are not serialized.

The canonical geometry groups are `head`, `layout`, `eyes`, `brows`, `nose` and `mouth`. The Balanced profile is a moderate design starting point, not a gender classification or anatomical standard.

## 2. Example

```json
{
  "schemaVersion": "2.6.0",
  "id": "eli-character-example",
  "name": "Untitled character",
  "face": {
    "head": {
      "width": 1.1,
      "height": 1.5,
      "jawStyle": "neutral",
      "geometry": {
        "craniumWidth": 0.97,
        "craniumHeight": 0.49,
        "foreheadWidth": 0.94,
        "templeWidth": 0.90,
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
    "layout": {
      "browOffset": -0.09,
      "eyeLine": 0.75,
      "eyeSpan": 0.52,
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
      "lidWeight": 0.48,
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

| Field | Default | Range | Region |
|---|---:|---:|---|
| `craniumWidth` | .97 | .88–1.06 | Upper skull mass |
| `craniumHeight` | .49 | .36–.58 | Cranium side-break height |
| `foreheadWidth` | .94 | .80–1.02 | Forehead |
| `templeWidth` | .90 | .72–.98 | Temple transition |
| `cheekboneWidth` | .91 | .82–1.04 | Cheek width |
| `cheekboneHeight` | .78 | .70–.90 | Cheek fullness height |
| `jawWidth` | .75 | .60–.88 | Lower-face width |
| `jawTaper` | .52 | .20–.85 | Cheek-to-chin transition |
| `chinWidth` | .32 | .20–.44 | Chin width |
| `chinRoundness` | .68 | .10–.90 | Chin curvature |
| `neckWidth` | .28 | .20–.44 | Neck attachment |
| `neckLength` | .16 | .14–.38 | Neck length below chin |

The cheekbone-height field is constrained to remain below the cranium side-break. Profiles initialize these values but do not determine other face parts. Editing regional sliders changes the style to `custom`; the values remain serialized. The current default contour is rendered from ordered head stations using shape-preserving cubic interpolation with C1 joins. Untouched schema 2.6 Balanced definitions containing the previous default values are migrated to the current baseline; definitions with authored geometry changes retain those values.

### Face layout

The five layout fields are relationships, not screen pixels:

| Field | Default | Range | Meaning |
|---|---:|---:|---|
| `eyeLine` | .75 u | .60–.88 | Eye pair vertical anchor |
| `browOffset` | −.09 u | −.18 to −.03 | Brow landmark relative to eye line |
| `eyeSpan` | .52 u | .40–.68 | Eye centre-to-centre span before eye-spacing multiplier |
| `eyeToNose` | .25 u | .12–.36 | Eye line to nose line |
| `noseToMouth` | .25 u | .12–.34 | Nose line to mouth line |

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
- `tilt`, `curve`: source component values.
- `irisColor`: one of the five source palette colors.
- `expression`: source preset id or `custom`.

Blink amount, auto-blink timer, pointer-follow state and pointer coordinates are runtime-only.

### Face-eye presentation

- `presentation`: one of `soft`, `open`, `narrow` or `focused`. This face-level profile adjusts overall component bounds and a small presentation tilt without rewriting the AdjustableEye source paths.
- `lidWeight`: 0.35–1.0; default .48. This controls upper-lid opacity only in the assembled face. Standalone Eye Lab remains source-faithful.

### Brows

The brow pair is a separate geometry group and export layer. Its fields are independent from the source AdjustableEye component.

| Field | Default | Range | Meaning |
|---|---:|---:|---|
| `style` | `soft` | straight / soft / arched / angled | Curve family |
| `width` | .92 | .65–1.35 | Width relative to presented eye width |
| `thickness` | .006 | .003–.014 | Stroke width in face units |
| `curve` | .014 | 0–.04 | Curve magnitude |
| `angle` | 0° | −12° to 12° | Independent brow rotation |
| `offsetY` | 0 u | −.06–.06 | Fine vertical adjustment from the brow landmark |
| `opacity` | .68 | .20–1.0 | Brow stroke opacity |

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

## 4. Compatibility

Definitions from schema 2.5.0 and earlier normalize to schema 2.6.0. An untouched schema 2.4.0 Standard head receives the Balanced geometry. If any old regional value was customized, those custom values are preserved. Older definitions with no head geometry receive the Balanced defaults. Existing Eye/Mouth component parameters and mouth tuples remain importable.

New exports always use schema 2.6.0.
