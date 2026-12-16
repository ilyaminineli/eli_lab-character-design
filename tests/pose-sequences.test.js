import test from "node:test";
import assert from "node:assert/strict";
import { BODY_DEFAULTS } from "../src/body-geometry.js";
import { derivePose } from "../src/pose-geometry.js";
import {
  POSE_SEQUENCES,
  createPoseSequenceFrame,
} from "../src/pose-sequences.js";
import { normalize } from "../src/geometry.js";
import { renderCharacter } from "../src/renderer.js";

class FakeSvgElement {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
  }
  setAttribute(key, value) {
    this.attrs[key] = String(value);
  }
  appendChild(node) {
    this.children.push(node);
    return node;
  }
}
globalThis.document = {
  createElementNS(_namespace, tag) {
    return new FakeSvgElement(tag);
  },
};
const all = (node) => [node, ...(node.children || []).flatMap(all)];
const find = (root, id) => all(root).find((node) => node.attrs?.id === id);

test("M1.7.1 includes two manually authored six-configuration action studies", () => {
  assert.deepEqual(Object.keys(POSE_SEQUENCES), [
    "reachReturn",
    "stepTransfer",
  ]);
  for (const sequence of Object.values(POSE_SEQUENCES)) {
    assert.equal(sequence.frames.length, 6);
    assert.ok(sequence.evidenceNote.includes("Artist-authored"));
    assert.ok(
      sequence.frames.every(
        (phase) => phase.title && phase.description && phase.pose,
      ),
    );
  }
});
test("sequence configurations are independent from the stored character pose", () => {
  const characterPose = createPoseSequenceFrame("reachReturn", 0);
  const baseline = structuredClone(characterPose);
  const reach = createPoseSequenceFrame("reachReturn", 3);
  assert.notDeepEqual(reach, characterPose);
  assert.deepEqual(characterPose, baseline);
  assert.notEqual(reach, characterPose);
  assert.equal(reach.preset, "custom");
});
test("all sequence frames produce finite articulated geometry across varied proportions", () => {
  const studies = [
    {
      ...BODY_DEFAULTS,
      shoulderSpan: 1,
      armSpread: 0.08,
      upperArmLength: 1.42,
      forearmLength: 1.38,
      legSpacing: 0.12,
      thighLength: 1.72,
      calfLength: 1.68,
    },
    {
      ...BODY_DEFAULTS,
      shoulderSpan: 1.75,
      armSpread: 0.62,
      upperArmLength: 0.72,
      forearmLength: 0.68,
      legSpacing: 0.46,
      thighLength: 0.92,
      calfLength: 0.9,
    },
    {
      ...BODY_DEFAULTS,
      shoulderSpan: 1.75,
      armSpread: 0.08,
      upperArmLength: 1.42,
      forearmLength: 1.38,
      legSpacing: 0.12,
      thighLength: 1.72,
      calfLength: 1.68,
    },
    {
      ...BODY_DEFAULTS,
      shoulderSpan: 1,
      armSpread: 0.62,
      upperArmLength: 0.72,
      forearmLength: 0.68,
      legSpacing: 0.46,
      thighLength: 0.92,
      calfLength: 0.9,
    },
  ];
  for (const [studyIndex, body] of studies.entries()) {
    for (const [sequenceId, sequence] of Object.entries(POSE_SEQUENCES)) {
      for (let index = 0; index < sequence.frames.length; index++) {
        const pose = createPoseSequenceFrame(sequenceId, index);
        const result = derivePose(body, pose, { width: 1.1, height: 1.5 });
        assert.equal(
          result.validation.poseFinite,
          true,
          studyIndex + " / " + sequenceId + " / " + index,
        );
        assert.equal(
          result.validation.centerOfMassFinite,
          true,
          studyIndex + " / " + sequenceId + " / " + index,
        );
        assert.ok(result.body.bounds.maxX > result.body.bounds.minX);
        assert.ok(result.body.bounds.maxY > result.body.bounds.minY);
        assert.ok(["both", "left", "right", "none"].includes(pose.supportFoot));
      }
    }
  }
});
test("sequence frame selection rejects unknown sequences and invalid indices", () => {
  assert.throws(
    () => createPoseSequenceFrame("unknown", 0),
    /Unknown pose sequence/,
  );
  assert.throws(
    () => createPoseSequenceFrame("reachReturn", -1),
    /out of range/,
  );
  assert.throws(
    () => createPoseSequenceFrame("reachReturn", 6),
    /out of range/,
  );
});

test("all authored sequence frames render complete characters without mutating the source definition", () => {
  const source = normalize(),
    before = structuredClone(source);
  for (const [sequenceId, sequence] of Object.entries(POSE_SEQUENCES)) {
    for (let index = 0; index < sequence.frames.length; index++) {
      const definition = structuredClone(source);
      definition.pose = createPoseSequenceFrame(sequenceId, index);
      const svg = renderCharacter(definition);
      assert.ok(
        find(svg, "character-body"),
        sequenceId + " / " + index + " body",
      );
      assert.ok(
        find(svg, "body-torso-silhouette"),
        sequenceId + " / " + index + " torso",
      );
      assert.ok(
        find(svg, "character-head"),
        sequenceId + " / " + index + " head",
      );
      assert.equal(svg.attrs["data-pose-preset"], "custom");
    }
  }
  assert.deepEqual(source, before);
});
