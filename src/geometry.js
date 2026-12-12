// ELI LAB canonical anatomy. All dimensions are normalized character units (u).
export const SPEC = Object.freeze({
  version: "0.2.0",
  unit: "u",
  totalHeight: 10,
  grid: 0.25,
  segments: {
    head: 1.5,
    neck: 0.4,
    torso: 2.1,
    pelvis: 0.9,
    thigh: 2.0,
    lowerLeg: 2.45,
    footHeight: 0.65
  },
  widths: {
    head: 1.1,
    neck: 0.42,
    shoulders: 1.85,
    chest: 1.6,
    waist: 1.2,
    hips: 1.65,
    hand: 0.22,
    foot: 0.58,
    footLength: 1.4
  },
  face: { eyeWidth: 0.44, eyeHeight: 0.2, eyeCenterOffset: 0.25, irisWidth: 0.2, irisHeight: 0.2, pupilWidth: 0.07 },
  arm: { upper: 1.705, forearm: 1.552, hand: 0.85 }
});

export const PRESETS = {
  canonical: { headScale: 1, shoulderWidth: 1, hipWidth: 1, torsoLength: 1, legLength: 1 },
  slim: { headScale: 0.98, shoulderWidth: 0.94, hipWidth: 0.94, torsoLength: 1.02, legLength: 0.98 },
  compact: { headScale: 1.04, shoulderWidth: 1.02, hipWidth: 1.04, torsoLength: 0.96, legLength: 1.04 }
};

export const DEFAULT = {
  schemaVersion: "1.1.0",
  id: "eli-character-" + Date.now().toString(36),
  name: "Untitled character",
  bodyPreset: "canonical",
  morphology: { ...PRESETS.canonical },
  face: { eyeStyle: "standard", eyelid: "half", iris: "solid", mouth: "rest" },
  appearance: { hairEnabled: false, hairStyle: "layered", clothesEnabled: false, clothingStyle: "utility", accent: "#a63b35" },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

export const clone = value => JSON.parse(JSON.stringify(value || DEFAULT));

export function normalize(character) {
  const base = clone(DEFAULT);
  const input = { ...character };
  // v1.0 used headScale; v1.1 retains the field but defines it explicitly as width-only.
  return {
    ...base, ...input, schemaVersion: "1.1.0",
    morphology: { ...base.morphology, ...input.morphology },
    face: { ...base.face, ...input.face },
    appearance: { ...base.appearance, ...input.appearance }
  };
}

export function deriveRig(morphology = PRESETS.canonical) {
  const s = SPEC.segments;
  const fixed = s.head + s.neck + s.pelvis + s.footHeight;
  const variableAvailable = SPEC.totalHeight - fixed;
  const rawTorso = s.torso * Number(morphology.torsoLength || 1);
  const rawLegs = (s.thigh + s.lowerLeg) * Number(morphology.legLength || 1);
  const redistribution = variableAvailable / (rawTorso + rawLegs);
  const torso = rawTorso * redistribution;
  const legs = rawLegs * redistribution;
  const thigh = legs * s.thigh / (s.thigh + s.lowerLeg);
  const lowerLeg = legs - thigh;

  const y = {
    crown: 0,
    eyeLine: 0.88,
    nose: 1.08,
    mouth: 1.27,
    chin: s.head,
    neckBase: s.head + s.neck,
    shoulder: 2.05,
    chest: 2.72,
    waist: s.head + s.neck + torso * 0.78,
    torsoBase: s.head + s.neck + torso,
    hip: s.head + s.neck + torso + s.pelvis,
    knee: s.head + s.neck + torso + s.pelvis + thigh,
    ankle: s.head + s.neck + torso + s.pelvis + legs,
    sole: SPEC.totalHeight
  };
  const shoulderHalf = SPEC.widths.shoulders * Number(morphology.shoulderWidth || 1) / 2;
  const hipHalf = SPEC.widths.hips * Number(morphology.hipWidth || 1) / 2;
  const elbowY = y.shoulder + (y.hip - y.shoulder) * 0.5965;
  const wristY = y.shoulder + (y.hip - y.shoulder) * 1.14035;
  const handTipY = wristY + SPEC.arm.hand;

  const points = {
    root: { x: 0, y: y.sole },
    crown: { x: 0, y: y.crown },
    chin: { x: 0, y: y.chin },
    neck: { x: 0, y: y.neckBase },
    shoulder_L: { x: -shoulderHalf, y: y.shoulder },
    shoulder_R: { x: shoulderHalf, y: y.shoulder },
    elbow_L: { x: -shoulderHalf * 1.13, y: elbowY },
    elbow_R: { x: shoulderHalf * 1.13, y: elbowY },
    wrist_L: { x: -shoulderHalf * 1.06, y: wristY },
    wrist_R: { x: shoulderHalf * 1.06, y: wristY },
    hand_tip_L: { x: -shoulderHalf * 1.06, y: handTipY },
    hand_tip_R: { x: shoulderHalf * 1.06, y: handTipY },
    hip_L: { x: -hipHalf * 0.52, y: y.hip },
    hip_R: { x: hipHalf * 0.52, y: y.hip },
    knee_L: { x: -0.43, y: y.knee },
    knee_R: { x: 0.43, y: y.knee },
    ankle_L: { x: -0.43, y: y.ankle },
    ankle_R: { x: 0.43, y: y.ankle },
    toe_L: { x: -0.43, y: y.sole - 0.08 },
    toe_R: { x: 0.43, y: y.sole - 0.08 }
  };

  const armUpper = Math.hypot(points.elbow_R.x - points.shoulder_R.x, points.elbow_R.y - points.shoulder_R.y);
  const armForearm = Math.hypot(points.wrist_R.x - points.elbow_R.x, points.wrist_R.y - points.elbow_R.y);
  const armHand = handTipY - wristY;
  const rig = {
    unit: "u",
    totalHeight: SPEC.totalHeight,
    verticalSegments: {
      head: { start: 0, end: y.chin, length: s.head },
      neck: { start: y.chin, end: y.neckBase, length: s.neck },
      torso: { start: y.neckBase, end: y.torsoBase, length: torso },
      pelvis: { start: y.torsoBase, end: y.hip, length: s.pelvis },
      thigh: { start: y.hip, end: y.knee, length: thigh },
      lowerLeg: { start: y.knee, end: y.ankle, length: lowerLeg },
      footHeight: { start: y.ankle, end: y.sole, length: s.footHeight }
    },
    landmarks: y,
    pivots: points,
    widths: {
      head: SPEC.widths.head * Number(morphology.headScale || 1),
      neck: SPEC.widths.neck,
      shoulders: SPEC.widths.shoulders * Number(morphology.shoulderWidth || 1),
      chest: SPEC.widths.chest,
      waist: SPEC.widths.waist,
      hips: SPEC.widths.hips * Number(morphology.hipWidth || 1),
      footLength: SPEC.widths.footLength
    },
    limbLengths: {
      upperArm: armUpper,
      forearm: armForearm,
      hand: armHand,
      thigh,
      lowerLeg
    }
  };
  rig.validation = {
    sum: Object.values(rig.verticalSegments).reduce((sum, segment) => sum + segment.length, 0),
    closed: Math.abs(Object.values(rig.verticalSegments).reduce((sum, segment) => sum + segment.length, 0) - SPEC.totalHeight) < 1e-9,
    leftRightSymmetric: [
      ["shoulder_L", "shoulder_R"], ["elbow_L", "elbow_R"],
      ["wrist_L", "wrist_R"], ["hand_tip_L", "hand_tip_R"],
      ["hip_L", "hip_R"], ["knee_L", "knee_R"],
      ["ankle_L", "ankle_R"], ["toe_L", "toe_R"]
    ].every(([left, right]) =>
      Math.abs(points[left].x + points[right].x) < 1e-9 &&
      Math.abs(points[left].y - points[right].y) < 1e-9
    )
  };
  return rig;
}
