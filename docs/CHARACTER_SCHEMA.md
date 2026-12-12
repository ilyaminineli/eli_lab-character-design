# Character Data Schema

**Schema:** 1.1.0  
**Status:** Character parameters and derived anatomy are separated.

## 1. Principles

Character JSON is the canonical editable source. Geometry is derived from it. UI-only state is not part of the character definition. Derived pivots and segment schedules are exported separately as `anatomy.json`, so the parameters remain concise and the anatomy can be regenerated deterministically.

## 2. Character document

```json
{
  "schemaVersion": "1.1.0",
  "id": "eli-character-example",
  "name": "Untitled character",
  "bodyPreset": "canonical",
  "morphology": {
    "headScale": 1.0,
    "shoulderWidth": 1.0,
    "hipWidth": 1.0,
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

## 3. Morphology semantics

- `headScale`: historical field name retained for compatibility; in schema 1.1 it changes head width only, not the 1.50 u vertical head segment.
- `shoulderWidth`: shoulder span multiplier.\n- `hipWidth`: pelvic span multiplier. It changes horizontal width only and does not affect the 10.00 u vertical closure.
- `torsoLength` and `legLength`: relative weights for redistributing a shared 6.55 u height budget. They do not change total height.

## 4. Derived anatomy document

The package `anatomy.json` contains:
- `totalHeight` and unit metadata;
- each vertical segment's start, end and length;
- named vertical landmarks;
- 20 named front-view pivots;
- canonical width values and limb lengths;
- validation flags for total-height closure and left/right symmetry.

Side-view pivot markers are projected onto a profile/depth coordinate frame for display; the canonical JSON pivots remain in the shared front-view body coordinate system.

## 5. Compatibility policy

- Incompatible schema changes increment `schemaVersion`.
- Optional compatible additions receive defaults.
- Character IDs remain stable when editing.
- Older 1.0 character documents are normalized to schema 1.1 on import.
- Dimensions are normalized units, never preview pixels.
- Semantic part and pivot IDs remain stable after release.

## 6. Future extension areas

- `body.parts`: editable paths and part-local geometry.
- `face.eyes.left/right`: independent eye geometry and asymmetry.
- `face.mouthLibrary`: phoneme map and custom mouth assets.
- `hair.layers`: rear/middle/front geometry.
- `clothing.layers`: garment parts and depth order.
- `materials`: palette, line and fill definitions.
- `rig.joints`: pivot axes, limits, parent relationships and deformation metadata.
- `metadata`: authoring notes, tags and source references.

These remain proposals rather than implemented fields.
