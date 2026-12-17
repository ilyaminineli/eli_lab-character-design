# Head Construction, Anime/Manga Stylization & Japanese デフォルメ Manual

**For:** ELI LAB Character Design Studio  
**Research synthesis:** 2026-12-16  
**Scope:** Head volume, facial proportions, feature construction, shape language, style transfer, SVG geometry, and implementation requirements.

This manual extends the existing M0.9–M1.4 system. It does not replace the current coordinate contract, geometry module, or source-owned AdjustableEye / AdjustableMouth instruments. It explains the drawing logic behind them and proposes a structured next layer of geometry and style controls.

---

## 0. Executive design position

A robust anime/manga character system needs three separable but connected models:

1. **Structural model** — a three-dimensional head represented by cranium, facial wedge, planes, jaw, chin, ears and neck.
2. **Projection/layout model** — facial landmarks placed on the curved surface and projected into a view.
3. **Stylization model** — deliberate exaggeration, reduction, line treatment and feature-shape choices.

Do not combine these into one collection of presets. A head can be structurally broad, have a tapered chin, relaxed lids, thick straight brows, a small nose plane and a wide mouth. That combination need not be classified as masculine or feminine. It is a specific visual design.

The current ELI LAB design direction—measured, softly structured, androgynous, and mixable—is sound. The main gap is not more front-view sliders: it is a more explicit volume/projection model and a controlled way to coordinate stylization across features.

### Critical definitions

- **Anime/manga style** is a family of visual conventions, not a single anatomy.
- **デフォルメ (deformē)** is stylization through transformation, exaggeration and/or simplification. It is not synonymous only with chibi.
- **誇張 (kochō)** means emphasis/exaggeration: increasing the visual importance of selected traits.
- **省略 (shōryaku)** means omission/reduction: removing lines, planes, marks or small details.
- **立体感 (rittai-kan)** is the sense of volume.
- **正中線 (seichūsen)** is the facial centreline.
- **頭身 (tōshin)** describes body height in head units; it is a whole-character proportion measure, not a face proportion.
- **つり目 (tsurime)** and **たれ目 (tareme)** describe upturned and downturned eye impressions, respectively.

The key principle from Japanese デフォルメ research is that exaggeration and omission are distinct operations. A character may have enlarged eyes without having fewer details, or simplified linework without having a larger head. Model these as separate axes.

---

## 1. Head construction: volume before outline

### 1.1 The head is not an egg

A useful stylized construction has:

- **Cranial mass:** rounded upper volume enclosing the braincase.
- **Facial wedge:** the front-facing mass carrying brow ridge, orbit, nose, mouth and chin.
- **Side planes:** temporal and cheek-side surfaces that turn away from the viewer.
- **Mandible:** the lower facial structure connecting cheek/jaw corners to chin.
- **Chin plane:** the underside/front transition below the lower lip.
- **Neck connection:** two volumes emerging beneath/behind the jaw, not two arbitrary lines.

For a frontal drawing, these masses can be represented by a rounded cranial cap joined to a tapered lower face. In three-quarter view, the centreline and horizontal feature guides must wrap around the volume. The far eye is compressed because it turns away from the viewer; it is not merely moved closer to the nose.

### 1.2 Construction sequence

1. Draw the cranial mass as a sphere/ellipsoid. Keep it independent from the jaw.
2. Establish the head's vertical axis and horizontal brow/eye axis. These are curved surface guides, not decorative crosshairs.
3. Define the side-plane cut: temple, cheekbone and jaw hinge.
4. Attach the facial wedge beneath the cranium.
5. Draw the mandible from the jaw hinge through the angle into the chin.
6. Define the chin as a plane with width and roundness, not just a point.
7. Connect the neck behind the jaw and under the skull.
8. Only now place facial landmarks.
9. Add the hair mass outside the skull volume. Hairline is not the skull boundary.

### 1.3 Head landmarks

A construction grid is a starting point, not a universal law. The existing ELI LAB 1.10 × 1.50 u head frame and landmarks are an authored baseline:

| Landmark       | Current y | Interpretation                            |
| -------------- | --------: | ----------------------------------------- |
| Hairline guide |    0.25 u | Estimated visible hairline, not skull top |
| Eye line       |    0.75 u | Main horizontal face landmark             |
| Nose line      |    1.00 u | Current nose anchor                       |
| Mouth line     |    1.25 u | Current mouth anchor                      |
| Chin           |    1.50 u | Lower-face boundary                       |

Do not hard-code these as biological truths. Allow styles to move the feature group relative to the head, while preserving sensible ordering and containment.

### 1.4 Width profile and contour flow

The silhouette should be a continuous curve with meaningful controls at:

- upper cranium width,
- forehead width,
- temple width,
- zygomatic/cheekbone width,
- jaw-angle width,
- chin width,
- chin projection/roundness.

A common failure in procedural faces is to interpolate each width independently and create a sequence of visible kinks. Use a monotonic, smooth contour through named control stations. Curvature continuity matters more than the number of sliders.

**Recommended contour model:** cubic Bézier segments or a Catmull–Rom spline converted to Bézier, with tangent directions constrained to avoid abrupt curvature changes. Keep region handles artist-editable but derive the final path from one shared contour model. Add tests for self-intersection, cusps and unintended flat spots.

---

## 2. Front, three-quarter and profile construction

### 2.1 Front view

In front view:

- the centreline is vertical;
- the eye line is approximately horizontal;
- the paired eye centres are mirrored around the centreline;
- the nose and mouth anchors are centred unless deliberately offset;
- the ears sit laterally and are partly occluded by the head/hair as appropriate.

Front-view symmetry is a useful construction constraint, not a demand for a perfectly symmetrical finished drawing. Preserve optional authored asymmetry for brows, eyelids, marks and expression.

### 2.2 Three-quarter view

A three-quarter view must be treated as a view of a curved surface.

Required behaviours:

- the centreline bends around the near and far side of the head;
- the far-side eye becomes narrower;
- the far-side cheek/jaw contour compresses;
- the nose overlaps part of the far-side eye region depending on turn;
- the far ear's visibility and scale change;
- the mouth follows the projected facial plane;
- the brow pair follows the same surface orientation.

A fake two-dimensional shift of all far-side features is insufficient. It produces “sticker face” distortion.

### 2.3 Profile view

In profile:

- only one eye is visible, governed by eye depth and orbital position;
- the brow ridge, nose bridge/tip, lips and chin establish the facial profile;
- the ear is near its maximum visible size;
- the jaw angle and neck connection become structural, not decorative;
- the cranium remains rounded behind the face.

The profile must be a derived projection of the same parameterized character, not an independent preset that drifts away from the front view.

### 2.4 Proposed projection model

Use yaw, pitch and roll as view parameters. At minimum, model the face surface as a shallow ellipsoid or a hybrid ellipsoid-plus-front-plane. For each feature landmark store local surface coordinates (u, v) and optional depth z. Project them through a view transform; apply artist stylization after the projection.

Suggested sequence:

1. Convert normalized face-local coordinates to a 3D point on the head surface.
2. Rotate by yaw/pitch/roll.
3. Apply orthographic or weak-perspective projection.
4. Calculate visibility and horizontal compression from surface normal/view direction.
5. Transform source component artwork to the resulting feature frame.
6. Apply the per-feature stylization transform.
7. Clip/occlude using the head and nose masks where required.

For an eye component, preserve the original AdjustableEye local viewBox. Use an outer transform matrix for position, scale, orientation and compression. Do not rewrite source path geometry to fake a turn.

---

## 3. Face proportion systems

### 3.1 Ratios, not rules

Useful drawing heuristics include:

- an eye-line around the vertical middle of a simplified head;
- the space between the eyes approximately comparable to one eye width in many styles;
- nose and mouth placed in the lower half;
- ears often span from brow/eye region toward the nose base;
- the jaw and chin occupying a meaningful lower-face zone.

These are construction starting points found in common teaching methods. They are not universal anime law. Mature, childlike, graphic, semi-realistic, shōjo, shōnen, retro and chibi designs all redistribute these proportions.

ELI LAB should encode **relationships** rather than a fixed canonical face:

- eye line relative to head height;
- brow offset relative to eye line;
- eye centre span relative to head width;
- eye-to-nose distance relative to lower-face height;
- nose-to-mouth distance;
- mouth-to-chin clearance;
- ear top and bottom relative to eye/nose landmarks.

### 3.2 A useful normalized coordinate contract

Keep the existing canonical face units and positive-Y-down convention. Define all face landmarks in one shared coordinate space. Derive display pixels from the viewBox, never store screen pixels in the character definition.

Recommended additional derived measurements:

- `faceWidthAtEyeLine`
- `faceWidthAtNoseLine`
- `faceWidthAtMouthLine`
- `jawWidthAtAngle`
- `chinClearance`
- `eyeInnerGap`
- `eyeOuterMargin`
- `browEyeGap`
- `earHeight`
- `noseProjection`
- `mouthCornerSpan`

These are useful both for constraints and for visual diagnostics.

### 3.3 Avoid the “one eye width between the eyes” trap

The one-eye-width gap is a handy drawing check, not a universal spacing rule. Large stylized eyes often need a wider or narrower gap depending on eye silhouette, iris placement and nose design. Store:

- eye component width,
- eye component height,
- eye centre span,
- inner-corner gap,
- outer margin,
- per-eye scale,
  as distinct properties. The current repository already separates important parts of this relationship; retain that separation.

---

## 4. Shape language: the silhouette is a character decision

Shape language is the deliberate use of broad geometric tendencies to guide visual impression. It is an artistic communication tool, not a psychological measurement and not an objective way to infer personality.

### 4.1 Three broad families

| Family               | Typical visual qualities                              | Possible use                                            |
| -------------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| Rounded / continuous | soft transitions, broad curves, few abrupt corners    | gentleness, approachability, softness, comic simplicity |
| Angular / faceted    | corners, planes, directional changes, pointed accents | tension, sharpness, graphic aggression, severity        |
| Elongated / narrow   | vertical emphasis, reduced width, long transitions    | elegance, restraint, distance, stylized maturity        |

These can coexist. A rounded cranium with an angular eye and broad flat brow can be more interesting than a fully rounded or fully angular face.

### 4.2 Build shape language as independent axes

Do not make a single “masculine/feminine” control. Use independent controls:

- cranial height/width;
- forehead width;
- temple width;
- cheekbone prominence and height;
- jaw width;
- jaw-angle sharpness;
- chin width;
- chin roundness;
- chin projection;
- neck width and length;
- brow thickness/curve/angle;
- eye aperture/tilt/spacing;
- nose bridge/tip/nostril visibility;
- mouth width/volume/corner angle;
- line weight and edge softness.

A shape profile is a reusable starting combination of these dimensions. Every value remains independently editable.

### 4.3 Avoid stereotyped coupling

Do not automatically pair:

- narrow jaw + large eyes + arched brows + long lashes;
- broad jaw + small eyes + thick brows + heavy nose;
- thin lips + narrow nose + small chin;
  as if these describe two natural gender categories.

They are familiar visual conventions in some media, not anatomical laws. Androgyny is not the arithmetic midpoint of two binary presets. A convincing ambiguous design may have a broad lower face, soft chin, narrow eyes, straight brows, a short nose and full mouth. Preserve unexpected combinations.

### 4.4 Shape rhythm

A face reads as a sequence of silhouette transitions:

- cranium → temple;
- temple → cheekbone;
- cheekbone → jaw angle;
- jaw angle → chin;
- chin → underside plane;
- jaw → neck.

A design can be angular in one region and soft in another. ELI LAB should expose the transition location and curvature, not only the maximum width.

---

## 5. Feature construction

## 5.1 Eyes — 目

An eye is an eyeball/orbit volume represented through a stylized aperture. For a highly graphic anime face, the aperture may dominate the visible eye; the system still needs to preserve the logic of lids, iris and gaze.

Separate the eye into:

1. aperture/scleral opening;
2. upper lid;
3. lower lid;
4. iris;
5. pupil;
6. highlights;
7. optional lash/eyelid marks.

Independent design axes:

- width-to-height ratio;
- inner and outer corner height;
- aperture curvature;
- upper-lid weight;
- lower-lid visibility;
- iris-to-aperture ratio;
- pupil size;
- gaze position;
- tilt;
- detail density.

The upturned/downturned impression is controlled by relative corner height and overall contour, not by rotating the entire eye alone. A rotated component can look pasted on; reshape the aperture and lid relationship when necessary.

**ELI LAB rule:** face-level eye presentation may change the assembled eye's bounds, orientation and lid emphasis; the original AdjustableEye source geometry, local viewBox, expression presets and interaction behaviour remain unchanged. Preserve this source contract.

## 5.2 Eyebrows — 眉

Brows contribute strongly to expression and visual identity. Do not reduce them to a gender cue.

Parameters:

- width/length;
- thickness;
- curve;
- angle;
- offset from eye;
- inner/outer taper;
- opacity/line weight;
- asymmetry.

The brow shape and brow pose are separate concepts. A straight brow can be raised into surprise; a curved brow can be lowered into concentration. Keep **shape** stable while expression animates **pose**.

Suggested shape bank:

- straight / flat;
- softly curved;
- strongly arched;
- angled / directional;
- tapered;
- segmented or minimal.

Suggested pose bank:

- neutral;
- raised inner;
- lowered inner;
- raised outer;
- asymmetric;
- compressed.

Do not bake the pose bank into shape presets.

## 5.3 Nose — 鼻

The nose is often the most aggressively simplified feature. Think of it as a set of retained planes/marks, not a tiny photorealistic nose.

Possible representations:

- **point:** one tip mark;
- **line:** bridge or side contour;
- **plane:** triangular/soft tonal plane;
- **angular:** bridge + tip + nostril mark;
- **minimal shadow:** a small value shape with no outline.

Independent parameters:

- bridge length;
- bridge width;
- projection;
- tip size;
- nostril visibility;
- side-plane visibility;
- mark angle;
- line weight;
- simplification level.

The nose must move consistently in profile and three-quarter projection. Its overlap with the far eye and mouth/nasolabial area should be view-dependent.

## 5.4 Mouth — 口

Separate the visual mouth from phoneme articulation.

Visual shape:

- width;
- corner angle;
- upper-lip curve;
- lower-lip curve;
- centre fullness;
- opening;
- asymmetry;
- detail level.

Articulation:

- phoneme pose;
- jaw opening;
- viseme timing;
- interpolation.

The existing AdjustableMouth bank is a useful articulation instrument. A graphic visual-mouth shape bank should be separately authored and mapped to the phoneme renderer only when animation requires it. Avoid conflating phoneme geometry with a character's resting lip design.

## 5.5 Ears — 耳

Ears are often simplified but help establish head scale, angle and silhouette.

Model:

- top/bottom landmarks;
- attachment depth;
- forward/backward tilt;
- outer helix contour;
- inner antihelix/concha marks;
- visibility/occlusion by hair;
- per-view scale.

For stylized work, the internal ear can be 0–3 marks. More marks do not necessarily improve readability.

## 5.6 Hair and hairline

Hair is a volume placed over the skull, not a replacement for it.

Separate:

- skull cap;
- hair mass / back hair;
- side masses;
- fringe/bangs;
- parting;
- locks/tufts;
- hairline.

The hair silhouette may exaggerate the cranium, but the underlying skull should remain available as a construction layer. Preserve hair identity traits under デフォルメ: parting, fringe silhouette, side locks and ear exposure often carry more recognition than individual strands.

---

## 6. デフォルメ as an explicit transformation system

### 6.1 Two core operations

**誇張 — exaggeration**

- enlarge a selected feature;
- broaden or lengthen a silhouette region;
- shift feature placement;
- increase tilt or curvature;
- emphasize distinctive asymmetry.

**省略 — omission**

- remove construction marks;
- reduce internal lines;
- simplify planes;
- omit nostrils/highlights/inner-ear detail;
- merge several hair locks into a larger mass.

Keep these operations separate in data and UI. The same character may use high exaggeration and high detail, or low exaggeration and very low detail.

### 6.2 Stylization axes

Proposed axis model (0–1, where the endpoints are artistic ranges, not value judgements):

| Axis                    | Low end               | High end                        |
| ----------------------- | --------------------- | ------------------------------- |
| Proportion exaggeration | restrained changes    | pronounced feature/head scaling |
| Feature simplification  | explicit construction | minimal marks                   |
| Cranium emphasis        | smaller skull mass    | dominant upper head             |
| Eye prominence          | restrained aperture   | enlarged dominant eye           |
| Cheek fullness          | planar                | rounded / full                  |
| Jaw angularity          | continuous curve      | faceted corners                 |
| Line density            | few marks             | many marks                      |
| Line character          | uniform               | varied weight/taper             |
| Surface contrast        | flat                  | more planes/shadows             |
| Asymmetry               | near mirrored         | intentionally expressive        |

Named styles should be presets over these axes, never alternate geometry engines.

### 6.3 Chibi / mini-character transformation

Japanese chibi/mini-character guidance commonly uses:

- larger head relative to body;
- larger eyes;
- fuller/rounder cheeks;
- shorter neck;
- shorter lower face;
- reduced nose marks;
- simplified hair masses and fewer strands;
- feature group shifted lower on the enlarged head.

This is a specific stylization target, not the default for anime.

A chibi transform should be **coordinated but non-uniform**. Do not simply scale the whole head and all parts. Give each feature its own multiplier and offset, while maintaining landmark constraints.

Suggested first profile ranges (art-directed, adjustable):

- head-to-body ratio: 2–4 heads tall for super-deformed reference modes;
- eye prominence: 1.15–1.45× baseline;
- cheek fullness: 1.05–1.25×;
- lower-face height: 0.75–0.90×;
- nose mark scale: 0.35–0.70×;
- internal line density: 0.25–0.65×;
- hair mass simplification: 0.35–0.70×;
- neck length: 0.45–0.75×.

These ranges are initial control ranges for experimentation, not sourced anatomical constants. Evaluate by silhouette and facial readability.

### 6.4 Preserve identity under simplification

Before transforming a character, record an identity vector:

- head silhouette signature;
- eye silhouette/tilt;
- brow shape;
- hair parting and outer mass;
- nose/mouth distinctive trait;
- one or two optional marks/accessories.

Rank those features by importance. Preserve the top-ranked traits even when other detail is omitted. Do not enlarge every feature equally.

### 6.5 Avoid deformation collapse

When stylization becomes strong, common failures include:

- eyes too large for the face width;
- nose/mouth pushed below the chin region;
- cranium and jaw no longer connected;
- ears floating outside the head;
- neck emerging from the jaw corners;
- hair volume mistaken for skull volume;
- expression changing the eye's identity shape unintentionally;
- lower-face features scaled without moving their relational landmarks.

Validate the complete face after any profile transform.

---

## 7. SVG construction examples

All examples use SVG viewBoxes and neutral construction marks. They are schematic rather than finished character art. Use them as visual test fixtures and as a starting point for the System documentation.

### 7.1 Frontal head construction

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 390" role="img" aria-label="Front head construction">
  <defs>
    <style>
      .guide{fill:none;stroke:#9aa0a6;stroke-width:1;stroke-dasharray:4 4}
      .head{fill:#f4eee8;stroke:#30343b;stroke-width:2.2}
      .plane{fill:#d8d2cb;opacity:.55}
      .feature{fill:none;stroke:#30343b;stroke-width:2;stroke-linecap:round}
      .landmark{stroke:#c45b55;stroke-width:1.1;stroke-dasharray:3 3}
      .label{font:10px sans-serif;fill:#555}
    </style>
  </defs>
  <ellipse class="head" cx="160" cy="145" rx="91" ry="112"/>
  <path class="head" d="M69 148 Q72 220 108 270 Q132 303 160 306 Q188 303 212 270 Q248 220 251 148"/>
  <path class="plane" d="M160 39 Q212 52 240 111 L226 214 Q197 250 160 266 Z"/>
  <path class="guide" d="M160 22 V316"/>
  <path class="guide" d="M54 145 H266"/>
  <path class="landmark" d="M60 192 H260 M80 238 H240"/>
  <path class="feature" d="M94 150 Q116 133 138 150 M182 150 Q204 133 226 150"/>
  <path class="feature" d="M160 174 l-5 26 10 0"/>
  <path class="feature" d="M137 240 Q160 247 183 240"/>
  <path class="guide" d="M76 145 V225 M244 145 V225"/>
  <text class="label" x="8" y="147">eye line</text>
  <text class="label" x="8" y="194">nose</text>
  <text class="label" x="8" y="240">mouth</text>
  <text class="label" x="164" y="18">centreline</text>
</svg>
```

Construction lesson: the eye line and centreline belong to the volume. Feature shapes are drawn after the underlying form. The face can be mirrored in the base state, while authored expression asymmetry remains possible.

### 7.2 Three-quarter construction and far-eye compression

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300" role="img" aria-label="Three quarter head surface projection">
  <defs><style>
    .head{fill:#f2ece5;stroke:#34383e;stroke-width:2}
    .side{fill:#cbc5bd;opacity:.65}
    .guide{fill:none;stroke:#8b939c;stroke-dasharray:5 4}
    .feature{fill:none;stroke:#34383e;stroke-width:2;stroke-linecap:round}
    .far{stroke:#777;stroke-width:1.5}
  </style></defs>
  <path class="head" d="M88 36 Q196 1 267 68 Q305 111 284 198 Q263 265 183 276 Q111 268 78 203 Q55 123 88 36Z"/>
  <path class="side" d="M184 20 Q269 35 291 103 Q313 188 260 237 Q226 266 185 276 Q212 191 207 125 Q204 60 184 20Z"/>
  <path class="guide" d="M177 20 Q205 90 208 153 Q211 226 183 276"/>
  <path class="guide" d="M73 133 Q180 119 296 130"/>
  <path class="feature" d="M111 129 Q135 112 157 128"/>
  <path class="far" d="M218 126 Q229 118 238 126"/>
  <path class="feature" d="M183 134 Q177 158 190 166"/>
  <path class="feature" d="M157 207 Q184 216 207 205"/>
  <text x="103" y="105" font-size="10">near eye</text>
  <text x="224" y="108" font-size="10">far eye</text>
  <text x="213" y="18" font-size="10">surface centreline</text>
</svg>
```

The far eye is narrower because it is on the receding surface. The centreline bends across the head. This is the key difference between a rotated face and a front face with shifted features.

### 7.3 Profile landmarks

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 300" role="img" aria-label="Stylized profile head planes">
  <defs><style>
    .head{fill:#f3ede6;stroke:#30343b;stroke-width:2.2}
    .plane{fill:#d6d0c8;opacity:.65}
    .mark{fill:none;stroke:#30343b;stroke-width:2;stroke-linecap:round}
    .guide{fill:none;stroke:#999;stroke-dasharray:4 4}
  </style></defs>
  <path class="head" d="M94 36 Q166 3 223 59 Q248 86 236 113 Q253 130 263 143 Q255 151 245 155 Q252 165 244 171 Q249 180 235 186 Q230 219 207 239 Q190 259 157 264 L136 283 L105 270 Q82 233 79 184 Q59 110 94 36Z"/>
  <path class="plane" d="M98 48 Q165 20 209 65 L220 111 Q186 144 173 206 Q156 251 136 274 Q95 231 88 179 Q65 106 98 48Z"/>
  <path class="mark" d="M204 133 Q220 127 232 136"/>
  <path class="mark" d="M234 143 l25 0"/>
  <path class="mark" d="M238 177 Q251 181 245 186"/>
  <path class="mark" d="M209 211 Q228 217 237 209"/>
  <path class="guide" d="M42 138 H277 M42 184 H277 M42 214 H277"/>
  <text x="10" y="135" font-size="10">brow / eye</text>
  <text x="10" y="181" font-size="10">nose base</text>
  <text x="10" y="211" font-size="10">mouth</text>
</svg>
```

This is a profile silhouette study, not an anatomy template. The goal is continuous forehead–nose–lip–chin rhythm and a convincing jaw/neck connection.

### 7.4 Shape-language comparison

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 220" role="img" aria-label="Rounded angular elongated head silhouette comparison">
  <g fill="#eee9e2" stroke="#30343b" stroke-width="2">
    <path d="M95 24 C145 24 174 65 168 119 C162 164 132 190 95 190 C58 190 28 164 22 119 C16 65 45 24 95 24Z"/>
    <path d="M295 24 L354 65 L350 119 L325 170 L295 190 L265 170 L240 119 L236 65Z"/>
    <path d="M495 15 C535 20 555 63 548 118 C543 176 523 204 495 207 C467 204 447 176 442 118 C435 63 455 20 495 15Z"/>
  </g>
  <g font-family="sans-serif" font-size="12" fill="#30343b" text-anchor="middle">
    <text x="95" y="215">Rounded / continuous</text>
    <text x="295" y="215">Angular / faceted</text>
    <text x="495" y="215">Elongated / narrow</text>
  </g>
</svg>
```

### 7.5 Eye construction as separate layers

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160" role="img" aria-label="Eye construction layers">
  <path d="M35 82 Q145 5 265 82 Q145 151 35 82Z" fill="#fff" stroke="#30343b" stroke-width="2"/>
  <path d="M35 82 Q145 5 265 82" fill="none" stroke="#30343b" stroke-width="6" stroke-linecap="round"/>
  <path d="M55 94 Q145 131 245 94" fill="none" stroke="#777" stroke-width="1.5"/>
  <ellipse cx="150" cy="80" rx="42" ry="48" fill="#8a9c9a" stroke="#30343b" stroke-width="1.5"/>
  <ellipse cx="150" cy="81" rx="19" ry="28" fill="#252a31"/>
  <circle cx="135" cy="61" r="9" fill="#fff"/>
  <circle cx="163" cy="97" r="4" fill="#fff"/>
  <g font-family="sans-serif" font-size="10" fill="#555">
    <text x="18" y="18">upper lid</text><text x="18" y="151">lower lid</text>
    <text x="245" y="30">aperture</text><text x="205" y="132">iris / pupil</text>
  </g>
</svg>
```

---

## 8. Technical architecture for ELI LAB

### 8.1 Preserve current boundaries

Current project facts:

- browser application with no runtime dependencies;
- geometry and rendering in separate modules;
- schema 2.7.0, including a separate saved yaw/pitch/roll view transform;
- normalized units and shared face viewBox;
- face layers exported as aligned SVGs;
- original eye and mouth source instruments remain separate;
- existing geometry tests and renderer tests run through `npm test`.

Do not turn this into a new rendering engine. Extend the geometry model and keep the current source component contracts.

### 8.2 Recommended model layers

**A. Structural head**  
`head.geometry`

- cranium width/height;
- forehead, temple, cheek, jaw, chin stations;
- jaw angle and contour tangents;
- neck origin/width/length;
- optional depth parameters.

**B. Landmarks**  
`face.layout`

- eye line;
- brow offset;
- eye span;
- eye-to-nose;
- nose-to-mouth;
- mouth-to-chin;
- ear top/bottom;
- per-view local coordinates.

**C. Projection**  
`face.view`

- yaw, pitch, roll;
- projection mode;
- face depth/curvature;
- near/far visibility;
- component transforms.

**D. Features**  
`eyes`, `brows`, `nose`, `mouth`, `ears`  
Each has its own geometry, placement, shape, expression pose, style treatment and optional asymmetry.

**E. Stylization**  
`face.stylization`

- exaggeration axes;
- omission/detail axes;
- feature emphasis weights;
- style profile id;
- per-feature overrides.

**F. Identity anchors**  
`identityAnchors`

- prioritized silhouette/feature traits preserved across stylization;
- descriptive tags are optional metadata and must not drive demographic classification.

### 8.3 Proposed schema example

This is a conceptual target shape; do not add it without a schema migration and compatibility tests.

```json
{
  "schemaVersion": "2.7.0",
  "face": {
    "head": {
      "geometry": {
        "craniumWidth": 0.97,
        "craniumHeight": 0.49,
        "foreheadWidth": 0.94,
        "templeWidth": 0.88,
        "cheekboneWidth": 0.89,
        "cheekboneHeight": 0.78,
        "jawWidth": 0.69,
        "jawTaper": 0.52,
        "chinWidth": 0.29,
        "chinRoundness": 0.82
      },
      "contour": {
        "interpolation": "smooth-cubic",
        "continuity": "c1",
        "stations": ["cranium", "temple", "cheek", "jaw-angle", "chin"]
      }
    },
    "view": {
      "yaw": 0,
      "pitch": 0,
      "roll": 0,
      "projection": "weak-perspective"
    },
    "stylization": {
      "exaggeration": 0.18,
      "omission": 0.24,
      "craniumEmphasis": 0.28,
      "eyeProminence": 0.12,
      "jawAngularity": 0.2,
      "lineDensity": 0.45,
      "identityPreservation": 0.85
    }
  }
}
```

### 8.4 Geometry API proposal

Keep renderers pure: inputs in, derived geometry out. Candidate functions:

- `buildHeadContour(headGeometry)`
- `buildFaceSurface(headGeometry, depthModel)`
- `resolveFaceLandmarks(layout, headGeometry)`
- `projectLandmark(point, view, surface)`
- `projectFeatureFrame(feature, view, surface)`
- `applyStylization(geometry, stylization, identityAnchors)`
- `validateFaceGeometry(definition)`

Do not store derived coordinates when they can be deterministically computed. Store authored parameters and stable overrides; derive contours and transforms.

### 8.5 Constraint model

Hard constraints:

- finite numbers only;
- declared parameter ranges;
- contour does not self-intersect;
- chin stays beneath mouth;
- mouth stays inside visible face region;
- each eye remains inside the face silhouette in frontal view;
- eye pair ordering and span are valid;
- near/far projection maintains correct feature ordering;
- ears connect to the head, not float;
- SVG layers share the same viewBox and registration origin;
- no source Eye/Mouth path mutation from face-level presentation.

Soft constraints / warnings:

- eye-to-eye gap unusual for current scale;
- brow collides with eyelid;
- nose dominates or disappears at current detail level;
- mouth too close to chin;
- jaw contour curvature changes abruptly;
- hairline/skull mismatch;
- neck appears to emerge from jaw corner;
- stylization has removed every identity anchor.

Warnings should not prevent intentional designs. Make them inspectable and dismissible.

---

## 9. Suggested visual profiles (not gender profiles)

Treat these as named combinations of axes. They are authored starting points; every component remains editable.

### A. Balanced graphic

- moderate cranium;
- continuous cheek-to-chin transition;
- medium eye prominence;
- restrained nose mark;
- neutral brow curve;
- minimal line density.

### B. Soft rounded

- fuller cheeks;
- rounder chin;
- softer eyelid/eye contour;
- less angular nose marks;
- slightly softer line transitions.

### C. Angular graphic

- more defined temple/cheek/jaw transitions;
- narrower or more directional eye aperture;
- flatter or angled brow;
- reduced interior shading;
- deliberate corner accents.

### D. Elongated editorial

- taller face;
- narrower cheeks;
- longer nose bridge;
- restrained eye height;
- controlled chin projection;
- sparse detail.

### E. Mini / super-deformed

- larger head-to-body ratio;
- lower feature group;
- enlarged eyes;
- fuller cheek silhouette;
- shortened neck;
- reduced facial marks;
- identity anchors retained.

### F. Ambiguous mixed construction

- broad or moderate cranial mass;
- soft jaw with a visible angle;
- straight or gently curved brows;
- medium/narrow eye apertures;
- no forced lash/nose/lip stereotypes;
- mouth and nose authored independently.

---

## 10. Testing and visual acceptance

### 10.1 Unit tests

- contour is finite, smooth and non-self-intersecting;
- default parameters reproduce the current approved 1.1 front view;
- every slider range produces valid geometry;
- relationship-derived landmarks preserve ordering;
- stylization is deterministic;
- omission never changes source component assets;
- identity anchors remain within defined tolerance;
- legacy schema definitions migrate without losing authored values;
- SVG exports use identical viewBoxes and transform origins.

### 10.2 Rendering regression fixtures

Create fixed fixtures for:

1. balanced front;
2. soft front;
3. angular front;
4. elongated front;
5. androgynous mixed front;
6. chibi front;
7. three-quarter at 25°;
8. three-quarter at 45°;
9. profile at 90°;
10. brows raised/lowered;
11. eye aperture min/max;
12. short-face constraint edge case.

Render each fixture to SVG and compare structural geometry and raster snapshots. Visual QA must look for:

- accidental hard kinks;
- asymmetry in frontal neutral mode;
- feature collisions;
- jaw/neck tangency;
- eyes looking detached;
- excessive masculine-coded angularity from default contour settings;
- overcorrection via stereotypical feminine-coded cues.

### 10.3 Artist acceptance

A milestone is not complete because tests pass. It is complete when the artist can:

- construct a head from the cranium outward;
- explain each visible contour transition;
- mix soft and angular features freely;
- move from front to three-quarter without sticker-like features;
- apply a chibi transform without losing identity;
- export independent aligned layers;
- return to the saved design and reproduce it exactly.

---

## 11. Implementation roadmap recommendation

This is a suggested refinement of the current roadmap, not a replacement of existing milestone IDs.

### M1.2 — Visual Nose and Mouth Construction

- add nose mark/plane bank;
- add separate visual mouth bank;
- keep phoneme articulation source-owned;
- add nose/mouth placement and collision diagnostics.

### M1.3 — Coordinated Expression and Stylization

- separate shape from expression pose for brows and eyes;
- add style axes for exaggeration and omission;
- add named profiles as combinations of axes;
- add identity-anchor preservation tests;
- add soft/angular mixed examples and chibi transformation fixture.

### M1.4 — Multi-angle Head Projection (implemented in 1.2.0)

- [x] add yaw/pitch/roll as a view-only transform;
- [x] construct the shared 2.5D ellipsoid/wedge facial surface;
- [x] implement far-eye/ear visibility, foreshortening and centreline wrapping;
- [x] derive the outer head contour, nose treatment and feature frames from the same view transform;
- [x] add front/three-quarter/profile projection and renderer fixtures;
- [ ] artist review across different head geometries and validation in the target illustration application.

### M1.5 — Layer and Registration Tooling

- align feature layers across views;
- add independent left/right eye exports;
- include guide overlays as optional non-production layers;
- validate imports in target illustration applications.

### M2 — Hair, Ears and Full Character Shape Language

- head/hair volume separation;
- hair mass and parting construction;
- detailed ear geometry;
- accessory and identifying-mark layers;
- later body/head ratio transformations.

---

## 12. Research references and evidence notes

The following sources inform this synthesis. Tutorials are practical drawing instruction, not universal anatomy standards. The Japanese research paper provides a useful formal distinction between exaggeration and omission, while teaching sources illustrate common construction heuristics.

1. **Palmie — 顔の描き方！パーツの比率や目・鼻を描くコツを覚えよう**  
   https://www.palmie.jp/lessons/301  
   Used for head planes, surface-wrapped guides, face turn, eye compression and nose simplification. This is already cited in the repository's Japanese stylization research.

2. **Palmie — 簡単なミニキャラの描き方。かわいく2・3頭身にデフォルメするコツ**  
   https://www.palmie.jp/lessons/94  
   Chibi-specific guidance; should not be generalized to all anime proportions.

3. **Adobe Japan — デフォルメされた“ちびキャラ”の描き方**  
   https://www.adobe.com/jp/creativecloud/roc/blog/illustration/how-to-draw-chibi.html  
   Explains head-to-body ratio, rounded silhouette, lower feature placement, eye emphasis, nose reduction, hair mass simplification and preservation of distinctive features.

4. **Shibuya, Miki & Suzuki, Yu — 描いたイラストのデフォルメ具合を自動で調節するツール (2018)**  
   https://www.interaction-ipsj.org/proceedings/2018/data/pdf/3B33.pdf  
   Academic design-support paper. It distinguishes exaggeration (誇張) and omission (省略), discusses adjustable deformation and reusable separated parts, and demonstrates converting a 7.5-head-tall drawing to a 2.5-head-tall mini character. Its sample is limited, but the conceptual distinction is directly useful to this program.

5. **CLIP STUDIO TIPS — How to Draw Anime Style Eyes**  
   https://tips.clip-studio.com/en-us/articles/11807  
   Eye simplification and style differences; supports modelling aperture, lids, iris and detail as separate choices.

6. **CLIP STUDIO TIPS — UNDERSTANDING THE PROFILE**  
   https://tips.clip-studio.com/en-us/articles/8051  
   Profile construction, proportions and line quality; profile cues should be treated as visual conventions rather than gender facts.

7. **CLIP STUDIO TIPS — How to draw anime-styled portraits!**  
   https://tips.clip-studio.com/en-us/articles/4035  
   Loomis-inspired head construction and feature wrapping.

8. **CLIP STUDIO TIPS — Structure and Variations of Portraits**  
   https://tips.clip-studio.com/en-us/articles/4010  
   Head-turn construction and centreline following the surface.

9. **Anime Art Academy — How to Draw Anime Faces: Step-by-Step Guide by Japanese Pros**  
   https://animeartacademy.com/p/how-to-draw-anime-faces  
   A practical five-stage sequence: head/proportions, eyes, nose/mouth, angles, then hair/expression.

10. **AnimeOutline — How to Draw Anime Characters Tutorial**  
    https://www.animeoutline.com/how-to-draw-anime-characters-tutorial/  
    A clear example of proportion heuristics and the caveat that character archetype and style change feature placement.

### Evidence limitations

There is no single canonical Japanese anime/manga head proportion. Published tutorials vary in purpose and level of realism; chibi instruction is specifically about super-deformed characters. Gendered profile comparisons in tutorials are aesthetic conventions and should not be encoded as deterministic rules. The parameters and SVGs in this manual are implementation proposals, not claims that professional artists follow one numeric standard.

---

## 13. M1.4 implementation — shared surface projection

**Status:** Implemented in the Character Design Studio code; visual acceptance remains open.

The previous contour work established one continuous front-view silhouette. M1.4 extends that exact construction into a shared view-dependent surface. It does not draw a separate profile head or move each facial feature by hand.

### 13.1 The chosen model: illustration-oriented 2.5D

The system derives a front-to-back depth radius from the same horizontal half-width profile used by the head contour. The upper cranium keeps more volume; the lower facial wedge gradually becomes shallower toward the chin. A landmark begins in the canonical face coordinate system, is mapped onto this curved surface, is rotated, and is projected back into the shared normalized drawing space.

This is not a full anatomical mesh or a photorealistic 3D skull. It is a controlled 2.5D construction surface designed to give anime/manga illustration features coherent foreshortening and occlusion.

### 13.2 View parameters

The saved definition adds `face.view`, separate from `face.head.geometry`:

| Field   | Default |       Range | Function                                      |
| ------- | ------: | ----------: | --------------------------------------------- |
| `yaw`   |      0° | −90° to 90° | Turn left/right; front at 0°, profile at ±90° |
| `pitch` |      0° | −30° to 30° | Tilt up/down                                  |
| `roll`  |      0° | −25° to 25° | Tilt laterally                                |

A view change does not alter the skull width, jaw width, chin roundness, eye size, brow thickness, nose style or mouth shape. The view is a rendering orientation, not an identity edit.

### 13.3 Shared projection sequence

1. Derive the smooth head contour from the cranium, temple, cheek, jaw, jaw-taper and chin stations.
2. Sample the right-side contour at each landmark height to obtain local half-width.
3. Derive a depth radius for that vertical slice.
4. Map each facial landmark onto the curved surface.
5. Apply yaw, pitch and roll in the shared head coordinate frame.
6. Project the landmark and local feature axes into the face coordinate frame.
7. Build an outer SVG matrix for each feature. Preserve source-local artwork geometry.
8. Evaluate surface visibility to hide far-side features that turn away.
9. Generate the outer head contour from the same cross-sections and view transform.

### 13.4 What changes with the view

**Front (0° yaw):** the existing front contour and canonical placement remain the reference. The two eyes remain symmetric; the centreline and horizontal landmarks retain their original positions.

**Three-quarter (approximately 25°–55°):** the centreline and landmark guides wrap around the volume. The far eye compresses horizontally, the nose gains a coherent overlap relationship with the far side, and the far ear becomes less visible. Both eyes are still derived from the same local face definition.

**Profile (approximately 85°–90°):** the visible side of the head is dominated by the cranium's front-to-back depth, rather than by the narrow front-view width. One eye/ear remains visible while the opposite pair is occluded. A bridge-to-tip nose contour is exposed.

### 13.5 Component preservation

The original AdjustableEye and AdjustableMouth artwork remains source-owned. Face assembly changes only its outer projected feature frame. Standalone Eye Lab and Mouth Lab exports preserve their original source viewBoxes; aligned face-layer exports use the current saved orientation.

This boundary matters: the head should turn as one system, but the original component instruments must not silently acquire new local geometry or different coordinate contracts.

### 13.6 Gender-neutral construction guardrails

- Do not infer a gender category from yaw, pitch, roll, visibility or foreshortening.
- Do not change jaw, chin, brow, eye, nose, mouth or neck parameters when a view angle changes.
- Do not create separate “male profile” and “female profile” render paths.
- Keep all face features independently authored, including combinations that do not fit conventional masculine/feminine anime coding.
- Treat surface depth as a view model, not as a proxy for gender or perceived sex.
- Inspect profile readability across different jaw and chin geometries; do not overfit the projection to a single androgynous face.

### 13.7 Current limitations and artist acceptance

The surface is an authored 2.5D illustration approximation. It currently focuses on coherent front, three-quarter and profile presentation; it is not a general-purpose sculptable mesh, does not perform full perspective camera calibration, and does not model every anatomical plane or soft-tissue deformation. The nose's profile treatment is a purpose-built illustration contour.

Automated tests confirm coordinate identity at zero angles, finite feature matrices, view-dependent far-side visibility and profile silhouette generation. They do not prove that every combination looks artistically convincing. Acceptance still requires visual review across broad, narrow, angular and soft heads, and inspection of exported SVG layers in the target illustration software.

---

## Final recommendation

The surface-aware head construction described in this manual is now implemented as M1.4: the continuous contour, its derived 2.5D depth profile, and the view transform are shared by the head, eyes, brows, nose, mouth and ears. The implementation remains an illustration-oriented projection model rather than a full anatomical mesh.

The next quality gate is **artist review across diverse head geometries and target-application layer validation**, not another gendered preset. After that, continue with visual nose/mouth construction and coordinated expressions while preserving independent feature controls, identity anchors, and the separation between stylization exaggeration and omission.

This keeps the program useful as a construction instrument rather than turning it into a preset picker.

## 13.8 — AdjustableHead reference adaptation: softer continuous chin

**Source instrument:** [AdjustableHead](https://github.com/ilyaminineli/AdjustableHead).  
**Integration boundary:** its adjustable width, height, jaw control and three-quarter preview are useful design references, but its standalone React/SVG rig is not imported into Character Design Studio. The studio retains its canonical `face.head.geometry`, shared `deriveHeadContour()`, and M1.4 surface projection.

The first contour adaptation adds a dedicated lower-jaw / chin-shoulder station between the jaw taper and the terminal chin arc. This spreads the transition over more vertical distance rather than allowing the cheek and jaw to converge into a long pointed wedge. The lower arc remains symmetric and is mirrored from one source side. Chin roundness affects both the chin support width and the depth of the terminal arc; chin width remains separately editable.

The same derived contour is consumed by the frontal SVG outline, projected outline, surface-width sampling, feature visibility and construction guides. This avoids a separate "soft" silhouette that would disagree with three-quarter views or attached features.

Visual acceptance is still open. Inspect front, both three-quarter directions and profile across narrow, broad, short and tall heads. The rounded terminal arc should read as a soft anime contour—not a spherical ball chin, an abrupt shelf, or an automatic feminine-coded jaw.

## 13.9 — Source HeadRig visual and SVG integration

The later integration is a direct renderer port of the `HeadRig` component in [AdjustableHead](https://github.com/ilyaminineli/AdjustableHead), not a second editor or a static image import. The source React component constructs SVG path geometry from eight rings in a 320 × 357 viewBox. The studio now derives the same ring outline and feeds it to the front renderer and its existing ring-aware 2.5D projection.

The port includes the source radial gradient, clipped midface/jaw/temple planes, underjaw/neck mass, ears and point/bridge nose treatment. The assembled HeadRig uses the production AdjustableEye and AdjustableMouth renderers in its feature slots; the prototype eye and resting-mouth marks are not used as character-render defaults. Both component editors retain their own source paths, viewBoxes and export contracts.

The reference sheet's 0.44 u eye centre span is now the schema 3.0 default. Untouched schema 2.x layouts using the previous 0.52 u default migrate to 0.44 u; customized layouts remain unchanged. The previous default upper-lid weight migrates to the source's full-weight lash shape. Neither migration changes body or pose data.

This is still an illustration-oriented SVG surface, not a sculptable 3D head. Final acceptance requires the artist to inspect the generated face and full-character SVGs from front, three-quarter and profile views at both working and thumbnail scales, and to verify layer editability in the target illustration application.

## 13.10 — M1.4 Figma Head System port

The updated Figma Make head instrument is integrated as the primary **Head System** view in Character Design Studio. The previous contour editor remains available as **Advanced Head**. The rig uses the existing character definition and SVG renderer; it does not ship a parallel React app or a second character model.

### Source geometry and controls

The head remains a continuous eight-station construction surface in the 320 × 357 source frame, normalized against a **1.10 × 1.50 u** neutral head. The source jaw dial maps to the same jaw and chin support rings; head width and height scale the assembled head independently.

| Control | Source range | Saved mapping |
| --- | ---: | --- |
| Head width | 82–118% | 1.10 u × percentage |
| Head height | 84–114% | 1.50 u × percentage |
| Jaw fullness | 10–90% | Existing jaw-width geometry channel |
| Head turn | −55°–55° | `face.view.yaw` |
| Head tilt | −15°–15° | `face.view.roll` |

The original four presets are preserved as actual compound proportions rather than width-only labels:

| Preset | Width × height | Jaw |
| --- | ---: | ---: |
| Narrow / long | 0.979 × 1.620 u | 24 |
| Balanced | 1.100 × 1.500 u | 50 |
| Wide | 1.243 × 1.455 u | 76 |
| Short / compact | 1.177 × 1.320 u | 61 |

All values write into the same `face.head` and `face.view` definition used by Head Lab, Visual Review, whole-character rendering, and SVG exports.

### Render modes and interactions

- **Planes** switches the head, temporal, midface, jaw and underjaw/neck regions to the M1.4 reference palette.
- **Guides** draws the three source HeadRig guide paths inside the clipped head surface: the centre construction line, eye arc, and hairline / nose / mouth registration marks. It does not layer the older Head Lab placement guide over them.
- **Views** provides the source instrument's left three-quarter, front and right three-quarter quick stops. The six-view technical review remains available in Visual Review: front, both three-quarter views, both profiles and back.
- **Play motion** animates turn and tilt and uses the existing eye component for blinking. It respects `prefers-reduced-motion`; the transient blink amount is restored on every stop and is never left in the saved character definition.
- **Reset** restores the neutral 1.10 × 1.50 u / jaw-50 head without changing unrelated face, body, hair, accessory or clothing data.

The bridge-to-tip nose treatment is the default for both `line` and `point` styles and remains editable through the existing scale and placement controls. The HeadRig tilt pivot is preserved at source coordinate `(160, 176)`, represented as `(176 − 31) / (248 / 1.5)` in normalized units. It is now the shared transform in face rendering, head-only exports and assembled head layers, rather than a Playground-only option. Head-scoped accessories follow this transform; body-scoped accessories remain in body space.

The 52 × 16 eye slot hosts the production AdjustableEye renderer, fitted to the source slot while preserving eye state, gaze, iris, lid and presentation controls. The 30 × 12 mouth slot hosts AdjustableMouth for both REST and articulated phoneme/expression shapes. The ten eye expression states remain in Eye Lab; the prototype placeholders are no longer used as the assembled character's default feature artwork.

### Reference asset boundary

The supplied ZIP contained the inline `HeadRig` JSX and one raster reference plate; it did not contain separate exported SVG files or independently editable Figma vector layers. The inline HeadRig paths are ported through the existing SVG renderer. `assets/head-base-m1.4-reference.svg` is a local editable vector reconstruction of the construction plate, rather than a claim that missing Figma SVG exports were recovered.

**Verification boundary:** ring proportions, shared transform, feature-slot integration, four presets, plane palette, SVG export and motion/reduced-motion behaviour are covered by code-level checks. The six views and their appearance at working and thumbnail scales still require artist review.


## 13.11 — Head System integration correction

The Figma implementation is now the primary **HEAD SYSTEM** route, not a separate playground beside the legacy head editor. The previous detailed contour controls remain reachable through **ADVANCED HEAD** so existing authoring capabilities and saved geometry are retained.

The neutral eight-ring profile is calibrated to the source HeadRig stations: crown (31), cranial cap (55), forehead (103), temple (0.75 u), cheekbone (1.00 u), jaw angle (224), chin plane (263), and chin bottom (1.50 u). Width and height scale the complete head assembly; jaw fullness changes the source jaw/chin stations. Additional cranium, cheek, chin and neck controls remain available in Advanced Head.

The HeadRig roll pivot is now the shared transform in ordinary face and head rendering. The AdjustableEye artwork occupies the source eye slot, AdjustableMouth occupies the source mouth slot, and the bridge-to-tip nose is the default line/point treatment. Head-scoped accessories follow the head transform while body-scoped accessories remain attached to the body.

This correction closes the gap between adding a HeadRig preview and making it the actual shared head system. Automated renderer tests remain distinct from final artist acceptance across different proportions and views.
