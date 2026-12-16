// Whole-character front-view body construction.
// Widths are measured in head-width multiples; vertical lengths are measured
// in head-height multiples. These are editable drawing units, not human norms.
export const BODY_DEFAULTS = Object.freeze({
  shoulderSpan: 1.36,
  shoulderSlope: 8,
  ribcageWidth: 1.1,
  ribcageHeight: 1.2,
  waistWidth: 0.8,
  waistPosition: 0.62,
  pelvisWidth: 1.04,
  pelvisHeight: 0.78,
  armSpread: 0.3,
  upperArmLength: 1.04,
  forearmLength: 0.98,
  upperArmWidth: 0.31,
  forearmWidth: 0.25,
  handWidth: 0.24,
  handLength: 0.36,
  legSpacing: 0.27,
  thighLength: 1.3,
  calfLength: 1.25,
  thighWidth: 0.46,
  calfWidth: 0.32,
  ankleWidth: 0.18,
  footWidth: 0.4,
  footHeight: 0.18,
});

export const BODY_FIELDS = [
  {
    group: "SHOULDER GIRDLE",
    fields: [
      {
        key: "shoulderSpan",
        label: "Shoulder span",
        min: 1.0,
        max: 1.75,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "shoulderSlope",
        label: "Shoulder slope",
        min: -4,
        max: 24,
        step: 0.5,
        unit: "°",
      },
      {
        key: "armSpread",
        label: "Arm reach from shoulder",
        min: 0.08,
        max: 0.62,
        step: 0.01,
        unit: "× head width",
      },
    ],
  },
  {
    group: "THORAX / WAIST / PELVIS",
    fields: [
      {
        key: "ribcageWidth",
        label: "Ribcage width",
        min: 0.78,
        max: 1.48,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "ribcageHeight",
        label: "Ribcage height",
        min: 0.82,
        max: 1.72,
        step: 0.01,
        unit: "× head height",
      },
      {
        key: "waistWidth",
        label: "Waist width",
        min: 0.52,
        max: 1.28,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "waistPosition",
        label: "Waist position within thorax",
        min: 0.36,
        max: 0.84,
        step: 0.01,
        unit: "fraction",
      },
      {
        key: "pelvisWidth",
        label: "Pelvis width",
        min: 0.7,
        max: 1.42,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "pelvisHeight",
        label: "Pelvis height",
        min: 0.52,
        max: 1.18,
        step: 0.01,
        unit: "× head height",
      },
    ],
  },
  {
    group: "ARMS / HANDS",
    fields: [
      {
        key: "upperArmLength",
        label: "Upper-arm length",
        min: 0.72,
        max: 1.42,
        step: 0.01,
        unit: "× head height",
      },
      {
        key: "forearmLength",
        label: "Forearm length",
        min: 0.68,
        max: 1.38,
        step: 0.01,
        unit: "× head height",
      },
      {
        key: "upperArmWidth",
        label: "Upper-arm width",
        min: 0.2,
        max: 0.5,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "forearmWidth",
        label: "Forearm width",
        min: 0.16,
        max: 0.42,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "handWidth",
        label: "Hand width",
        min: 0.14,
        max: 0.38,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "handLength",
        label: "Hand length",
        min: 0.24,
        max: 0.54,
        step: 0.01,
        unit: "× head height",
      },
    ],
  },
  {
    group: "LEGS / FEET",
    fields: [
      {
        key: "legSpacing",
        label: "Leg centre spacing",
        min: 0.12,
        max: 0.46,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "thighLength",
        label: "Thigh length",
        min: 0.92,
        max: 1.72,
        step: 0.01,
        unit: "× head height",
      },
      {
        key: "calfLength",
        label: "Calf length",
        min: 0.9,
        max: 1.68,
        step: 0.01,
        unit: "× head height",
      },
      {
        key: "thighWidth",
        label: "Thigh width",
        min: 0.3,
        max: 0.68,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "calfWidth",
        label: "Calf width",
        min: 0.2,
        max: 0.48,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "ankleWidth",
        label: "Ankle width",
        min: 0.12,
        max: 0.28,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "footWidth",
        label: "Foot width",
        min: 0.28,
        max: 0.62,
        step: 0.01,
        unit: "× head width",
      },
      {
        key: "footHeight",
        label: "Foot height",
        min: 0.1,
        max: 0.28,
        step: 0.01,
        unit: "× head height",
      },
    ],
  },
];

const FIELD_MAP = new Map(
  BODY_FIELDS.flatMap((group) =>
    group.fields.map((field) => [field.key, field]),
  ),
);

export function normalizeBody(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const result = {};
  for (const [key, fallback] of Object.entries(BODY_DEFAULTS)) {
    const field = FIELD_MAP.get(key);
    const numeric = Number(source[key] ?? fallback);
    result[key] = Math.max(
      field.min,
      Math.min(field.max, Number.isFinite(numeric) ? numeric : fallback),
    );
  }
  return result;
}

export function deriveBody(input = BODY_DEFAULTS, head = {}) {
  const body = normalizeBody(input);
  const width = Math.max(1, Math.min(1.2, Number(head.width) || 1.1));
  const height = Math.max(1.35, Math.min(1.65, Number(head.height) || 1.5));
  const headGeometry = head.geometry || {};
  const shoulderY = height * 1.3;
  const ribcageBottomY = shoulderY + body.ribcageHeight * height;
  const waistY = shoulderY + body.ribcageHeight * body.waistPosition * height;
  const pelvisBottomY = ribcageBottomY + body.pelvisHeight * height;
  const kneeY = pelvisBottomY + body.thighLength * height;
  const ankleY = kneeY + body.calfLength * height;
  const footBottomY = ankleY + body.footHeight * height;
  const shoulderHalf = (body.shoulderSpan * width) / 2;
  const ribcageHalf = (body.ribcageWidth * width) / 2;
  const waistHalf = (body.waistWidth * width) / 2;
  const pelvisHalf = (body.pelvisWidth * width) / 2;
  const upperArmHalf = (body.upperArmWidth * width) / 2;
  const forearmHalf = (body.forearmWidth * width) / 2;
  const handHalf = (body.handWidth * width) / 2;
  const armReach = body.armSpread * width;
  const elbowX = shoulderHalf + armReach;
  const wristX = elbowX + armReach * 0.18;
  const handX = wristX + handHalf * 0.1;
  const legCenterX = body.legSpacing * width;
  const thighHalf = (body.thighWidth * width) / 2;
  const calfHalf = (body.calfWidth * width) / 2;
  const ankleHalf = (body.ankleWidth * width) / 2;
  const footHalf = (body.footWidth * width) / 2;
  const neckHalf = (width / 2) * Number(headGeometry.neckWidth ?? 0.28) * 0.49;
  const neckBottomY = height * (1 + Number(headGeometry.neckLength ?? 0.16));
  const shoulderDrop =
    Math.tan((body.shoulderSlope * Math.PI) / 180) * shoulderHalf;
  const maxHalfWidth =
    Math.max(
      shoulderHalf,
      ribcageHalf,
      waistHalf,
      pelvisHalf,
      elbowX + upperArmHalf,
      wristX + forearmHalf,
      handX + handHalf,
      legCenterX + thighHalf,
      legCenterX + footHalf,
    ) +
    width * 0.12;
  const result = {
    ...body,
    unit: "head-relative",
    headWidth: width,
    headHeight: height,
    neckHalf,
    neckBottomY,
    shoulderY,
    shoulderDrop,
    ribcageBottomY,
    waistY,
    pelvisBottomY,
    kneeY,
    ankleY,
    footBottomY,
    shoulderHalf,
    ribcageHalf,
    waistHalf,
    pelvisHalf,
    upperArmHalf,
    forearmHalf,
    handHalf,
    elbowX,
    wristX,
    handX,
    armReach,
    legCenterX,
    thighHalf,
    calfHalf,
    ankleHalf,
    footHalf,
    bounds: {
      minX: -maxHalfWidth,
      maxX: maxHalfWidth,
      minY: -0.12,
      maxY: footBottomY + height * 0.06,
    },
    figureHeightHeads: (footBottomY + height * 0.06) / height,
  };
  result.validation = {
    dimensionsFinite: Object.values(body).every(Number.isFinite),
    lowerBodyFitsFrame:
      pelvisBottomY < kneeY && kneeY < ankleY && ankleY < footBottomY,
    armsReachPastTorso: elbowX - upperArmHalf > waistHalf,
    leftRightSymmetric: true,
  };
  return result;
}
