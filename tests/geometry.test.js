import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, PRESETS, SPEC, deriveRig, normalize } from "../src/geometry.js";

const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);

test("canonical vertical schedule closes exactly at 10 units", () => {
  const rig = deriveRig(PRESETS.canonical);
  close(rig.validation.sum, SPEC.totalHeight);
  assert.equal(rig.validation.closed, true);
  assert.deepEqual(
    Object.fromEntries(Object.entries(rig.verticalSegments).map(([key, value]) => [key, Number(value.length.toFixed(2))])),
    { head: 1.5, neck: 0.4, torso: 2.1, pelvis: 0.9, thigh: 2, lowerLeg: 2.45, footHeight: 0.65 }
  );
});

test("all supported presets preserve 10-unit height and symmetry", () => {
  for (const [name, morphology] of Object.entries(PRESETS)) {
    const rig = deriveRig(morphology);
    close(rig.validation.sum, 10);
    assert.equal(rig.validation.closed, true, name + " height closure");
    assert.equal(rig.validation.leftRightSymmetric, true, name + " bilateral symmetry");
    close(rig.landmarks.crown, 0);
    close(rig.landmarks.sole, 10);
    close(rig.landmarks.ankle, 9.35);
  }
});

test("morphology extremes redistribute torso and leg lengths without height drift", () => {
  const cases = [
    { headScale: 0.88, shoulderWidth: 0.82, hipWidth: 0.88, torsoLength: 0.88, legLength: 1.12 },
    { headScale: 1.12, shoulderWidth: 1.18, hipWidth: 1.12, torsoLength: 1.12, legLength: 0.88 },
    { headScale: 1.0, shoulderWidth: 1.0, hipWidth: 1.0, torsoLength: 1.12, legLength: 1.12 }
  ];
  for (const morphology of cases) {
    const rig = deriveRig(morphology);
    close(rig.validation.sum, 10);
    assert.equal(rig.validation.closed, true);
    assert.equal(rig.validation.leftRightSymmetric, true);
    close(rig.verticalSegments.head.length + rig.verticalSegments.neck.length +
      rig.verticalSegments.torso.length + rig.verticalSegments.pelvis.length +
      rig.verticalSegments.thigh.length + rig.verticalSegments.lowerLeg.length +
      rig.verticalSegments.footHeight.length, 10);
  }
});

test("rig exposes twenty named canonical pivot points", () => {
  const rig = deriveRig();
  assert.equal(Object.keys(rig.pivots).length, 20);
  for (const name of [
    "root", "crown", "chin", "neck",
    "shoulder_L", "shoulder_R", "elbow_L", "elbow_R",
    "wrist_L", "wrist_R", "hand_tip_L", "hand_tip_R",
    "hip_L", "hip_R", "knee_L", "knee_R",
    "ankle_L", "ankle_R", "toe_L", "toe_R"
  ]) assert.ok(rig.pivots[name], "missing pivot " + name);
});

test("legacy 1.0 character definitions normalize to schema 1.1", () => {
  const legacy = normalize({ ...DEFAULT, schemaVersion: "1.0.0", morphology: { headScale: 1.08 } });
  assert.equal(legacy.schemaVersion, "1.1.0");
  assert.equal(legacy.morphology.headScale, 1.08);
  assert.equal(legacy.morphology.shoulderWidth, 1);
});


test("hip width morphology changes only the horizontal pelvis span", () => {
  const narrow = deriveRig({ ...PRESETS.canonical, hipWidth: 0.88 });
  const wide = deriveRig({ ...PRESETS.canonical, hipWidth: 1.12 });
  close(narrow.widths.hips, SPEC.widths.hips * 0.88);
  close(wide.widths.hips, SPEC.widths.hips * 1.12);
  close(narrow.validation.sum, 10);
  close(wide.validation.sum, 10);
  assert.equal(narrow.validation.leftRightSymmetric, true);
  assert.equal(wide.validation.leftRightSymmetric, true);
  close(narrow.landmarks.knee, deriveRig(PRESETS.canonical).landmarks.knee);
  close(wide.landmarks.ankle, deriveRig(PRESETS.canonical).landmarks.ankle);
});
