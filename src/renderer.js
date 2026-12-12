
import { SPEC, deriveRig } from "./geometry.js";

const NS = "http://www.w3.org/2000/svg";
const C = { skin: "#d8c9bd", light: "#e5d9ce", shadow: "#b8a69a", line: "#302e2d", detail: "#94847a", accent: "#a63b35" };
const E = (tag, attrs, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, String(value)));
  if (parent) parent.appendChild(node);
  return node;
};
const G = (name, parent, attrs) => E("g", Object.assign({ id: name, "data-layer": name }, attrs || {}), parent);
const P = (d, attrs, parent) => E("path", Object.assign({ d: d }, attrs || {}), parent);
const N = v => Number(v).toFixed(3);

function addDefs(svg) {
  const defs = E("defs", {}, svg);
  const skin = E("linearGradient", { id: "skin", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
  E("stop", { offset: "0%", "stop-color": C.light }, skin);
  E("stop", { offset: "55%", "stop-color": C.skin }, skin);
  E("stop", { offset: "100%", "stop-color": C.shadow }, skin);
  const limb = E("linearGradient", { id: "limb", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
  E("stop", { offset: "0%", "stop-color": "#e2d5ca" }, limb);
  E("stop", { offset: "58%", "stop-color": "#d1c0b4" }, limb);
  E("stop", { offset: "100%", "stop-color": "#bba99d" }, limb);
}

function drawHeadFront(parent, morphology, back) {
  const w = SPEC.widths.head * Number(morphology.headScale || 1), h = w / 2;
  const head = G(back ? "09-head-back" : "09-head-base", parent);
  const d = "M 0 0 C " + N(h * .78) + " 0 " + N(h) + " .24 " + N(h) + " .55 " +
    "L " + N(h * .96) + " .91 Q " + N(h * .91) + " 1.16 " + N(h * .65) + " 1.34 " +
    "Q " + N(h * .28) + " 1.50 0 1.50 Q " + N(-h * .28) + " 1.50 " + N(-h * .65) + " 1.34 " +
    "Q " + N(-h * .91) + " 1.16 " + N(-h * .96) + " .91 L " + N(-h) + " .55 " +
    "C " + N(-h) + " .24 " + N(-h * .78) + " 0 0 0 Z";
  P(d, { fill: "url(#skin)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, head);
  E("ellipse", { cx: N(-h * .97), cy: ".88", rx: ".075", ry: ".14", fill: C.skin, stroke: C.line, "stroke-width": ".016" }, head);
  E("ellipse", { cx: N(h * .97), cy: ".88", rx: ".075", ry: ".14", fill: C.skin, stroke: C.line, "stroke-width": ".016" }, head);
  if (back) {
    P("M -.30 .20 Q 0 .29 .30 .20 L .25 .94 Q 0 1.22 -.25 .94 Z", { fill: C.shadow, opacity: ".17", stroke: "none" }, head);
    P("M 0 .24 L 0 1.16 M -.20 1.20 Q 0 1.27 .20 1.20", { fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".7" }, head);
  }
  return head;
}

function drawNeck(parent) {
  const neck = G("08-neck", parent);
  P("M -.19 1.36 L -.18 1.91 Q 0 1.99 .18 1.91 L .19 1.36 Z", {
    fill: "url(#skin)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round"
  }, neck);
  P("M -.14 1.56 Q 0 1.65 .14 1.56", { fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".55" }, neck);
}

function drawArm(parent, side, rig) {
  const mirrored = G("03-arm-" + side, parent, { transform: side === "L" ? "scale(-1 1)" : "" });
  const s = rig.pivots.shoulder_R, e = rig.pivots.elbow_R, w = rig.pivots.wrist_R;
  const upper = G("upper-arm-" + side, mirrored);
  let d = "M " + N(s.x - .13) + " " + N(s.y - .08) +
    " C " + N(s.x + .12) + " " + N(s.y - .12) + " " + N(e.x + .17) + " " + N(e.y - .20) + " " + N(e.x + .15) + " " + N(e.y + .02) +
    " Q " + N(e.x + .14) + " " + N(e.y + .13) + " " + N(e.x + .025) + " " + N(e.y + .14) +
    " Q " + N(e.x - .13) + " " + N(e.y + .11) + " " + N(e.x - .13) + " " + N(e.y - .02) +
    " C " + N(s.x - .02) + " " + N(s.y + .36) + " " + N(s.x - .18) + " " + N(s.y + .12) + " " + N(s.x - .13) + " " + N(s.y - .08) + " Z";
  P(d, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, upper);

  const fore = G("forearm-" + side, mirrored);
  d = "M " + N(e.x + .13) + " " + N(e.y - .02) +
    " C " + N(e.x + .20) + " " + N(e.y + .12) + " " + N(w.x + .15) + " " + N(w.y - .30) + " " + N(w.x + .12) + " " + N(w.y - .03) +
    " L " + N(w.x + .105) + " " + N(w.y + .05) +
    " Q " + N(w.x + .08) + " " + N(w.y + .15) + " " + N(w.x - .065) + " " + N(w.y + .15) +
    " Q " + N(w.x - .14) + " " + N(w.y + .12) + " " + N(w.x - .12) + " " + N(w.y + .01) +
    " C " + N(e.x - .17) + " " + N(e.y + .28) + " " + N(e.x - .16) + " " + N(e.y + .06) + " " + N(e.x - .13) + " " + N(e.y - .02) + " Z";
  P(d, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, fore);

  const hand = G("hand-" + side, mirrored), x = w.x, y = w.y;
  d = "M " + N(x - .105) + " " + N(y + .08) +
    " Q " + N(x - .17) + " " + N(y + .10) + " " + N(x - .17) + " " + N(y + .25) +
    " L " + N(x - .205) + " " + N(y + .57) +
    " Q " + N(x - .22) + " " + N(y + .69) + " " + N(x - .15) + " " + N(y + .72) +
    " Q " + N(x - .085) + " " + N(y + .73) + " " + N(x - .07) + " " + N(y + .62) +
    " L " + N(x - .035) + " " + N(y + .80) +
    " Q " + N(x + .005) + " " + N(y + .88) + " " + N(x + .075) + " " + N(y + .82) +
    " L " + N(x + .105) + " " + N(y + .61) +
    " L " + N(x + .15) + " " + N(y + .77) +
    " Q " + N(x + .205) + " " + N(y + .83) + " " + N(x + .245) + " " + N(y + .75) +
    " L " + N(x + .19) + " " + N(y + .53) +
    " Q " + N(x + .27) + " " + N(y + .63) + " " + N(x + .31) + " " + N(y + .55) +
    " Q " + N(x + .34) + " " + N(y + .49) + " " + N(x + .26) + " " + N(y + .37) +
    " L " + N(x + .13) + " " + N(y + .10) +
    " Q " + N(x + .02) + " " + N(y + .02) + " " + N(x - .105) + " " + N(y + .08) + " Z";
  P(d, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".016", "stroke-linejoin": "round" }, hand);
  P("M " + N(x + .015) + " " + N(y + .34) + " L " + N(x + .035) + " " + N(y + .58) +
    " M " + N(x + .13) + " " + N(y + .34) + " L " + N(x + .16) + " " + N(y + .57) +
    " M " + N(x - .09) + " " + N(y + .34) + " L " + N(x - .105) + " " + N(y + .58), {
    fill: "none", stroke: C.detail, "stroke-width": ".011", "stroke-linecap": "round"
  }, hand);
}

function drawLeg(parent, side, rig) {
  const mirrored = G("04-leg-" + side, parent, { transform: side === "L" ? "scale(-1 1)" : "" });
  const hip = rig.pivots.hip_R, knee = rig.pivots.knee_R, ankle = rig.pivots.ankle_R, sole = rig.landmarks.sole;
  const thigh = G("thigh-" + side, mirrored);
  let d = "M .15 " + N(hip.y - .35) +
    " C .20 " + N(hip.y - .12) + " .62 " + N(hip.y - .10) + " .70 " + N(hip.y + .16) +
    " C .69 " + N(hip.y + .42) + " .55 " + N(knee.y - .45) + " .53 " + N(knee.y - .10) +
    " Q .52 " + N(knee.y + .015) + " .39 " + N(knee.y + .02) +
    " Q .23 " + N(knee.y + .015) + " .22 " + N(knee.y - .10) +
    " C .19 " + N(knee.y - .45) + " .12 " + N(hip.y + .10) + " .15 " + N(hip.y - .35) + " Z";
  P(d, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, thigh);

  const kneeGroup = G("knee-joint-" + side, mirrored);
  E("ellipse", { cx: ".375", cy: N(knee.y), rx: ".17", ry: ".11", fill: C.skin, stroke: C.line, "stroke-width": ".014" }, kneeGroup);

  const lower = G("lower-leg-" + side, mirrored);
  d = "M .22 " + N(knee.y - .02) +
    " Q .39 " + N(knee.y + .08) + " .53 " + N(knee.y - .02) +
    " C .57 " + N(knee.y + .35) + " .57 " + N(ankle.y - .76) + " .49 " + N(ankle.y - .24) +
    " Q .47 " + N(ankle.y - .04) + " .45 " + N(ankle.y + .01) +
    " Q .37 " + N(ankle.y + .045) + " .29 " + N(ankle.y + .01) +
    " C .25 " + N(ankle.y - .32) + " .20 " + N(knee.y + .35) + " .22 " + N(knee.y - .02) + " Z";
  P(d, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, lower);

  const foot = G("foot-" + side, mirrored);
  d = "M .29 " + N(ankle.y - .02) +
    " Q .38 " + N(ankle.y + .04) + " .47 " + N(ankle.y - .02) +
    " L .55 " + N(sole - .22) +
    " Q .64 " + N(sole - .08) + " .57 " + N(sole - .015) +
    " Q .39 " + N(sole + .035) + " .17 " + N(sole) +
    " Q .08 " + N(sole - .015) + " .13 " + N(sole - .13) + " Z";
  P(d, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, foot);
  P("M .16 9.91 Q .37 9.96 .58 9.91", { fill: "none", stroke: C.detail, "stroke-width": ".012", "stroke-linecap": "round" }, foot);
}

function drawTorso(parent, rig, back) {
  const y = rig.landmarks, w = rig.widths;
  const sw = w.shoulders / 2, cw = w.chest / 2, ww = w.waist / 2, hw = w.hips / 2;
  const torso = G(back ? "06-back-torso-pelvis" : "06-front-torso-pelvis", parent);
  let d = "M -.18 " + N(y.neckBase) +
    " L " + N(-sw * .38) + " " + N(y.shoulder - .06) +
    " Q " + N(-sw * .82) + " " + N(y.shoulder - .05) + " " + N(-sw) + " " + N(y.shoulder + .18) +
    " C " + N(-sw * .96) + " " + N(y.shoulder + .50) + " " + N(-cw * .94) + " " + N(y.chest + .16) + " " + N(-ww * 1.05) + " " + N(y.waist - .05) +
    " Q " + N(-ww * .96) + " " + N(y.waist + .22) + " " + N(-ww * 1.07) + " " + N(y.torsoBase - .02) +
    " C " + N(-ww * 1.16) + " " + N(y.torsoBase + .28) + " " + N(-hw * 1.01) + " " + N(y.hip - .20) + " " + N(-hw) + " " + N(y.hip - .04) +
    " C " + N(-hw * .99) + " " + N(y.hip + .11) + " " + N(-.58) + " " + N(y.hip + .22) + " " + N(-.43) + " " + N(y.hip + .08) +
    " C -.34 " + N(y.hip + .01) + " -.25 " + N(y.hip + .04) + " -.17 " + N(y.hip + .18) +
    " Q -.09 " + N(y.hip + .29) + " 0 " + N(y.hip + .28) +
    " Q .09 " + N(y.hip + .29) + " .17 " + N(y.hip + .18) +
    " C .25 " + N(y.hip + .04) + " .34 " + N(y.hip + .01) + " .43 " + N(y.hip + .08) +
    " C " + N(hw * .99) + " " + N(y.hip + .11) + " " + N(hw) + " " + N(y.hip - .04) + " " + N(hw) + " " + N(y.hip - .04) +
    " C " + N(hw * 1.01) + " " + N(y.hip - .20) + " " + N(ww * 1.16) + " " + N(y.torsoBase + .28) + " " + N(ww * 1.07) + " " + N(y.torsoBase - .02) +
    " Q " + N(ww * .96) + " " + N(y.waist + .22) + " " + N(ww * 1.05) + " " + N(y.waist - .05) +
    " C " + N(cw * .94) + " " + N(y.chest + .16) + " " + N(sw * .96) + " " + N(y.shoulder + .50) + " " + N(sw) + " " + N(y.shoulder + .18) +
    " Q " + N(sw * .82) + " " + N(y.shoulder - .05) + " .18 " + N(y.shoulder - .06) +
    " L .18 " + N(y.neckBase) + " Z";
  P(d, { fill: "url(#skin)", stroke: C.line, "stroke-width": ".020", "stroke-linejoin": "round" }, torso);

  if (back) {
    P("M -.53 " + N(y.shoulder + .48) + " Q -.37 " + N(y.shoulder + .34) + " -.12 " + N(y.shoulder + .48) +
      " Q 0 " + N(y.shoulder + .56) + " .12 " + N(y.shoulder + .48) +
      " Q .37 " + N(y.shoulder + .34) + " .53 " + N(y.shoulder + .48) +
      " Q .45 " + N(y.chest + .45) + " .30 " + N(y.waist - .12) +
      " Q 0 " + N(y.waist + .10) + " -.30 " + N(y.waist - .12) +
      " Q -.45 " + N(y.chest + .45) + " -.53 " + N(y.shoulder + .48) + " Z",
      { fill: C.shadow, opacity: ".16", stroke: "none" }, torso);
    P("M 0 " + N(y.neckBase + .10) + " L 0 " + N(y.torsoBase + .12), {
      fill: "none", stroke: C.detail, "stroke-width": ".014", opacity: ".7"
    }, torso);
    P("M -.22 " + N(y.torsoBase + .26) + " Q 0 " + N(y.hip - .12) + " .22 " + N(y.torsoBase + .26), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".65"
    }, torso);
  } else {
    P("M -.53 " + N(y.shoulder + .42) + " Q -.42 " + N(y.shoulder + .70) + " -.25 " + N(y.chest + .34) +
      " Q 0 " + N(y.chest + .49) + " .25 " + N(y.chest + .34) +
      " Q .42 " + N(y.shoulder + .70) + " .53 " + N(y.shoulder + .42),
      { fill: "none", stroke: C.skinDeep, "stroke-width": ".012", opacity: ".4" }, torso);
  }
}

function drawSide(parent, rig, morphology) {
  const y = rig.landmarks;
  const head = G("09-head-profile", parent, { transform: "scale(" + Number(morphology.headScale || 1) + " 1)" });
  P("M -.34 .13 C -.17 -.02 .25 -.03 .38 .25 Q .44 .44 .39 .70 L .44 .84 L .61 .98 Q .55 1.05 .43 1.07 L .40 1.20 Q .30 1.42 -.08 1.50 Q -.43 1.37 -.43 .95 L -.40 .42 Q -.40 .22 -.34 .13 Z", {
    fill: "url(#skin)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round"
  }, head);
  E("ellipse", { cx: "-.32", cy: ".91", rx: ".07", ry: ".14", fill: C.skin, stroke: C.line, "stroke-width": ".016" }, head);
  P("M .34 1.10 Q .43 1.13 .39 1.15", { fill: "none", stroke: C.detail, "stroke-width": ".012" }, head);

  const sideNeck = G("08-side-neck", parent);
  P("M -.10 1.38 Q .04 1.47 .17 1.39 L .18 " + N(y.neckBase) + " Q 0 " + N(y.neckBase + .06) + " -.18 " + N(y.neckBase) + " Z", { fill: "url(#skin)", stroke: C.line, "stroke-width": ".016" }, sideNeck);
  const torso = G("06-side-torso-pelvis", parent);
  P("M -.18 " + N(y.neckBase) +
    " Q -.35 " + N(y.shoulder - .05) + " -.38 " + N(y.shoulder + .18) +
    " Q -.40 " + N(y.chest + .14) + " -.30 " + N(y.waist) +
    " Q -.31 " + N(y.torsoBase + .18) + " -.27 " + N(y.hip - .08) +
    " Q -.20 " + N(y.hip + .04) + " .30 " + N(y.hip) +
    " Q .43 " + N(y.hip - .20) + " .38 " + N(y.torsoBase + .08) +
    " Q .28 " + N(y.waist + .10) + " .42 " + N(y.chest + .12) +
    " Q .45 " + N(y.shoulder + .32) + " .25 " + N(y.shoulder) + " L .16 " + N(y.neckBase) + " Z", {
    fill: "url(#skin)", stroke: C.line, "stroke-width": ".020", "stroke-linejoin": "round"
  }, torso);
  P("M -.25 " + N(y.shoulder + .48) + " Q -.10 " + N(y.shoulder + .68) + " .02 " + N(y.chest + .3) +
    " Q .10 " + N(y.waist) + " 0 " + N(y.torsoBase + .12), {
    fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".6"
  }, torso);

  const arm = G("03-side-arm", parent);
  const elbowY = rig.pivots.elbow_R.y, wristY = rig.pivots.wrist_R.y;
  P("M .18 " + N(y.shoulder) + " Q .47 " + N(y.shoulder + .06) + " .45 " + N(y.shoulder + .38) +
    " Q .46 " + N(elbowY - .12) + " .40 " + N(elbowY) +
    " L .27 " + N(elbowY + .06) + " Q .20 " + N(elbowY - .02) + " .22 " + N(y.shoulder + .40) +
    " Q .22 " + N(y.shoulder + .12) + " .18 " + N(y.shoulder) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round"
  }, arm);
  P("M .40 " + N(elbowY - .02) + " Q .50 " + N(elbowY + .08) + " .43 " + N(wristY - .10) +
    " L .38 " + N(wristY + .05) + " Q .28 " + N(wristY + .10) + " .25 " + N(wristY) +
    " L .27 " + N(elbowY + .10) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018"
  }, arm);
  P("M .25 " + N(wristY + .04) + " L .43 " + N(wristY + .03) +
    " L .49 " + N(wristY + .56) + " Q .50 " + N(wristY + .76) + " .42 " + N(wristY + .80) +
    " L .23 " + N(wristY + .78) + " Q .19 " + N(wristY + .69) + " .25 " + N(wristY + .04) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".016"
  }, arm);
  P("M .29 " + N(wristY + .34) + " L .31 " + N(wristY + .63) +
    " M .37 " + N(wristY + .35) + " L .39 " + N(wristY + .64), {
    fill: "none", stroke: C.detail, "stroke-width": ".011"
  }, arm);

  const leg = G("04-side-leg", parent);
  P("M -.22 " + N(y.hip - .08) + " Q -.38 " + N(y.hip + .05) + " -.29 " + N(y.knee - .08) +
    " Q -.16 " + N(y.knee + .10) + " .22 " + N(y.knee + .02) +
    " Q .35 " + N(y.hip + .16) + " .27 " + N(y.hip - .05) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018"
  }, leg);
  P("M -.29 " + N(y.knee - .04) + " Q -.34 " + N(y.knee + .30) + " -.25 " + N(y.ankle - .72) +
    " L -.16 " + N(y.ankle - .04) + " Q .02 " + N(y.ankle + .03) + " .16 " + N(y.ankle - .03) +
    " L .21 " + N(y.knee + .28) + " Q .24 " + N(y.knee + .08) + " .22 " + N(y.knee - .03) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018"
  }, leg);
  const foot = G("05-side-foot", parent);
  P("M -.18 " + N(y.ankle - .02) + " Q -.38 " + N(y.ankle + .06) + " -.39 " + N(y.sole - .13) +
    " Q -.42 " + N(y.sole - .015) + " -.27 " + N(y.sole) + " L .91 " + N(y.sole) +
    " Q 1.02 " + N(y.sole - .02) + " .94 " + N(y.sole - .14) +
    " L .35 " + N(y.sole - .40) + " L .18 " + N(y.ankle - .02) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round"
  }, foot);
}

function drawPivots(svg, rig, view) {
  const markers = G("rig-pivots", svg, { class: "rig-markers" });
  let points;
  if (view === "side") {
    points = {
      root: [0, 10], crown: [0, 0], chin: [.4, 1.5], neck: [0, 1.9],
      shoulder_R: [.22, rig.landmarks.shoulder], elbow_R: [.42, rig.pivots.elbow_R.y],
      wrist_R: [.34, rig.pivots.wrist_R.y], hand_tip_R: [.35, rig.pivots.hand_tip_R.y],
      hip_R: [.02, rig.landmarks.hip], knee_R: [.02, rig.landmarks.knee],
      ankle_R: [-.02, rig.landmarks.ankle], toe_R: [.95, 9.92]
    };
  } else {
    points = {};
    Object.keys(rig.pivots).forEach(key => { points[key] = [rig.pivots[key].x, rig.pivots[key].y]; });
  }
  Object.keys(points).forEach(key => {
    E("circle", { cx: points[key][0], cy: points[key][1], r: ".035", fill: C.accent, stroke: "#fffaf3", "stroke-width": ".012", "data-pivot": key }, markers);
  });
}

export function renderCharacter(character, view, showRig) {
  const rig = deriveRig(character.morphology);
  const side = view === "side";
  const svg = E("svg", {
    xmlns: NS,
    viewBox: side ? "-.72 -.25 1.9 10.5" : "-1.58 -.25 3.16 10.5",
    role: "img",
    "aria-label": (character.name || "Character") + " " + view + " base anatomy",
    preserveAspectRatio: "xMidYMin meet",
    "data-view": view,
    "data-height-unit": "u"
  });
  addDefs(svg);
  const root = G("character-base-" + view, svg);

  if (side) {
    drawSide(root, rig, character.morphology);
  } else {
    drawLeg(root, "L", rig);
    drawLeg(root, "R", rig);
    drawArm(root, "L", rig);
    drawArm(root, "R", rig);
    drawTorso(root, rig, view === "back");
    drawNeck(root);
    drawHeadFront(root, character.morphology, view === "back");
  }

  if (showRig) drawPivots(root, rig, view);
  return svg;
}
