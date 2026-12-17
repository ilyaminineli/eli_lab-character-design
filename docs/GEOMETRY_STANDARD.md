# Geometry Standard — Stylized Head, Face and Whole-Character Construction

**Version:** 1.6.0  
**Schema:** 3.0.0  
**Scope:** Independent front body construction / continuous head construction / AdjustableHead ring-derived surface / multi-angle face-feature projection / source-owned feature components

## 1. Coordinate frame

The assembled character uses normalized units (`u`). The origin is the head centreline at the crown. Positive Y points down; positive X points to character-right. The reference head remains 1.10 × 1.50 u.

| Measurement               |       Default |
| ------------------------- | ------------: |
| Head width / height       | 1.10 × 1.50 u |
| Hairline landmark         |     Y = .25 u |
| Eye line                  |     Y = .75 u |
| Nose line                 |    Y = 1.00 u |
| Mouth line                |    Y = 1.25 u |
| Chin                      |    Y = 1.50 u |
| Eye component bounds      |  .30 × .145 u |
| Eye centre-to-centre span |         .44 u |
| Mouth reference width     |         .34 u |

These landmarks preserve the user's supplied reference sheet. They are not universal anime proportions or anatomical rules.

## 2. Balanced default

The Balanced profile is a moderate androgynous starting point, not a gender category or a claim that androgynous faces share one anatomy. It deliberately avoids a low, heavy cranium break, maximum-width cheekbones, a narrow pointed chin, large exposed ears, a long rectangular neck and strong internal jaw marks.

| Parameter                 |   Default | Purpose                                                    |
| ------------------------- | --------: | ---------------------------------------------------------- |
| Cranium width             |       .97 | Upper skull width                                          |
| Cranium side-break height |       .49 | Where the cranial mass turns toward the temple             |
| Forehead width            |       .94 | Upper forehead fullness                                    |
| Temple width              |       .90 | Side transition                                            |
| Cheek width / height      | .91 / .78 | Moderate cheek volume                                      |
| Lower-face width          |       .75 | Jaw region; avoids a pinched lower third                   |
| Cheek-to-chin transition  |       .52 | Smooth lower-face taper                                    |
| Chin width / roundness    | .32 / .68 | Broadly rounded chin without a pointed or overly soft bias |
| Neck width / length       | .28 / .16 | Short, slightly tapered attachment                         |

These are authored design parameters in ELI LAB units, not real-world measurements or gender-coded values. The previous untouched schema 2.6 Balanced defaults are recognized during normalization and moved to this revised baseline; individually customized geometry is preserved.

## 3. Lower-face profiles

- **Angular:** sharper cheek-to-jaw transition.
- **Balanced:** moderate cheeks, gradual lower-face flow and rounded chin; default.
- **Soft:** fuller cheek transition and broader, rounder chin.
- **Narrow:** tapered lower face without an automatically pointed chin.

A profile initializes geometry values; each parameter remains independently editable. Do not let a jaw profile automatically determine eye, brow, nose, mouth or neck style.

## 4. Contour and region rendering

The head is one continuous mirrored contour. It includes:

- rounded crown and upper cranium;
- continuous temple transition;
- moderate cheek fullness;
- gradual lower-face/jaw curve;
- rounded chin baseline;
- smaller, partially occluded ears;
- shorter neck with a slight base flare.

The contour is derived from ordered cranium, temple, cheek, jaw, jaw-taper and chin stations. A shape-preserving cubic Hermite interpolation (PCHIP-style tangent calculation) keeps adjacent segments C1-continuous and prevents the small cheek/temple hooks caused by independently placed Bézier handles. The crown is a separate mirrored cap joined to the station spline; the chin is a mirrored lower arc with a horizontal tangent at its centre. The contour model and continuity are exposed as SVG metadata. Ears remain a separate layer behind the silhouette and never create notches in the outer contour.

The contour uses a lighter line than the previous construction. Internal temple/cheek/mandible marks are low contrast and optional visual structure, not additional silhouette lines. The named SVG groups remain exposed for layer editing.

## 5. M1.0 face layout

The layout stores five relationships:

```text
browLine  = eyeLine + browOffset
noseLine  = eyeLine + eyeToNose
mouthLine = noseLine + noseToMouth
eyeCentres = ± (eyeSpan / 2 × eyeSpacing × headWidthScale)
```

Defaults: eye line .75 u, brow offset −.09 u, eye span .52 u, eye-to-nose .25 u, nose-to-mouth .25 u. The face renderer maintains bilateral symmetry in the front view and constrains vertical positions to the available head height.

Eye size, eye span, eye-spacing multiplier and head width remain distinct. The face assembly applies a default upper-lid opacity of .48, which is adjustable in Construct; standalone AdjustableEye rendering remains unchanged. The default point nose is a centered small mark. The source Rest mouth pose remains the neutral articulation state.

## 6. M1.1 — Eyebrow and face-eye presentation geometry

The brow pair occupies the relational brow landmark (`eyeLine + browOffset`) and is rendered as its own SVG group. Four profiles are available: Straight, Soft, Arched and Angled. Width, thickness, curve, angle, fine vertical offset and opacity are independent parameters.

The face-eye presentation profile selects Soft, Open, Narrow or Focused. These profiles alter face-level bounds/tilt; they do not replace the source AdjustableEye aperture, iris, pupil or lid path data. The assembled-face upper-lid weight defaults to .48 and is editable in Construct. Standalone Eye Lab does not apply this face-level opacity.

Aligned face layers are:

- `head.svg`
- `eyes.svg`
- `brows.svg`
- `nose.svg`
- `mouth.svg`

Brows are a separate presentation feature and are not baked into the eye component. The phoneme mouth bank remains source-owned and independent from future visual-mouth designs.

## 7. Stylization guardrails

- Do not make “anime” a single proportion preset.
- Do not make a male/female switch or infer gender from one geometry parameter.
- Treat eye prominence, brow shape, cheek fullness, jaw taper, chin width, neck proportions, nose simplification and line weight as independently combinable cues.
- Do not assume all softer designs need larger eyes, tiny noses, narrow jaws or long necks.
- Do not confuse chibi-specific exaggeration with a general anime baseline.
- Visual acceptance belongs to the artist; code-level symmetry and geometric validity do not guarantee a convincing character.

For source-derived drawing research and ELI LAB interpretations, see [Japanese Stylization Research](JAPANESE_STYLIZATION_RESEARCH.md). For operational drawing constraints, see [Style Guide](STYLE_GUIDE.md).

## 8. Source component contracts

AdjustableEye retains its original aperture, lid, iris, pupil, gradients, source viewBoxes, presets and standalone editor. Face assembly applies an outer affine projection matrix and a face-level opacity on the upper-lid path; it does not alter the source path data or source-local viewBox.

AdjustableMouth retains its original eight-value silhouette tuple, clipping, phoneme/expression banks and local coordinate system. Face-level placement maps the source component into the shared face coordinates with an outer projected matrix; it does not rewrite the source tuple or path.

## 9. SVG contract

Aligned transparent layers:

- `head.svg`
- `eyes.svg`
- `nose.svg`
- `mouth.svg`

These share one viewBox and origin. Standalone `eye.svg` and `mouth-component.svg` preserve their source-local viewBoxes. Placement guides are not included in production feature-layer exports.

## 10. M1.4 — Shared head surface and view projection

The current view transform is stored at `face.view` and is deliberately separate from the character's head shape and face identity.

| Field   | Default |    Range | Meaning                                       |
| ------- | ------: | -------: | --------------------------------------------- |
| `yaw`   |      0° | −90°–90° | Left/right turn; front at 0°, profile at ±90° |
| `pitch` |      0° | −30°–30° | Up/down head orientation                      |
| `roll`  |      0° | −25°–25° | Lateral head tilt                             |

The implementation is an artist-directed **2.5D illustration surface**, not a full anatomical mesh. It derives a depth radius from the same smooth silhouette stations used by the front contour. The upper cranium retains more volume; the lower facial wedge becomes shallower toward the chin. Each feature landmark is mapped onto that surface, rotated, and projected back to the shared normalized face coordinate system. Yaw turns around the vertical head axis; pitch and roll pivot around the head centre at Y = .75 u, so orientation does not translate the crown as an accidental side effect.

Projection behaviour:

- The front view (0 / 0 / 0) retains the established front contour and its existing feature placement.
- Three-quarter views wrap the centreline and landmark guides across the surface. The far eye and ear compress and become occluded as their surface normals turn away.
- Profile views derive the outer contour from the cross-section's front-to-back depth, exposing the head's cranial depth rather than flattening it into a narrow front-view silhouette.
- Eyes, brows, nose and mouth receive outer feature matrices computed from the same local surface. Source-owned eye and mouth geometry remains unchanged.
- The nose receives a small forward depth offset; at profile turns, a bridge-to-tip contour is exposed.
- The ear pair is attached to the lateral surface and visibility-gated; ears do not create notches in the head silhouette.
- Yaw, pitch and roll change view orientation only. They never change jaw width, chin width, cheek fullness, eye presentation, brow shape or any gender presentation.

The model is deliberately neutral with respect to gender. There is no masculine/feminine turn mode and no angle-dependent gender cue bundle. Shape and presentation remain artist-authored independent parameters. Automated visibility and projection checks establish geometric behaviour, not gender identity or an artist-approved likeness.

The aligned SVG exports use the current saved view. The standalone AdjustableEye and AdjustableMouth component exports remain in their source-local viewBoxes and are not transformed.

## 11. M1.6 — Whole-character body construction

The canonical character definition stores body parameters at the root, separately from the face geometry. Body widths are expressed as multiples of the authored head width; vertical segment lengths are multiples of head height. These are drawing units for one character, not universal anatomical proportions.

The body model exposes independent values for:

- shoulder span, shoulder slope and arm reach;
- ribcage width/height, waist width/position and pelvis width/height;
- upper-arm and forearm lengths/widths, hand width/length;
- leg spacing, thigh/calf lengths and widths, ankle width and foot width/height.

The body renderer derives shoulder, ribcage, waist, pelvis, knee, ankle and foot landmarks from these values. It draws torso, arms/hands, legs/feet as semantic SVG layers beneath the head. The head's existing neck geometry remains the source of the neck-to-torso connection.

The body uses the same crown-origin coordinate frame as the head. The full-character renderer computes an expanded viewBox from body bounds and renders the head in a cloned front view, without changing the saved face.view. The existing face-only renderer remains face-only unless the body layer is explicitly requested.

The M1.6 body is a symmetric front-reference construction, not an articulated rig or 3D anatomical model. Pose, balance, camera, clothing, hair/accessories and identity are separate systems. The body parameters do not encode gender categories or infer gender from proportions.

Body SVG layers:

- body.svg — body masses only, in the shared character frame;
- character.svg — assembled front-view body, connected head and face;
- face-preview.svg — the existing face-only asset.

Automated checks prove normalization bounds, migration defaults, derived landmark order, layer separation and front-view composition. They do not establish visual correctness or artist acceptance.

## 12. Next stages

M1.2 visual nose/mouth bank; M1.3 coordinated expressions and named style profiles; M1.5 production layer and registration workflow.

## M1.7 — Pose as a separate construction layer

The root-level `pose` object stores torso lean, separate ribcage and pelvis tilt, support-foot selection and independent left/right shoulder, elbow, hip, knee and ankle rotations. It does not alter the root-level `body` object. Segment endpoints derive from body dimensions and joint angles at render time. The same resulting upper-body transform is applied to the head so the neck attachment remains coherent.

The support diagnostic projects graphic mass proxies onto the front-view horizontal axis and checks the selected foot interval. It does not model depth, force, dynamic gait or three-dimensional equilibrium.

## 13. AdjustableHead source SVG rendering

The assembled head now follows the actual `HeadRig` source geometry from [AdjustableHead](https://github.com/ilyaminineli/AdjustableHead): eight vertical construction rings are converted into one mirrored Catmull–Rom outline. The same ring data drives the visible outline, head-width sampling, depth profile, feature surface placement and far-side visibility.

The renderer ports the source radial skin gradient, clipped midface and jaw regions, temple/cheek shading, underjaw mass, organic ear paths, PrototypeEye artwork, bridge/tip nose mark and resting-mouth curves. These are real SVG paths and gradients, not an embedded raster reference. The source repository generates these SVG shapes from React; it does not provide a standalone collection of source `.svg` files.

The original `AdjustableEye` and `AdjustableMouth` editors remain separate and source-faithful. Their local coordinate systems are not replaced by the HeadRig prototype shapes. The assembled character renderer uses the HeadRig prototype by default while retaining face-level positioning and expression controls.

The ring geometry remains an illustration-oriented 2.5D surface. It is not a full 3D mesh. Artist acceptance and import inspection in the target illustration application remain open.

## 11. M1.4 Figma Head Playground integration

The Figma HeadRig is now a native view over the studio's existing normalized face model. Its width/height/jaw channels map to `face.head.width`, `face.head.height` and `face.head.geometry.jawWidth`; turn and tilt map to `face.view.yaw` and `face.view.roll`. No duplicate saved model is introduced.

The original control ranges are width 82–118%, height 84–114%, jaw fullness 10–90%, turn −55°–55° and tilt −15°–15°. The four compound presets are:

| Variant | Width × height | Jaw |
| --- | ---: | ---: |
| Narrow / long | 0.979 × 1.620 u | 24 |
| Balanced | 1.100 × 1.500 u | 50 |
| Wide | 1.243 × 1.455 u | 76 |
| Short / compact | 1.177 × 1.320 u | 61 |

The Figma quick-view row uses −45°, 0° and +45°. The expanded technical review remains six-view: front (0°), left three-quarter (−45°), left profile (−90°), back (180°), right three-quarter (+45°), and right profile (+90°). Yaw remains periodic over the full revolution; the Head Playground slider intentionally exposes only the original ±55° interactive range.

Planes mode applies the M1.4 palette to the shared SVG regions: cranium `#e6dcef`, temporal `#dae5df`, midface `#f3e4d4`, jaw `#f1dce3`, and underjaw/neck `#c6c8df`. Guides mode renders the source HeadRig centre, eye-line and registration paths inside the clipped head surface. The HeadRig bridge-to-tip nose path is used as a Playground-only face layer; the ordinary nose editor remains unchanged. The Figma tilt pivot is reproduced at normalized Y = `(176 − 31) / (248 / 1.5)` through a transient renderer option, not a persisted schema change. Motion playback animates the shared view state and eye openness, while respecting reduced-motion preferences and restoring transient blink state on stop.

The source ZIP included inline SVG path construction in `HeadRig`, but no separate SVG export files. Those paths are represented by the shared renderer; `assets/head-base-m1.4-reference.svg` is an editable vector reconstruction of the supplied technical plate. It is not a recovered original Figma layer tree.
