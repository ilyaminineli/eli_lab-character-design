# Face Definition Schema

**Schema:** 2.0.0

## 1. Principles

The face definition is the editable source of truth. Geometry is derived from normalized parameters. Preview state and pixels are not serialized.

The schema contains only three feature groups: eyes, nose and mouth.

## 2. Example

```json
{
  "schemaVersion": "2.0.0",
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
      "gaze": 0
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
      "offsetY": 0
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
- `width`, `height`: size multipliers.
- `spacing`: paired eye separation multiplier.
- `irisScale`: iris size multiplier.
- `gaze`: horizontal iris offset in face units.

### Nose
- `style`: line, angular, soft or point.
- `scale`: overall nose feature multiplier.
- `offsetX`: horizontal placement offset in face units.

### Mouth
- `phoneme`: A/I, E, O, U, CGKNRSTYZ, FV, L, MBP, WQ or REST.
- `width`: width multiplier.
- `opening`: mouth opening multiplier.
- `offsetY`: vertical placement offset in face units.

## 4. Compatibility

The import normalizer accepts older character definitions that use the earlier face keys (`eyeStyle`, `eyelid`, `iris` and string `mouth`) and maps the supported values into schema 2.0. Body and appearance fields are ignored. New exports always use schema 2.0.0.

## 5. Stability

- IDs remain stable when editing an existing face.
- Feature keys and SVG group IDs are part of the export contract.
- Optional fields receive defaults.
- Dimensions use normalized units, never preview pixels.
