import { SPEC, deriveFace, BROW_STYLES } from "./geometry.js";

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

function headBottom(head = {}) {
  const heightScale = Number(head.scaleY || Number(head.height || SPEC.head.height) / SPEC.head.height);
  const neckLength = Number(head.geometry?.neckLength ?? .18);
  const neckBottom = SPEC.head.height * (1 + neckLength + .025) * heightScale;
  return neckBottom + .08;
}

function drawHeadBase(parent, head = {}) {
  const width = Number(head.width || SPEC.head.width);
  const height = Number(head.height || SPEC.head.height);
  const scaleX = width / SPEC.head.width;
  const scaleY = height / SPEC.head.height;
  const shape = head.geometry || {};
  const half = SPEC.head.width / 2;
  const h = SPEC.head.height;
  const x = ratio => N(half * Number(ratio));
  const y = ratio => N(h * Number(ratio));
  const craniumWidth = Number(shape.craniumWidth ?? .98);
  const craniumHeight = Number(shape.craniumHeight ?? .46);
  const foreheadWidth = Number(shape.foreheadWidth ?? .95);
  const templeWidth = Number(shape.templeWidth ?? .90);
  const cheekboneWidth = Number(shape.cheekboneWidth ?? .93);
  const cheekboneHeight = Number(shape.cheekboneHeight ?? .80);
  const jawWidth = Number(shape.jawWidth ?? .76);
  const jawTaper = Number(shape.jawTaper ?? .46);
  const chinWidth = Number(shape.chinWidth ?? .30);
  const chinRoundness = Number(shape.chinRoundness ?? .76);
  const neckWidth = Number(shape.neckWidth ?? .27);
  const neckLength = Number(shape.neckLength ?? .18);

  const jawControl = cheekboneWidth + (jawWidth - cheekboneWidth) * jawTaper;
  const chinControl = chinWidth + (jawWidth - chinWidth) * (.15 + chinRoundness * .20);
  const chinLift = chinRoundness * .004;
  const chinDrop = chinRoundness * .010;

  // A single smooth, mirrored contour. The cranium turns into the cheek and
  // jaw gradually; ears never create notches in the face outline.
  const outline = [
    `M 0 ${y(.014)}`,
    `C ${x(foreheadWidth * .42)} ${y(.002)} ${x(craniumWidth * .90)} ${y(.020)} ${x(craniumWidth)} ${y(craniumHeight)}`,
    `C ${x(craniumWidth * .99)} ${y(craniumHeight + .09)} ${x(templeWidth * 1.01)} ${y(.67)} ${x(templeWidth)} ${y(.72)}`,
    `C ${x(templeWidth * .99)} ${y(.76)} ${x(cheekboneWidth)} ${y(cheekboneHeight - .025)} ${x(cheekboneWidth)} ${y(cheekboneHeight)}`,
    `C ${x(cheekboneWidth * .99)} ${y(cheekboneHeight + .075)} ${x(jawControl)} ${y(.92)} ${x(jawWidth)} ${y(.96)}`,
    `C ${x(jawWidth * .98)} ${y(.985)} ${x(chinControl)} ${y(1 - chinLift)} ${x(chinWidth)} ${y(1)}`,
    `Q 0 ${y(1 + chinDrop)} -${x(chinWidth)} ${y(1)}`,
    `C -${x(chinControl)} ${y(1 - chinLift)} -${x(jawWidth * .98)} ${y(.985)} -${x(jawWidth)} ${y(.96)}`,
    `C -${x(jawControl)} ${y(.92)} -${x(cheekboneWidth * .99)} ${y(cheekboneHeight + .075)} -${x(cheekboneWidth)} ${y(cheekboneHeight)}`,
    `C -${x(cheekboneWidth)} ${y(cheekboneHeight - .025)} -${x(templeWidth * .99)} ${y(.76)} -${x(templeWidth)} ${y(.72)}`,
    `C -${x(templeWidth * 1.01)} ${y(.67)} -${x(craniumWidth * .99)} ${y(craniumHeight + .09)} -${x(craniumWidth)} ${y(craniumHeight)}`,
    `C -${x(craniumWidth * .90)} ${y(.020)} -${x(foreheadWidth * .42)} ${y(.002)} 0 ${y(.014)} Z`
  ].join(" ");

  const group = G("head-base", parent, {
    transform: `scale(${N(scaleX)} ${N(scaleY)})`,
    "data-head-width": width,
    "data-head-height": height,
    "data-jaw-style": head.jawStyle || "neutral",
    "data-cranium-width": craniumWidth,
    "data-jaw-width": jawWidth,
    "data-chin-width": chinWidth
  });

  // The neck attaches beneath the chin and flares only slightly at its base.
  const neckTop = h * .92;
  const neckBottom = h * (1 + neckLength);
  const neckHalfTop = half * neckWidth * .49;
  const neckHalfBottom = neckHalfTop * 1.05;
  const neck = G("head-neck", group, { "data-region": "neck" });
  P(`M ${N(-neckHalfTop)} ${N(neckTop)} C ${N(-neckHalfTop * .96)} ${N(neckTop + .12)} ${N(-neckHalfBottom)} ${N(neckBottom - .06)} ${N(-neckHalfBottom)} ${N(neckBottom)} Q 0 ${N(neckBottom + h * .025)} ${N(neckHalfBottom)} ${N(neckBottom)} C ${N(neckHalfBottom)} ${N(neckBottom - .06)} ${N(neckHalfTop * .96)} ${N(neckTop + .12)} ${N(neckHalfTop)} ${N(neckTop)} Z`, {
    fill: C.skinShade,
    stroke: C.inkSoft,
    "stroke-width": ".006",
    "stroke-linejoin": "round"
  }, neck);

  // Ears sit behind the contour and are only partially exposed.
  const earY = h * .75;
  const earX = half * templeWidth + .006;
  const ears = G("head-ears", group, { "data-region": "ears" });
  E("ellipse", {
    cx: N(-earX), cy: N(earY), rx: ".036", ry: ".072",
    fill: C.skin, stroke: C.inkSoft, "stroke-width": ".006"
  }, ears);
  E("ellipse", {
    cx: N(earX), cy: N(earY), rx: ".036", ry: ".072",
    fill: C.skin, stroke: C.inkSoft, "stroke-width": ".006"
  }, ears);

  const silhouetteGroup = G("head-silhouette", group, { "data-region": "continuous symmetric outer contour" });
  const silhouette = P(outline, {
    fill: C.skin,
    stroke: C.ink,
    "stroke-width": ".007",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "data-head-outline": "true",
    "data-contour-bottom": N(h * (1 + chinDrop))
  }, silhouetteGroup);

  const defs = E("defs", {}, group);
  const clipId = "eli-head-clip-" + (++componentId);
  const clip = E("clipPath", { id: clipId }, defs);
  P(outline, {}, clip);

  const cranium = G("head-cranium", group, {
    "data-region": "upper cranial mass",
    "clip-path": `url(#${clipId})`
  });
  E("ellipse", {
    cx: "0",
    cy: N(h * craniumHeight * .49),
    rx: N(half * craniumWidth * .98),
    ry: N(h * craniumHeight * .49),
    fill: "#fffaf3",
    opacity: ".055"
  }, cranium);

  const temples = G("head-temples", group, { "data-region": "temple transition" });
  P(`M -${N(half * craniumWidth * .93)} ${y(.42)} Q -${N(half * templeWidth)} ${y(.59)} -${N(half * templeWidth * .98)} ${y(.70)}`, {
    fill: "none", stroke: C.detail, "stroke-width": ".003", opacity: ".10"
  }, temples);
  P(`M ${N(half * craniumWidth * .93)} ${y(.42)} Q ${N(half * templeWidth)} ${y(.59)} ${N(half * templeWidth * .98)} ${y(.70)}`, {
    fill: "none", stroke: C.detail, "stroke-width": ".003", opacity: ".10"
  }, temples);

  const cheeks = G("head-cheeks", group, { "data-region": "cheek transition" });
  P(`M -${N(half * templeWidth * .98)} ${y(.74)} Q -${N(half * cheekboneWidth * .96)} ${y(.81)} -${N(half * jawWidth * .96)} ${y(.91)}`, {
    fill: "none", stroke: C.detail, "stroke-width": ".003", opacity: ".12"
  }, cheeks);
  P(`M ${N(half * templeWidth * .98)} ${y(.74)} Q ${N(half * cheekboneWidth * .96)} ${y(.81)} ${N(half * jawWidth * .96)} ${y(.91)}`, {
    fill: "none", stroke: C.detail, "stroke-width": ".003", opacity: ".12"
  }, cheeks);

  const mandible = G("head-mandible", group, {
    "data-region": "lower-face plane",
    "clip-path": `url(#${clipId})`,
    opacity: ".07"
  });
  P(`M -${N(half * cheekboneWidth * .90)} ${y(.82)} Q 0 ${y(.92)} ${N(half * cheekboneWidth * .90)} ${y(.82)} L ${N(half * cheekboneWidth * .90)} ${y(1.02)} L -${N(half * cheekboneWidth * .90)} ${y(1.02)} Z`, {
    fill: C.skinShade, stroke: "none"
  }, mandible);

  const chin = G("head-chin", group, { "data-region": "chin plane" });
  const chinMark = .035 + chinRoundness * .018;
  P(`M -${N(half * chinWidth * .40)} ${y(1 - chinMark)} Q 0 ${y(1.005 - chinRoundness * .015)} ${N(half * chinWidth * .40)} ${y(1 - chinMark)}`, {
    fill: "none", stroke: C.detail, "stroke-width": ".0025", opacity: ".08", "stroke-linecap": "round"
  }, chin);
  return silhouette;
}

function drawGuide(parent, head = {}, layout = {}) {
  const width = Number(head.width || SPEC.head.width);
  const height = Number(head.height || SPEC.head.height);
  const scaleY = Number(head.scaleY || height / SPEC.head.height);
  const geometry = head.geometry || {};
  const guide = G("head-placement-guide", parent, {
    opacity: ".86",
    "data-guide": "construction"
  });
  const half = width / 2;
  const craniumWidth = Number(geometry.craniumWidth ?? 1);
  const craniumHeight = Number(geometry.craniumHeight ?? .65);
  E("ellipse", {
    cx: "0",
    cy: N(height * craniumHeight * .50),
    rx: N(half * craniumWidth),
    ry: N(height * craniumHeight * .50),
    fill: "none",
    stroke: C.guide,
    "stroke-width": ".008",
    "stroke-dasharray": ".018 .014",
    "data-guide-plane": "cranium"
  }, guide);
  P(`M 0 0 V ${N(height)}`, {
    fill: "none", stroke: C.guide, "stroke-width": ".006", "stroke-dasharray": ".018 .014"
  }, guide);
  const marks = {
    hairline: SPEC.landmarks.hairline * scaleY,
    brow: layout.browLine ?? (SPEC.landmarks.eye - .09) * scaleY,
    eye: layout.eyeLine ?? SPEC.landmarks.eye * scaleY,
    nose: layout.noseLine ?? SPEC.landmarks.nose * scaleY,
    mouth: layout.mouthLine ?? SPEC.landmarks.mouth * scaleY,
    chin: height
  };
  for (const [name, yValue] of Object.entries(marks)) {
    P(`M ${N(-half * .52)} ${N(yValue)} H ${N(half * .52)}`, {
      fill: "none",
      stroke: C.guide,
      "stroke-width": ".006",
      "stroke-dasharray": name === "eye" || name === "nose" || name === "mouth" ? ".022 .014" : ".010 .020",
      "data-guide-landmark": name
    }, guide);
  }
  return guide;
}

function drawEyeComponent(parent, eye, options = {}) {
  const {
    thumbnail = false,
    transform = "",
    elementId = "eye-component",
    lidOpacity = 1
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
  const aperture = `M 280 ${top} Q 512 ${top - 7 * open - arch} 744 ${top} L ${744 - inset} ${bottom} Q 512 ${bottom - 2 * open} ${280 + inset} ${bottom} Z`;
  const lid = `M ${280 - upperWidth - 31} ${top + 8 * open} L ${280 - 31 * open} ${top - 39 * open} Q 512 ${top - 39 * open - arch} ${744 + 31 * open} ${top - 39 * open} L ${744 + upperWidth + 31} ${top + 8 * open} Q 512 ${top - 16 * open - arch} ${280 - upperWidth - 31} ${top + 8 * open} Z`;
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
    transform: `rotate(${eye.tilt * open} 512 255)`
  });

  if (amount > 0) {
    P(aperture, { fill: "#ded8d7" }, rotated);
    const clipped = G("eye-interior", rotated, { "clip-path": `url(#${clip})` });
    const pupilGroup = G("eye-pupil", clipped, {
      transform: `translate(${eye.x * 1.12} ${eye.y * 1.16})`
    });
    const irisShape = "M 340 147 H 684 Q 665 320 629 365 H 395 Q 359 320 340 147 Z";
    P(irisShape, { fill: eye.color, stroke: "#514846", "stroke-width": "4" }, pupilGroup);
    P(irisShape, { fill: `url(#${tone})` }, pupilGroup);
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
      fill: `url(#${lidTone})`,
      stroke: thumbnail ? "#302a28" : "#443b38",
      "stroke-width": open,
      ...(lidOpacity < 1 ? { opacity: lidOpacity } : {})
    }, rotated);
  }
  if (amount < .2) {
    P(`M 249 ${top} H 775`, {
      stroke: thumbnail ? "#302a28" : "#817471",
      "stroke-width": 8 * (1 - open)
    }, rotated);
  }
  return artwork;
}

function drawEyes(parent, face) {
  const group = G("eyes", parent, { "data-element": "eyes" });
  const scaleX = face.eyes.width / 526;
  const scaleY = face.eyes.height / 175;
  face.eyes.centers.forEach((center, index) => {
    const left = index === 0;
    const eye = {
      ...face.eyes,
      x: left ? -face.eyes.x : face.eyes.x
    };
    const transform = `translate(${N(center.x)} ${N(center.y)}) scale(${N(left ? -scaleX : scaleX)} ${N(scaleY)}) translate(-512 -255)`;
    drawEyeComponent(group, eye, {
      transform,
      elementId: left ? "eye-left" : "eye-right",
      lidOpacity: face.eyes.lidWeight ?? 0.48
    });
  });
  return group;
}

function drawBrows(parent, face) {
  const brows = face.brows;
  const group = G("brows", parent, { "data-element": "brows", "data-style": brows.style });
  const style = BROW_STYLES[brows.style] || BROW_STYLES.soft;

  brows.centers.forEach((center, index) => {
    const halfWidth = brows.width / 2;
    const left = center.x - halfWidth;
    const right = center.x + halfWidth;
    const curve = brows.curve * style.curve;
    const angle = (brows.angle + style.angle) * (index === 0 ? -1 : 1);
    let d;

    if (brows.style === "straight") {
      d = `M ${N(left)} ${N(center.y)} Q ${N(center.x)} ${N(center.y - curve)} ${N(right)} ${N(center.y)}`;
    } else if (brows.style === "arched") {
      d = `M ${N(left)} ${N(center.y + curve * .30)} Q ${N(center.x)} ${N(center.y - curve)} ${N(right)} ${N(center.y + curve * .30)}`;
    } else if (brows.style === "angled") {
      d = `M ${N(left)} ${N(center.y + curve * .35)} Q ${N(center.x)} ${N(center.y + curve * .08)} ${N(right)} ${N(center.y - curve * .55)}`;
    } else {
      d = `M ${N(left)} ${N(center.y + curve * .18)} Q ${N(center.x)} ${N(center.y - curve * .68)} ${N(right)} ${N(center.y + curve * .12)}`;
    }

    const pathGroup = G(index === 0 ? "brow-left" : "brow-right", group, {
      transform: `rotate(${N(angle)} ${N(center.x)} ${N(center.y)})`,
      "data-brow": index === 0 ? "left" : "right"
    });
    P(d, {
      fill: "none",
      stroke: C.detail,
      "stroke-width": N(brows.thickness),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: N(brows.opacity)
    }, pathGroup);
  });
  return group;
}

function drawNose(parent, face) {
  const nose = face.nose;
  const group = G("nose", parent, { "data-element": "nose" });
  const x = nose.centerX, y = nose.centerY, h = nose.length, w = nose.width;
  if (nose.style === "angular") {
    P(`M ${N(x - w * .18)} ${N(y - h * .37)} L ${N(x - w * .12)} ${N(y + h * .30)} L ${N(x + w * .54)} ${N(y + h * .42)} L ${N(x + w * .30)} ${N(y + h * .50)}`, {
      fill: "none", stroke: C.ink, "stroke-width": ".014", "stroke-linecap": "round", "stroke-linejoin": "round"
    }, group);
  } else if (nose.style === "soft") {
    P(`M ${N(x - w * .05)} ${N(y - h * .44)} Q ${N(x - w * .16)} ${N(y + h * .24)} ${N(x + w * .35)} ${N(y + h * .44)}`, {
      fill: "none", stroke: C.inkSoft, "stroke-width": ".016", "stroke-linecap": "round"
    }, group);
    P(`M ${N(x + w * .10)} ${N(y + h * .48)} Q ${N(x + w * .34)} ${N(y + h * .40)} ${N(x + w * .50)} ${N(y + h * .48)}`, {
      fill: "none", stroke: C.detail, "stroke-width": ".009", "stroke-linecap": "round"
    }, group);
  } else if (nose.style === "point") {
    E("ellipse", {
      cx: N(x),
      cy: N(y + h * .36),
      rx: N(Math.max(.0045, w * .09)),
      ry: N(Math.max(.0035, w * .065)),
      fill: C.detail
    }, group);
  } else {
    P(`M ${N(x - w * .06)} ${N(y - h * .44)} Q ${N(x - w * .08)} ${N(y + h * .26)} ${N(x + w * .34)} ${N(y + h * .39)}`, {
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
  return `M${-a + r} ${-y} Q0 ${-y + upper} ${a - r} ${-y} Q${a} ${-y} ${a - dx} ${-y + r} L${b + dx} ${y - r} Q${b} ${y} ${b - r} ${y} Q0 ${y + lower} ${-b + r} ${y} Q${-b} ${y} ${-b - dx} ${y - r} L${-a + dx} ${-y + r} Q${-a} ${-y} ${-a + r} ${-y} Z`;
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
  const rotated = G("mouth-rotation", artwork, { transform: `rotate(${tilt})` });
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
      "clip-path": `url(#${clip})`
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
    viewBox: (() => {
      const bottom = Math.max(SPEC.canvas.y + SPEC.canvas.height, headBottom(face.head));
      return [SPEC.canvas.x, SPEC.canvas.y, SPEC.canvas.width, bottom - SPEC.canvas.y].join(" ");
    })(),
    role: "img",
    "aria-label": (character.name || "Face") + " geometric face element preview",
    "preserveAspectRatio": "xMidYMid meet",
    "data-face-preview": "true"
  });
  const root = G("face-artwork", svg);
  if (!options.only || options.only === "head") drawHeadBase(root, face.head);
  if (!options.only && options.guide !== false) drawGuide(root, face.head, face.layout);
  if (!options.only || options.only === "brows") drawBrows(root, face);
  if (!options.only || options.only === "eyes") drawEyes(root, face);
  if (!options.only || options.only === "nose") drawNose(root, face);
  if (!options.only || options.only === "mouth") {
    const unitScale = face.mouth.unitScale;
    const transform = `translate(${N(face.mouth.centerX)} ${N(face.mouth.centerY)}) scale(${N(unitScale)})`;
    const mouthLayer = G("mouth", root, { "data-element": "mouth" });
    drawMouthComponent(mouthLayer, face.mouth.shape, { transform });
  }
  return svg;
}

export function renderFaceElement(character, element, options = {}) {
  if (!["head", "brows", "eyes", "nose", "mouth"].includes(element)) throw new Error("Unknown face element: " + element);
  return renderFace(character, { ...options, guide: false, only: element });
}

export function renderStandaloneHead(character, options = {}) {
  const face = deriveFace(character.face || character);
  const svg = E("svg", {
    xmlns: NS,
    viewBox: (() => {
      const bottom = Math.max(1.80, headBottom(face.head));
      return [-0.72, -0.12, 1.44, bottom + 0.12].join(" ");
    })(),
    role: "img",
    "aria-label": "ELI LAB geometric head base",
    "data-head-preview": "true"
  });
  drawHeadBase(svg, face.head);
  if (options.guides) drawGuide(svg, face.head, face.layout);
  return svg;
}

export function renderStandaloneEye(character, options = {}) {
  const definition = character.face || character;
  const face = deriveFace(definition, {
    eyeOpening: options.opening,
    eyeX: options.x,
    eyeY: options.y
  });
  // Face-eye presentation profiles belong to the assembled character only.
  // The standalone Eye Lab keeps AdjustableEye's own rotation and source presentation.
  face.eyes.tilt = Number(definition.eyes?.tilt || 0);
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
