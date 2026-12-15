# Character Definition Schema

**Schema:** 2.4.0  
**Implementation:** Character Design Studio 1.0.0

## 1. Principles

The character definition is the editable source of truth. Head and face geometry are stored as normalized parameters; preview pixels, pointer coordinates, timers and animation-frame handles are not serialized.

The canonical geometry groups are `head`, `layout`, `eyes`, `nose` and `mouth`. The head owns the continuous silhouette and its region parameters. Layout owns the relationships between facial landmarks. Eye and Mouth component editors retain their original source parameter models.

## 2. Example

```json
{
  "schemaVersion": "2.4.0",
  "id": "eli-character-example",
  "name": "Untitled character",
  "face": {
    "head": {
      "width": 1.1,
      "height": 1.5,
      "jawStyle": "standard",
      "geometry": {
        "craniumWidth": 1,
        "craniumHeight": 0.65,
        "foreheadWidth": 0.94,
        "templeWidth": 0.87,
        "cheekboneWidth": 0.97,
        "cheekboneHeight": 0.77,
        "jawWidth": 0.64,
        "jawTaper": 0.54,
        "chinWidth": 0.22,
        "chinRoundness": 0.45,
        "neckWidth": 0.32,
        "neckLength": 0.27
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
      "width": 1,
      "height": 1,
      "spacing": 1,
      "opening": 72,
      "gazeX": 0,
      "gazeY": 0,
      "pupilSize": 52,
      "tilt": 0,
      "curve": 0,
      "irisColor": "#a19895",
      "expression": "neutral"
    },
    "nose": {
      "style": "point",
      "scale": 0.78,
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
- `jawStyle`: `angular`, `standard`, `soft`, `narrow` or `custom`.
- `geometry`: independent regional parameters listed below.

| Field | Default | Range | Region |
|---|---:|---:|---|
| `craniumWidth` | 1.00 | .88–1.06 | Upper skull mass |
| `craniumHeight` | .65 | .58–.75 | Upper skull height |
| `foreheadWidth` | .94 | .80–1.02 | Forehead |
| `templeWidth` | .87 | .72–.98 | Temple transition |
| `cheekboneWidth` | .97 | .82–1.04 | Lateral cheek width |
| `cheekboneHeight` | .77 | .69–.87 | Cheekbone level |
| `jawWidth` | .64 | .46–.82 | Mandible width |
| `jawTaper` | .54 | .20–.85 | Cheek-to-jaw transition |
| `chinWidth` | .22 | .12–.40 | Chin width |
| `chinRoundness` | .45 | .10–.90 | Chin curvature |
| `neckWidth` | .32 | .20–.44 | Neck attachment |
| `neckLength` | .27 | .16–.38 | Neck length below chin |

The cheekbone height is normalized to remain at least 0.04 u below the cranium-height parameter. Named jaw profiles initialize related jaw/temple/cheek/chin fields together. Moving any individual regional slider changes the profile to `custom`; the resulting parameters remain serialized.

### Face layout

These values are relationships, not screen pixels:

| Field | Default | Range | Meaning |
|---|---:|---:|---|
| `eyeLine` | .75 u | .60–.88 | Eye pair vertical anchor |
| `browOffset` | −.09 u | −.18 to −.03 | Brow landmark relative to eye line |
| `eyeSpan` | .52 u | .40–.68 | Eye centre-to-centre span before eye-spacing multiplier |
| `eyeToNose` | .25 u | .12–.36 | Eye line to nose line |
| `noseToMouth` | .25 u | .12–.34 | Nose line to mouth line |

Derived vertical positions:

- Brow line = eye line + brow offset.
- Nose line = eye line + eye-to-nose distance.
- Mouth line = nose line + nose-to-mouth distance.

The head-height transform is then applied to these vertical values. The eye pair is centred around X = 0 at ±(eyeSpan / 2 × eyes.spacing × head-width scale). The Eye component's own width/height controls remain independent from eye span and head width.

The normalizer constrains ranges and shortens downstream spacing when the selected head height cannot contain the requested layout. Derived validation reports eye symmetry, eye containment, mouth containment, landmark order and face fit.

### Eyes

- `width`, `height`: face-level scale multipliers; default component bounds are 0.28 × 0.13 u.
- `spacing`: multiplier applied to the centre-to-centre eye span.
- `opening`: AdjustableEye lid opening, 0–100.
- `gazeX`, `gazeY`: source component translation values.
- `pupilSize`: source pupil scale, 10–100.
- `tilt`, `curve`: source component shape values.
- `irisColor`: one of the five source palette colors.
- `expression`: source preset id or `custom`.

Blink amount, auto-blink timer, pointer-follow state and pointer coordinates are runtime-only.

### Nose

- `style`: line, angular, soft or point.
- `scale`: nose feature multiplier; default .78.
- `offsetX`: horizontal placement offset in face units.

### Mouth

- `phoneme`: source phoneme key: `AI`, `E`, `O`, `U`, `FV`, `L`, `MBP`, `WQ` or `REST`. The legacy `CGKNRSTYZ` group remains accepted.
- `bank`: `phonemes` or `expressions`.
- `expression`: source expression id when the expression bank is active.
- `editor.width`: 55–145%.
- `editor.opening`: 0–100%.
- `editor.cornerRadius`: 0–30 px in the source control model.
- `editor.curve`: −35–35%.
- `customShape`: optional eight-value source tuple: `[width, height, taper, radius, upper, lower, insert, tilt]`.

The eight mouth-shape values remain in AdjustableMouth component units. The assembled face maps width and height through 0.34 / 176. The visual-mouth library is a future face-presentation component; it must not replace the phoneme bank.

## 4. Compatibility

Definitions from schema 2.3.0 and earlier are normalized to schema 2.4.0. If an older definition does not contain head-region parameters, the normalizer supplies the default construction values and applies the geometry corresponding to its stored jaw profile. Missing layout values receive the reference defaults. Existing eye values, nose values, source-mouth tuples and legacy mouth width/opening fields remain importable.

New exports always use schema 2.4.0.

## 5. Stability

- Character ids remain stable during edits and imports.
- Head region parameters and face layout are canonical editable data.
- SVG semantic groups and source component viewBoxes are part of the export contract.
- UI timers, pointer coordinates, blink progress and morph-frame handles are not serialized.
