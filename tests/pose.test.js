import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, SPEC, normalize } from "../src/geometry.js";
import { BODY_DEFAULTS, deriveBody } from "../src/body-geometry.js";
import {
  POSE_DEFAULTS,
  POSE_PRESETS,
  createPosePreset,
  normalizePose,
  derivePose,
} from "../src/pose-geometry.js";
import { renderCharacter, renderFaceElement } from "../src/renderer.js";
import { ATTACHMENT_SOCKETS, deriveAttachmentSockets } from "../src/presentation.js";
class FakeSvgElement {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
    this.parent = null;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  appendChild(n) {
    n.parent = this;
    this.children.push(n);
    return n;
  }
}
globalThis.document = {
  createElementNS(_ns, tag) {
    return new FakeSvgElement(tag);
  },
};
const all = (n) => [n, ...(n.children || []).flatMap(all)],
  find = (r, id) => all(r).find((n) => n.attrs?.id === id);
test("schema 3.0 adds a root-level pose independent of body and face", () => {
  assert.equal(DEFAULT.schemaVersion, "3.1.0");
  assert.equal(SPEC.version, "1.10.0");
  assert.deepEqual(DEFAULT.pose, POSE_DEFAULTS);
  assert.deepEqual(DEFAULT.body, BODY_DEFAULTS);
  const old = normalize({
    schemaVersion: "2.8.0",
    body: { shoulderSpan: 1.42 },
    face: { view: { yaw: 35 } },
  });
  assert.deepEqual(old.pose, POSE_DEFAULTS);
  assert.equal(old.body.shoulderSpan, 1.42);
  assert.equal(old.face.view.yaw, 35);
});
test("joint, torso and support controls normalize independently", () => {
  const p = normalizePose({
    torsoLean: 90,
    ribcageTilt: -40,
    pelvisTilt: 40,
    supportFoot: "floating",
    joints: {
      left: { shoulder: 220, elbow: -200, hip: 90, knee: -200, ankle: 90 },
      right: { shoulder: -220, elbow: 200, hip: -90, knee: 200, ankle: -90 },
    },
  });
  assert.equal(p.torsoLean, 25);
  assert.equal(p.ribcageTilt, -22);
  assert.equal(p.pelvisTilt, 22);
  assert.equal(p.supportFoot, "both");
  assert.deepEqual(p.joints.left, {
    shoulder: 150,
    elbow: -145,
    hip: 75,
    knee: -145,
    ankle: 70,
  });
  assert.deepEqual(p.joints.right, {
    shoulder: -150,
    elbow: 145,
    hip: -75,
    knee: 145,
    ankle: -70,
  });
});
test("standing, asymmetric, walking and expressive arrangements share one body model", () => {
  assert.deepEqual(Object.keys(POSE_PRESETS), [
    "standing",
    "asymmetric",
    "walking",
    "expressive",
  ]);
  for (const key of Object.keys(POSE_PRESETS)) {
    const p = createPosePreset(key);
    assert.equal(p.preset, key);
    assert.ok(["both", "left", "right", "none"].includes(p.supportFoot));
  }
  assert.notDeepEqual(
    createPosePreset("standing").joints,
    createPosePreset("walking").joints,
  );
});
test("articulation changes joint endpoints without changing body dimensions", () => {
  const c = normalize(),
    before = structuredClone(c.body),
    head = c.face.head,
    a = derivePose(c.body, createPosePreset("standing"), head),
    w = derivePose(c.body, createPosePreset("walking"), head),
    e = derivePose(c.body, createPosePreset("expressive"), head);
  assert.notDeepEqual(a.arms.left.elbow, e.arms.left.elbow);
  assert.notDeepEqual(a.legs.right.knee, w.legs.right.knee);
  assert.deepEqual(c.body, before);
  assert.deepEqual(deriveBody(c.body, head), deriveBody(before, head));
  assert.ok(
    Number.isFinite(w.centerOfMass.x) && Number.isFinite(w.centerOfMass.y),
  );
});
test("torso orientation is shared by head without mutating source view or pose", () => {
  const c = normalize({
      pose: {
        ...createPosePreset("asymmetric"),
        torsoLean: 11,
        ribcageTilt: -3,
        pelvisTilt: 8,
      },
      face: { view: { yaw: 37, pitch: 4, roll: -2 } },
    }),
    body = structuredClone(c.body),
    pose = structuredClone(c.pose),
    svg = renderCharacter(c),
    upper = find(svg, "body-upper"),
    head = find(svg, "character-head");
  assert.ok(upper && head);
  assert.equal(upper.attrs.transform, head.attrs.transform);
  assert.match(upper.attrs.transform, /rotate\(8/);
  assert.deepEqual(c.body, body);
  assert.deepEqual(c.pose, pose);
  assert.deepEqual(c.face.view, { yaw: 37, pitch: 4, roll: -2 });
});
test("posed SVG exposes semantic segments, joint attachments, and projected support", () => {
  const svg = renderCharacter(
    normalize({ pose: createPosePreset("expressive") }),
  );
  for (const id of [
    "character-body",
    "body-lower",
    "body-upper",
    "body-torso",
    "arm-upper-left",
    "arm-forearm-right",
    "hand-shape-left",
    "leg-upper-right",
    "leg-lower-left",
    "foot-shape-right",
    "projected-center-of-mass",
    "joint-patch-shoulder-left",
    "joint-patch-elbow-left",
    "joint-patch-wrist-right",
    "joint-patch-knee-right",
    "joint-patch-ankle-left",
  ])
    assert.ok(find(svg, id), id);
  const body = find(svg, "character-body");
  assert.ok(
    ["inside", "outside"].includes(body.attrs["data-projected-support"]),
  );
  assert.equal(body.attrs["data-arm-order"], "left-to-right");
  assert.equal(body.attrs["data-leg-order"], "left-to-right");
});
test("support-foot selection controls paired-leg draw order without changing coordinates", () => {
  const left = renderCharacter(
    normalize({ pose: createPosePreset("walking") }),
  );
  assert.equal(find(left, "leg-left").attrs["data-depth-order"], "back");
  assert.equal(find(left, "leg-right").attrs["data-depth-order"], "front");
  const rightPose = { ...createPosePreset("standing"), supportFoot: "right" };
  const right = renderCharacter(normalize({ pose: rightPose }));
  assert.equal(find(right, "leg-right").attrs["data-depth-order"], "back");
  assert.equal(find(right, "leg-left").attrs["data-depth-order"], "front");
});
test("all four arrangements preserve limb side order across varied body proportions", () => {
  const studies = [
    [
      "narrow-long",
      {
        shoulderSpan: 1,
        armSpread: 0.08,
        upperArmLength: 1.42,
        forearmLength: 1.38,
        legSpacing: 0.12,
        thighLength: 1.72,
        calfLength: 1.68,
        thighWidth: 0.3,
        calfWidth: 0.2,
      },
    ],
    [
      "wide-short",
      {
        shoulderSpan: 1.75,
        armSpread: 0.62,
        upperArmLength: 0.72,
        forearmLength: 0.68,
        legSpacing: 0.46,
        thighLength: 0.92,
        calfLength: 0.9,
        thighWidth: 0.68,
        calfWidth: 0.48,
      },
    ],
    [
      "wide-long",
      {
        shoulderSpan: 1.75,
        armSpread: 0.08,
        upperArmLength: 1.42,
        forearmLength: 1.38,
        legSpacing: 0.12,
        thighLength: 1.72,
        calfLength: 1.68,
        thighWidth: 0.68,
        calfWidth: 0.48,
      },
    ],
    [
      "narrow-short",
      {
        shoulderSpan: 1,
        armSpread: 0.62,
        upperArmLength: 0.72,
        forearmLength: 0.68,
        legSpacing: 0.46,
        thighLength: 0.92,
        calfLength: 0.9,
        thighWidth: 0.3,
        calfWidth: 0.2,
      },
    ],
  ];
  for (const [study, changes] of studies) {
    const body = { ...BODY_DEFAULTS, ...changes };
    for (const preset of Object.keys(POSE_PRESETS)) {
      const posed = derivePose(body, createPosePreset(preset), {
        width: 1,
        height: 1.65,
      });
      assert.equal(
        posed.validation.armsKeepSideOrder,
        true,
        study + " / " + preset + " arms",
      );
      assert.equal(
        posed.validation.legsKeepSideOrder,
        true,
        study + " / " + preset + " legs",
      );
      assert.ok(
        posed.validation.minimumArmCenterSeparation > 0,
        study + " / " + preset + " arm clearance",
      );
      assert.ok(
        posed.validation.minimumLegCenterSeparation > 0,
        study + " / " + preset + " leg clearance",
      );
      assert.equal(
        posed.validation.poseFinite,
        true,
        study + " / " + preset + " finite geometry",
      );
    }
  }
});
test("custom crossings remain artist-controlled and are reported rather than auto-corrected", () => {
  const pose = normalizePose({
    preset: "custom",
    joints: {
      left: { shoulder: -150, hip: -75 },
      right: { shoulder: 150, hip: 75 },
    },
  });
  const posed = derivePose(BODY_DEFAULTS, pose, { width: 1.1, height: 1.5 });
  assert.equal(posed.pose.joints.left.shoulder, -150);
  assert.equal(posed.pose.joints.right.shoulder, 150);
  assert.equal(posed.validation.armsKeepSideOrder, false);
  assert.equal(posed.validation.legsKeepSideOrder, false);
});
test("body-only layer retains articulation and excludes the head", () => {
  const svg = renderFaceElement(
    normalize({ pose: createPosePreset("walking") }),
    "body",
  );
  assert.ok(
    find(svg, "body-upper") &&
      find(svg, "arm-upper-left") &&
      find(svg, "leg-lower-right"),
  );
  assert.equal(find(svg, "character-head"), undefined);
});


test("pose derivation exposes attachment anchors that follow articulated landmarks", () => {
  const standing = derivePose(DEFAULT.body, DEFAULT.pose, DEFAULT.face.head);
  const asymPose = createPosePreset("asymmetric");
  const asymmetric = derivePose(DEFAULT.body, asymPose, DEFAULT.face.head);
  const standingSockets = deriveAttachmentSockets(standing);
  const asymmetricSockets = deriveAttachmentSockets(asymmetric);

  assert.deepEqual(Object.keys(standingSockets).sort(), Object.keys(ATTACHMENT_SOCKETS).sort());
  for (const socket of Object.values(standingSockets)) {
    assert.ok(Number.isFinite(socket.x) && Number.isFinite(socket.y));
  }
  assert.notDeepEqual(standingSockets.wristRight, asymmetricSockets.wristRight);
  assert.notDeepEqual(standingSockets.shoulderRight, asymmetricSockets.shoulderRight);
  assert.notDeepEqual(standingSockets.waist, asymmetricSockets.waist);
});


test("cranial attachment anchors scale with authored head dimensions", () => {
  const shortHead = derivePose(DEFAULT.body, DEFAULT.pose, {
    width: 1.1,
    height: 1.35,
    geometry: { neckLength: 0.16 },
  });
  const tallHead = derivePose(DEFAULT.body, DEFAULT.pose, {
    width: 1.1,
    height: 1.65,
    geometry: { neckLength: 0.16 },
  });
  const shortSockets = deriveAttachmentSockets(shortHead);
  const tallSockets = deriveAttachmentSockets(tallHead);
  assert.notEqual(shortSockets.forehead.y, tallSockets.forehead.y);
  assert.notEqual(shortSockets.earLeft.y, tallSockets.earLeft.y);
  assert.notEqual(shortSockets.neck.y, tallSockets.neck.y);
});
