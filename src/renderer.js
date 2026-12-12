import { SPEC, deriveRig } from "./geometry.js";

const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  parent?.appendChild(node);
  return node;
};
const path = (d, attrs, parent) => el("path", { d, ...attrs }, parent);
const group = (id, parent, attrs = {}) => el("g", { id, "data-layer": id, ...attrs }, parent);
const mirror = (x, side) => x * (side === "L" ? -1 : 1);

function addDefs(svg) {
  const defs = el("defs", {}, svg);
  const skin = el("linearGradient", { id: "skin", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  el("stop", { offset: "0%", "stop-color": "#e1cfc0" }, skin);
  el("stop", { offset: "100%", "stop-color": "#c8b4a6" }, skin);
  const shade = el("linearGradient", { id: "bodyShade", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
  el("stop", { offset: "0%", "stop-color": "#b9a79b", "stop-opacity": ".15" }, shade);
  el("stop", { offset: "50%", "stop-color": "#ffffff", "stop-opacity": "0" }, shade);
  el("stop", { offset: "100%", "stop-color": "#8e7d73", "stop-opacity": ".13" }, shade);
}

function drawFrontArm(parent, side, rig) {
  const sign = side === "L" ? -1 : 1;
  const local = group("arm-" + side, parent, { transform: `scale(${sign} 1)` });
  const shoulder = rig.pivots.shoulder_R;
  const elbow = rig.pivots.elbow_R;
  const wrist = rig.pivots.wrist_R;
  const upper = group("upper-arm-" + side, local);
  path(`M ${(shoulder.x - .13).toFixed(3)} ${(shoulder.y + .02).toFixed(3)}
    Q ${(shoulder.x + .13).toFixed(3)} ${(shoulder.y + .02).toFixed(3)} ${(elbow.x + .10).toFixed(3)} ${(elbow.y - .12).toFixed(3)}
    L ${(elbow.x + .13).toFixed(3)} ${(elbow.y + .08).toFixed(3)}
    Q ${(elbow.x + .03).toFixed(3)} ${(elbow.y + .19).toFixed(3)} ${(elbow.x - .11).toFixed(3)} ${(elbow.y + .04).toFixed(3)}
    L ${(shoulder.x - .13).toFixed(3)} ${(shoulder.y + .02).toFixed(3)} Z`,
    { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, upper);
  const forearm = group("forearm-" + side, local);
  path(`M ${(elbow.x + .12).toFixed(3)} ${(elbow.y - .05).toFixed(3)}
    Q ${(elbow.x + .20).toFixed(3)} ${(elbow.y + .06).toFixed(3)} ${(wrist.x + .11).toFixed(3)} ${(wrist.y - .05).toFixed(3)}
    L ${(wrist.x + .08).toFixed(3)} ${(wrist.y + .10).toFixed(3)}
    Q ${(wrist.x - .06).toFixed(3)} ${(wrist.y + .16).toFixed(3)} ${(wrist.x - .12).toFixed(3)} ${(wrist.y + .02).toFixed(3)}
    L ${(elbow.x - .10).toFixed(3)} ${(elbow.y + .06).toFixed(3)} Z`,
    { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, forearm);
  const hand = group("hand-" + side, local);
  path(`M ${(wrist.x - .10).toFixed(3)} ${(wrist.y + .08).toFixed(3)}
    Q ${(wrist.x - .13).toFixed(3)} ${(wrist.y + .20).toFixed(3)} ${(wrist.x - .11).toFixed(3)} ${(wrist.y + .30).toFixed(3)}
    L ${(wrist.x - .15).toFixed(3)} ${(wrist.y + .61).toFixed(3)}
    Q ${(wrist.x - .16).toFixed(3)} ${(wrist.y + .70).toFixed(3)} ${(wrist.x - .10).toFixed(3)} ${(wrist.y + .72).toFixed(3)}
    Q ${(wrist.x - .04).toFixed(3)} ${(wrist.y + .72).toFixed(3)} ${(wrist.x - .04).toFixed(3)} ${(wrist.y + .63).toFixed(3)}
    L ${(wrist.x - .02).toFixed(3)} ${(wrist.y + .79).toFixed(3)}
    Q ${(wrist.x + .02).toFixed(3)} ${(wrist.y + .86).toFixed(3)} ${(wrist.x + .07).toFixed(3)} ${(wrist.y + .82).toFixed(3)}
    L ${(wrist.x + .10).toFixed(3)} ${(wrist.y + .62).toFixed(3)}
    L ${(wrist.x + .13).toFixed(3)} ${(wrist.y + .77).toFixed(3)}
    Q ${(wrist.x + .18).toFixed(3)} ${(wrist.y + .83).toFixed(3)} ${(wrist.x + .21).toFixed(3)} ${(wrist.y + .76).toFixed(3)}
    L ${(wrist.x + .18).toFixed(3)} ${(wrist.y + .55).toFixed(3)}
    Q ${(wrist.x + .23).toFixed(3)} ${(wrist.y + .65).toFixed(3)} ${(wrist.x + .27).toFixed(3)} ${(wrist.y + .60).toFixed(3)}
    Q ${(wrist.x + .29).toFixed(3)} ${(wrist.y + .54).toFixed(3)} ${(wrist.x + .22).toFixed(3)} ${(wrist.y + .40).toFixed(3)}
    L ${(wrist.x + .12).toFixed(3)} ${(wrist.y + .12).toFixed(3)}
    Q ${(wrist.x + .07).toFixed(3)} ${(wrist.y + .08).toFixed(3)} ${(wrist.x - .10).toFixed(3)} ${(wrist.y + .08).toFixed(3)} Z`,
    { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".022", "stroke-linejoin": "round" }, hand);
  path(`M ${(wrist.x + .02).toFixed(3)} ${(wrist.y + .29).toFixed(3)} L ${(wrist.x + .06).toFixed(3)} ${(wrist.y + .49).toFixed(3)}`,
    { fill: "none", stroke: "#8e7d73", "stroke-width": ".012" }, hand);
}

function drawFrontLeg(parent, side, rig) {
  const sign = side === "L" ? -1 : 1;
  const local = group("leg-" + side, parent, { transform: `scale(${sign} 1)` });
  const hip = rig.pivots.hip_R, knee = rig.pivots.knee_R, ankle = rig.pivots.ankle_R, sole = rig.landmarks.sole;
  const upper = group("thigh-" + side, local);
  path(`M ${(hip.x - .22).toFixed(3)} ${(hip.y - .08).toFixed(3)}
    Q ${(hip.x + .20).toFixed(3)} ${(hip.y - .10).toFixed(3)} ${(hip.x + .22).toFixed(3)} ${(hip.y + .35).toFixed(3)}
    L ${(knee.x + .16).toFixed(3)} ${(knee.y - .08).toFixed(3)}
    Q ${knee.x.toFixed(3)} ${(knee.y + .03).toFixed(3)} ${(knee.x - .16).toFixed(3)} ${(knee.y - .08).toFixed(3)}
    L ${(hip.x - .22).toFixed(3)} ${(hip.y - .08).toFixed(3)} Z`,
    { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, upper);
  const lower = group("lower-leg-" + side, local);
  path(`M ${(knee.x - .16).toFixed(3)} ${(knee.y - .06).toFixed(3)}
    Q ${(knee.x - .22).toFixed(3)} ${(knee.y + .32).toFixed(3)} ${(ankle.x - .18).toFixed(3)} ${(ankle.y - .65).toFixed(3)}
    L ${(ankle.x - .14).toFixed(3)} ${(ankle.y - .07).toFixed(3)}
    Q ${ankle.x.toFixed(3)} ${(ankle.y + .03).toFixed(3)} ${(ankle.x + .14).toFixed(3)} ${(ankle.y - .07).toFixed(3)}
    L ${(ankle.x + .18).toFixed(3)} ${(ankle.y - .68).toFixed(3)}
    Q ${(knee.x + .16).toFixed(3)} ${(knee.y + .30).toFixed(3)} ${(knee.x + .16).toFixed(3)} ${(knee.y - .06).toFixed(3)} Z`,
    { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, lower);
  const foot = group("foot-" + side, local);
  path(`M ${(ankle.x - .14).toFixed(3)} ${(ankle.y - .05).toFixed(3)}
    L ${(ankle.x + .14).toFixed(3)} ${(ankle.y - .05).toFixed(3)}
    L ${(ankle.x + .30).toFixed(3)} ${(sole - .07).toFixed(3)}
    Q ${(ankle.x + .32).toFixed(3)} ${sole.toFixed(3)} ${(ankle.x + .19).toFixed(3)} ${sole.toFixed(3)}
    L ${(ankle.x - .21).toFixed(3)} ${sole.toFixed(3)}
    Q ${(ankle.x - .33).toFixed(3)} ${sole.toFixed(3)} ${(ankle.x - .30).toFixed(3)} ${(sole - .12).toFixed(3)} Z`,
    { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, foot);
}

function drawTorsoFront(parent, rig, back = false) {
  const y = rig.landmarks, w = rig.widths;
  const shoulderHalf = w.shoulders / 2, chestHalf = w.chest / 2, waistHalf = w.waist / 2;
  const torso = group(back ? "torso-back" : "torso-front", parent);
  path(`M -.21 ${y.neckBase}
    L ${(-shoulderHalf * .40).toFixed(3)} ${(y.shoulder - .08).toFixed(3)}
    Q ${(-shoulderHalf * .76).toFixed(3)} ${(y.shoulder - .03).toFixed(3)} ${(-shoulderHalf).toFixed(3)} ${(y.shoulder + .12).toFixed(3)}
    L ${(-shoulderHalf * .88).toFixed(3)} ${(y.shoulder + .43).toFixed(3)}
    Q ${(-chestHalf * .98).toFixed(3)} ${(y.chest + .10).toFixed(3)} ${(-waistHalf * 1.07).toFixed(3)} ${(y.waist - .22).toFixed(3)}
    L ${(-waistHalf).toFixed(3)} ${(y.torsoBase - .04).toFixed(3)}
    Q 0 ${(y.torsoBase + .08).toFixed(3)} ${waistHalf.toFixed(3)} ${(y.torsoBase - .04).toFixed(3)}
    L ${(waistHalf * 1.07).toFixed(3)} ${(y.waist - .22).toFixed(3)}
    Q ${(chestHalf * .98).toFixed(3)} ${(y.chest + .10).toFixed(3)} ${(shoulderHalf * .88).toFixed(3)} ${(y.shoulder + .43).toFixed(3)}
    L ${shoulderHalf.toFixed(3)} ${(y.shoulder + .12).toFixed(3)}
    Q ${(shoulderHalf * .76).toFixed(3)} ${(y.shoulder - .03).toFixed(3)} ${(shoulderHalf * .40).toFixed(3)} ${(y.shoulder - .08).toFixed(3)}
    L .21 ${y.neckBase} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".026", "stroke-linejoin": "round" }, torso);
  if (back) {
    path(`M 0 ${(y.neckBase + .2).toFixed(3)} L 0 ${(y.torsoBase - .10).toFixed(3)}`,
      { fill: "none", stroke: "#9c897d", "stroke-width": ".014" }, torso);
    path(`M -.56 ${(y.shoulder + .38).toFixed(3)} Q 0 ${(y.shoulder + .62).toFixed(3)} .56 ${(y.shoulder + .38).toFixed(3)}`,
      { fill: "none", stroke: "#9c897d", "stroke-width": ".014" }, torso);
  } else {
    path(`M 0 ${(y.chest - .12).toFixed(3)} L 0 ${(y.waist - .10).toFixed(3)}`,
      { fill: "none", stroke: "#9c897d", "stroke-width": ".012", opacity: ".55" }, torso);
  }
  return torso;
}

function drawPelvisFront(parent, rig) {
  const y = rig.landmarks;
  const waistHalf = rig.widths.waist / 2, hipHalf = rig.widths.hips / 2;
  const pelvis = group("pelvis", parent);
  path(`M ${(-waistHalf).toFixed(3)} ${(y.torsoBase - .06).toFixed(3)}
    Q ${(-hipHalf * .96).toFixed(3)} ${(y.torsoBase + .12).toFixed(3)} ${(-hipHalf).toFixed(3)} ${(y.hip - .43).toFixed(3)}
    Q ${(-hipHalf * .94).toFixed(3)} ${(y.hip - .13).toFixed(3)} ${(-.43).toFixed(3)} ${y.hip}
    L -.12 ${(y.hip - .02).toFixed(3)} Q 0 ${(y.hip + .06).toFixed(3)} .12 ${(y.hip - .02).toFixed(3)}
    L .43 ${y.hip} Q ${(hipHalf * .94).toFixed(3)} ${(y.hip - .13).toFixed(3)} ${hipHalf.toFixed(3)} ${(y.hip - .43).toFixed(3)}
    Q ${(hipHalf * .96).toFixed(3)} ${(y.torsoBase + .12).toFixed(3)} ${waistHalf.toFixed(3)} ${(y.torsoBase - .06).toFixed(3)} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".026", "stroke-linejoin": "round" }, pelvis);
}

function drawHeadFront(parent, c, back = false) {
  const head = group(back ? "head-back" : "head-front", parent);
  const hw = SPEC.widths.head * Number(c.morphology.headScale || 1), half = hw / 2;
  path(`M 0 0 C ${half * .88} 0 ${half} .30 ${half} .61
    L ${half * .94} .98 Q ${half * .78} 1.28 0 1.50
    Q ${-half * .78} 1.28 ${-half * .94} .98 L ${-half} .61
    C ${-half} .30 ${-half * .88} 0 0 0 Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, head);
  el("ellipse", { cx: -half * .96, cy: .91, rx: .075, ry: .14, fill: "#cfb9aa", stroke: "#292725", "stroke-width": ".018" }, head);
  el("ellipse", { cx: half * .96, cy: .91, rx: .075, ry: .14, fill: "#cfb9aa", stroke: "#292725", "stroke-width": ".018" }, head);
  if (back) {
    path("M 0 .24 L 0 1.18", { fill: "none", stroke: "#a18e83", "stroke-width": ".012" }, head);
    path("M -.24 1.16 Q 0 1.22 .24 1.16", { fill: "none", stroke: "#a18e83", "stroke-width": ".012" }, head);
    return head;
  }

  const face = group("face-elements", parent);
  const faceScale = Number(c.morphology.headScale || 1);
  for (const [x, side] of [[-.25, "L"], [.25, "R"]]) {
    const eye = group("eye-" + side, face, { transform: `translate(${x} .88) scale(${faceScale})` });
    const eyeStyle = { standard: [.22, .072], narrow: [.19, .055], wide: [.24, .082], slanted: [.22, .065] }[c.face.eyeStyle] || [.22, .072];
    const [ew, eh] = eyeStyle;
    let d = `M ${-ew} 0 Q 0 ${-eh - .035} ${ew} 0 L ${ew - .025} .025 Q 0 ${-eh + .02} ${-ew + .025} .025 Z`;
    if (c.face.eyelid === "heavy") d = `M ${-ew} 0 Q 0 ${-eh - .06} ${ew} 0 L ${ew - .02} .05 Q 0 ${-eh + .015} ${-ew + .02} .05 Z`;
    if (c.face.eyelid === "sharp") d = `M ${-ew} .01 L 0 ${-eh - .02} L ${ew} -.015 L ${ew - .03} .04 L ${-ew + .025} .04 Z`;
    if (c.face.eyelid === "soft") d = `M ${-ew} .005 Q 0 ${-eh - .05} ${ew} .005 Q 0 ${-eh + .035} ${-ew} .005 Z`;
    path(d, { fill: "#242321", stroke: "#242321", "stroke-width": ".008" }, eye);
    if (["normal", "soft"].includes(c.face.eyelid)) path(`M ${-ew + .025} .02 Q 0 .09 ${ew - .025} .02`, { fill: "none", stroke: "#242321", "stroke-width": ".012" }, eye);
    const iw = .095, ih = ["half", "heavy"].includes(c.face.eyelid) ? .105 : .14;
    path(`M ${-iw} .01 L ${iw} .01 L ${iw - .012} ${ih} Q 0 ${ih + .025} ${-iw + .012} ${ih} Z`,
      { fill: c.face.iris === "light" ? "#bbb7ae" : "#77736d" }, eye);
    if (c.face.iris === "ring") el("ellipse", { cx: 0, cy: ih * .58, rx: .052, ry: .052, fill: "none", stroke: "#292725", "stroke-width": ".014" }, eye);
    if (c.face.iris === "split") path(`M ${-iw + .01} .02 H 0 V ${ih + .01} H ${-iw + .01} Z`, { fill: c.appearance.accent }, eye);
    if (c.face.iris === "dot") el("circle", { cx: 0, cy: ih * .58, r: .028, fill: "#242321" }, eye);
    if (c.face.iris === "cross") path("M -.04 .07 H .04 M 0 .03 V .11", { stroke: "#242321", "stroke-width": ".014" }, eye);
    else if (c.face.iris !== "dot") el("rect", { x: -.025, y: .01, width: .05, height: ih * .9, rx: .025, fill: "#242321" }, eye);
  }
  const nose = group("nose", face);
  path("M 0 1.02 L -.025 1.13 L .025 1.14", { fill: "none", stroke: "#8b776d", "stroke-width": ".012", "stroke-linecap": "round" }, nose);
  const mouth = group("mouth", face, { transform: "translate(0 1.28) scale(.01)" });
  const mouthShapes = {
    rest: ["M -13 0 Q 0 3 13 0", "none"],
    AI: ["M -27 -2 Q 0 -27 27 -2 Q 22 25 0 26 Q -22 22 -27 -2 Z", "#3c2025"],
    E: ["M -27 -2 Q 0 -16 27 -2 Q 16 12 0 12 Q -16 12 -27 -2 Z", "#3c2025"],
    O: ["M 0 -20 C 22 -20 23 16 0 22 C -23 16 -22 -20 0 -20 Z", "#3c2025"],
    U: ["M 0 -10 C 12 -10 13 9 0 12 C -13 9 -12 -10 0 -10 Z", "#3c2025"],
    CGKNRSTYZ: ["M -25 -2 Q 0 -11 25 -2 Q 0 7 -25 -2 Z", "#3c2025"],
    FV: ["M -24 -3 Q 0 -15 24 -3 Q 0 7 -24 -3 Z", "#3c2025"],
    L: ["M -25 -4 Q 0 -17 25 -4 Q 19 18 0 19 Q -19 15 -25 -4 Z", "#3c2025"],
    MBP: ["M -19 0 Q 0 5 19 0", "none"],
    WQ: ["M -15 -2 Q 0 -9 15 -2 Q 0 6 -15 -2 Z", "#3c2025"]
  };
  const [md, fill] = mouthShapes[c.face.mouth] || mouthShapes.rest;
  path(md, { fill, stroke: "#242321", "stroke-width": "1.8" }, mouth);
  if (["AI", "E"].includes(c.face.mouth)) path("M -20 -4 Q 0 -14 20 -4 L 17 1 Q 0 -3 -17 1 Z", { fill: "#f6eee1", stroke: "none" }, mouth);
  if (["AI", "O", "L"].includes(c.face.mouth)) path("M -11 13 Q 0 5 11 13 Q 7 21 0 21 Q -7 21 -11 13 Z", { fill: "#c85d69", stroke: "none" }, mouth);
  return head;
}

function drawHeadSide(parent, c, back = false) {
  const g = group("head-profile", parent, { transform: `scale(${Number(c.morphology.headScale || 1)} 1)` });
  const front = back ? -1 : 1;
  path(back
    ? "M -.34 .18 C -.52 .02 -.36 0 -.05 0 Q .39 .03 .39 .52 L .33 .98 Q .25 1.35 -.06 1.50 Q -.40 1.34 -.42 .83 Q -.48 .35 -.34 .18 Z"
    : "M -.34 .18 C -.52 .02 -.36 0 -.05 0 Q .39 .03 .39 .52 L .35 .81 L .57 .98 L .38 1.06 Q .32 1.35 -.06 1.50 Q -.40 1.34 -.42 .83 Q -.48 .35 -.34 .18 Z",
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, g);
  if (!back) {
    el("ellipse", { cx: -.36, cy: .91, rx: .07, ry: .13, fill: "#cfb9aa", stroke: "#292725", "stroke-width": ".018" }, g);
    path("M .40 1.08 Q .48 1.11 .43 1.14", { fill: "none", stroke: "#8b776d", "stroke-width": ".012" }, g);
    path("M .39 1.20 Q .46 1.23 .38 1.25", { fill: "none", stroke: "#292725", "stroke-width": ".014" }, g);
  }
}

function drawSideBody(parent, rig, back = false) {
  const y = rig.landmarks, g = group(back ? "side-back-body" : "side-front-body", parent);
  path(`M -.35 ${y.neckBase - .04}
    Q -.42 ${y.shoulder + .02} -.38 ${y.shoulder + .22}
    L -.34 ${y.chest + .12} Q -.30 ${y.waist} -.28 ${y.torsoBase}
    L -.34 ${y.hip - .42} Q -.35 ${y.hip - .08} -.25 ${y.hip}
    L .30 ${y.hip} Q .43 ${y.hip - .18} .38 ${y.hip - .48}
    L .39 ${y.torsoBase} Q .31 ${y.waist} .42 ${y.chest + .08}
    L .37 ${y.shoulder + .10} Q .33 ${y.shoulder} .18 ${y.shoulder - .02}
    L .17 ${y.neckBase} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, g);
  // Near-side arm in profile.
  const arm = group("side-arm", parent);
  const elbowY = rig.pivots.elbow_R.y, wristY = rig.pivots.wrist_R.y;
  path(`M .22 ${y.shoulder} Q .52 ${y.shoulder + .10} .48 ${y.shoulder + .45}
    L .51 ${(elbowY - .08).toFixed(3)} Q .55 ${(elbowY + .10).toFixed(3)} .47 ${(elbowY + .17).toFixed(3)}
    L .33 ${(elbowY + .12).toFixed(3)} L .32 ${(wristY - .08).toFixed(3)}
    Q .32 ${(wristY + .08).toFixed(3)} .22 ${(wristY + .05).toFixed(3)}
    L .17 ${(wristY - .10).toFixed(3)} L .20 ${(elbowY + .12).toFixed(3)}
    Q .19 ${(y.shoulder + .22).toFixed(3)} .22 ${y.shoulder} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".022" }, arm);
  const hand = group("side-hand", parent);
  path(`M .22 ${(wristY + .02).toFixed(3)} L .47 ${(wristY + .02).toFixed(3)}
    L .55 ${(wristY + .55).toFixed(3)} Q .56 ${(wristY + .75).toFixed(3)} .48 ${(wristY + .80).toFixed(3)}
    L .26 ${(wristY + .78).toFixed(3)} Q .22 ${(wristY + .70).toFixed(3)} .22 ${(wristY + .02).toFixed(3)} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".02" }, hand);

  const leg = group("side-leg", parent);
  path(`M -.18 ${y.hip - .05} Q -.35 ${y.hip + .08} -.32 ${y.knee - .16}
    L -.27 ${y.knee + .03} Q -.24 ${y.knee + .12} -.15 ${y.knee + .08}
    Q .08 ${y.knee + .06} .22 ${y.knee}
    L .25 ${y.hip + .10} Q .18 ${y.hip - .05} -.18 ${y.hip - .05} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025" }, leg);
  path(`M -.27 ${y.knee} Q -.34 ${y.knee + .35} -.28 ${y.ankle - .66}
    L -.20 ${y.ankle - .06} Q -.05 ${y.ankle + .02} .10 ${y.ankle - .06}
    L .16 ${y.ankle - .67} Q .19 ${y.knee + .28} .22 ${y.knee} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025" }, leg);
  const foot = group("side-foot", parent);
  path(`M -.22 ${y.ankle - .05} Q -.33 ${y.ankle - .04} -.38 ${y.sole - .16}
    L -.38 ${y.sole - .04} Q -.35 ${y.sole} -.22 ${y.sole}
    L .76 ${y.sole} Q .93 ${y.sole} .95 ${y.sole - .09}
    L .34 ${y.sole - .35} L .21 ${y.ankle - .05} Z`,
  { fill: "url(#skin)", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, foot);
  path(`M -.28 ${y.ankle + .02} L .18 ${y.ankle + .02}`, { stroke: "#9a887c", "stroke-width": ".012" }, leg);
  if (back) {
    path(`M -.02 ${y.neckBase + .18} L -.02 ${y.torsoBase - .1}`, { fill: "none", stroke: "#9c897d", "stroke-width": ".014" }, g);
  }
  return g;
}

function drawOverlays(parent, c, view, rig) {
  const a = c.appearance;
  if (a.clothesEnabled && a.clothingStyle !== "none") {
    const clothes = group("clothing-" + view, parent);
    if (view === "side") {
      path(`M -.38 ${rig.landmarks.shoulder - .08} Q .50 ${rig.landmarks.shoulder - .02} .43 ${rig.landmarks.chest}
        L .30 ${rig.landmarks.hip - .05} L -.30 ${rig.landmarks.hip - .05} L -.38 ${rig.landmarks.chest} Z`,
      { fill: "#8c8981", stroke: "#292725", "stroke-width": ".025" }, clothes);
      path(`M .04 ${rig.landmarks.shoulder + .08} L .04 ${rig.landmarks.hip - .1}`, { stroke: a.accent, "stroke-width": ".025" }, clothes);
    } else {
      path(`M -.40 ${rig.landmarks.shoulder} L -.80 ${rig.landmarks.shoulder + .15}
        L -.62 ${rig.landmarks.torsoBase + .05} L -.68 ${rig.landmarks.hip - .05}
        Q 0 ${rig.landmarks.hip + .02} .68 ${rig.landmarks.hip - .05}
        L .62 ${rig.landmarks.torsoBase + .05} L .80 ${rig.landmarks.shoulder + .15}
        L .40 ${rig.landmarks.shoulder} L 0 ${rig.landmarks.shoulder + .32} Z`,
      { fill: a.clothingStyle === "plain" ? "#aaa69e" : "#8c8981", stroke: "#292725", "stroke-width": ".025", "stroke-linejoin": "round" }, clothes);
      if (a.clothingStyle !== "plain") {
        path(`M 0 ${rig.landmarks.shoulder + .32} L 0 ${rig.landmarks.hip - .05}`, { stroke: a.accent, "stroke-width": ".025" }, clothes);
      }
    }
  }
  if (a.hairEnabled && a.hairStyle !== "none") {
    const hair = group("hair-" + view, parent);
    if (view === "side") {
      path("M -.40 .65 L -.48 .22 L -.25 -.08 L .12 -.03 L .40 .24 L .35 .55 L .20 .43 L .13 .75 L -.04 .52 L -.23 .72 Z",
        { fill: "#4b4948", stroke: "#242321", "stroke-width": ".025", "stroke-linejoin": "round" }, hair);
    } else {
      const shape = a.hairStyle === "short"
        ? "M -.53 .58 L -.46 .19 L -.10 -.06 L .39 .18 L .55 .59 L .32 .49 L .12 .68 L -.10 .51 L -.35 .66 Z"
        : a.hairStyle === "long"
          ? "M -.53 .60 L -.46 .19 L -.12 -.06 L .38 .12 L .54 .57 L .60 2.20 L .42 1.72 L .39 .72 L -.40 .70 L -.44 2.20 L -.60 2.30 Z"
          : "M -.53 .60 L -.46 .19 L -.27 -.05 L -.04 .12 L .22 -.08 L .49 .27 L .55 .64 L .40 .49 L .34 .79 L .18 .57 L .02 .82 L -.12 .58 L -.29 .77 L -.39 .48 Z";
      path(shape, { fill: "#4b4948", stroke: "#242321", "stroke-width": ".025", "stroke-linejoin": "round" }, hair);
      path("M -.18 .05 L -.05 .30 L .03 .02", { fill: "none", stroke: a.accent, "stroke-width": ".018" }, hair);
    }
  }
}

function addRigMarkers(svg, rig, view) {
  const g = group("rig-pivots", svg, { class: "rig-markers" });
  let points;
  if (view === "side") {
    const y = rig.landmarks;
    const elbowY = rig.pivots.elbow_R.y, wristY = rig.pivots.wrist_R.y;
    points = {
      root: { x: 0, y: y.sole }, crown: { x: -.02, y: y.crown },
      chin: { x: .40, y: y.chin }, neck: { x: .02, y: y.neckBase },
      shoulder_R: { x: .23, y: y.shoulder }, elbow_R: { x: .46, y: elbowY },
      wrist_R: { x: .37, y: wristY }, hand_tip_R: { x: .55, y: wristY + .85 },
      hip_R: { x: .04, y: y.hip }, knee_R: { x: .02, y: y.knee },
      ankle_R: { x: -.02, y: y.ankle }, toe_R: { x: .95, y: y.sole - .08 }
    };
  } else {
    points = rig.pivots;
  }
  Object.values(points).forEach(point => {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
    el("circle", { cx: point.x, cy: point.y, r: ".035", fill: "#a63b35", stroke: "#f7f5ef", "stroke-width": ".012" }, g);
  });
}

export function renderCharacter(character, view = "front", showRig = false) {
  const rig = deriveRig(character.morphology);
  const sideView = view === "side";
  const svg = el("svg", {
    xmlns: NS,
    viewBox: sideView ? "-1.0 -0.3 2.25 10.65" : "-1.85 -0.3 3.7 10.65",
    role: "img",
    "aria-label": character.name + " " + view + " orthographic view",
    preserveAspectRatio: "xMidYMin meet"
  });
  addDefs(svg);
  const root = group("character-" + view, svg);
  const back = view === "back";

  if (sideView) {
    drawHeadSide(root, character, false);
    drawSideBody(root, rig, false);
  } else {
    drawFrontArm(root, "L", rig);
    drawFrontArm(root, "R", rig);
    drawFrontLeg(root, "L", rig);
    drawFrontLeg(root, "R", rig);
    drawTorsoFront(root, rig, back);
    drawPelvisFront(root, rig);
    drawHeadFront(root, character, back);
  }

  if (sideView) {
    drawOverlays(root, character, "side", rig);
  } else {
    drawOverlays(root, character, view, rig);
  }
  if (showRig) addRigMarkers(root, rig, view);
  return svg;
}
