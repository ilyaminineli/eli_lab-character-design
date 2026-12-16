import { createPosePreset, normalizePose } from "./pose-geometry.js";

const frame = (id, title, short, description, pose) =>
  Object.freeze({ id, title, short, description, pose: Object.freeze(pose) });
const reachReturn = Object.freeze({
  id: "reachReturn",
  label: "Reach and return",
  description:
    "A single-arm diagonal reach in the front reference plane, followed by release and recovery. The sequence tests shoulder/elbow attachment, changing negative space and trunk response; it does not represent depth-directed reaching.",
  evidenceNote:
    "Artist-authored illustration study. Its phases and angles are not motion-capture measurements or source-defined dataset segments.",
  frames: Object.freeze([
    frame(
      "neutral",
      "Neutral",
      "BASELINE",
      "Record the initial body silhouette, arm placement and bilateral support.",
      { supportFoot: "both" },
    ),
    frame(
      "prepare",
      "Preparation",
      "SETTLE",
      "A small preparatory shift precedes the arm action. Check that the shoulder remains attached to the trunk.",
      {
        torsoLean: -2,
        ribcageTilt: -1,
        pelvisTilt: 1,
        supportFoot: "both",
        joints: { right: { shoulder: -8, elbow: 8 } },
      },
    ),
    frame(
      "initiate",
      "Initiation",
      "ARM BEGINS",
      "The right arm begins to rise; compare the shoulder contour and elbow spacing with the baseline.",
      {
        torsoLean: -3,
        ribcageTilt: 0,
        pelvisTilt: -1,
        supportFoot: "left",
        joints: { right: { shoulder: -27, elbow: 17, hip: -2 } },
      },
    ),
    frame(
      "contact",
      "Target / hold",
      "EXTENSION",
      "The arm reaches its most extended illustrated configuration. Inspect the hand/forearm and upper-arm junctions, plus the trunk silhouette.",
      {
        torsoLean: -4,
        ribcageTilt: 2,
        pelvisTilt: -2,
        supportFoot: "left",
        joints: { right: { shoulder: -55, elbow: 29, hip: -3 } },
      },
    ),
    frame(
      "release",
      "Release",
      "RETURN BEGINS",
      "The limb reverses direction; ensure the elbow and wrist contours remain coherent rather than snapping between shapes.",
      {
        torsoLean: -2,
        ribcageTilt: 1,
        pelvisTilt: -1,
        supportFoot: "left",
        joints: { right: { shoulder: -34, elbow: 18, hip: -1 } },
      },
    ),
    frame(
      "recovery",
      "Recovery",
      "SETTLED",
      "The character returns near the original stance. Compare the final contour with the initial baseline.",
      {
        torsoLean: 0,
        ribcageTilt: 0,
        pelvisTilt: 0,
        supportFoot: "both",
        joints: { right: { shoulder: -5, elbow: 4 } },
      },
    ),
  ]),
});
const stepTransfer = Object.freeze({
  id: "stepTransfer",
  label: "Step and support transfer",
  description:
    "A single front-view step study with explicit support changes. It is a manually authored drawing sequence, not a gait reconstruction or floor-contact simulation.",
  evidenceNote:
    "Artist-authored illustration study. It is informed by sequence-analysis prompts, not copied from or fitted to participant motion data.",
  frames: Object.freeze([
    frame(
      "stance",
      "Quiet stance",
      "BOTH FEET",
      "Establish the initial two-foot stance and the baseline relationship of pelvis, knees and feet.",
      { supportFoot: "both" },
    ),
    frame(
      "load",
      "Load / preparation",
      "LEFT SUPPORT",
      "The support designation moves to the left foot before the right leg begins to swing. Read the trunk and pelvis as a related shape.",
      {
        torsoLean: 2,
        ribcageTilt: 1,
        pelvisTilt: 2,
        supportFoot: "left",
        joints: {
          left: { hip: 1, knee: 1, ankle: -1 },
          right: { hip: -4, knee: 3, ankle: -2 },
        },
      },
    ),
    frame(
      "swing",
      "Swing initiation",
      "RIGHT LEG",
      "The right leg leaves the initial stance in the drawing. Inspect thigh/knee continuity and the changing gap between the legs.",
      {
        torsoLean: 4,
        ribcageTilt: 1,
        pelvisTilt: 3,
        supportFoot: "left",
        joints: {
          left: { hip: 1, knee: 2, ankle: -2 },
          right: { hip: -17, knee: -26, ankle: 11 },
        },
      },
    ),
    frame(
      "pass",
      "Passing",
      "LEG ADVANCES",
      "The moving leg approaches the passing configuration. Check whether the silhouette and leg ordering remain readable.",
      {
        torsoLean: 3,
        ribcageTilt: 0,
        pelvisTilt: 2,
        supportFoot: "left",
        joints: {
          left: { hip: 0, knee: 1, ankle: -1 },
          right: { hip: -13, knee: -10, ankle: 5 },
        },
      },
    ),
    frame(
      "contact",
      "Foot placement",
      "TWO CONTACTS",
      "The right foot returns to the illustrated support line. The drawing marks a two-foot support condition without solving physical contact.",
      {
        torsoLean: 0,
        ribcageTilt: -1,
        pelvisTilt: 0,
        supportFoot: "both",
        joints: {
          left: { hip: 0, knee: 0, ankle: 0 },
          right: { hip: -3, knee: -2, ankle: 1 },
        },
      },
    ),
    frame(
      "transfer",
      "Weight transfer",
      "RIGHT SUPPORT",
      "The support designation moves to the right foot. Compare the final silhouette, pelvis and left/right leg separation with the start.",
      {
        torsoLean: -2,
        ribcageTilt: -1,
        pelvisTilt: -2,
        supportFoot: "right",
        joints: {
          left: { hip: 4, knee: 4, ankle: -1 },
          right: { hip: 0, knee: 0, ankle: 0 },
        },
      },
    ),
  ]),
});
export const POSE_SEQUENCES = Object.freeze({ reachReturn, stepTransfer });

export function createPoseSequenceFrame(sequenceId, index) {
  const sequence = POSE_SEQUENCES[sequenceId];
  if (!sequence) throw new RangeError("Unknown pose sequence: " + sequenceId);
  if (!Number.isInteger(index) || index < 0 || index >= sequence.frames.length)
    throw new RangeError("Pose sequence frame index is out of range");
  const source = sequence.frames[index].pose,
    base = createPosePreset("standing");
  return normalizePose({
    ...base,
    ...source,
    preset: "custom",
    joints: {
      left: { ...base.joints.left, ...(source.joints?.left || {}) },
      right: { ...base.joints.right, ...(source.joints?.right || {}) },
    },
  });
}
