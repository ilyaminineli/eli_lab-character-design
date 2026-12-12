# Geometry Standard

**Version:** 0.4.0  
**Status:** Canonical vertical schedule and pivot model implemented; profiles remain a stylized draft requiring visual acceptance.

## 1. Coordinate system

- Character height is **10.00 u**, measured from crown to sole.
- The origin is the crown centre: `(0, 0)`.
- Ground / sole plane is `y = 10.00 u`.
- X = 0 is the body symmetry axis.
- Positive Y points down in 2D orthographic drawings.
- Positive X is character-right in the front view.
- The side view faces character-front to the right.
- The construction grid is **0.25 u**.
- SVG viewBox and CSS dimensions are renderer concerns; source dimensions and pivot coordinates remain in `u`.

Every orthographic view is generated from the same derived landmark schedule. The side view remaps the same vertical landmarks onto a depth/profile axis; it is not an independently scaled figure.

## 2. Canonical vertical anatomy

The canonical body is partitioned into seven non-overlapping vertical segments:

| Segment | Start Y | End Y | Height |
|---|---:|---:|---:|
| Head | 0.00 | 1.50 | 1.50 |
| Neck | 1.50 | 1.90 | 0.40 |
| Torso | 1.90 | 4.00 | 2.10 |
| Pelvis | 4.00 | 4.90 | 0.90 |
| Thighs | 4.90 | 6.90 | 2.00 |
| Lower legs | 6.90 | 9.35 | 2.45 |
| Feet (vertical height) | 9.35 | 10.00 | 0.65 |
| **Total** | **0.00** | **10.00** | **10.00** |

Closure equation:

`1.50 + 0.40 + 2.10 + 0.90 + 2.00 + 2.45 + 0.65 = 10.00 u`

The foot's **1.40 u** measurement is its horizontal length in the side view; it is not its vertical contribution. The vertical contribution is 0.65 u.

## 3. Canonical widths and face dimensions

| Dimension | Value |
|---|---:|
| Head width | 1.10 u |
| Neck width | 0.38 u |
| Shoulder width (joint to joint) | 1.75 u |
| Chest width | 1.48 u |
| Waist width | 1.04 u |
| Hip width | 1.50 u |
| Hand width (nominal palm) | 0.22 u |
| Foot width (front view) | 0.58 u |
| Foot length (side view) | 1.40 u |
| Eye width (each) | 0.44 u |
| Eye height | 0.20 u |
| Iris width / height | 0.20 / 0.20 u |
| Pupil width | 0.07 u |

## 4. Vertical landmarks

| Landmark | Y |
|---|---:|
| Crown | 0.00 |
| Eye line | 0.88 |
| Nose reference | 1.08 |
| Mouth reference | 1.27 |
| Chin | 1.50 |
| Neck base | 1.90 |
| Shoulder joint line | 2.05 |
| Chest reference | 2.72 |
| Waist reference | 3.538 |
| Torso base | 4.00 |
| Hip joint line | 4.90 |
| Knee joint line | 6.90 |
| Ankle joint line | 9.35 |
| Sole | 10.00 |

The waist reference is derived at 78% of torso length below the neck base. It is a construction guide, not a separate segment boundary.

## 5. Joint and pivot map

Twenty named pivots are included in `deriveRig()` and serialized in the package's `anatomy.json`:

| Pivot IDs | Canonical coordinates (u) |
|---|---|
| `root` | (0.000, 10.000) |
| `crown` | (0.000, 0.000) |
| `chin` | (0.000, 1.500) |
| `neck` | (0.000, 1.900) |
| `shoulder_L / R` | (−0.875, 2.050) / (+0.875, 2.050) |
| `elbow_L / R` | (−0.963, 3.675) / (+0.963, 3.675) |
| `wrist_L / R` | (−0.893, 5.185) / (+0.893, 5.185) |
| `hand_tip_L / R` | (−0.893, 5.965) / (+0.893, 5.965) |
| `hip_L / R` | (−0.315, 4.900) / (+0.315, 4.900) |
| `knee_L / R` | (−0.390, 6.900) / (+0.390, 6.900) |
| `ankle_L / R` | (−0.340, 9.350) / (+0.340, 9.350) |
| `toe_L / R` | (−0.360, 9.920) / (+0.360, 9.920) |

Left/right pairs are generated from the same positive-side coordinates and reflected across X = 0. The orthographic preview's PIVOTS toggle displays these construction points.

The side-view display uses a separate projected profile map (depth coordinate, same Y), because front-view X coordinates must not be plotted as side-view depth.

## 6. Limb lengths

Canonical arm pivots are derived from the shoulder and hip landmarks:

| Arm segment | Approximate length |
|---|---:|
| Shoulder → elbow | 1.627 u |
| Elbow → wrist | 1.512 u |
| Wrist → hand tip | 0.780 u |

Leg segments are exact vertical spans in the neutral stance:

| Leg segment | Length |
|---|---:|
| Hip → knee (thigh) | 2.000 u |
| Knee → ankle (lower leg) | 2.450 u |
| Ankle → sole (vertical foot height) | 0.650 u |

The 1.40 u foot length is measured heel-to-toe along the side-profile axis.

## 7. Morphology without height drift

The exposed morphology controls are multipliers, not replacement dimensions:

- Head scale changes **head width only**; head height remains 1.50 u.
- Shoulder width changes the shoulder span only.
- Torso length and leg length share a fixed 6.55 u budget.

For torso multiplier (t) and leg multiplier (l):

`T = 2.10t`, `L = 4.45l`, `k = 6.55 / (T + L)`

The derived vertical dimensions are `torso = kT` and `legs = kL`. The leg allocation is split into thigh and lower-leg spans using the canonical 2.00:2.45 ratio. Therefore the total remains exactly 10.00 u for every supported combination.

## 8. Orthographic views

- **Front:** face, paired limbs, body symmetry and front silhouette.
- **Side:** front-facing-right profile, depth silhouette, foot projection and profile landmarks.
- **Back:** rear body, head and hair silhouette with a restrained spine/scapula construction line.

All views use one `deriveRig()` result per character. They are mandatory outputs in the constructor and character package.

## 9. Geometric vocabulary

- Capsule / tapered polygon: limbs and joints.
- Trapezoid: torso and garment planes.
- Controlled angular plane: pelvis, hair and accessory silhouettes.
- Slit / wedge: eye and mouth construction.
- Minimal controlled curve: jaw, joints and hand contour where angularity would damage readability.

## 10. Validation requirements

The runtime exposes `rig.validation.closed`, `sum` and `leftRightSymmetric`. A valid canonical figure must:
1. Sum to exactly 10.00 u within floating-point tolerance.
2. Have mirrored left/right pivot pairs.
3. Keep the crown at Y = 0 and sole at Y = 10.
4. Keep all orthographic views on the same vertical schedule.
5. Preserve normalized units in JSON, SVG viewBox metadata and geometry export.
6. Avoid joint gaps when morphology changes.

The current silhouette is a Stage 01 illustrated anatomy draft. Compared with the previous mannequin pass, the renderer now separates ribcage and pelvis fill groups, uses a continuous outer contour, slims the shoulder/waist/hip schedule, articulates limb groups and places side-view limbs behind the torso. Front, side and back contours, hand shape and profile depth still require artist review before the standard is frozen. See [Stage 01 — Base Anatomy](STAGE_01_BASE_ANATOMY.md) for scope and acceptance criteria.
