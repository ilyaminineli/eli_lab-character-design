# Character Data Schema

**Schema:** 1.0.0  
**Status:** Initial fields implemented; extension policy

## 1. Principles

JSON is the canonical character source. Renderers and exporters consume it. UI-only state must not become character data unless it is meaningful to the character.

## 2. Current shape

```json
{
  "schemaVersion": "1.0.0",
  "id": "eli-character-example",
  "name": "Untitled character",
  "bodyPreset": "canonical",
  "morphology": {
    "headScale": 1.0,
    "shoulderWidth": 1.0,
    "torsoLength": 1.0,
    "legLength": 1.0
  },
  "face": {
    "eyeStyle": "standard",
    "eyelid": "half",
    "iris": "solid",
    "mouth": "rest"
  },
  "appearance": {
    "hairEnabled": true,
    "hairStyle": "layered",
    "clothesEnabled": true,
    "clothingStyle": "utility",
    "accent": "#a63b35"
  },
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

## 3. Compatibility policy

- Increment schemaVersion for incompatible changes.
- Add optional properties with safe defaults for compatible extensions.
- Keep IDs stable when editing a character.
- Preserve unknown extension fields where practical.
- Store measurements in normalized units; never serialize preview pixels as canonical dimensions.
- Use semantic names for parts and parameters.

## 4. Future extension areas

- `body.parts`: independently editable geometry and pivots.
- `face.brows`: eyebrow shape and position.
- `face.eyes.left/right`: asymmetry and per-eye overrides.
- `face.mouthLibrary`: phoneme map and custom mouth assets.
- `hair.layers`: rear/middle/front geometry groups.
- `clothing.layers`: garment components and depth order.
- `materials`: palette, line, fill and optional surface treatments.
- `rig`: joint positions, rotation constraints and deformation metadata.
- `metadata`: authoring notes, tags and source references.

These are proposals, not current fields.
