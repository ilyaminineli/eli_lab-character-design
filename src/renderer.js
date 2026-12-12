import { SPEC, deriveFace } from "./geometry.js";

const NS = "http://www.w3.org/2000/svg";
const C = {
  ink: "#252423",
  inkSoft: "#4a4642",
  skin: "#e9e0d7",
  skinShade: "#d8ccc1",
  paper: "#f3f0ea",
  iris: "#343230",
  irisLight: "#776e67",
  detail: "#8d8178",
  mouth: "#30201f",
  tongue: "#a65b61",
  teeth: "#faf7f0",
  guide: "#c7bdb3",
  accent: "#a63b35"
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

function addDefs(svg) {
  const defs = E("defs", {}, svg);
  const clip = E("clipPath", { id: "eye-clip" }, defs);
  P("M -.22 0 Q -.12 -.09 0 -.075 Q .13 -.09 .22 0 Q .12 .075 0 .065 Q -.13 .075 -.22 0 Z", {}, clip);
}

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
  return guide;
}

function eyeOutline(width, height, style) {
  const w = width / 2, h = height / 2;
  if (style === "narrow") {
    return "M " + N(-w) + " 0 Q " + N(-w * .28) + " " + N(-h * .72) + " " + N(w) + " 0 Q " + N(w * .25) + " " + N(h * .48) + " " + N(-w) + " 0 Z";
  }
  if (style === "round") {
    return "M " + N(-w) + " 0 Q " + N(-w * .55) + " " + N(-h * 1.55) + " 0 " + N(-h * 1.28) + " Q " + N(w * .65) + " " + N(-h * 1.45) + " " + N(w) + " 0 Q " + N(w * .55) + " " + N(h * 1.05) + " 0 " + N(h * 1.03) + " Q " + N(-w * .62) + " " + N(h * 1.10) + " " + N(-w) + " 0 Z";
  }
  if (style === "angular") {
    return "M " + N(-w) + " 0 L " + N(-w * .60) + " " + N(-h * .72) + " Q 0 " + N(-h * 1.18) + " " + N(w) + " " + N(-h * .15) + " Q " + N(w * .52) + " " + N(h * .72) + " 0 " + N(h * .48) + " Q " + N(-w * .65) + " " + N(h * .65) + " " + N(-w) + " 0 Z";
  }
  return "M " + N(-w) + " 0 Q " + N(-w * .48) + " " + N(-h * 1.22) + " 0 " + N(-h * .92) + " Q " + N(w * .48) + " " + N(-h * 1.22) + " " + N(w) + " 0 Q " + N(w * .52) + " " + N(h * .78) + " 0 " + N(h * .60) + " Q " + N(-w * .52) + " " + N(h * .78) + " " + N(-w) + " 0 Z";
}

function drawOneEye(parent, face, index) {
  const left = index === 0;
  const center = face.eyes.centers[index];
  const width = face.eyes.width;
  const height = face.eyes.height;
  const style = face.eyes.style;
  const group = G(left ? "eye-left" : "eye-right", parent, {
    transform: "translate(" + N(center.x) + " " + N(center.y) + ")" + (left ? " scale(-1 1)" : ""),
    "data-element": left ? "eye-left" : "eye-right"
  });
  const outline = eyeOutline(width, height, style);
  P(outline, { fill: C.teeth, stroke: C.ink, "stroke-width": ".012", "stroke-linejoin": "round" }, group);

  const irisRx = Math.min(face.eyes.irisWidth / 2, width * .25);
  const irisRy = Math.min(face.eyes.irisHeight / 2, height * .46);
  const gaze = Math.max(-.045, Math.min(.045, left ? -face.eyes.gaze : face.eyes.gaze));
  const iris = G("iris", group);
  E("ellipse", { cx: N(gaze), cy: N(height * .03), rx: N(irisRx), ry: N(irisRy), fill: face.eyes.iris === "outline" ? "none" : C.iris, stroke: C.ink, "stroke-width": ".009" }, iris);
  if (face.eyes.iris !== "outline") {
    E("ellipse", { cx: N(gaze), cy: N(height * .05), rx: N(irisRx * .34), ry: N(irisRy * .60), fill: C.ink }, iris);
    E("circle", { cx: N(gaze - irisRx * .25), cy: N(-irisRy * .38), r: ".012", fill: C.teeth, opacity: ".82" }, iris);
  }

  const lidGroup = G("eyelid", group);
  if (face.eyes.lid === "heavy") {
    P("M " + N(-width / 2) + " 0 Q 0 " + N(-height * .72) + " " + N(width / 2) + " 0 L " + N(width / 2) + " " + N(-height * .23) + " Q 0 " + N(-height * .80) + " " + N(-width / 2) + " " + N(-height * .22) + " Z", {
      fill: C.ink, stroke: "none"
    }, lidGroup);
  } else if (face.eyes.lid === "low") {
    P("M " + N(-width / 2) + " .005 Q 0 " + N(-height * .38) + " " + N(width / 2) + " .005", {
      fill: "none", stroke: C.ink, "stroke-width": ".027", "stroke-linecap": "round"
    }, lidGroup);
  } else {
    P("M " + N(-width / 2) + " 0 Q " + N(-width * .22) + " " + N(-height * .83) + " 0 " + N(-height * .74) + " Q " + N(width * .26) + " " + N(-height * .83) + " " + N(width / 2) + " 0", {
      fill: "none", stroke: C.ink, "stroke-width": ".019", "stroke-linecap": "round"
    }, lidGroup);
  }
  P("M " + N(-width * .34) + " " + N(height * .26) + " Q 0 " + N(height * .55) + " " + N(width * .30) + " " + N(height * .25), {
    fill: "none", stroke: C.detail || C.inkSoft, "stroke-width": ".009", opacity: ".65"
  }, group);
  return group;
}

function drawEyes(parent, face) {
  const group = G("eyes", parent, { "data-element": "eyes" });
  drawOneEye(group, face, 0);
  drawOneEye(group, face, 1);
  return group;
}

function drawNose(parent, face) {
  const nose = face.nose;
  const group = G("nose", parent, { "data-element": "nose" });
  const x = nose.centerX, y = nose.centerY, h = nose.length, w = nose.width;
  if (nose.style === "angular") {
    P("M " + N(x - w * .18) + " " + N(y - h * .37) + " L " + N(x - w * .12) + " " + N(y + h * .30) +
      " L " + N(x + w * .54) + " " + N(y + h * .42) + " L " + N(x + w * .30) + " " + N(y + h * .50), {
      fill: "none", stroke: C.ink, "stroke-width": ".014", "stroke-linecap": "round", "stroke-linejoin": "round"
    }, group);
  } else if (nose.style === "soft") {
    P("M " + N(x - w * .05) + " " + N(y - h * .44) + " Q " + N(x - w * .16) + " " + N(y + h * .24) + " " + N(x + w * .35) + " " + N(y + h * .44), {
      fill: "none", stroke: C.inkSoft, "stroke-width": ".016", "stroke-linecap": "round"
    }, group);
    P("M " + N(x + w * .10) + " " + N(y + h * .48) + " Q " + N(x + w * .34) + " " + N(y + h * .40) + " " + N(x + w * .50) + " " + N(y + h * .48), {
      fill: "none", stroke: C.detail, "stroke-width": ".009", "stroke-linecap": "round"
    }, group);
  } else if (nose.style === "point") {
    P("M " + N(x + w * .12) + " " + N(y + h * .30) + " l " + N(w * .36) + " " + N(h * .10), {
      fill: "none", stroke: C.ink, "stroke-width": ".018", "stroke-linecap": "round"
    }, group);
  } else {
    P("M " + N(x - w * .06) + " " + N(y - h * .44) + " Q " + N(x - w * .08) + " " + N(y + h * .26) + " " + N(x + w * .34) + " " + N(y + h * .39), {
      fill: "none", stroke: C.ink, "stroke-width": ".014", "stroke-linecap": "round"
    }, group);
  }
  return group;
}

function drawMouth(parent, face) {
  const mouth = face.mouth;
  const group = G("mouth", parent, { "data-element": "mouth" });
  const x = mouth.centerX, y = mouth.centerY, w = mouth.width / 2, h = Math.max(.008, mouth.height);
  const mode = mouth.mode;
  if (mode === "rest" || mode === "closed") {
    P("M " + N(x - w) + " " + N(y) + " Q " + N(x) + " " + N(y + mouth.curve) + " " + N(x + w) + " " + N(y), {
      fill: "none", stroke: C.ink, "stroke-width": mode === "closed" ? ".018" : ".014", "stroke-linecap": "round"
    }, group);
  } else if (mode === "round") {
    P("M " + N(x - w) + " " + N(y - h * .18) + " Q " + N(x) + " " + N(y - h * 1.35) + " " + N(x + w) + " " + N(y - h * .18) +
      " Q " + N(x + w * .84) + " " + N(y + h) + " " + N(x) + " " + N(y + h) +
      " Q " + N(x - w * .84) + " " + N(y + h) + " " + N(x - w) + " " + N(y - h * .18) + " Z", {
      fill: C.mouth, stroke: C.ink, "stroke-width": ".014", "stroke-linejoin": "round"
    }, group);
  } else if (mode === "teeth") {
    P("M " + N(x - w) + " " + N(y) + " Q " + N(x) + " " + N(y + h * .90) + " " + N(x + w) + " " + N(y) +
      " Q " + N(x) + " " + N(y - h * .35) + " " + N(x - w) + " " + N(y) + " Z", {
      fill: C.teeth, stroke: C.ink, "stroke-width": ".013", "stroke-linejoin": "round"
    }, group);
    P("M " + N(x - w * .72) + " " + N(y + h * .12) + " Q " + N(x) + " " + N(y + h * .48) + " " + N(x + w * .72) + " " + N(y + h * .12), {
      fill: "none", stroke: C.inkSoft, "stroke-width": ".008"
    }, group);
  } else if (mode === "tongue") {
    P("M " + N(x - w) + " " + N(y) + " Q " + N(x) + " " + N(y - h * .55) + " " + N(x + w) + " " + N(y) +
      " Q " + N(x + w * .86) + " " + N(y + h) + " " + N(x) + " " + N(y + h) +
      " Q " + N(x - w * .86) + " " + N(y + h) + " " + N(x - w) + " " + N(y) + " Z", {
      fill: C.mouth, stroke: C.ink, "stroke-width": ".014"
    }, group);
    P("M " + N(x - w * .42) + " " + N(y + h * .60) + " Q " + N(x) + " " + N(y + h * .32) + " " + N(x + w * .44) + " " + N(y + h * .60), {
      fill: "none", stroke: C.tongue, "stroke-width": ".018", "stroke-linecap": "round"
    }, group);
  } else {
    P("M " + N(x - w) + " " + N(y) + " Q " + N(x) + " " + N(y - h * .35) + " " + N(x + w) + " " + N(y) +
      " Q " + N(x + w * .78) + " " + N(y + h) + " " + N(x) + " " + N(y + h) +
      " Q " + N(x - w * .78) + " " + N(y + h) + " " + N(x - w) + " " + N(y) + " Z", {
      fill: C.mouth, stroke: C.ink, "stroke-width": ".014", "stroke-linejoin": "round"
    }, group);
    P("M " + N(x - w * .68) + " " + N(y + h * .11) + " Q " + N(x) + " " + N(y + h * .28) + " " + N(x + w * .68) + " " + N(y + h * .11), {
      fill: "none", stroke: C.teeth, "stroke-width": ".010"
    }, group);
  }
  return group;
}

export function renderFace(character, options = {}) {
  const face = deriveFace(character.face);
  const svg = E("svg", {
    xmlns: NS,
    viewBox: [SPEC.canvas.x, SPEC.canvas.y, SPEC.canvas.width, SPEC.canvas.height].join(" "),
    role: "img",
    "aria-label": (character.name || "Face") + " geometric face element preview",
    preserveAspectRatio: "xMidYMid meet",
    "data-face-preview": "true"
  });
  addDefs(svg);
  const root = G("face-artwork", svg);
  if (options.guide !== false) drawGuide(root);
  if (!options.only || options.only === "eyes") drawEyes(root, face);
  if (!options.only || options.only === "nose") drawNose(root, face);
  if (!options.only || options.only === "mouth") drawMouth(root, face);
  return svg;
}

export function renderFaceElement(character, element) {
  if (!["eyes", "nose", "mouth"].includes(element)) throw new Error("Unknown face element: " + element);
  return renderFace(character, { guide: false, only: element });
}
