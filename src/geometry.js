// ELI LAB geometric face-element standard. All measurements use normalized face units (u).
export const SPEC = Object.freeze({
  version: "0.5.0",
  schemaVersion: "2.0.0",
  unit: "u",
  canvas: { x: -0.85, y: -0.15, width: 1.70, height: 1.85 },
  head: { width: 1.10, height: 1.50 },
  face: {
    eye: { width: 0.44, height: 0.16, centerX: 0.235, centerY: 0.76, gap: 0.08 },
    nose: { centerY: 1.02, length: 0.24, width: 0.10 },
    mouth: { centerY: 1.24, width: 0.34, maxHeight: 0.22 }
  },
  grid: 0.025
});

export const EYE_STYLES = {
  standard: { label: "A / Standard", corner: 0.045, upper: 0.12, lower: 0.04 },
  narrow: { label: "B / Narrow", corner: 0.025, upper: 0.075, lower: 0.025 },
  round: { label: "C / Open", corner: 0.055, upper: 0.16, lower: 0.075 },
  angular: { label: "D / Angular", corner: 0.025, upper: 0.105, lower: 0.025 }
};

export const NOSE_STYLES = {
  line: { label: "A / Line" },
  angular: { label: "B / Angular plane" },
  soft: { label: "C / Soft" },
  point: { label: "D / Minimal point" }
};

export const MOUTH_SHAPES = {
  AI: { label: "A / I", mode: "open", width: 1.00, height: 0.15, curve: 0.04 },
  E: { label: "E", mode: "open", width: 0.94, height: 0.10, curve: 0.025 },
  O: { label: "O", mode: "round", width: 0.55, height: 0.16, curve: 0.10 },
  U: { label: "U", mode: "round", width: 0.43, height: 0.14, curve: 0.07 },
  CGKNRSTYZ: { label: "C G K N R S T Y Z", mode: "teeth", width: 0.92, height: 0.07, curve: 0.018 },
  FV: { label: "F / V", mode: "teeth", width: 0.78, height: 0.085, curve: 0.012 },
  L: { label: "L", mode: "tongue", width: 0.88, height: 0.15, curve: 0.06 },
  MBP: { label: "M / B / P", mode: "closed", width: 0.82, height: 0.018, curve: 0 },
  WQ: { label: "W / Q", mode: "round", width: 0.57, height: 0.12, curve: 0.05 },
  REST: { label: "Rest", mode: "rest", width: 0.68, height: 0.025, curve: 0.015 }
};

export const DEFAULT = {
  schemaVersion: SPEC.schemaVersion,
  id: "eli-face-" + Date.now().toString(36),
  name: "Untitled face",
  face: {
    eyes: { style: "standard", lid: "soft", iris: "solid", width: 1, height: 1, spacing: 1, irisScale: 1, gaze: 0 },
    nose: { style: "line", scale: 1, offsetX: 0 },
    mouth: { phoneme: "REST", width: 1, opening: 1, offsetY: 0 }
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

export const clone = value => JSON.parse(JSON.stringify(value || DEFAULT));

export function normalize(input = {}) {
  const base = clone(DEFAULT);
  const legacyFace = input.face || {};
  const oldEye = legacyFace.eyes && typeof legacyFace.eyes === "object" ? legacyFace.eyes : {};
  const oldMouth = legacyFace.mouth && typeof legacyFace.mouth === "object" ? legacyFace.mouth : {};
  const legacyMouth = typeof legacyFace.mouth === "string" ? legacyFace.mouth : "REST";
  const oldStyle = legacyFace.eyeStyle === "standard" || legacyFace.eyeStyle === "A" ? "standard" : (legacyFace.eyeStyle || "standard");
  const oldNose = legacyFace.nose && typeof legacyFace.nose === "object" ? legacyFace.nose : {};
  const face = {
    eyes: {
      ...base.face.eyes,
      ...oldEye,
      style: oldEye.style || oldStyle,
      lid: oldEye.lid || legacyFace.eyelid || base.face.eyes.lid,
      iris: oldEye.iris || legacyFace.iris || base.face.eyes.iris
    },
    nose: { ...base.face.nose, ...oldNose },
    mouth: {
      ...base.face.mouth,
      ...oldMouth,
      phoneme: oldMouth.phoneme || legacyMouth || base.face.mouth.phoneme
    }
  };
  if (!MOUTH_SHAPES[face.mouth.phoneme]) face.mouth.phoneme = "REST";
  if (!EYE_STYLES[face.eyes.style]) face.eyes.style = "standard";
  if (!NOSE_STYLES[face.nose.style]) face.nose.style = "line";
  return {
    schemaVersion: SPEC.schemaVersion,
    id: input.id || base.id,
    name: input.name || base.name,
    face,
    createdAt: input.createdAt || base.createdAt,
    updatedAt: input.updatedAt || base.updatedAt
  };
}

export function deriveFace(face = DEFAULT.face) {
  const eyes = face.eyes || DEFAULT.face.eyes;
  const nose = face.nose || DEFAULT.face.nose;
  const mouth = face.mouth || DEFAULT.face.mouth;
  const eyeStyle = EYE_STYLES[eyes.style] || EYE_STYLES.standard;
  const mouthShape = MOUTH_SHAPES[mouth.phoneme] || MOUTH_SHAPES.REST;
  const eyeWidth = SPEC.face.eye.width * Number(eyes.width || 1);
  const eyeHeight = SPEC.face.eye.height * Number(eyes.height || 1);
  const eyeGap = SPEC.face.eye.gap * Number(eyes.spacing || 1);
  const eyeCenterX = (SPEC.face.eye.centerX + eyeGap * 0.5);
  const eyeY = SPEC.face.eye.centerY;
  const mouthWidth = SPEC.face.mouth.width * mouthShape.width * Number(mouth.width || 1);
  const mouthHeight = mouthShape.height * Number(mouth.opening || 1);
  const result = {
    unit: "u",
    head: { ...SPEC.head },
    eyes: {
      style: eyes.style,
      lid: eyes.lid,
      iris: eyes.iris,
      width: eyeWidth,
      height: eyeHeight,
      centerY: eyeY,
      centers: [{ x: -eyeCenterX, y: eyeY }, { x: eyeCenterX, y: eyeY }],
      corner: eyeStyle.corner,
      upper: eyeStyle.upper,
      lower: eyeStyle.lower,
      irisWidth: 0.16 * Number(eyes.irisScale || 1),
      irisHeight: 0.16 * Number(eyes.irisScale || 1),
      gaze: Number(eyes.gaze || 0)
    },
    nose: {
      style: nose.style,
      centerX: Number(nose.offsetX || 0),
      centerY: SPEC.face.nose.centerY,
      length: SPEC.face.nose.length * Number(nose.scale || 1),
      width: SPEC.face.nose.width * Number(nose.scale || 1)
    },
    mouth: {
      phoneme: mouth.phoneme,
      mode: mouthShape.mode,
      centerX: 0,
      centerY: SPEC.face.mouth.centerY + Number(mouth.offsetY || 0),
      width: mouthWidth,
      height: mouthHeight,
      curve: mouthShape.curve
    }
  };
  result.validation = {
    eyesSymmetric: Math.abs(result.eyes.centers[0].x + result.eyes.centers[1].x) < 1e-9 &&
      Math.abs(result.eyes.centers[0].y - result.eyes.centers[1].y) < 1e-9,
    featuresInsideGuide: Math.abs(result.eyes.centers[1].x) + result.eyes.width / 2 < result.head.width / 2,
    mouthInsideGuide: result.mouth.centerY + result.mouth.height <= result.head.height && result.mouth.centerY >= 0
  };
  return result;
}
