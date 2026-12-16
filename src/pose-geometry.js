import { deriveBody } from "./body-geometry.js";

export const POSE_FIELDS = [
  { key: "shoulder", label: "Shoulder", min: -150, max: 150 },
  { key: "elbow", label: "Elbow", min: -145, max: 145 },
  { key: "hip", label: "Hip", min: -75, max: 75 },
  { key: "knee", label: "Knee", min: -145, max: 145 },
  { key: "ankle", label: "Ankle", min: -70, max: 70 },
];
const zero = () => Object.fromEntries(POSE_FIELDS.map((f) => [f.key, 0]));
export const POSE_DEFAULTS = Object.freeze({
  preset: "standing",
  torsoLean: 0,
  ribcageTilt: 0,
  pelvisTilt: 0,
  supportFoot: "both",
  joints: Object.freeze({
    left: Object.freeze(zero()),
    right: Object.freeze(zero()),
  }),
});
export const POSE_PRESETS = Object.freeze({
  standing: {
    label: "Standing",
    torsoLean: 0,
    ribcageTilt: 0,
    pelvisTilt: 0,
    supportFoot: "both",
    joints: { left: zero(), right: zero() },
  },
  asymmetric: {
    label: "Asymmetric",
    torsoLean: -3,
    ribcageTilt: -4,
    pelvisTilt: 5,
    supportFoot: "both",
    joints: {
      left: { shoulder: -10, elbow: 30, hip: 3, knee: 0, ankle: -5 },
      right: { shoulder: 8, elbow: -22, hip: 3, knee: 0, ankle: 8 },
    },
  },
  walking: {
    label: "Walking study",
    torsoLean: 4,
    ribcageTilt: 2,
    pelvisTilt: -3,
    supportFoot: "left",
    joints: {
      left: { shoulder: -8, elbow: 25, hip: -6, knee: 0, ankle: -5 },
      right: { shoulder: 6, elbow: -18, hip: -8, knee: -4, ankle: 24 },
    },
  },
  expressive: {
    label: "Expressive",
    torsoLean: -6,
    ribcageTilt: 5,
    pelvisTilt: 2,
    supportFoot: "both",
    joints: {
      left: { shoulder: 122, elbow: 28, hip: 0, knee: 0, ankle: 0 },
      right: { shoulder: -112, elbow: -32, hip: -2, knee: -2, ankle: 0 },
    },
  },
});
const LIMITS = Object.fromEntries(
  POSE_FIELDS.map((f) => [f.key, [f.min, f.max]]),
);
const clamp = (v, min, max) => {
  const n = Number(v);
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : 0));
};
const rotate = (v, deg) => {
  const a = (deg * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
};
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const around = (point, pivot, deg) =>
  add(pivot, rotate({ x: point.x - pivot.x, y: point.y - pivot.y }, deg));

export function normalizePose(input = {}) {
  const source = input && typeof input === "object" ? input : {},
    raw =
      source.joints && typeof source.joints === "object" ? source.joints : {},
    joints = {};
  for (const side of ["left", "right"]) {
    joints[side] = {};
    const values = raw[side] && typeof raw[side] === "object" ? raw[side] : {};
    for (const field of POSE_FIELDS) {
      const [min, max] = LIMITS[field.key];
      joints[side][field.key] = clamp(values[field.key], min, max);
    }
  }
  const preset =
    Object.hasOwn(POSE_PRESETS, source.preset) || source.preset === "custom"
      ? source.preset
      : "standing";
  const supportFoot = ["both", "left", "right", "none"].includes(
    source.supportFoot,
  )
    ? source.supportFoot
    : "both";
  return {
    preset,
    torsoLean: clamp(source.torsoLean, -25, 25),
    ribcageTilt: clamp(source.ribcageTilt, -22, 22),
    pelvisTilt: clamp(source.pelvisTilt, -22, 22),
    supportFoot,
    joints,
  };
}
export function createPosePreset(name = "standing") {
  const key = Object.hasOwn(POSE_PRESETS, name) ? name : "standing",
    p = POSE_PRESETS[key];
  return normalizePose({
    preset: key,
    torsoLean: p.torsoLean,
    ribcageTilt: p.ribcageTilt,
    pelvisTilt: p.pelvisTilt,
    supportFoot: p.supportFoot,
    joints: { left: { ...p.joints.left }, right: { ...p.joints.right } },
  });
}
export function derivePose(bodyInput, poseInput = POSE_DEFAULTS, head = {}) {
  const body = deriveBody(bodyInput, head),
    pose = normalizePose(poseInput),
    h = body.headHeight;
  const pelvisPivot = { x: 0, y: body.pelvisBottomY },
    pelvisAngle = pose.pelvisTilt;
  const ribPivot = around(
    { x: 0, y: body.ribcageBottomY },
    pelvisPivot,
    pelvisAngle,
  );
  const torsoAngle = pose.torsoLean + pose.ribcageTilt - pelvisAngle;
  const globalTorsoAngle = torsoAngle + pelvisAngle;
  // SVG lists apply right-to-left: rotate at the pelvis, then at the displaced ribcage pivot.
  const transform =
    "rotate(" +
    torsoAngle.toFixed(3) +
    " 0 " +
    ribPivot.y.toFixed(4) +
    ") rotate(" +
    pelvisAngle.toFixed(3) +
    " 0 " +
    pelvisPivot.y.toFixed(4) +
    ")";
  const upperPoint = (point) =>
    around(around(point, pelvisPivot, pelvisAngle), ribPivot, torsoAngle);
  const arms = {},
    legs = {};
  for (const side of ["left", "right"]) {
    const sign = side === "left" ? -1 : 1,
      j = pose.joints[side];
    const shoulder = upperPoint({
      x: sign * body.shoulderHalf,
      y: body.shoulderY + body.shoulderDrop,
    });
    const elbow = add(
      shoulder,
      rotate(
        { x: sign * body.armReach, y: body.upperArmLength * h },
        j.shoulder + globalTorsoAngle,
      ),
    );
    const wrist = add(
      elbow,
      rotate(
        { x: sign * body.armReach * 0.18, y: body.forearmLength * h },
        j.shoulder + j.elbow + globalTorsoAngle,
      ),
    );
    const handTip = add(
      wrist,
      rotate(
        { x: sign * body.handHalf * 0.1, y: body.handLength * h },
        j.shoulder + j.elbow + globalTorsoAngle,
      ),
    );
    arms[side] = { shoulder, elbow, wrist, handTip };
    const hip = upperPoint({
      x: sign * body.legCenterX,
      y: body.pelvisBottomY,
    });
    const knee = add(
      hip,
      rotate({ x: 0, y: body.thighLength * h }, globalTorsoAngle + j.hip),
    );
    const ankle = add(
      knee,
      rotate(
        { x: 0, y: body.calfLength * h },
        globalTorsoAngle + j.hip + j.knee,
      ),
    );
    const toe = add(
      ankle,
      rotate(
        { x: sign * body.footHalf * 1.55, y: body.footHeight * h * 0.24 },
        globalTorsoAngle + j.hip + j.knee + j.ankle,
      ),
    );
    legs[side] = {
      hip,
      knee,
      ankle,
      toe,
      footAngle: globalTorsoAngle + j.hip + j.knee + j.ankle,
    };
  }
  const samples = [],
    mass = (point, weight) => {
      if (weight > 0 && Number.isFinite(weight))
        samples.push({ point, weight });
    };
  mass(upperPoint({ x: 0, y: h * 0.52 }), 1.25);
  mass(upperPoint({ x: 0, y: (body.shoulderY + body.pelvisBottomY) / 2 }), 4.2);
  for (const side of ["left", "right"]) {
    const a = arms[side],
      l = legs[side];
    mass(
      mid(a.shoulder, a.elbow),
      body.upperArmWidth * body.upperArmLength * 1.15,
    );
    mass(mid(a.elbow, a.wrist), body.forearmWidth * body.forearmLength);
    mass(mid(a.wrist, a.handTip), body.handWidth * body.handLength * 0.72);
    mass(mid(l.hip, l.knee), body.thighWidth * body.thighLength * 1.4);
    mass(mid(l.knee, l.ankle), body.calfWidth * body.calfLength);
    mass(mid(l.ankle, l.toe), body.footWidth * body.footHeight * 0.7);
  }
  const total = samples.reduce((n, s) => n + s.weight, 0);
  const centerOfMass = samples.reduce(
    (out, s) => ({
      x: out.x + (s.point.x * s.weight) / total,
      y: out.y + (s.point.y * s.weight) / total,
    }),
    { x: 0, y: 0 },
  );
  const supports =
      pose.supportFoot === "both"
        ? ["left", "right"]
        : pose.supportFoot === "none"
          ? []
          : [pose.supportFoot],
    pad = body.footHalf * 0.42;
  const ranges = supports.map((side) => ({
    min: Math.min(legs[side].ankle.x, legs[side].toe.x) - pad,
    max: Math.max(legs[side].ankle.x, legs[side].toe.x) + pad,
  }));
  const supportBounds = ranges.length
    ? {
        minX: Math.min(...ranges.map((r) => r.min)),
        maxX: Math.max(...ranges.map((r) => r.max)),
      }
    : null;
  const projectedSupport = supportBounds
    ? centerOfMass.x >= supportBounds.minX &&
      centerOfMass.x <= supportBounds.maxX
    : null;
  const limbPoints = [
    ...Object.values(arms).flatMap((a) => Object.values(a)),
    ...Object.values(legs).flatMap((l) => [l.hip, l.knee, l.ankle, l.toe]),
  ];
  const headWidth = Number(head.width) || body.headWidth,
    headHeight = Number(head.height) || body.headHeight;
  const neckBottom =
    headHeight * (1 + Number(head.geometry?.neckLength ?? 0.16));
  const headScaleY = headHeight / 1.5;
  const anchors = {
    headTop: upperPoint({ x: 0, y: 0.02 * headScaleY }),
    forehead: upperPoint({ x: 0, y: 0.34 * headScaleY }),
    earLeft: upperPoint({ x: -headWidth * 0.465, y: 0.78 * headScaleY }),
    earRight: upperPoint({ x: headWidth * 0.465, y: 0.78 * headScaleY }),
    neck: upperPoint({ x: 0, y: neckBottom }),
    shoulderLeft: arms.left.shoulder,
    shoulderRight: arms.right.shoulder,
    wristLeft: arms.left.wrist,
    wristRight: arms.right.wrist,
    waist: upperPoint({ x: 0, y: body.waistY }),
    hipLeft: legs.left.hip,
    hipRight: legs.right.hip,
  };
  const framePoints = [
    { x: -body.shoulderHalf * 1.15, y: body.shoulderY },
    { x: body.shoulderHalf * 1.15, y: body.shoulderY },
    { x: -body.ribcageHalf * 1.15, y: body.ribcageBottomY },
    { x: body.ribcageHalf * 1.15, y: body.ribcageBottomY },
    { x: -body.pelvisHalf * 1.15, y: body.pelvisBottomY },
    { x: body.pelvisHalf * 1.15, y: body.pelvisBottomY },
    { x: -headWidth * 0.55, y: 0 },
    { x: headWidth * 0.55, y: 0 },
    { x: -headWidth * 0.55, y: neckBottom },
    { x: headWidth * 0.55, y: neckBottom },
  ].map(upperPoint);
  const points = [...limbPoints, ...framePoints],
    margin = Math.max(
      body.upperArmHalf,
      body.forearmHalf,
      body.handHalf,
      body.thighHalf,
      body.calfHalf,
      body.footHalf,
    );
  body.bounds = {
    minX: Math.min(body.bounds.minX, ...points.map((p) => p.x - margin)),
    maxX: Math.max(body.bounds.maxX, ...points.map((p) => p.x + margin)),
    minY: Math.min(body.bounds.minY, ...points.map((p) => p.y - margin)),
    maxY: Math.max(body.bounds.maxY, ...points.map((p) => p.y + margin)),
  };
  body.figureHeightHeads = body.bounds.maxY / h;
  const minimumHorizontalOrder = (left, right, keys) =>
    Math.min(...keys.map((key) => right[key].x - left[key].x));
  const minimumArmCenterSeparation = minimumHorizontalOrder(
    arms.left,
    arms.right,
    ["shoulder", "elbow", "wrist", "handTip"],
  );
  const minimumLegCenterSeparation = minimumHorizontalOrder(
    legs.left,
    legs.right,
    ["hip", "knee", "ankle", "toe"],
  );
  const finite = [
    ...points.flatMap((p) => [p.x, p.y]),
    centerOfMass.x,
    centerOfMass.y,
    ...Object.values(anchors).flatMap((point) => [point.x, point.y]),
    minimumArmCenterSeparation,
    minimumLegCenterSeparation,
    pose.torsoLean,
    pose.ribcageTilt,
    pose.pelvisTilt,
  ];
  return {
    body,
    pose,
    arms,
    legs,
    anchors,
    transform,
    centerOfMass,
    supportBounds,
    validation: {
      ...body.validation,
      poseFinite: finite.every(Number.isFinite),
      centerOfMassFinite:
        Number.isFinite(centerOfMass.x) && Number.isFinite(centerOfMass.y),
      minimumArmCenterSeparation,
      minimumLegCenterSeparation,
      armsKeepSideOrder: minimumArmCenterSeparation > 0,
      legsKeepSideOrder: minimumLegCenterSeparation > 0,
      projectedSupport,
      supportAssigned: pose.supportFoot !== "none",
    },
  };
}
