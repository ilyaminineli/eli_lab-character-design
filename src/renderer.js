import { SPEC, deriveFace } from "./geometry.js";

const NS = "http://www.w3.org/2000/svg";
const C = {
  ink: "#252423",
  inkSoft: "#4a4642",
  skin: "#e9e0d7",
  skinShade: "#d8ccc1",
  detail: "#8d8178",
  guide: "#c7bdb3"
};

const E = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  parent?.appendChild(node);
  return node;
};
const G = (name, parent, attrs = {}) => E("g", { id: name, "data-layer": name, ...attrs }, parent);
const P = (d, attrs, parent) => E("path", { d, ...attrs }, parent);
const N = value => Number(value).toFixed(4);
let componentId = 0;

function drawGuide(parent) {
  const guide = G("head-placement-guide", parent, { opacity: ".92" });
  P("M 0 0.025 C .35 -.025 .55 .20 .55 .57 L .525 .91 Q .505 1.18 .31 1.38 Q .15 1.50 0 1.50 Q -.15 1.50 -.31 1.38 Q -.505 1.18 -.525 .91 L -.55 .57 C -.55 .20 -.35 -.025 0 .025 Z", {
    fill: C.skin,
    "fill-opacity": ".40",
    stroke: C.guide,
    "stroke-width": ".014",
    "stroke-linejoin": "round"
  }, guide);
  E("ellipse", { cx: "-.55", cy: ".83", rx: ".055", ry: ".11", fill: C.skinShade, "fill-opacity": ".28", stroke: C.guide, "stroke-width": ".012" }, guide);
  E("ellipse", { cx: ".55", cy: ".83", rx: ".055", ry: ".11", fill: C.skinShade, "fill-opacity": ".28", stroke: C.guide, "stroke-width": ".012" }, guide);
  P("M -.16 1.50 Q 0 1.53 .16 1.50", { fill: "none", stroke: C.guide, "stroke-width": ".012" }, guide);
}

function drawEyeComponent(parent, eye, options = {}) {
  const {
    thumbnail = false,
    transform = "",
    elementId = "eye-component"
  } = options;
  const clip = "eli-eye-clip-" + (++componentId);
  const tone = "eli-eye-tone-" + componentId;
  const lidTone = "eli-eye-lid-tone-" + componentId;

  // Keep this geometry aligned with AdjustableEye/src/App.tsx.
  const amount = Math.max(0, Math.min(100, eye.opening)) / 72;
  const open = Math.min(1, amount * 5);
  const lift = (amount - 1) * 46;
  const top = 211 - lift;
  const bottom = 211 + 136 * amount - lift;
  const inset = 56 * open;
  const upperWidth = 92 * open;
  const arch = eye.curve * open;
  const aperture = \`M 280 \${top} Q 512 \${top - 7 * open - arch} 744 \${top} L \${744 - inset} \${bottom} Q 512 \${bottom - 2 * open} \${280 + inset} \${bottom} Z\`;
  const lid = \`M \${280 - upperWidth - 31} \${top + 8 * open} L \${280 - 31 * open} \${top - 39 * open} Q 512 \${top - 39 * open - arch} \${744 + 31 * open} \${top - 39 * open} L \${744 + upperWidth + 31} \${top + 8 * open} Q 512 \${top - 16 * open - arch} \${280 - upperWidth - 31} \${top + 8 * open} Z\`;
  const pupilWidth = 78 * (eye.pupil / 52);
  const pupilHeight = 112 * (eye.pupil / 52);
  const pupilTop = amount < .65 ? top - 31 : 176;
  const lidBase = thumbnail ? "#302a28" : "#2e2928";

  const artwork = G(elementId, parent, {
    transform,
    "data-element": elementId
  });
  const defs = E("defs", {}, artwork);
  const clipPath = E("clipPath", { id: clip }, defs);
  P(aperture, {}, clipPath);
  const toneGradient = E("linearGradient", { id: tone, x2: ".85", y2: "1" }, defs);
  E("stop", { "stop-color": "#fff", "stop-opacity": ".11" }, toneGradient);
  E("stop", { offset: ".52", "stop-color": "#fff", "stop-opacity": "0" }, toneGradient);
  E("stop", { offset: "1", "stop-color": "#1f1614", "stop-opacity": ".16" }, toneGradient);
  const lidGradient = E("linearGradient", { id: lidTone, x2: "0", y2: "1" }, defs);
  E("stop", { "stop-color": thumbnail ? "#302a28" : "#322d2c" }, lidGradient);
  E("stop", { offset: "1", "stop-color": lidBase }, lidGradient);

  const rotated = G("eye-rotation", artwork, {
    transform: \`rotate(\${eye.tilt * open} 512 255)\`
  });

  if (amount > 0) {
    P(aperture, { fill: "#ded8d7" }, rotated);
    const clipped = G("eye-interior", rotated, { "clip-path": \`url(#\${clip})\` });
    const pupilGroup = G("eye-pupil", clipped, {
      transform: \`translate(\${eye.x * 1.12} \${eye.y * 1.16})\`
    });
    const irisShape = "M 340 147 H 684 Q 665 320 629 365 H 395 Q 359 320 340 147 Z";
    P(irisShape, { fill: eye.color, stroke: "#514846", "stroke-width": "4" }, pupilGroup);
    P(irisShape, { fill: \`url(#\${tone})\` }, pupilGroup);
    E("rect", {
      x: 512 - pupilWidth / 2,
      y: pupilTop,
      width: pupilWidth,
      height: pupilHeight,
      rx: pupilWidth * .36,
      fill: "#2b2726"
    }, pupilGroup);
    P(aperture, {
      fill: "none",
      stroke: thumbnail ? "#49413d" : "#453c38",
      "stroke-width": 8 * open,
      "stroke-linejoin": "round"
    }, rotated);
    P(lid, {
      fill: \`url(#\${lidTone})\`,
      stroke: thumbnail ? "#302a28" : "#443b38",
      "stroke-width": open
    }, rotated);
  }
  if (amount < .2) {
    P(\`M 249 \${top} H 775\`, {
      stroke: thumbnail ? "#302a28" : "#817471",
      "stroke-width": 8 * (1 - open)
    }, rotated);
  }
  return artwork;
}

function drawEyes(parent, face) {
  const group = G("eyes", parent, { "data-element": "eyes" });
  const scaleX = face.eyes.width / 710;
  const scaleY = face.eyes.height / 218;
  face.eyes.centers.forEach((center, index) => {
    const left = index === 0;
    const eye = {
      ...face.eyes,
      x: left ? -face.eyes.x : face.eyes.x
    };
    const transform = \`translate(\${N(center.x)} \${N(center.y)}) scale(\${N(left ? -scaleX : scaleX)} \${N(scaleY)}) translate(-512 -255)\`;
    drawEyeComponent(group, eye, {
      transform,
      elementId: left ? "eye-left" : "eye-right"
    });
  });
  return group;
}

function drawNose(parent, face) {
  const nose = face.nose;
  const group = G("nose", parent, { "data-element": "nose" });
  const x = nose.centerX, y = nose.centerY, h = nose.length, w = nose.width;
  if (nose.style === "angular") {
    P(\`M \${N(x - w * .18)} \${N(y - h * .37)} L \${N(x - w * .12)} \${N(y + h * .30)} L \${N(x + w * .54)} \${N(y + h * .42)} L \${N(x + w * .30)} \${N(y + h * .50)}\`, {
      fill: "none", stroke: C.ink, "stroke-width": ".014", "stroke-linecap": "round", "stroke-linejoin": "round"
    }, group);
  } else if (nose.style === "soft") {
    P(\`M \${N(x - w * .05)} \${N(y - h * .44)} Q \${N(x - w * .16)} \${N(y + h * .24)} \${N(x + w * .35)} \${N(y + h * .44)}\`, {
      fill: "none", stroke: C.inkSoft, "stroke-width": ".016", "stroke-linecap": "round"
    }, group);
    P(\`M \${N(x + w * .10)} \${N(y + h * .48)} Q \${N(x + w * .34)} \${N(y + h * .40)} \${N(x + w * .50)} \${N(y + h * .48)}\`, {
      fill: "none", stroke: C.detail, "stroke-width": ".009", "stroke-linecap": "round"
    }, group);
  } else if (nose.style === "point") {
    P(\`M \${N(x + w * .12)} \${N(y + h * .30)} l \${N(w * .36)} \${N(h * .10)}\`, {
      fill: "none", stroke: C.ink, "stroke-width": ".018", "stroke-linecap": "round"
    }, group);
  } else {
    P(\`M \${N(x - w * .06)} \${N(y - h * .44)} Q \${N(x - w * .08)} \${N(y + h * .26)} \${N(x + w * .34)} \${N(y + h * .39)}\`, {
      fill: "none", stroke: C.ink, "stroke-width": ".014", "stroke-linecap": "round"
    }, group);
  }
  return group;
}

// Exact AdjustableMouth silhouette function.
function mouthSilhouette(shape) {
  const [width, height, taper, radius, upper, lower] = shape;
  const a = width / 2, b = a * taper, y = height / 2;
  const r = Math.min(radius, y, b);
  const dx = (a - b) * (height ? r / height : 0);
  return \`M\${-a + r} \${-y} Q0 \${-y + upper} \${a - r} \${-y} Q\${a} \${-y} \${a - dx} \${-y + r} L\${b + dx} \${y - r} Q\${b} \${y} \${b - r} \${y} Q0 \${y + lower} \${-b + r} \${y} Q\${-b} \${y} \${-b - dx} \${y - r} L\${-a + dx} \${-y + r} Q\${-a} \${-y} \${-a + r} \${-y} Z\`;
}

function drawMouthComponent(parent, shape, options = {}) {
  const { thumbnail = false, transform = "", elementId = "mouth-shape" } = options;
  const [width, height, , , , , insert, tilt] = shape;
  const d = mouthSilhouette(shape);
  const clip = "eli-mouth-clip-" + (++componentId);
  const insetY = height * (.5 - insert * .96) + (1 - insert) * height;
  const artwork = G(elementId, parent, {
    transform,
    color: C.ink,
    "data-element": elementId
  });
  const rotated = G("mouth-rotation", artwork, { transform: \`rotate(\${tilt})\` });
  const defs = E("defs", {}, rotated);
  const clipPath = E("clipPath", { id: clip }, defs);
  P(d, {}, clipPath);
  P(d, { fill: "currentColor" }, rotated);
  if (insert > 0) {
    E("rect", {
      x: "-155",
      y: insetY,
      width: "310",
      height: "185",
      fill: "#c8c0b8",
      "clip-path": \`url(#\${clip})\`
    }, rotated);
    P(d, {
      fill: "none",
      stroke: "currentColor",
      "stroke-width": Math.min(6, height * .29) * Math.min(1, insert * 5)
    }, rotated);
  }
  return artwork;
}

export function renderFace(character, options = {}) {
  const face = deriveFace(character.face, {
    eyeOpening: options.eyeOpening,
    eyeX: options.eyeX,
    eyeY: options.eyeY
  });
  if (options.mouthShape) {
    face.mouth.shape = options.mouthShape;
  }
  const svg = E("svg", {
    xmlns: NS,
    viewBox: [SPEC.canvas.x, SPEC.canvas.y, SPEC.canvas.width, SPEC.canvas.height].join(" "),
    role: "img",
    "aria-label": (character.name || "Face") + " geometric face element preview",
    "preserveAspectRatio": "xMidYMid meet",
    "data-face-preview": "true"
  });
  const root = G("face-artwork", svg);
  if (options.guide !== false) drawGuide(root);
  if (!options.only || options.only === "eyes") drawEyes(root, face);
  if (!options.only || options.only === "nose") drawNose(root, face);
  if (!options.only || options.only === "mouth") {
    const unitScale = face.mouth.unitScale;
    const transform = \`translate(\${N(face.mouth.centerX)} \${N(face.mouth.centerY)}) scale(\${N(unitScale)})\`;
    drawMouthComponent(root, face.mouth.shape, { transform });
  }
  return svg;
}

export function renderFaceElement(character, element, options = {}) {
  if (!["eyes", "nose", "mouth"].includes(element)) throw new Error("Unknown face element: " + element);
  return renderFace(character, { ...options, guide: false, only: element });
}

export function renderStandaloneEye(character, options = {}) {
  const face = deriveFace(character.face, {
    eyeOpening: options.opening,
    eyeX: options.x,
    eyeY: options.y
  });
  const svg = E("svg", {
    xmlns: NS,
    viewBox: options.thumbnail ? "105 125 814 285" : "0 0 1024 512",
    role: "img",
    "aria-label": "AdjustableEye geometric eye",
    "data-eye-preview": options.thumbnail ? "thumbnail" : "true"
  });
  drawEyeComponent(svg, face.eyes, { thumbnail: Boolean(options.thumbnail), elementId: "eye-artwork" });
  return svg;
}

export function renderStandaloneMouth(character, options = {}) {
  const face = deriveFace(character.face);
  const shape = options.shape || face.mouth.shape;
  const svg = E("svg", {
    xmlns: NS,
    viewBox: options.thumbnail ? "-108 -53 216 106" : "-155 -92 310 184",
    role: "img",
    "aria-label": "AdjustableMouth geometric mouth",
    "data-mouth-preview": options.thumbnail ? "thumbnail" : "true"
  });
  drawMouthComponent(svg, shape, { thumbnail: Boolean(options.thumbnail), elementId: "mouth-artwork" });
  return svg;
}
