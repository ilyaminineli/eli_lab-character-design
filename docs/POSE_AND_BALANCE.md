# Pose, Articulation & Balance

**Implementation:** Character Design Studio 1.5.0  
**Schema:** 2.9.0  
**Stage:** M1.7

## Relationship to THE UNFIXED

This implementation follows the Visual Anatomy Atlas and its chapters on body architecture, silhouette, clothing, pose and animation continuity. It does not assign one movement style to nonbinary characters or treat posture as an identity category. Gesture remains an individual performance choice.

The atlas describes the ribcage and pelvis as connected but separately orientable volumes; it also asks the artist to observe support contacts, line of gravity, estimated centre of mass, head counterbalance and limb contact. The current front-view drawing model represents some of these relationships, but does not claim a complete biomechanical solution.

## Stored construction

The root-level `pose` object is independent of the root-level `body` and `face` objects.

- `body` remains the source for all 23 body proportions and limb dimensions.
- `pose` stores torso lean, ribcage tilt, pelvis tilt, support-foot choice and independent left/right shoulder, elbow, hip, knee and ankle angles.
- Joint angles use degrees in the front-view coordinate frame; positive values rotate clockwise.
- Joint endpoints, mass proxies, support interval, projected centre and SVG paths are derived and are not serialized.

Presets are editable starting arrangements, not identity categories: Standing, Asymmetric, Walking Study and Expressive. Selecting a preset initializes the same controls. Editing a control changes the preset marker to Custom.

## Kinematic drawing model

The arms are articulated as shoulder → elbow → wrist → hand tip. The legs are articulated as hip → knee → ankle → toe. Segment lengths and widths remain sourced from the body object.

The pelvis and ribcage are separate tilt controls. The trunk is articulated through their relationship; the same resulting upper-body transform is applied to the head to preserve the neck attachment. Lower limbs articulate from the pelvis. This is a compact 2D illustration scaffold, not an anatomical skeleton or inverse-kinematics rig.

## Support diagnostic

The current support indicator is a **front-view projected drawing check**. It estimates a centre from weighted graphic mass proxies and compares its horizontal coordinate with the interval of the selected support foot or feet.

It can flag a strongly shifted figure that appears unsupported in the front projection. It does not calculate a physical centre of mass, forces, a 3D line of gravity, dynamic stability, floor contact or a perspective support polygon. The walking study is a static illustration arrangement, not a continuous gait cycle.

## Separation

Body proportions, pose, clothing, hair/accessories, camera and identity remain distinct. Clothing may create a different outer silhouette without changing body parameters; camera and crop change the depicted silhouette without changing the pose source. Identity is not inferred from body or movement.

## Acceptance

- Schema 2.8 and earlier definitions acquire Standing pose without changing body or face data.
- Joint normalization clamps every control independently.
- Four arrangements produce different endpoints from one body definition.
- Changing pose does not rewrite body dimensions, face geometry or saved head view.
- Head and upper-body transform remains shared.
- Full-character and body-only exports preserve the selected pose.
- Derived coordinates and support diagnostics remain finite and correctly labelled.
- Artist review confirms silhouette continuity, gesture readability and useful parameter ranges.

Automated checks do not replace visual review in the target illustration application.
