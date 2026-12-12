# Geometry Standard

**Version:** 0.1.0  
**Status:** Initial working specification; values require visual validation.

## 1. Coordinate convention

- Canonical total height: **10.00 u**.
- Ground plane: **y = 0**.
- Top of head: **y = -10.00 u**.
- Positive X points character-right; negative X points character-left.
- Positive Y points down in the 2D SVG coordinate system.
- Construction subdivision: **0.25 u**.
- The current preview maps 1 u to 60 internal drawing units.

The SVG preview uses a viewBox for convenient rendering. Export geometry should retain a documented mapping to normalized units.

## 2. Canonical measurements

| Landmark / dimension | Initial value |
|---|---:|
| Total height | 10.00 u |
| Head height | 1.50 u |
| Head width | 1.10 u |
| Neck height | 0.45 u |
| Shoulder width | 1.85 u |
| Chest width | 1.60 u |
| Waist width | 1.20 u |
| Hip width | 1.65 u |
| Hand length | 0.80 u |
| Foot length | 1.40 u |
| Eye width (per eye) | 0.44 u |
| Eye height | 0.36 u |
| Iris width | 0.20 u |
| Iris height | 0.20 u |
| Pupil width | 0.10 u |

These figures form a draft baseline. A future geometry pass must reconcile every segment so component heights sum to 10.00 u and left/right landmarks remain symmetric unless an explicit asymmetry is applied.

## 3. Morphology parameters

| Parameter | Default | Range |
|---|---:|---:|
| Head scale | 1.00 | 0.88–1.12 |
| Shoulder width | 1.00 | 0.82–1.18 |
| Torso length | 1.00 | 0.88–1.12 |
| Leg length | 1.00 | 0.88–1.12 |

These are multipliers over the canonical base. Presets: Canonical, Slim and Compact.

## 4. Geometric vocabulary

- **Capsule:** softened limb and joint mass.
- **Trapezoid:** torso, jaw or garment planes.
- **Diamond / angular plane:** joints, folds and graphic accents.
- **Slit:** restrained eye and mouth forms.
- **Controlled curve:** used only where a hard polygon harms expression or deformation.

Prefer a small number of deliberate planes over excessive contour complexity.

## 5. Face geometry

Facial elements are separate named groups: upper eyelid silhouette; optional lower lid; iris shape/fill; pupil; nose mark; mouth shape.

Eye variants: Standard, Narrow, Wide, Slanted. Eyelid variants: Normal, Heavy, Half, Sharp, Soft. Iris variants: Solid, Light, Ring, Split, Dot, Cross.

Mouth groups follow the phoneme chart: A/I, E, O, U, C G K N R S T Y Z, F/V, L, M/B/P, W/Q and Rest. The prototype selects one mouth at a time; a lip-sync timeline and phoneme sequencing are future work.

## 6. Layer order

Recommended default back-to-front stack:
1. Rear hair.
2. Body base.
3. Neck.
4. Clothing back / sleeves.
5. Head base.
6. Ears.
7. Eyes and brows.
8. Nose and mouth.
9. Clothing front.
10. Front hair.
11. Accessories.
12. Optional shadows / highlights.

The current renderer is an early preview and not a production rig. Its SVG groups establish the direction; final layer schema should split body and clothing parts more finely.

## 7. Validation requirements

- Left/right symmetry is explicit and testable.
- Every joint pivot is named.
- Morphology changes must not create gaps at joints.
- Canonical proportions resolve to intended total height.
- SVG output has no editor-only UI.
- Geometry values are stored in normalized units, not screen pixels.
