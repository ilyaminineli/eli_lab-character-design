# Face Definition Schema

**Schema:** 2.2.0  
**Implementation:** Face Element Studio 0.7.0

## 1. Principles

The face definition is the editable source of truth. Geometry is derived from stored parameters. Preview pixels, pointer coordinates, timers and animation-frame handles are not serialized.

The canonical feature groups remain eyes, nose and mouth. The component editors retain the original AdjustableEye and AdjustableMouth parameter models; only their placement in an assembled face is normalized into face units.

## 2. Example

```json
{
  "schemaVersion": "2.2.0",
  "id": "eli-face-example",
  "name": "Untitled face",
  "face": {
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
      "style": "line",
      "scale": 1,
      "offsetX": 0
    },
    "mouth": {
      "phoneme": "AI",
      "width": 1,
      "opening": 1,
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

### Eyes

- `width`, `height`: face-level component scale multipliers.
- `spacing`: paired-eye separation multiplier.
- `opening`: AdjustableEye lid opening, 0–100.
- `gazeX`, `gazeY`: AdjustableEye translation values. The horizontal slider is -100–100; pointer tracking maps both axes to the source component range.
- `pupilSize`: pupil scale, 10–100.
- `tilt`: component rotation parameter. Presets currently provide values from -4° to 2°.
- `curve`: source upper-lid curve parameter. Presets supply the source values.
- `irisColor`: one of the five source palette colors.
- `expression`: source preset id, or `custom` after direct slider editing.

The two face eyes are generated from the same source component and mirrored around X = 0. Blink amount, auto-blink timer, pointer-follow state and pointer coordinates are runtime-only state.

### Nose

- `style`: line, angular, soft or point.
- `scale`: overall nose feature multiplier.
- `offsetX`: horizontal placement offset in face units.

### Mouth

- `phoneme`: source phoneme key: `AI`, `E`, `O`, `U`, `FV`, `L`, `MBP`, `WQ` or `REST`. The legacy `CGKNRSTYZ` group remains accepted for existing face definitions.
- `bank`: `phonemes` or `expressions`.
- `expression`: source expression id when the expression bank is active.
- `editor.width`: 55–145%.
- `editor.opening`: 0–100%.
- `editor.cornerRadius`: 0–30 px in the source control model.
- `editor.curve`: -35–35%.
- `customShape`: optional eight-value source component tuple:
  `[width, height, taper, radius, upper, lower, insert, tilt]`.

The eight shape values remain in AdjustableMouth component units in schema 2.2.0. They are not preview pixels or normalized face units. `deriveFace()` maps their width and height through the source scale factor of 0.34 / 176 when placing the component in the assembled face.

## 4. Compatibility

The normalizer accepts prior face definitions that use legacy eye `gaze` and `irisScale` fields, legacy `eyeStyle` / `eyelid` / `iris` fields, and string-valued mouth presets. Legacy normalized schema 2.1 custom-mouth tuples are converted back into source component units. Earlier mouth `width` and `opening` multipliers are translated into the new source width/opening controls by matching the old phoneme dimensions to the corresponding AdjustableMouth pose. Body and appearance fields remain outside the face schema.

New exports always use schema 2.2.0.

## 5. Stability

- Existing face ids remain stable during edits and imports.
- Feature keys and SVG group ids are part of the export contract.
- Optional fields receive canonical defaults.
- Eye and mouth component geometry is kept separate from face placement.
- UI timers, pointer coordinates, blink progress and morph-frame handles are not part of the source schema.
