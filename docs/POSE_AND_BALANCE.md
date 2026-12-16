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


## M1.7.1 — Gesture Continuity & Joint Attachment Review

**Status:** implementation review complete; target-application visual acceptance remains open.  
**Version boundary:** no schema change; the work remains on Character Design Studio 1.5.0 / schema 2.9.0.

The four existing arrangements were checked against contrasting independent body proportions: narrow/long limbs, wide/short limbs, wide/long limbs, and narrow/short limbs. The tests use the same front-view derivation as production rendering; they do not replace an artist's visual review.

### Findings and corrections

- The original Asymmetric and Walking Study joint angles could pull the left/right arm and leg centre-lines through one another when limb lengths were long and shoulder/leg spacing was narrow. Expressive also brought the knees too close in the narrow/long study.
- The four presets now retain their distinct upper-body gestures while keeping paired limb centre-lines in their expected left/right order across the proportion studies. Custom joint angles remain untouched; an intentional crossing is reported, not clamped away.
- Shoulder, elbow, wrist, knee and ankle attachments now receive small fill-only overlap patches. They mask doubled segment end-cap strokes without adding outlined ball joints or changing segment widths.
- The leg renderer keeps the two segments and foot inside one side-specific layer. The selected support leg is drawn behind the swing leg; when support is Both or None, a stable front-view left-back/right-front convention is used. Arms keep a deterministic left-back/right-front order, and each hand stays inside its own arm layer.
- SVG metadata exposes the minimum horizontal centre-line separation and whether paired arms/legs preserve left-to-right order.

The centre-line order check is deliberately limited: it detects a side inversion in the front projection, not every possible overlap between thick limb silhouettes. Intentional overlaps remain artist-controlled. The draw order is a stable 2D convention, not inferred depth or a 3D near/far solution.

### Acceptance

- All four presets retain finite geometry and left/right centre-line order across all four proportion studies.
- Support-foot changes reverse the paired-leg draw order without changing pose coordinates.
- Shoulder, elbow, wrist, knee and ankle attachment patches are present in assembled and body-only SVG output.
- Custom crossing poses remain available and are identified by data-arm-order="crossed" and/or data-leg-order="crossed".
- The existing body, face, pose schema, support diagnostic and export contracts remain unchanged.

Visual inspection in the target illustration application is still required for final acceptance of contour quality, especially at thumbnail scale and with unusually overlapping or deliberately crossed custom poses.


## M1.7.1 visual and temporal acceptance

The Pose Sequence Review workspace is an inspection layer over the existing renderer. It supplies two manually authored front-projection studies:

- **Reach and return:** neutral, preparation, initiation, target/hold, release and recovery.
- **Step and support transfer:** stance, load/preparation, swing initiation, passing, foot placement and support transfer.

Each frame uses the current character's body proportions and a cloned definition with a temporary pose. Scrubbing or selecting a frame does not modify the character's stored pose, body, face or schema. The configurations are drawing prompts authored for this review; they are not reconstructions of motion-capture participants, measured trajectories, or universal action phases.

The review presents both a frame strip and a larger selected-frame preview. Silhouette-only and construction-guide modes help inspect contour, negative space, joints and support. Centre-line order and projected support are shown as geometry diagnostics only; neither is a visual acceptance verdict.

### Manual acceptance record

The worksheet records six independent criteria: silhouette/negative space, joint attachment, overlap/occlusion, gesture readability, support/contact readability, and continuity between configurations. Notes, statuses and target-application confirmation are stored locally in the browser under a separate M1.7.1 review key. They are not included in character JSON, SVG exports or the portable character package.

Artist sign-off remains locked until all six criteria are marked Pass and target-application inspection is confirmed. A failed or unresolved criterion keeps the milestone open. Printing the acceptance sheet provides a review record; it does not modify the character definition.

### M1.7.1 exit gate

- [x] Pose Sequence Review exists in the current Studio.
- [x] Two authored action studies expose temporal configurations through the existing renderer.
- [x] All frames use the currently selected character and proportions without changing its saved pose.
- [x] Scrubbing, sequence switching, silhouette-only display and construction guides are available.
- [x] Manual visual criteria, defect notes and gated artist sign-off are available.
- [ ] Artist inspects all frames at thumbnail and working scale.
- [ ] Artist inspects the body and character SVG in the target illustration application.
- [ ] All six criteria pass and artist sign-off is recorded.

**M1.8 remains postponed.** Rig expansion may be reconsidered only after this visual and temporal acceptance gate is completed. Automated tests, centre-line diagnostics and a completed UI worksheet do not substitute for artist review.


### Review-record invalidation

A saved visual acceptance record is associated with the character ID and a signature of its current body and face definition. Changing body, head or face geometry makes the previous record stale; it is ignored and must be completed again. The saved pose is excluded from this signature because the sequence review renders its own temporary key configurations.
