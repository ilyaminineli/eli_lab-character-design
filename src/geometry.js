// ELI LAB face geometry. Face assembly uses normalized units (u).
// Eye and mouth component coordinates are ported from AdjustableEye / AdjustableMouth.
import { BODY_DEFAULTS, normalizeBody } from "./body-geometry.js";
import { POSE_DEFAULTS, normalizePose } from "./pose-geometry.js";
import { normalizePresentation, normalizeRig } from "./presentation.js";
export const SPEC = Object.freeze({
  version: "1.10.0",
  schemaVersion: "3.1.0",
  unit: "u",
  canvas: { x: -0.85, y: -0.15, width: 1.7, height: 2.2 },
  head: { width: 1.1, height: 1.5 },
  landmarks: { hairline: 0.25, eye: 0.75, nose: 1.0, mouth: 1.25, chin: 1.5 },
  face: {
    eye: { width: 0.3, height: 0.145 },
    nose: { centerY: 1.0, length: 0.18, width: 0.075 },
    mouth: { centerY: 1.25, width: 0.34, maxHeight: 0.25 },
  },
  grid: 0.025,
});

export const HEAD_SHAPE_DEFAULTS = Object.freeze({
  craniumWidth: 0.97,
  craniumHeight: 0.49,
  foreheadWidth: 0.94,
  templeWidth: 0.9,
  cheekboneWidth: 0.91,
  cheekboneHeight: 0.78,
  jawWidth: 0.75,
  jawTaper: 0.52,
  chinWidth: 0.32,
  chinRoundness: 0.68,
  neckWidth: 0.28,
  neckLength: 0.16,
});

// Previous 2.4 defaults are recognized so untouched saved faces can migrate
// to the balanced profile without overwriting deliberately customized heads.
const LEGACY_HEAD_SHAPE_DEFAULTS = Object.freeze({
  craniumWidth: 1.0,
  craniumHeight: 0.65,
  foreheadWidth: 0.94,
  templeWidth: 0.87,
  cheekboneWidth: 0.97,
  cheekboneHeight: 0.77,
  jawWidth: 0.64,
  jawTaper: 0.54,
  chinWidth: 0.22,
  chinRoundness: 0.45,
  neckWidth: 0.32,
  neckLength: 0.27,
});

// Untouched 1.1 / schema 2.6 balanced heads are migrated to the smoother,
// less pinched and deliberately gender-neutral construction baseline.
const PREVIOUS_BALANCED_HEAD_SHAPE_DEFAULTS = Object.freeze({
  craniumWidth: 0.97,
  craniumHeight: 0.49,
  foreheadWidth: 0.94,
  templeWidth: 0.88,
  cheekboneWidth: 0.89,
  cheekboneHeight: 0.78,
  jawWidth: 0.69,
  jawTaper: 0.52,
  chinWidth: 0.29,
  chinRoundness: 0.82,
  neckWidth: 0.26,
  neckLength: 0.16,
});

export const HEAD_SHAPE_FIELDS = [
  {
    group: "CRANIUM",
    fields: [
      {
        key: "craniumWidth",
        label: "Cranium width",
        min: 0.88,
        max: 1.06,
        step: 0.01,
      },
      {
        key: "craniumHeight",
        label: "Cranium depth / side break",
        min: 0.36,
        max: 0.58,
        step: 0.01,
      },
    ],
  },
  {
    group: "FOREHEAD / TEMPLES / CHEEKS",
    fields: [
      {
        key: "foreheadWidth",
        label: "Forehead width",
        min: 0.8,
        max: 1.02,
        step: 0.01,
      },
      {
        key: "templeWidth",
        label: "Temple width",
        min: 0.72,
        max: 0.98,
        step: 0.01,
      },
      {
        key: "cheekboneWidth",
        label: "Cheek width",
        min: 0.82,
        max: 1.04,
        step: 0.01,
      },
      {
        key: "cheekboneHeight",
        label: "Cheek fullness height",
        min: 0.7,
        max: 0.9,
        step: 0.01,
      },
    ],
  },
  {
    group: "MANDIBLE / CHIN",
    fields: [
      {
        key: "jawWidth",
        label: "Lower-face width",
        min: 0.6,
        max: 0.9,
        step: 0.01,
      },
      {
        key: "jawTaper",
        label: "Cheek-to-chin transition",
        min: 0.2,
        max: 0.85,
        step: 0.01,
      },
      {
        key: "chinWidth",
        label: "Chin width",
        min: 0.2,
        max: 0.44,
        step: 0.01,
      },
      {
        key: "chinRoundness",
        label: "Chin roundness",
        min: 0.1,
        max: 0.9,
        step: 0.01,
      },
    ],
  },
  {
    group: "NECK CONNECTION",
    fields: [
      {
        key: "neckWidth",
        label: "Neck width",
        min: 0.2,
        max: 0.44,
        step: 0.01,
      },
      {
        key: "neckLength",
        label: "Neck length",
        min: 0.14,
        max: 0.38,
        step: 0.01,
      },
    ],
  },
];

export const VIEW_DEFAULTS = Object.freeze({
  yaw: 0,
  pitch: 0,
  roll: 0,
});

export const VIEW_FIELDS = [
  {
    key: "yaw",
    label: "Yaw · left / right turn",
    min: -180,
    max: 180,
    step: 1,
    unit: "°",
  },
  {
    key: "pitch",
    label: "Pitch · head tilt",
    min: -30,
    max: 30,
    step: 1,
    unit: "°",
  },
  {
    key: "roll",
    label: "Roll · lateral tilt",
    min: -25,
    max: 25,
    step: 1,
    unit: "°",
  },
];

export const FACE_LAYOUT_DEFAULTS = Object.freeze({
  browOffset: -0.09,
  eyeLine: 0.75,
  eyeSpan: 0.44,
  eyeToNose: 0.25,
  noseToMouth: 0.25,
});

// Schema 2.9 used a wider default eye span. Migrate only untouched layout
// defaults; authored layouts (including an intentionally wider eye span)
// remain exactly as saved.
const PREVIOUS_FACE_LAYOUT_DEFAULTS = Object.freeze({
  ...FACE_LAYOUT_DEFAULTS,
  eyeSpan: 0.52,
});

export const FACE_LAYOUT_FIELDS = [
  {
    key: "eyeLine",
    label: "Eye line",
    min: 0.6,
    max: 0.88,
    step: 0.01,
    unit: "u",
  },
  {
    key: "browOffset",
    label: "Brow offset from eye line",
    min: -0.18,
    max: -0.03,
    step: 0.005,
    unit: "u",
  },
  {
    key: "eyeSpan",
    label: "Eye centre-to-centre span",
    min: 0.4,
    max: 0.68,
    step: 0.01,
    unit: "u",
  },
  {
    key: "eyeToNose",
    label: "Eye line → nose",
    min: 0.12,
    max: 0.36,
    step: 0.01,
    unit: "u",
  },
  {
    key: "noseToMouth",
    label: "Nose → mouth",
    min: 0.12,
    max: 0.34,
    step: 0.01,
    unit: "u",
  },
];

export const HEAD_JAW_STYLES = Object.freeze({
  angular: {
    id: "angular",
    label: "A / Angular",
    description: "Sharper cheek-to-jaw transition; use sparingly.",
    geometry: {
      templeWidth: 0.86,
      cheekboneWidth: 0.94,
      jawWidth: 0.7,
      jawTaper: 0.68,
      chinWidth: 0.25,
      chinRoundness: 0.34,
    },
  },
  neutral: {
    id: "neutral",
    label: "B / Balanced",
    description: "Moderate cheeks, a soft jaw transition and a rounded chin.",
    geometry: { ...HEAD_SHAPE_DEFAULTS },
  },
  soft: {
    id: "soft",
    label: "C / Soft",
    description: "Fuller cheek transition and a rounder, wider chin.",
    geometry: {
      templeWidth: 0.92,
      cheekboneWidth: 0.96,
      jawWidth: 0.8,
      jawTaper: 0.32,
      chinWidth: 0.36,
      chinRoundness: 0.88,
    },
  },
  narrow: {
    id: "narrow",
    label: "D / Narrow",
    description: "A tapered lower face without a pointed chin.",
    geometry: {
      templeWidth: 0.87,
      cheekboneWidth: 0.9,
      jawWidth: 0.68,
      jawTaper: 0.62,
      chinWidth: 0.27,
      chinRoundness: 0.7,
    },
  },
});

export const HEAD_WIDTH_VARIANTS = [
  { id: "narrow", label: "−10%", width: 0.99 },
  { id: "standard", label: "Standard", width: 1.1 },
  { id: "wide", label: "+10%", width: 1.21 },
];

// M1.4 construction plate: the neutral head remains 1.10 × 1.50 u.
// The small silhouette variants are proportional scale presets, not anatomy types.
export const HEAD_SCALE_PRESETS = Object.freeze([
  { id: "narrow-long", label: "Narrow / long", note: "Tapered jaw · taller cranium", width: 1.1 * 0.89, height: 1.5 * 1.08, jaw: 24 },
  { id: "balanced", label: "Balanced", note: "Neutral front-view base", width: 1.1, height: 1.5, jaw: 50 },
  { id: "wide", label: "Wide", note: "Fuller cheeks · wider jaw", width: 1.1 * 1.13, height: 1.5 * 0.97, jaw: 76 },
  { id: "short-compact", label: "Short / compact", note: "Shorter face · softer chin", width: 1.1 * 1.07, height: 1.5 * 0.88, jaw: 61 },
]);

export const HEAD_VIEWS = Object.freeze([
  { id: "front", label: "Front", yaw: 0 },
  { id: "three-quarter-left", label: "Three-quarter (L)", yaw: -45 },
  { id: "profile-left", label: "Profile (L)", yaw: -90 },
  { id: "back", label: "Back", yaw: 180 },
  { id: "three-quarter-right", label: "Three-quarter (R)", yaw: 45 },
  { id: "profile-right", label: "Profile (R)", yaw: 90 },
]);

export const HEAD_CONSTRUCTION_PLANES = Object.freeze([
  { id: "cranium", label: "Cranium", from: 0, to: 0.5 },
  { id: "temporal", label: "Temporal", from: 0.5, to: 0.75 },
  { id: "midface", label: "Midface", from: 0.75, to: 1.0 },
  { id: "jaw", label: "Jaw / mandible", from: 1.0, to: 1.34 },
  { id: "underjaw-neck", label: "Underjaw / neck", from: 1.34, to: 1.5 },
]);

export const EYE_PRESENTATION_STYLES = Object.freeze({
  soft: { label: "A / Soft", width: 1.0, height: 1.0, tilt: 0 },
  open: { label: "B / Open", width: 0.98, height: 1.16, tilt: 0 },
  narrow: { label: "C / Narrow", width: 1.08, height: 0.84, tilt: 0 },
  focused: { label: "D / Focused", width: 1.0, height: 0.94, tilt: -2 },
});

export const BROW_STYLES = Object.freeze({
  straight: { label: "A / Straight", curve: 0.1, angle: 0 },
  soft: { label: "B / Soft", curve: 1.0, angle: 0 },
  arched: { label: "C / Arched", curve: 1.75, angle: 0 },
  angled: { label: "D / Angled", curve: 0.55, angle: -1 },
});

export const BROW_DEFAULTS = Object.freeze({
  style: "soft",
  width: 0.92,
  thickness: 0.006,
  curve: 0.014,
  angle: 0,
  offsetY: 0,
  opacity: 0.68,
});

export const EYE_STYLES = {
  standard: { label: "A / Standard" },
  narrow: { label: "B / Narrow" },
  round: { label: "C / Open" },
  angular: { label: "D / Slanted" },
};

export const EYE_PRESETS = [
  {
    id: "neutral",
    name: "Neutral",
    opening: 72,
    x: 0,
    y: 0,
    pupil: 52,
    tilt: 0,
    curve: 0,
  },
  {
    id: "tired",
    name: "Tired",
    opening: 28,
    x: 0,
    y: 22,
    pupil: 45,
    tilt: 0,
    curve: -8,
  },
  {
    id: "relaxed",
    name: "Relaxed",
    opening: 49,
    x: 0,
    y: 3,
    pupil: 44,
    tilt: 0,
    curve: -2,
  },
  {
    id: "focused",
    name: "Focused",
    opening: 67,
    x: 29,
    y: 8,
    pupil: 49,
    tilt: -4,
    curve: 0,
  },
  {
    id: "surprised",
    name: "Surprised",
    opening: 100,
    x: 0,
    y: 36,
    pupil: 34,
    tilt: 0,
    curve: 10,
  },
  {
    id: "smile",
    name: "Smile",
    opening: 47,
    x: 0,
    y: 33,
    pupil: 29,
    tilt: 0,
    curve: 14,
  },
  {
    id: "doubt",
    name: "Doubt",
    opening: 56,
    x: -34,
    y: 6,
    pupil: 52,
    tilt: -4,
    curve: 2,
  },
  {
    id: "thinking",
    name: "Thinking",
    opening: 57,
    x: 33,
    y: -18,
    pupil: 61,
    tilt: 2,
    curve: 3,
  },
  {
    id: "down",
    name: "Down",
    opening: 30,
    x: 0,
    y: 34,
    pupil: 48,
    tilt: 0,
    curve: -11,
  },
  {
    id: "closed",
    name: "Closed",
    opening: 0,
    x: 0,
    y: 0,
    pupil: 52,
    tilt: 0,
    curve: 0,
  },
];

export const EYE_PALETTES = [
  { name: "Graphite", color: "#a19895" },
  { name: "Sand", color: "#ad8c69" },
  { name: "Sage", color: "#829680" },
  { name: "Slate", color: "#8194a8" },
  { name: "Rose", color: "#ad7875" },
];

export const NOSE_STYLES = {
  line: { label: "A / Line" },
  angular: { label: "B / Angular plane" },
  soft: { label: "C / Soft" },
  point: { label: "D / Minimal point" },
};

export const MOUTH_PHONEMES = [
  {
    id: "ai",
    key: "AI",
    label: "A / I",
    detail: "Open trapezoid",
    shape: [176, 65, 0.59, 1, 0, 0, 0, 0],
  },
  {
    id: "e",
    key: "E",
    label: "E",
    detail: "Wide, shallow opening",
    shape: [176, 35, 0.72, 2, 0, 0, 1, 0],
  },
  {
    id: "o",
    key: "O",
    label: "O",
    detail: "Rounded opening",
    shape: [99, 74, 1, 37, 0, 0, 0.86, 0],
  },
  {
    id: "u",
    key: "U",
    label: "U",
    detail: "Small cupped opening",
    shape: [83, 30, 0.37, 15, 0, 10, 0, 0],
  },
  {
    id: "fv",
    key: "FV",
    label: "F / V",
    detail: "Lip contact",
    shape: [152, 5, 1, 1, -1, 1, 0, 0],
  },
  {
    id: "l",
    key: "L",
    label: "L",
    detail: "Tongue lifted",
    shape: [127, 33, 0.69, 8, 0, 9, 0.88, 0],
  },
  {
    id: "mbp",
    key: "MBP",
    label: "M / B / P",
    detail: "Lips pressed together",
    shape: [143, 5, 1, 1, 0, 0, 0, 0],
  },
  {
    id: "wq",
    key: "WQ",
    label: "W / Q",
    detail: "Rounded pucker",
    shape: [83, 27, 1, 13, -2, 2, 1, 0],
  },
  {
    id: "rest",
    key: "REST",
    label: "Rest",
    detail: "Relaxed lip line",
    shape: [157, 2, 0.96, 0, 24, 33, 0, 0],
  },
];

export const MOUTH_EXPRESSIONS = [
  {
    id: "neutral",
    label: "Neutral",
    detail: "Level lip line",
    shape: [116, 5, 1, 0, 0, 0, 0, 0],
  },
  {
    id: "slight",
    label: "Slight open",
    detail: "Small opening with insert",
    shape: [95, 13, 0.48, 4, 0, 7, 0.7, 0],
  },
  {
    id: "speaking",
    label: "Speaking",
    detail: "Open, curved silhouette",
    shape: [124, 24, 0.57, 4, 0, 13, 1, 0],
  },
  {
    id: "laugh",
    label: "Laugh",
    detail: "Deep trapezoid",
    shape: [135, 60, 0.53, 1, 0, 0, 0, 0],
  },
  {
    id: "smile",
    label: "Soft smile",
    detail: "Upturned corners",
    shape: [130, 2, 0.97, 0, 18, 26, 0, 0],
  },
  {
    id: "tired",
    label: "Tired",
    detail: "Downturned corners",
    shape: [118, 2, 0.97, 0, -17, -11, 0, 0],
  },
  {
    id: "surprised",
    label: "Surprised",
    detail: "Tall round opening",
    shape: [74, 56, 1, 28, 0, 0, 0.87, 0],
  },
  {
    id: "murmur",
    label: "Murmur",
    detail: "Narrow oval opening",
    shape: [67, 17, 1, 8, 0, 0, 0.94, 0],
  },
  {
    id: "doubt",
    label: "Doubt",
    detail: "Asymmetric lip line",
    shape: [114, 5, 1, 0, 0, 0, 0, -14],
  },
  {
    id: "closed",
    label: "Closed",
    detail: "Short closed line",
    shape: [70, 5, 1, 0, 0, 0, 0, 0],
  },
];

export const MOUTH_DEFAULT_CONTROLS = {
  width: 100,
  opening: 50,
  cornerRadius: 0,
  curve: 0,
};
export const MOUTH_CONTROL_RANGES = {
  width: { min: 55, max: 145, initial: 100, unit: "%" },
  opening: { min: 0, max: 100, initial: 50, unit: "%" },
  cornerRadius: { min: 0, max: 30, initial: 0, unit: " px" },
  curve: { min: -35, max: 35, initial: 0, unit: "%" },
};

const legacyConsonantShape = [157, 18, 0.72, 1, 0, 3, 0.35, 0];
export const MOUTH_SHAPES = Object.fromEntries([
  ...MOUTH_PHONEMES.map((pose) => [
    pose.key,
    {
      label: pose.label,
      mode:
        pose.key === "L"
          ? "tongue"
          : pose.key === "FV"
            ? "teeth"
            : pose.key === "MBP"
              ? "closed"
              : pose.key === "REST"
                ? "rest"
                : "open",
      shape: pose.shape,
    },
  ]),
  [
    "CGKNRSTYZ",
    {
      label: "C G K N R S T Y Z",
      mode: "teeth",
      shape: legacyConsonantShape,
      legacy: true,
    },
  ],
]);

export const DEFAULT = {
  schemaVersion: SPEC.schemaVersion,
  id: "eli-face-" + Date.now().toString(36),
  name: "Untitled character",
  body: { ...BODY_DEFAULTS },
  pose: {
    ...POSE_DEFAULTS,
    joints: {
      left: { ...POSE_DEFAULTS.joints.left },
      right: { ...POSE_DEFAULTS.joints.right },
    },
  },
  rig: normalizeRig(),
  presentation: normalizePresentation(),
  face: {
    head: {
      width: 1.1,
      height: 1.5,
      jawStyle: "neutral",
      geometry: { ...HEAD_SHAPE_DEFAULTS },
    },
    view: { ...VIEW_DEFAULTS },
    layout: { ...FACE_LAYOUT_DEFAULTS },
    eyes: {
      width: 1,
      height: 1,
      spacing: 1,
      presentation: "soft",
      opening: 72,
      gazeX: 0,
      gazeY: 0,
      pupilSize: 52,
      tilt: 0,
      curve: 0,
      lidWeight: 1.0,
      irisColor: EYE_PALETTES[0].color,
      expression: "neutral",
    },
    brows: { ...BROW_DEFAULTS },
    nose: { style: "point", scale: 0.72, offsetX: 0 },
    mouth: {
      phoneme: "REST",
      offsetY: 0,
      expression: "neutral",
      customShape: null,
      editor: { ...MOUTH_DEFAULT_CONTROLS },
      bank: "phonemes",
    },
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const clone = (value) => JSON.parse(JSON.stringify(value || DEFAULT));

export function findMouthPose(mouth = DEFAULT.face.mouth) {
  if (mouth.bank === "expressions") {
    return (
      MOUTH_EXPRESSIONS.find((pose) => pose.id === mouth.expression) ||
      MOUTH_EXPRESSIONS[0]
    );
  }
  return (
    MOUTH_PHONEMES.find((pose) => pose.key === mouth.phoneme) ||
    (mouth.phoneme === "CGKNRSTYZ"
      ? {
          id: "cgknrstyz",
          key: "CGKNRSTYZ",
          label: MOUTH_SHAPES.CGKNRSTYZ.label,
          detail: "Legacy consonant group",
          shape: MOUTH_SHAPES.CGKNRSTYZ.shape,
        }
      : MOUTH_PHONEMES[MOUTH_PHONEMES.length - 1])
  );
}

export function makeMouthShape(pose, controls = MOUTH_DEFAULT_CONTROLS) {
  const [width, height, taper, radius, upper, lower, insert, tilt] = pose.shape;
  const opening = Math.max(0, Math.min(100, Number(controls.opening ?? 50)));
  return [
    (width * Number(controls.width ?? 100)) / 100,
    Math.max(1.5, height + (opening - 50) * 1.1),
    taper,
    radius + Number(controls.cornerRadius ?? 0),
    upper + Number(controls.curve ?? 0),
    lower + Number(controls.curve ?? 0),
    insert,
    tilt,
  ];
}

function legacyNormalizedMouthShape(shape) {
  if (
    !Array.isArray(shape) ||
    shape.length !== 8 ||
    !(shape[0] > 0 && shape[0] < 1.5)
  )
    return shape;
  const scale = SPEC.face.mouth.width / 176;
  return [
    shape[0] / scale,
    shape[1] / scale,
    shape[2],
    shape[3] / scale,
    shape[4] / scale,
    shape[5] / scale,
    shape[6],
    shape[7],
  ];
}

const LEGACY_MOUTH_DIMENSIONS = {
  AI: { width: 1.0, height: 0.15 },
  E: { width: 0.94, height: 0.1 },
  O: { width: 0.55, height: 0.16 },
  U: { width: 0.43, height: 0.14 },
  CGKNRSTYZ: { width: 0.92, height: 0.07 },
  FV: { width: 0.78, height: 0.085 },
  L: { width: 0.88, height: 0.15 },
  MBP: { width: 0.82, height: 0.018 },
  WQ: { width: 0.57, height: 0.12 },
  REST: { width: 0.68, height: 0.025 },
};

function migrateLegacyMouthEditor(oldMouth, phoneme) {
  const editor = { ...MOUTH_DEFAULT_CONTROLS, ...(oldMouth.editor || {}) };
  if (
    oldMouth.editor ||
    (oldMouth.width === undefined && oldMouth.opening === undefined)
  )
    return editor;
  const legacy =
    LEGACY_MOUTH_DIMENSIONS[phoneme] || LEGACY_MOUTH_DIMENSIONS.REST;
  const source = findMouthPose({ bank: "phonemes", phoneme }).shape;
  if (oldMouth.width !== undefined) {
    const targetWidth = Number(oldMouth.width) * legacy.width;
    editor.width = Math.max(
      55,
      Math.min(145, ((targetWidth * 176) / source[0]) * 100),
    );
  }
  if (oldMouth.opening !== undefined) {
    const targetHeight =
      (Number(oldMouth.opening) * legacy.height * 176) / SPEC.face.mouth.width;
    editor.opening = Math.max(
      0,
      Math.min(100, 50 + (targetHeight - source[1]) / 1.1),
    );
  }
  return editor;
}

export function normalize(input = {}) {
  const base = clone(DEFAULT);
  const legacyFace = input.face || {};
  const oldHead =
    legacyFace.head && typeof legacyFace.head === "object"
      ? legacyFace.head
      : {};
  const oldEye =
    legacyFace.eyes && typeof legacyFace.eyes === "object"
      ? legacyFace.eyes
      : {};
  const oldMouth =
    legacyFace.mouth && typeof legacyFace.mouth === "object"
      ? legacyFace.mouth
      : {};
  const oldBrows =
    legacyFace.brows && typeof legacyFace.brows === "object"
      ? legacyFace.brows
      : {};
  const legacyMouth =
    typeof legacyFace.mouth === "string" ? legacyFace.mouth : null;
  const oldStyle =
    legacyFace.eyeStyle === "standard" || legacyFace.eyeStyle === "A"
      ? "standard"
      : legacyFace.eyeStyle || "standard";
  const oldNose =
    legacyFace.nose && typeof legacyFace.nose === "object"
      ? legacyFace.nose
      : {};
  const eyes = { ...base.face.eyes, ...oldEye };
  const mouth = { ...base.face.mouth, ...oldMouth };
  const legacyGazeX =
    oldEye.gazeX !== undefined
      ? oldEye.gazeX
      : oldEye.x !== undefined
        ? oldEye.x
        : oldEye.gaze !== undefined
          ? Number(oldEye.gaze) * (526 / (0.44 * 1.12))
          : 0;
  const legacyPupilSize =
    oldEye.pupilSize !== undefined
      ? oldEye.pupilSize
      : oldEye.pupil !== undefined
        ? oldEye.pupil
        : oldEye.irisScale !== undefined
          ? Number(oldEye.irisScale) * 52
          : 52;
  const schemaMajor = Number.parseInt(
    String(input.schemaVersion || "0").split(".")[0],
    10,
  );
  const storedLidWeight = Number(oldEye.lidWeight ?? 1);
  // Schema 2.x's untouched assembled-eye default (.48) softened the lash
  // wedge away from the AdjustableHead source. Promote that old untouched
  // default to the source's full-weight lash while preserving authored values.
  const migratedLidWeight =
    schemaMajor < 3 && Math.abs(storedLidWeight - 0.48) < 1e-6
      ? 1
      : storedLidWeight;
  const rawHeadWidth = Number(oldHead.width ?? SPEC.head.width);
  const rawHeadHeight = Number(oldHead.height ?? SPEC.head.height);
  const requestedJaw =
    oldHead.jawStyle === "standard"
      ? "neutral"
      : Object.hasOwn(HEAD_JAW_STYLES, oldHead.jawStyle)
        ? oldHead.jawStyle
        : "neutral";
  const profileGeometry = {
    ...HEAD_SHAPE_DEFAULTS,
    ...HEAD_JAW_STYLES[requestedJaw].geometry,
  };
  const oldGeometry =
    oldHead.geometry && typeof oldHead.geometry === "object"
      ? oldHead.geometry
      : {};
  const isUntouchedLegacyStandard =
    oldHead.jawStyle === "standard" &&
    Object.entries(LEGACY_HEAD_SHAPE_DEFAULTS).every(
      ([key, value]) =>
        oldGeometry[key] === undefined ||
        Math.abs(Number(oldGeometry[key]) - value) < 1e-6,
    );
  const isUntouchedPreviousBalanced =
    oldHead.jawStyle === "neutral" &&
    Object.entries(PREVIOUS_BALANCED_HEAD_SHAPE_DEFAULTS).every(
      ([key, value]) =>
        oldGeometry[key] === undefined ||
        Math.abs(Number(oldGeometry[key]) - value) < 1e-6,
    );
  const headGeometry = {
    ...profileGeometry,
    ...(isUntouchedLegacyStandard || isUntouchedPreviousBalanced
      ? {}
      : oldGeometry),
  };
  for (const group of HEAD_SHAPE_FIELDS) {
    for (const field of group.fields) {
      const value = Number(
        headGeometry[field.key] ?? HEAD_SHAPE_DEFAULTS[field.key],
      );
      headGeometry[field.key] = Math.max(
        field.min,
        Math.min(
          field.max,
          Number.isFinite(value) ? value : HEAD_SHAPE_DEFAULTS[field.key],
        ),
      );
    }
  }
  headGeometry.cheekboneHeight = Math.max(
    headGeometry.cheekboneHeight,
    headGeometry.craniumHeight + 0.04,
  );
  const oldView =
    legacyFace.view && typeof legacyFace.view === "object"
      ? legacyFace.view
      : {};
  const finiteClamp = (raw, fallback, min, max) => {
    const value = Number(raw ?? fallback);
    return Math.max(
      min,
      Math.min(max, Number.isFinite(value) ? value : fallback),
    );
  };
  const view = {
    yaw: finiteClamp(oldView.yaw, VIEW_DEFAULTS.yaw, -180, 180),
    pitch: finiteClamp(oldView.pitch, VIEW_DEFAULTS.pitch, -30, 30),
    roll: finiteClamp(oldView.roll, VIEW_DEFAULTS.roll, -25, 25),
  };
  const oldLayout =
    legacyFace.layout && typeof legacyFace.layout === "object"
      ? legacyFace.layout
      : {};
  const isUntouchedPreviousLayout = Object.entries(
    PREVIOUS_FACE_LAYOUT_DEFAULTS,
  ).every(
    ([key, value]) =>
      oldLayout[key] === undefined ||
      Math.abs(Number(oldLayout[key]) - value) < 1e-6,
  );
  const layout = {
    ...FACE_LAYOUT_DEFAULTS,
    ...(isUntouchedPreviousLayout ? {} : oldLayout),
  };
  for (const field of FACE_LAYOUT_FIELDS) {
    const value = Number(
      oldLayout[field.key] ?? FACE_LAYOUT_DEFAULTS[field.key],
    );
    layout[field.key] = Math.max(
      field.min,
      Math.min(
        field.max,
        Number.isFinite(value) ? value : FACE_LAYOUT_DEFAULTS[field.key],
      ),
    );
  }
  const safeHeadHeight = Number.isFinite(rawHeadHeight)
    ? Math.max(1.26, Math.min(1.71, rawHeadHeight))
    : SPEC.head.height;
  layout.eyeLine = Math.min(layout.eyeLine, safeHeadHeight - 0.32);
  const availableFaceLength = Math.max(
    0.24,
    safeHeadHeight - layout.eyeLine - 0.08,
  );
  layout.eyeToNose = Math.min(
    layout.eyeToNose,
    Math.max(0.12, availableFaceLength - 0.12),
  );
  layout.noseToMouth = Math.min(
    layout.noseToMouth,
    Math.max(0.12, availableFaceLength - layout.eyeToNose),
  );
  const face = {
    head: {
      width: Math.max(
        0.902,
        Math.min(
          1.298,
          Number.isFinite(rawHeadWidth) ? rawHeadWidth : SPEC.head.width,
        ),
      ),
      height: Math.max(
        1.26,
        Math.min(
          1.71,
          Number.isFinite(rawHeadHeight) ? rawHeadHeight : SPEC.head.height,
        ),
      ),
      jawStyle: oldHead.jawStyle === "custom" ? "custom" : requestedJaw,
      geometry: headGeometry,
    },
    view,
    layout,
    eyes: {
      presentation: Object.hasOwn(EYE_PRESENTATION_STYLES, eyes.presentation)
        ? eyes.presentation
        : "soft",
      width: Number(eyes.width ?? 1),
      height: Number(eyes.height ?? 1),
      spacing: Number(eyes.spacing ?? 1),
      opening: Math.max(
        0,
        Math.min(100, Number(eyes.opening ?? EYE_PRESETS[0].opening)),
      ),
      gazeX: Number(legacyGazeX),
      gazeY: Number(eyes.gazeY ?? eyes.y ?? 0),
      pupilSize: Math.max(10, Math.min(100, Number(legacyPupilSize))),
      lidWeight: Math.max(0.35, Math.min(1, migratedLidWeight)),
      tilt: finiteClamp(eyes.tilt, 0, -18, 18),
      curve: Number(eyes.curve || 0),
      irisColor: EYE_PALETTES.some((item) => item.color === eyes.irisColor)
        ? eyes.irisColor
        : EYE_PALETTES[0].color,
      expression:
        EYE_PRESETS.some((pose) => pose.id === eyes.expression) ||
        eyes.expression === "custom"
          ? eyes.expression
          : "neutral",
    },
    brows: {
      style: Object.hasOwn(BROW_STYLES, oldBrows.style)
        ? oldBrows.style
        : BROW_DEFAULTS.style,
      width: finiteClamp(oldBrows.width, BROW_DEFAULTS.width, 0.65, 1.35),
      thickness: finiteClamp(
        oldBrows.thickness,
        BROW_DEFAULTS.thickness,
        0.003,
        0.014,
      ),
      curve: finiteClamp(oldBrows.curve, BROW_DEFAULTS.curve, 0, 0.04),
      angle: finiteClamp(oldBrows.angle, BROW_DEFAULTS.angle, -12, 12),
      offsetY: finiteClamp(
        oldBrows.offsetY,
        BROW_DEFAULTS.offsetY,
        -0.06,
        0.06,
      ),
      opacity: finiteClamp(oldBrows.opacity, BROW_DEFAULTS.opacity, 0.2, 1),
    },
    nose: { ...base.face.nose, ...oldNose },
    mouth: {
      phoneme: oldMouth.phoneme || legacyMouth || mouth.phoneme || "AI",
      offsetY: Number(oldMouth.offsetY ?? 0),
      editor: migrateLegacyMouthEditor(
        oldMouth,
        oldMouth.phoneme || legacyMouth || mouth.phoneme || "AI",
      ),
      customShape: Array.isArray(mouth.customShape)
        ? legacyNormalizedMouthShape(mouth.customShape)
        : null,
      expression: MOUTH_EXPRESSIONS.some((pose) => pose.id === mouth.expression)
        ? mouth.expression
        : "neutral",
      bank: mouth.bank === "expressions" ? "expressions" : "phonemes",
    },
  };
  if (!MOUTH_SHAPES[face.mouth.phoneme]) face.mouth.phoneme = "REST";
  if (!MOUTH_EXPRESSIONS.some((pose) => pose.id === face.mouth.expression))
    face.mouth.expression = "neutral";
  if (!NOSE_STYLES[face.nose.style]) face.nose.style = "line";
  return {
    schemaVersion: SPEC.schemaVersion,
    id: input.id || base.id,
    name: input.name || base.name,
    body: normalizeBody(input.body),
    pose: normalizePose(input.pose),
    rig: normalizeRig(input.rig),
    presentation: normalizePresentation(input.presentation),
    face,
    createdAt: input.createdAt || base.createdAt,
    updatedAt: input.updatedAt || base.updatedAt,
  };
}

// Build one side of the head as a shape-preserving cubic Hermite spline.
// The PCHIP-style tangents preserve authored stations without overshooting them;
// the mirrored side shares the same tangent directions for a continuous crown.
function contourEndpointSlope(h0, h1, d0, d1) {
  let slope = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
  if (Math.sign(slope) !== Math.sign(d0)) return 0;
  if (Math.sign(d0) !== Math.sign(d1) && Math.abs(slope) > 3 * Math.abs(d0)) {
    slope = 3 * d0;
  }
  return slope;
}

function contourSlopes(points) {
  const intervals = [];
  const secants = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const dy = points[i + 1].y - points[i].y;
    if (!(dy > 0))
      throw new Error(
        "Head contour stations must have increasing Y coordinates.",
      );
    intervals.push(dy);
    secants.push((points[i + 1].x - points[i].x) / dy);
  }
  if (points.length === 2) return [secants[0], secants[0]];

  const slopes = new Array(points.length);
  slopes[0] = contourEndpointSlope(
    intervals[0],
    intervals[1],
    secants[0],
    secants[1],
  );
  for (let i = 1; i < points.length - 1; i += 1) {
    const previous = secants[i - 1];
    const next = secants[i];
    if (
      previous === 0 ||
      next === 0 ||
      Math.sign(previous) !== Math.sign(next)
    ) {
      slopes[i] = 0;
      continue;
    }
    const hPrevious = intervals[i - 1];
    const hNext = intervals[i];
    const weightPrevious = 2 * hNext + hPrevious;
    const weightNext = hNext + 2 * hPrevious;
    slopes[i] =
      (weightPrevious + weightNext) /
      (weightPrevious / previous + weightNext / next);
  }
  const last = points.length - 1;
  slopes[last] = contourEndpointSlope(
    intervals[last - 1],
    intervals[last - 2],
    secants[last - 1],
    secants[last - 2],
  );
  return slopes;
}

function contourHermiteSegments(points, slopes) {
  return points.slice(0, -1).map((point, index) => {
    const next = points[index + 1];
    const dy = next.y - point.y;
    return {
      p0: { x: point.x, y: point.y },
      p1: { x: point.x + (slopes[index] * dy) / 3, y: point.y + dy / 3 },
      p2: { x: next.x - (slopes[index + 1] * dy) / 3, y: next.y - dy / 3 },
      p3: { x: next.x, y: next.y },
    };
  });
}

function mirrorReverseContourSegment(segment) {
  return {
    p0: { x: -segment.p3.x, y: segment.p3.y },
    p1: { x: -segment.p2.x, y: segment.p2.y },
    p2: { x: -segment.p1.x, y: segment.p1.y },
    p3: { x: -segment.p0.x, y: segment.p0.y },
  };
}

/**
 * Derive a smooth, symmetric front-view head contour in canonical face units.
 * The result is geometry-only: renderers decide how to serialize the Bezier
 * segments. Ear visibility and facial feature artwork remain separate layers.
 */
export function deriveHeadContour(input = HEAD_SHAPE_DEFAULTS) {
  const clamp = (value, min, max, fallback) => {
    const number = Number(value);
    return Math.max(
      min,
      Math.min(max, Number.isFinite(number) ? number : fallback),
    );
  };
  const shape = { ...HEAD_SHAPE_DEFAULTS, ...(input || {}) };
  const craniumWidth = clamp(
    shape.craniumWidth,
    0.88,
    1.06,
    HEAD_SHAPE_DEFAULTS.craniumWidth,
  );
  const craniumHeight = clamp(
    shape.craniumHeight,
    0.36,
    0.58,
    HEAD_SHAPE_DEFAULTS.craniumHeight,
  );
  const foreheadWidth = clamp(
    shape.foreheadWidth,
    0.8,
    1.02,
    HEAD_SHAPE_DEFAULTS.foreheadWidth,
  );
  const templeWidth = clamp(
    shape.templeWidth,
    0.72,
    0.98,
    HEAD_SHAPE_DEFAULTS.templeWidth,
  );
  const cheekboneWidth = clamp(
    shape.cheekboneWidth,
    0.82,
    1.04,
    HEAD_SHAPE_DEFAULTS.cheekboneWidth,
  );
  const cheekboneHeight = clamp(
    shape.cheekboneHeight,
    0.7,
    0.9,
    HEAD_SHAPE_DEFAULTS.cheekboneHeight,
  );
  const jawWidth = clamp(
    shape.jawWidth,
    0.6,
    0.9,
    HEAD_SHAPE_DEFAULTS.jawWidth,
  );
  const jawTaper = clamp(
    shape.jawTaper,
    0.2,
    0.85,
    HEAD_SHAPE_DEFAULTS.jawTaper,
  );
  const chinWidth = clamp(
    shape.chinWidth,
    0.2,
    0.44,
    HEAD_SHAPE_DEFAULTS.chinWidth,
  );
  const chinRoundness = clamp(
    shape.chinRoundness,
    0.1,
    0.9,
    HEAD_SHAPE_DEFAULTS.chinRoundness,
  );

  // Directly adapt AdjustableHead/src/App.tsx construction rings. The source
  // instrument uses 248 vertical units for a 1.50 u head, so X and Y share
  // the same scale and the reference's 1.10 × 1.50 u proportions are retained.
  const sourceUnit = 248 / 1.5;
  const sourceTop = 31;
  const unit = 1 / sourceUnit;
  const y = (sourceY) => (sourceY - sourceTop) * unit;
  const jaw = 10 + ((jawWidth - 0.6) / 0.3) * 80;
  const jawStation = 49 + jaw * 0.22;
  const chinStation =
    (17 + jaw * 0.11) *
    (chinWidth / 0.32) *
    (0.82 + jawTaper * 0.35) *
    (0.9 + chinRoundness * 0.15);
  // Region-height controls deform the same source rings rather than creating
  // a second outline model. The defaults are calibrated to the original
  // AdjustableHead ring positions (temple 0.75u, cheek 0.996u, jaw 1.165u).
  const templeY = clamp(0.75 + (craniumHeight - 0.49) * 0.9, 0.63, 0.84);
  const cheekY = clamp(
    0.996 + (cheekboneHeight - 0.78) * 0.5,
    templeY + 0.08,
    1.06,
  );
  const jawY = clamp(
    1.165 + (cheekboneHeight - 0.78) * 0.4,
    cheekY + 0.09,
    1.28,
  );

  const rings = [
    { name: "crown", y: y(31), width: 0, depth: 0, center: -12 * unit },
    {
      name: "cranial-cap",
      y: y(55),
      width: 57 * (craniumWidth / 0.97) * unit,
      depth: 57 * unit,
      center: -13 * unit,
    },
    {
      name: "forehead",
      y: y(103),
      width: 0.55 * sourceUnit * (foreheadWidth / 0.94) * unit,
      depth: 85 * unit,
      center: -11 * unit,
    },
    {
      name: "temple",
      y: templeY,
      width: 87 * (templeWidth / 0.9) * unit,
      depth: 83 * unit,
      center: -6 * unit,
    },
    {
      name: "cheekbone",
      y: cheekY,
      width: 78 * (cheekboneWidth / 0.91) * unit,
      depth: 71 * unit,
      center: 1 * unit,
    },
    {
      name: "jaw-angle",
      y: jawY,
      width: jawStation * unit,
      depth: 48 * unit,
      center: 15 * unit,
    },
    {
      name: "chin-shoulder",
      y: y(263 - (chinRoundness - 0.68) * 5),
      width: chinStation * unit,
      depth: 20 * unit,
      center: 42 * unit,
    },
    { name: "chin-bottom", y: y(279), width: 0, depth: 0, center: 51 * unit },
  ].map((ring) => ({
    ...ring,
    x: ring.width,
  }));

  const edgePoints = [
    { x: rings[0].center * 0, y: rings[0].y },
    ...rings.slice(1, -1).map((ring) => ({ x: ring.width, y: ring.y })),
    { x: 0, y: rings[rings.length - 1].y },
    ...rings
      .slice(1, -1)
      .reverse()
      .map((ring) => ({ x: -ring.width, y: ring.y })),
  ];
  const count = edgePoints.length;
  const segments = edgePoints.map((point, index) => {
    const previous = edgePoints[(index - 1 + count) % count];
    const next = edgePoints[(index + 1) % count];
    const after = edgePoints[(index + 2) % count];
    return {
      p0: { ...point },
      p1: {
        x: point.x + (next.x - previous.x) / 6,
        y: point.y + (next.y - previous.y) / 6,
      },
      p2: {
        x: next.x - (after.x - point.x) / 6,
        y: next.y - (after.y - point.y) / 6,
      },
      p3: { ...next },
    };
  });

  const makeChannelSegments = (field) => {
    const values = rings.map((ring) => ({ x: ring[field], y: ring.y }));
    return values.slice(0, -1).map((point, index) => {
      const previous = values[Math.max(0, index - 1)];
      const next = values[index + 1];
      const after = values[Math.min(values.length - 1, index + 2)];
      return {
        p0: { ...point },
        p1: {
          x: point.x + (next.x - previous.x) / 6,
          y: point.y + (next.y - previous.y) / 6,
        },
        p2: {
          x: next.x - (after.x - point.x) / 6,
          y: next.y - (after.y - point.y) / 6,
        },
        p3: { ...next },
      };
    });
  };

  return {
    stations: rings.map(({ name, width, y }) => ({ name, x: width, y })),
    rings,
    segments,
    rightSegments: segments.slice(0, rings.length - 1),
    depthSegments: makeChannelSegments("depth"),
    centerSegments: makeChannelSegments("center"),
    chinBottomY: rings[rings.length - 1].y,
    jawControl: jaw,
    model: "adjustable-head-catmull-rom-rings",
  };
}
export function deriveFace(face = DEFAULT.face, options = {}) {
  const headDefinition = face.head || DEFAULT.face.head;
  const eyes = face.eyes || DEFAULT.face.eyes;
  const nose = face.nose || DEFAULT.face.nose;
  const mouth = face.mouth || DEFAULT.face.mouth;
  const layoutDefinition = { ...FACE_LAYOUT_DEFAULTS, ...(face.layout || {}) };
  const headWidthValue = Number(headDefinition.width ?? SPEC.head.width);
  const headHeightValue = Number(headDefinition.height ?? SPEC.head.height);
  const headWidth = Math.max(
    0.902,
    Math.min(
      1.298,
      Number.isFinite(headWidthValue) ? headWidthValue : SPEC.head.width,
    ),
  );
  const headHeight = Math.max(
    1.26,
    Math.min(
      1.71,
      Number.isFinite(headHeightValue) ? headHeightValue : SPEC.head.height,
    ),
  );
  const headScaleX = headWidth / SPEC.head.width;
  const headScaleY = headHeight / SPEC.head.height;
  const geometry = {
    ...HEAD_SHAPE_DEFAULTS,
    ...(headDefinition.geometry || {}),
  };
  const jawStyle = HEAD_JAW_STYLES[headDefinition.jawStyle]
    ? headDefinition.jawStyle
    : "custom";
  const eyeLine = Number(layoutDefinition.eyeLine);
  const browLine = eyeLine + Number(layoutDefinition.browOffset);
  const noseLine = eyeLine + Number(layoutDefinition.eyeToNose);
  const mouthLine = noseLine + Number(layoutDefinition.noseToMouth);
  const eyePresentation =
    EYE_PRESENTATION_STYLES[eyes.presentation] || EYE_PRESENTATION_STYLES.soft;
  const browDefinition = face.brows || BROW_DEFAULTS;
  const eyeWidth =
    SPEC.face.eye.width * Number(eyes.width || 1) * eyePresentation.width;
  const eyeHeight =
    SPEC.face.eye.height * Number(eyes.height || 1) * eyePresentation.height;
  const eyeCenterX =
    Number(layoutDefinition.eyeSpan) *
    0.5 *
    Number(eyes.spacing || 1) *
    headScaleX;
  const mouthPose = findMouthPose(mouth);
  const sourceShape =
    Array.isArray(mouth.customShape) && mouth.customShape.length === 8
      ? mouth.customShape
      : makeMouthShape(mouthPose, mouth.editor || MOUTH_DEFAULT_CONTROLS);
  const unitScale = SPEC.face.mouth.width / 176;
  const mouthWidth = sourceShape[0] * unitScale;
  const mouthHeight = sourceShape[1] * unitScale;
  const result = {
    unit: "u",
    head: {
      width: headWidth,
      height: headHeight,
      jawStyle,
      geometry,
      scaleX: headScaleX,
      scaleY: headScaleY,
    },
    view: {
      yaw: Number(face.view?.yaw ?? VIEW_DEFAULTS.yaw),
      pitch: Number(face.view?.pitch ?? VIEW_DEFAULTS.pitch),
      roll: Number(face.view?.roll ?? VIEW_DEFAULTS.roll),
      ...(options.rollPivotY !== undefined
        ? { rollPivotY: Number(options.rollPivotY) }
        : {}),
    },
    layout: {
      browLine: browLine * headScaleY,
      eyeLine: eyeLine * headScaleY,
      eyeSpan: Number(layoutDefinition.eyeSpan) * headScaleX,
      noseLine: noseLine * headScaleY,
      mouthLine: mouthLine * headScaleY,
      browOffset: Number(layoutDefinition.browOffset),
      eyeToNose: Number(layoutDefinition.eyeToNose),
      noseToMouth: Number(layoutDefinition.noseToMouth),
    },
    eyes: {
      width: eyeWidth,
      height: eyeHeight,
      centers: [
        { x: -eyeCenterX, y: eyeLine * headScaleY },
        { x: eyeCenterX, y: eyeLine * headScaleY },
      ],
      presentation: eyes.presentation || "soft",
      opening: options.eyeOpening ?? Number(eyes.opening ?? 72),
      x: options.eyeX ?? Number(eyes.gazeX ?? 0),
      y: options.eyeY ?? Number(eyes.gazeY ?? 0),
      pupil: Number(eyes.pupilSize ?? 52),
      lidWeight: Number(eyes.lidWeight ?? 0.48),
      tilt: Number(eyes.tilt || 0) + Number(eyePresentation.tilt || 0),
      curve: Number(eyes.curve || 0),
      color: eyes.irisColor || EYE_PALETTES[0].color,
    },
    brows: {
      style: BROW_STYLES[browDefinition.style] ? browDefinition.style : "soft",
      centers: [
        {
          x: -eyeCenterX,
          y: browLine * headScaleY + Number(browDefinition.offsetY || 0),
        },
        {
          x: eyeCenterX,
          y: browLine * headScaleY + Number(browDefinition.offsetY || 0),
        },
      ],
      width: eyeWidth * Number(browDefinition.width ?? BROW_DEFAULTS.width),
      thickness: Number(browDefinition.thickness ?? BROW_DEFAULTS.thickness),
      curve: Number(browDefinition.curve ?? BROW_DEFAULTS.curve),
      angle: Number(browDefinition.angle ?? BROW_DEFAULTS.angle),
      opacity: Number(browDefinition.opacity ?? BROW_DEFAULTS.opacity),
    },
    nose: {
      style: nose.style,
      centerX: Number(nose.offsetX || 0),
      centerY: noseLine * headScaleY,
      length: SPEC.face.nose.length * Number(nose.scale || 1),
      width: SPEC.face.nose.width * Number(nose.scale || 1),
    },
    mouth: {
      phoneme: mouth.bank === "expressions" ? "EXPRESSION" : mouth.phoneme,
      mode:
        mouth.bank === "expressions"
          ? "expression"
          : MOUTH_SHAPES[mouth.phoneme]?.mode || "open",
      centerX: 0,
      centerY: mouthLine * headScaleY + Number(mouth.offsetY || 0),
      width: mouthWidth,
      height: mouthHeight,
      shape: sourceShape,
      unitScale,
    },
  };
  const layoutOrderValid =
    browLine < eyeLine &&
    eyeLine < noseLine &&
    noseLine < mouthLine &&
    mouthLine < headHeight;
  result.validation = {
    eyesSymmetric:
      Math.abs(result.eyes.centers[0].x + result.eyes.centers[1].x) < 1e-9 &&
      Math.abs(result.eyes.centers[0].y - result.eyes.centers[1].y) < 1e-9,
    featuresInsideGuide:
      Math.abs(result.eyes.centers[1].x) + result.eyes.width / 2 <
      result.head.width / 2,
    mouthInsideGuide:
      result.mouth.centerY + result.mouth.height / 2 <= result.head.height &&
      result.mouth.centerY - result.mouth.height / 2 >= 0,
    layoutOrderValid,
    faceFitsHead:
      Math.abs(result.eyes.centers[1].x) + result.eyes.width / 2 <
        result.head.width / 2 && result.mouth.centerY < result.head.height,
  };
  return result;
}
