# ELI LAB — Character Design Studio

A measured, stylized character-construction system. Whole-character proportions, head geometry and face layout are independent parameter groups. The assembled head is rendered from the AdjustableHead source SVG construction: its Catmull–Rom head rings, pastel radial fill, clipped face planes, underjaw and attached ears. Its prototype eye, nose and resting-mouth marks are ported into the assembled face. The original AdjustableEye and AdjustableMouth editors remain separate source-owned instruments.

**Current version:** 1.6.0  
**Schema:** 3.0.0  
**Implemented milestones:** M0.9 — Parametric Head Construction; M1.0 — Constraint-aware Face Layout; M1.1 — Eyebrows and Eye Presentation; M1.4 — Multi-angle Head Surface Projection; M1.6 — Whole-Character Body Architecture; M1.7 — Pose, Articulation & Balance (front projection)

## Workspaces

- **Construct** — shared character definition, live face assembly, head width/profile, independent eye presentation and eyebrow controls.
- **Head Lab** — cranium, forehead, temple, cheekbone, mandible, chin and neck parameters plus independent yaw, pitch and roll controls. The continuous head contour is derived from the AdjustableHead source rings and projected through the same surface model; turning the head changes the view, not the stored character proportions.
- **Body Lab** — independent shoulder, thorax, waist, pelvis, arm, hand, thigh, calf, ankle and foot parameters. The connected body shares the head coordinate frame and has construction guides and a flat-silhouette comparison.
- **Pose Lab** — independent ribcage/pelvis tilt, torso lean and left/right shoulder, elbow, hip, knee and ankle rotations; four editable starting arrangements and a limited front-projection support diagnostic.
- **Face Layout** — brow/eye/nose/mouth landmarks expressed as relationships. Eye symmetry and landmark order are validated.
- **Eye Lab** — original AdjustableEye aperture, iris, lid, pupil, palette, presets, pointer-follow and blink interactions. Its source geometry and viewBoxes remain unchanged; Construct adds separate face-level presentation.
- **Mouth Lab** — original AdjustableMouth silhouette, phoneme and expression banks, source controls, morphing and pose loop.
- **Visual Review** — compare face construction across five head views, inspect grayscale and record design/perception notes outside character identity.
- **Library** — browser-local reusable character definitions.
- **System** — geometry standard, source component contract, stylization guide, research notes and milestones.

## M0.9 — Parametric head construction

The head is not a single generic oval or four disconnected jaw presets. The outer contour is derived from parameters for:

| Region     | Parameters                  |
| ---------- | --------------------------- |
| Cranium    | Width and height            |
| Forehead   | Width                       |
| Temples    | Width and side transition   |
| Cheekbones | Width and vertical position |
| Mandible   | Jaw width and taper         |
| Chin       | Width and roundness         |
| Neck       | Width and length            |

The renderer exposes named SVG groups: `head-base`, `head-neck`, `head-ears`, `head-silhouette`, `head-cranium`, `head-temples`, `head-cheeks`, `head-mandible` and `head-chin`. These are independently inspectable regions inside a connected head construction.

The standard reference frame remains 1.10 u wide × 1.50 u high. Width variants remain 1.00, 1.10 and 1.20 u. Four starting lower-face profiles are available: Angular, Balanced, Soft and Narrow. Balanced is the default androgynous starting geometry; it is not a gender category. Any geometry slider moves the head into a Custom / Manual state instead of pretending it is still an untouched preset.

The vertical reference landmarks remain hairline 0.25 u, eye line 0.75 u, nose line 1.00 u, mouth line 1.25 u and chin 1.50 u. They are the starting construction grid, not universal anatomy rules.

## M1.1 — Eyebrows and eye presentation

A paired eyebrow component is now part of the assembled face and has its own `brows` SVG group and `brows.svg` aligned export layer. Four authored shapes are available: Straight, Soft, Arched and Angled. Construct exposes width, thickness, curve, angle, vertical offset and opacity independently.

Face-eye presentation has four profiles: Soft, Open, Narrow and Focused. They change the assembled eye component's presentation bounds/tilt without modifying AdjustableEye's source path geometry. The upper-lid weight is independently adjustable in Construct. The standalone Eye Lab remains the original source instrument.

These are visual controls, not gender presets. Brow thickness, curvature, eye shape, eye size and lid emphasis can be mixed independently; no combination is intended to classify a character.

## M1.0 — Constraint-aware face layout

Face layout no longer stores nose and mouth positions as unrelated absolute values. It stores five relationships:

| Parameter                 | Default | Function                                                |
| ------------------------- | ------: | ------------------------------------------------------- |
| Eye line                  |  0.75 u | Vertical anchor for the eye pair                        |
| Brow offset               | −0.09 u | Brow landmark relative to the eye line                  |
| Eye centre-to-centre span |  0.44 u | Horizontal separation before the eye-spacing multiplier |
| Eye line → nose           |  0.25 u | Nose placement relative to the eye line                 |
| Nose → mouth              |  0.25 u | Mouth placement relative to the nose                    |

The default Balanced face uses 0.30 × 0.145 u eye component bounds, a 0.44 u centre span, a small centered nose point and the source Rest mouth pose. Its lower-face width is .75 u with a broad rounded .32 u chin; temple and cheek widths are .90 u and .91 u respectively. The assembled face uses the source-weighted dark upper-lid shape by default; its face-level lid weight remains adjustable in Construct. The standalone AdjustableEye editor retains its original rendering. Eye component size, eye spacing and eye-span relationship remain separate values. Changing the head width proportionally shifts the paired eyes without scaling the original AdjustableEye component paths.

The system clamps layout parameters to declared ranges and reduces vertical spacing when a shorter head would otherwise push the mouth below the chin. Validation checks bilateral eye symmetry, eye containment, mouth containment and top-to-bottom landmark order.

## Stylization principles

ELI LAB does not implement one universal “Anime” switch. Anime and manga styles vary substantially. The current starting direction is a balanced, softly structured androgynous face that follows the supplied ELI LAB construction sheet without assuming a gendered face template.

The style guide records six independent design axes: cranium emphasis, eye prominence, jaw treatment, feature reduction, line character and detail density. A named style profile should be a reproducible combination of these axes, not a new drawing engine.

The core drawing principles are:

1. Build head volume and face planes before surface details.
2. Keep contour direction consistent with feature direction.
3. Use proportions as adjustable anchors rather than universal laws.
4. Simplify features deliberately: the nose may be a tip, a plane, a small line or a more explicit construction.
5. Preserve character-specific visual traits when simplifying.
6. Keep source component geometry separate from face-level presentation.
7. Avoid bundling brow, eye, nose, jaw and neck cues into gender labels; keep them independently mixable.

Japanese stylization research, including the distinction between general anime construction and chibi-specific デフォルメ (exaggeration), is documented in [Japanese Stylization Research](docs/JAPANESE_STYLIZATION_RESEARCH.md). The practical visual contract is in [Style Guide](docs/STYLE_GUIDE.md). The expanded [Head Construction, Anime/Manga Stylization & Japanese デフォルメ Manual](docs/HEAD_CONSTRUCTION_AND_DEFORME_MANUAL.md) adds structural construction sequences, front/three-quarter/profile SVG diagrams, feature-by-feature guidance, shape-language axes, an implementation model and research references.

## AdjustableEye source contract

The Eye Lab preserves the original component geometry from `AdjustableEye/src/App.tsx`:

- 1024 × 512 component viewBox and the source thumbnail viewBox;
- trapezoidal aperture, lid paths, clipped iris, tone gradient and pupil rectangle;
- ten original expression presets and five iris colors;
- lid opening, horizontal gaze and pupil-size controls;
- pointer-follow, manual blink, auto blink and reduced-motion behavior;
- source reference dialog.

The two face eyes use the same source component. Face-level positioning and scale are outer transforms; the original source paths and local coordinate system are not rewritten.

## AdjustableMouth source contract

The Mouth Lab preserves the source `silhouette()` geometry and clipped insert layer from `AdjustableMouth/src/App.tsx`:

`[width, height, taper, radius, upper, lower, insert, tilt]`

All nine phoneme poses and ten expression poses remain available. Width, opening, corner radius and curve retain the original source ranges. The source guide overlay, thumbnails, eased morph, pose loop, pause and reset behavior remain component-owned.

The phoneme bank is an articulation/lip-sync tool. A separate visual-mouth bank is planned for M1.2; those roles will not be conflated.

## Coordinate and export contract

The canonical face uses normalized units (`u`), with positive Y down and positive X toward character-right. The current standard exports:

- `face.json` — editable schema 2.7.0 definition, including independent head-view orientation;
- `geometry.json` — derived head, view, layout and feature measurements;
- `head.svg`, `eyes.svg`, `brows.svg`, `nose.svg`, `mouth.svg` — aligned transparent layers sharing one face viewBox;
- `eye.svg`, `mouth-component.svg` — standalone source components in their original local viewBoxes;
- `face-preview.svg` and `face-preview.png` — assembled visual reference.

The face-layer SVGs share the same viewBox and origin. `head.svg` is production geometry; the optional centerline and construction landmarks are not included in that export. PSD-native and Blender-native export are not implemented. The aligned layer exports are generated in the character's saved `face.view` orientation. Standalone `eye.svg` and `mouth-component.svg` remain source-local component assets and are not turned with the head.

## Roadmap

M0.9, M1.0, M1.1, M1.4 and the front-reference body-construction layer M1.6 are implemented in code; artist acceptance remains open. M1.6 adds independent head-relative body parameters, a connected front silhouette, Body Lab and full-character/body SVG exports. Articulated pose, balance, body camera projection and garment layers remain separate future systems. See [Roadmap](docs/ROADMAP.md) and [Milestones](docs/MILESTONES.md).

## Run locally

The browser app has no runtime dependencies. Serve the repository root over HTTP:

```bash
py -m http.server 8000
```

Open `http://localhost:8000`.

Run the Node test suite:

```bash
npm test
```

GitHub Actions checks JavaScript module syntax and runs the geometry/renderer tests on pushes and pull requests.

## Reference repositories

- [AdjustableEye](https://github.com/ilyaminineli/AdjustableEye)
- [AdjustableMouth](https://github.com/ilyaminineli/AdjustableMouth)

## Visual Reading

The Visual Review workspace compares one character across front, three-quarter and profile views, then contrasts head-only contour and assembled facial features. Grayscale inspection is non-destructive. Its worksheet keeps intended visual qualities, observed audience reading and interpretation limits distinct from identity and saved geometry.

This workflow is informed by [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed): self-definition, presentation, social reading, narrative framing and context are separate layers. The studio tests the visual choices it actually renders; it does not infer who a character is.

## Whole-character silhouette

M1.6 applies THE UNFIXED distinction between body architecture, clothing, pose and camera. The Body Lab does not use gender presets or body types; it exposes independent continuous dimensions and evaluates a connected front-reference figure. Its measurements are relative drawing units, not universal anatomy standards.

The current scope is front-reference only. See [Body Architecture](docs/BODY_ARCHITECTURE.md) for parameter semantics, rendering layers, validation limits and artist acceptance checks.
