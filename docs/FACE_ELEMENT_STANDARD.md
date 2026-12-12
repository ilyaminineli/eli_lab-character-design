# Face Element Standard

**Specification:** 0.1.0  
**Implementation:** Face Element Studio v0.5.0  
**Status:** Initial editable standard

## 1. Purpose

Create a small, consistent collection of reusable geometric face elements. The system is not a full character creator. It constructs only eyes, nose and mouth so those elements can be assembled into different characters in a 2D or semi-2D workflow.

The visual language follows the established ELI LAB direction:
- minimal shapes with deliberate silhouettes;
- geometric construction and measured proportions;
- thin charcoal contours;
- restrained warm neutrals and dark feature fills;
- one muted red accent reserved for the interface and guides;
- no decorative texture in the source feature artwork.

## 2. Scope boundary

Included:
- paired eyes;
- a single nose;
- a mouth / phoneme shape;
- an optional head-placement guide for the assembled preview;
- independent SVG and JSON exports.

Excluded:
- body anatomy and body proportions;
- hair, eyebrows, ears, clothing and accessories;
- head-turn systems;
- full facial expression rigs;
- lip-sync timing or animation playback;
- PSD-native and Blender-native export.

The head guide is only a coordinate reference. It is not included in standalone eyes, nose or mouth exports.

## 3. Coordinate system

The coordinate system uses normalized face units (`u`), not preview pixels.

- Head guide width: 1.10 u.
- Head guide height: 1.50 u.
- Origin: horizontal centerline at the crown.
- Positive Y points down.
- Positive X points to character-right.
- Eye centers are mirrored across X = 0.
- Every feature SVG shares the same viewBox and origin.

Canonical feature placement:
- Eye center line: Y = 0.76 u.
- Nose center: Y = 1.02 u.
- Mouth center: Y = 1.24 u.

The guide is a visual placement aid, not the feature coordinate boundary.

## 4. Eyes

Eyes are constructed as one reusable right-eye definition reflected across the centerline.

### Styles
- A / Standard — tapered almond with a controlled upper curve.
- B / Narrow — reduced vertical opening.
- C / Open — rounder vertical silhouette.
- D / Angular — more planar outer and inner corners.

### Independent controls
- eyelid: soft, low / half-lidded, heavy / graphic;
- iris: solid or outline;
- width and height;
- spacing;
- iris scale;
- gaze offset.

Canonical individual eye dimensions:
- width: 0.44 u;
- height: 0.16 u.

The paired eye group is checked for bilateral symmetry and containment inside the head guide at supported control limits.

## 5. Nose

The nose remains intentionally minimal. It should support the face without becoming a separate illustration style.

Available forms:
- A / Line;
- B / Angular plane;
- C / Soft;
- D / Minimal point.

Controls:
- scale;
- horizontal offset.

There are no nostril, bridge, or shading editors in this first version. Those would add detail without improving the reusable element contract yet.

## 6. Mouth and phoneme groups

The mouth is a vector shape selected from a phoneme-oriented library.

| Key | Group | Intended construction |
|---|---|---|
| A/I | Open | Broad open shape |
| E | E | Wide, shallow opening |
| O | O | Rounded opening |
| U | U | Small rounded opening |
| CGKNRSTYZ | Consonants | Slightly open / teeth |
| FV | F/V | Upper teeth contact |
| L | L | Open mouth with tongue mark |
| MBP | M/B/P | Closed line |
| WQ | W/Q | Compact rounded shape |
| REST | Rest | Neutral closed contour |

Controls:
- width;
- opening;
- vertical offset.

The phoneme labels are a starting library, not a finished phonetic or viseme standard. Future work can refine the silhouettes based on actual vocal performance and animation requirements.

## 7. Geometry and rendering rules

- Feature geometry is authored in normalized units.
- Preview pixels must never be written back into the face definition.
- Eye symmetry is generated rather than manually maintained.
- SVG feature files contain only their own semantic group.
- The three SVGs use the same viewBox so they can be placed together without manual rescaling.
- The head guide appears only in the assembled preview.
- Linework remains independent from feature geometry wherever possible.

## 8. Acceptance criteria

The initial face-element system is ready for extension when:
1. The assembled preview places eyes, nose and mouth coherently.
2. Standalone SVG exports contain only the selected feature and transparent background.
3. All three feature SVGs share the same coordinate system.
4. Paired eyes remain mirrored at supported control limits.
5. Mouth groups remain distinguishable at preview size.
6. JSON round-trips without losing element parameters.
7. The output package is self-describing and contains all source parameters and vectors.

The visual presets are deliberately editable. They should not be treated as frozen final artwork until the user approves the resulting face language.
