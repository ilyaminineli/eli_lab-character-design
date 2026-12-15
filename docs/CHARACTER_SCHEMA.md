# Face Definition Schema

**Schema:** 2.1.0

## 1. Principles

The face definition is the editable source of truth. Geometry is derived from normalized parameters. Preview pixels and temporary animation state are not serialized.

The canonical feature groups remain eyes, nose and mouth. This update adds the state and geometry controls used by the dedicated Eye Lab and Mouth Lab without adding new feature families.

## 2. Example

```json
{
  "schemaVersion": "2.1.0",
  "id": "eli-face-example",
  "name": "Untitled face",
  "face": {
    "eyes": {
      "style": "standard",
      "lid": "soft",
      "iris": "solid",
      "width": 1,
      "height": 1,
      "spacing": 1,
      "irisScale": 1,
      "gaze": 0,
      "opening": 72,
      "gazeX": 0,
      "gazeY": 0,
      "pupilSize": 52,
      "tilt": 0,
      "curve": 0,
      "irisColor": "#a19895",
      "expression": "neutral",
      "autoBlink": false
    },
    "nose": {
      "style": "line",
      "scale": 1,
      "offsetX": 0
    },
    "mouth": {
      "phoneme": "REST",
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
- `style`: standard, narrow, round or angular.
- `lid`: soft, low or heavy.
- `iris`: solid or outline.
- `width`, `height`: normalized eye-size multipliers.
- `spacing`: paired eye separation multiplier.
- `irisScale`: legacy iris-size multiplier.
- `opening`: Eye Lab lid opening, 0–100.
- `gazeX`, `gazeY`: pupil gaze offsets, -100–100.
- `pupilSize`: pupil scale, 10–100.
- `tilt`: eye angle in degrees, -12–12.
- `curve`: upper aperture curvature, -35–35.
- `irisColor`: selected palette color.
- `expression`: selected named state.
- `autoBlink`: saved preference; animation timer itself remains session state.

The left and right eye are still derived from one mirrored geometry definition.

### Nose
- `style`: line, angular, soft or point.
- `scale`: overall nose feature multiplier.
- `offsetX`: horizontal placement offset in face units.

### Mouth
- `phoneme`: A/I, E, O, U, CGKNRSTYZ, FV, L, MBP, WQ or REST.
- `width`, `opening`: canonical phoneme modifiers.
- `offsetY`: vertical placement offset in face units.
- `expression`: selected named expression state.
- `customShape`: optional 8-value normalized contour tuple `[width,height,taper,radius,upper,lower,insert,tilt]`.
- `editor`: Mouth Lab control values (width, opening, cornerRadius, curve).
- `bank`: current pose bank, `phonemes` or `expressions`.

### Custom mouth tuple

Custom mouth points are expressed in normalized face units. They are derived from prototype pose values using the canonical 0.34 u mouth-width reference; source preview pixels are never serialized.

## 4. Compatibility

The import normalizer accepts earlier character definitions using `eyeStyle`, `eyelid`, `iris`, or a string `mouth`. Missing Eye Lab and Mouth Lab fields receive canonical defaults. Body and appearance fields are ignored. New exports use schema 2.1.0.

## 5. Stability

- IDs remain stable when editing an existing face.
- Feature keys and SVG group IDs are part of the export contract.
- Optional fields receive defaults.
- Dimensions use normalized units, never preview pixels.
- UI timers, pointer coordinates and animation-frame handles are not part of the source schema.
