// ELI LAB geometric face-element standard. All measurements use normalized face units (u).
export const SPEC = Object.freeze({
  version: "0.6.0",
  schemaVersion: "2.1.0",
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
  standard: { label: "A / Standard", taper: .72, lidAngle: 0, upper: .12, lower: .04 },
  narrow: { label: "B / Narrow", taper: .82, lidAngle: 0, upper: .075, lower: .025 },
  round: { label: "C / Open", taper: 1, lidAngle: 0, upper: .16, lower: .075 },
  angular: { label: "D / Slanted", taper: .68, lidAngle: -5, upper: .105, lower: .025 }
};

export const EYE_PRESETS = [
  { id:"neutral", label:"Neutral", opening:72, x:0, y:0, pupil:52, tilt:0, curve:0 },
  { id:"tired", label:"Tired", opening:28, x:0, y:22, pupil:45, tilt:0, curve:-8 },
  { id:"relaxed", label:"Relaxed", opening:49, x:0, y:3, pupil:44, tilt:0, curve:-2 },
  { id:"focused", label:"Focused", opening:67, x:29, y:8, pupil:49, tilt:-4, curve:0 },
  { id:"surprised", label:"Surprised", opening:100, x:0, y:36, pupil:34, tilt:0, curve:10 },
  { id:"smile", label:"Smile", opening:47, x:0, y:33, pupil:29, tilt:0, curve:14 },
  { id:"doubt", label:"Doubt", opening:56, x:-34, y:6, pupil:52, tilt:-4, curve:2 },
  { id:"thinking", label:"Thinking", opening:57, x:33, y:-18, pupil:61, tilt:2, curve:3 },
  { id:"down", label:"Down", opening:30, x:0, y:34, pupil:48, tilt:0, curve:-11 },
  { id:"closed", label:"Closed", opening:0, x:0, y:0, pupil:52, tilt:0, curve:0 }
];

export const EYE_PALETTES = [
  {name:"Graphite",color:"#a19895"},
  {name:"Sand",color:"#ad8c69"},
  {name:"Sage",color:"#829680"},
  {name:"Slate",color:"#8194a8"},
  {name:"Rose",color:"#ad7875"}
];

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

export const MOUTH_EXPRESSIONS = [
  {id:"neutral",label:"Neutral",detail:"Level lip line",shape:[116,5,1,0,0,0,0,0]},
  {id:"slight",label:"Slight open",detail:"Small opening with insert",shape:[95,13,.48,4,0,7,.7,0]},
  {id:"speaking",label:"Speaking",detail:"Open, curved silhouette",shape:[124,24,.57,4,0,13,1,0]},
  {id:"laugh",label:"Laugh",detail:"Deep trapezoid",shape:[135,60,.53,1,0,0,0,0]},
  {id:"smile",label:"Soft smile",detail:"Upturned corners",shape:[130,2,.97,0,18,26,0,0]},
  {id:"tired",label:"Tired",detail:"Downturned corners",shape:[118,2,.97,0,-17,-11,0,0]},
  {id:"surprised",label:"Surprised",detail:"Tall round opening",shape:[74,56,1,28,0,0,.87,0]},
  {id:"murmur",label:"Murmur",detail:"Narrow oval opening",shape:[67,17,1,8,0,0,.94,0]},
  {id:"doubt",label:"Doubt",detail:"Asymmetric lip line",shape:[114,5,1,0,0,0,0,-14]},
  {id:"closed",label:"Closed",detail:"Short closed line",shape:[70,5,1,0,0,0,0,0]}
];

export const MOUTH_DEFAULT_CONTROLS = {width:100,opening:50,cornerRadius:0,curve:0};
export const MOUTH_CONTROL_RANGES = {
  width:{min:55,max:145,default:100,unit:"%"},
  opening:{min:0,max:100,default:50,unit:"%"},
  cornerRadius:{min:0,max:30,default:0,unit:"u/100"},
  curve:{min:-35,max:35,default:0,unit:"%"}
};

export const DEFAULT = {
  schemaVersion: SPEC.schemaVersion,
  id: "eli-face-" + Date.now().toString(36),
  name: "Untitled face",
  face: {
    eyes: { style: "standard", lid: "soft", iris: "solid", width: 1, height: 1, spacing: 1, irisScale: 1, gaze: 0,
      opening:72, gazeX:0, gazeY:0, pupilSize:52, tilt:0, curve:0, irisColor:"#a19895", expression:"neutral", autoBlink:false },
    nose: { style: "line", scale: 1, offsetX: 0 },
    mouth: { phoneme: "REST", width: 1, opening: 1, offsetY: 0,
      expression:"neutral", customShape:null, editor:{...MOUTH_DEFAULT_CONTROLS}, bank:"phonemes" }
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
  const eyes={...base.face.eyes,...oldEye};
  const mouth={...base.face.mouth,...oldMouth};
  const face = {
    eyes: {
      ...eyes,
      style: eyes.style || oldStyle,
      lid: eyes.lid || legacyFace.eyelid || base.face.eyes.lid,
      iris: eyes.iris || legacyFace.iris || base.face.eyes.iris,
      expression: eyes.expression || "neutral",
      irisColor: eyes.irisColor || EYE_PALETTES[0].color
    },
    nose: { ...base.face.nose, ...oldNose },
    mouth: {
      ...mouth,
      phoneme: mouth.phoneme || legacyMouth || base.face.mouth.phoneme,
      editor:{...MOUTH_DEFAULT_CONTROLS,...(mouth.editor||{})},
      customShape: Array.isArray(mouth.customShape)?mouth.customShape:null,
      expression:mouth.expression||"neutral",
      bank:mouth.bank||"phonemes"
    }
  };
  if (!MOUTH_SHAPES[face.mouth.phoneme]) face.mouth.phoneme = "REST";
  if (!EYE_STYLES[face.eyes.style]) face.eyes.style = "standard";
  if (!NOSE_STYLES[face.nose.style]) face.nose.style = "line";
  if (!EYE_PALETTES.some(item=>item.color===face.eyes.irisColor)) face.eyes.irisColor=EYE_PALETTES[0].color;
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
  const mouthHeight = Math.min(SPEC.face.mouth.maxHeight, mouthShape.height * Number(mouth.opening || 1));
  const customMouth = Array.isArray(mouth.customShape) && mouth.customShape.length === 8 ? mouth.customShape : null;
  const finalMouthWidth = customMouth ? customMouth[0] : mouthWidth;
  const finalMouthHeight = customMouth ? customMouth[1] : mouthHeight;
  const result = {
    unit: "u",
    head: { ...SPEC.head },
    eyes: {
      style: eyes.style,
      lid: eyes.lid,
      iris: eyes.iris,
      width: eyeWidth,
      height: eyeHeight,
      centers: [{ x: -eyeCenterX, y: eyeY }, { x: eyeCenterX, y: eyeY }],
      corner: eyeStyle.taper,
      upper: eyeStyle.upper,
      lower: eyeStyle.lower,
      opening:Number(eyes.opening??72),
      pupil:Number(eyes.pupilSize??52),
      pupilWidth:.078*Number(eyes.pupilSize??52)/52,
      pupilHeight:.112*Number(eyes.pupilSize??52)/52,
      irisColor:eyes.irisColor||EYE_PALETTES[0].color,
      gazeX:.145*Number(eyes.gazeX??0)/100,
      gazeY:.088*Number(eyes.gazeY??0)/100,
      tilt:Number(eyes.tilt||0),
      curve:Number(eyes.curve||0)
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
      width: finalMouthWidth,
      height: finalMouthHeight,
      curve: mouthShape.curve,
      expression:mouth.expression||"neutral",
      shape:mouth.customShape||null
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

export function makeMouthShape(pose, controls=MOUTH_DEFAULT_CONTROLS) {
  const [baseWidth,baseHeight,taper,radius,upper,lower,insert,tilt]=pose.shape;
  const pixelsToUnits=SPEC.face.mouth.width/176;
  const height=Math.max(1.5,baseHeight+(controls.opening-50)*1.1);
  return [
    baseWidth*controls.width/100*pixelsToUnits,
    Math.min(SPEC.face.mouth.maxHeight,height*pixelsToUnits),
    taper,
    (radius+controls.cornerRadius)*pixelsToUnits,
    (upper+controls.curve)*pixelsToUnits,
    (lower+controls.curve)*pixelsToUnits,
    insert,
    tilt
  ];
}
