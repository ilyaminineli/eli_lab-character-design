import { SPEC, deriveRig } from "./geometry.js";

const NS = "http://www.w3.org/2000/svg";
const C = {
  skin: "#d8d0c8",
  skinLight: "#e6dfd7",
  skinMid: "#c9c0b7",
  skinShadow: "#b2a69c",
  shade: "#9e9187",
  line: "#2d2b2a",
  detail: "#7d726a",
  accent: "#a63b35"
};
const E = (tag, attrs, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, String(value)));
  if (parent) parent.appendChild(node);
  return node;
};
const G = (name, parent, attrs) => E("g", Object.assign({ id: name, "data-layer": name }, attrs || {}), parent);
const P = (d, attrs, parent) => E("path", Object.assign({ d: d }, attrs || {}), parent);
const N = value => Number(value).toFixed(3);

function addDefs(svg) {
  const defs = E("defs", {}, svg);
  const skin = E("linearGradient", { id: "skin", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  E("stop", { offset: "0%", "stop-color": C.skinLight }, skin);
  E("stop", { offset: "48%", "stop-color": C.skin }, skin);
  E("stop", { offset: "100%", "stop-color": C.skinMid }, skin);
  const limb = E("linearGradient", { id: "limb", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
  E("stop", { offset: "0%", "stop-color": C.skinLight }, limb);
  E("stop", { offset: "52%", "stop-color": C.skin }, limb);
  E("stop", { offset: "100%", "stop-color": C.skinMid }, limb);
}

function mirrored(parent, name, side) {
  return G(name, parent, { transform: side === "L" ? "scale(-1 1)" : "translate(0 0)" });
}

function drawHead(parent, morphology, back) {
  const width = SPEC.widths.head * Number(morphology.headScale || 1);
  const half = width / 2;
  const group = G(back ? "09-head-back" : "09-head-base", parent);
  const d = [
    "M 0 0",
    "C " + N(half * .76) + " 0 " + N(half) + " .23 " + N(half) + " .53",
    "L " + N(half * .97) + " .88",
    "Q " + N(half * .88) + " 1.18 " + N(half * .61) + " 1.36",
    "Q " + N(half * .27) + " 1.50 0 1.50",
    "Q " + N(-half * .27) + " 1.50 " + N(-half * .61) + " 1.36",
    "Q " + N(-half * .88) + " 1.18 " + N(-half * .97) + " .88",
    "L " + N(-half) + " .53",
    "C " + N(-half) + " .23 " + N(-half * .76) + " 0 0 0 Z"
  ].join(" ");
  P(d, { fill: "url(#skin)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, group);
  E("ellipse", { cx: N(-half * .97), cy: ".88", rx: ".067", ry: ".13", fill: C.skinMid, stroke: C.line, "stroke-width": ".014" }, group);
  E("ellipse", { cx: N(half * .97), cy: ".88", rx: ".067", ry: ".13", fill: C.skinMid, stroke: C.line, "stroke-width": ".014" }, group);
  if (back) {
    P("M -.29 .18 Q 0 .28 .29 .18 L .22 .90 Q 0 1.17 -.22 .90 Z", {
      fill: C.shade, opacity: ".10", stroke: "none"
    }, group);
    P("M 0 .24 Q -.015 .70 0 1.15", { fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".48" }, group);
    P("M -.18 1.20 Q 0 1.26 .18 1.20", { fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".45" }, group);
  }
  return group;
}

function drawNeck(parent, rig) {
  const y = rig.landmarks;
  const neck = G("08-neck", parent);
  P("M -.145 1.37 Q -.17 1.57 -.18 " + N(y.neckBase) +
    " Q 0 " + N(y.neckBase + .055) + " .18 " + N(y.neckBase) +
    " L .145 1.37 Q 0 1.44 -.145 1.37 Z", {
    fill: "url(#skin)", stroke: C.line, "stroke-width": ".017", "stroke-linejoin": "round"
  }, neck);
  P("M -.13 1.60 Q -.04 1.69 0 1.78 Q .04 1.69 .13 1.60", {
    fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".48"
  }, neck);
}

function drawArm(parent, side, rig) {
  const arm = mirrored(parent, "03-arm-" + side, side);
  const shoulder = rig.pivots.shoulder_R;
  const elbow = rig.pivots.elbow_R;
  const wrist = rig.pivots.wrist_R;
  const sx = shoulder.x, sy = shoulder.y, ex = elbow.x, ey = elbow.y, wx = wrist.x, wy = wrist.y;

  const upper = G("upper-arm-" + side, arm);
  const upperD = [
    "M " + N(sx - .11) + " " + N(sy + .12),
    "C " + N(sx + .06) + " " + N(sy + .10) + " " + N(ex + .18) + " " + N(ey - .25) + " " + N(ex + .15) + " " + N(ey - .015),
    "Q " + N(ex + .17) + " " + N(ey + .13) + " " + N(ex + .035) + " " + N(ey + .14),
    "Q " + N(ex - .10) + " " + N(ey + .13) + " " + N(ex - .135) + " " + N(ey + .035),
    "C " + N(sx - .14) + " " + N(sy + .43) + " " + N(sx - .20) + " " + N(sy + .30) + " " + N(sx - .11) + " " + N(sy + .12) + " Z"
  ].join(" ");
  P(upperD, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".017", "stroke-linejoin": "round" }, upper);
  P("M " + N(sx - .02) + " " + N(sy + .18) +
    " Q " + N(sx + .10) + " " + N(sy + .34) + " " + N(ex + .02) + " " + N(ey - .17) +
    " L " + N(ex - .08) + " " + N(ey + .02) +
    " Q " + N(sx + .04) + " " + N(sy + .58) + " " + N(sx - .02) + " " + N(sy + .18) + " Z", {
    fill: C.shade, stroke: "none", opacity: ".13"
  }, upper);
  P("M " + N(sx - .08) + " " + N(sy + .15) + " Q " + N(sx - .14) + " " + N(sy + .42) + " " + N(sx - .11) + " " + N(ey - .12), {
    fill: "none", stroke: C.detail, "stroke-width": ".010", opacity: ".38"
  }, upper);

  const forearm = G("forearm-" + side, arm);
  const foreD = [
    "M " + N(ex + .14) + " " + N(ey - .02),
    "C " + N(ex + .25) + " " + N(ey + .16) + " " + N(wx + .14) + " " + N(wy - .34) + " " + N(wx + .105) + " " + N(wy - .035),
    "Q " + N(wx + .10) + " " + N(wy + .11) + " " + N(wx + .055) + " " + N(wy + .14),
    "Q " + N(wx - .065) + " " + N(wy + .17) + " " + N(wx - .12) + " " + N(wy + .09),
    "C " + N(ex - .18) + " " + N(ey + .42) + " " + N(ex - .17) + " " + N(ey + .10) + " " + N(ex - .13) + " " + N(ey - .02) + " Z"
  ].join(" ");
  P(foreD, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".017", "stroke-linejoin": "round" }, forearm);
  P("M " + N(ex - .10) + " " + N(ey + .20) +
    " Q " + N(ex + .01) + " " + N(ey + .34) + " " + N(wx - .02) + " " + N(wy - .17) +
    " L " + N(wx - .10) + " " + N(wy + .02) +
    " Q " + N(ex - .20) + " " + N(ey + .44) + " " + N(ex - .10) + " " + N(ey + .20) + " Z", {
    fill: C.shade, stroke: "none", opacity: ".12"
  }, forearm);
  P("M " + N(ex - .095) + " " + N(ey + .17) + " Q " + N(ex - .015) + " " + N(ey + .25) + " " + N(ex + .09) + " " + N(ey + .19), {
    fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".62"
  }, forearm);
  P("M " + N(wx - .10) + " " + N(wy - .11) + " Q " + N(wx - .015) + " " + N(wy - .04) + " " + N(wx + .075) + " " + N(wy - .11), {
    fill: "none", stroke: C.detail, "stroke-width": ".009", opacity: ".30"
  }, forearm);

  const hand = G("hand-" + side, arm);
  const handD = [
    "M " + N(wx - .105) + " " + N(wy + .075),
    "Q " + N(wx - .165) + " " + N(wy + .11) + " " + N(wx - .17) + " " + N(wy + .25),
    "L " + N(wx - .19) + " " + N(wy + .49),
    "Q " + N(wx - .205) + " " + N(wy + .59) + " " + N(wx - .145) + " " + N(wy + .62),
    "Q " + N(wx - .09) + " " + N(wy + .64) + " " + N(wx - .065) + " " + N(wy + .55),
    "L " + N(wx - .035) + " " + N(wy + .73),
    "Q " + N(wx + .005) + " " + N(wy + .80) + " " + N(wx + .065) + " " + N(wy + .75),
    "L " + N(wx + .09) + " " + N(wy + .56),
    "L " + N(wx + .14) + " " + N(wy + .70),
    "Q " + N(wx + .19) + " " + N(wy + .76) + " " + N(wx + .225) + " " + N(wy + .68),
    "L " + N(wx + .18) + " " + N(wy + .47),
    "Q " + N(wx + .255) + " " + N(wy + .57) + " " + N(wx + .29) + " " + N(wy + .50),
    "Q " + N(wx + .31) + " " + N(wy + .43) + " " + N(wx + .23) + " " + N(wy + .32),
    "L " + N(wx + .12) + " " + N(wy + .10),
    "Q " + N(wx + .025) + " " + N(wy + .015) + " " + N(wx - .105) + " " + N(wy + .075) + " Z"
  ].join(" ");
  P(handD, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".015", "stroke-linejoin": "round" }, hand);
  P("M " + N(wx - .09) + " " + N(wy + .37) + " Q " + N(wx - .09) + " " + N(wy + .47) + " " + N(wx - .085) + " " + N(wy + .55) +
    " M " + N(wx - .015) + " " + N(wy + .38) + " L " + N(wx + .005) + " " + N(wy + .57) +
    " M " + N(wx + .105) + " " + N(wy + .37) + " L " + N(wx + .13) + " " + N(wy + .55), {
    fill: "none", stroke: C.detail, "stroke-width": ".010", "stroke-linecap": "round", opacity: ".75"
  }, hand);
}

function drawLeg(parent, side, rig) {
  const leg = mirrored(parent, "04-leg-" + side, side);
  const hip = rig.pivots.hip_R, knee = rig.pivots.knee_R, ankle = rig.pivots.ankle_R;
  const sole = rig.landmarks.sole;

  const thigh = G("thigh-" + side, leg);
  const thighD = [
    "M .13 " + N(hip.y - .34),
    "C .23 " + N(hip.y - .43) + " .61 " + N(hip.y - .38) + " .72 " + N(hip.y - .08),
    "C .78 " + N(hip.y + .24) + " .64 " + N(knee.y - .37) + " .56 " + N(knee.y - .09),
    "Q .53 " + N(knee.y + .035) + " .40 " + N(knee.y + .035),
    "Q .26 " + N(knee.y + .03) + " .23 " + N(knee.y - .09),
    "C .16 " + N(knee.y - .48) + " .09 " + N(hip.y + .13) + " .13 " + N(hip.y - .34) + " Z"
  ].join(" ");
  P(thighD, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, thigh);
  P("M .56 " + N(hip.y + .06) +
    " Q .57 " + N(knee.y - .55) + " .46 " + N(knee.y - .10) +
    " L .34 " + N(knee.y - .13) +
    " Q .43 " + N(knee.y - .62) + " .40 " + N(hip.y + .20) + " Z", {
    fill: C.shade, stroke: "none", opacity: ".12"
  }, thigh);
  P("M .23 " + N(hip.y + .12) + " Q .34 " + N(hip.y + .02) + " .48 " + N(hip.y + .12), {
    fill: "none", stroke: C.detail, "stroke-width": ".010", opacity: ".42"
  }, thigh);

  const kneeGroup = G("knee-" + side, leg);
  P("M .255 " + N(knee.y - .045) + " L .39 " + N(knee.y + .06) + " L .53 " + N(knee.y - .04) +
    " L .48 " + N(knee.y + .10) + " Q .39 " + N(knee.y + .14) + " .30 " + N(knee.y + .09) + " Z", {
    fill: C.shade, stroke: "none", opacity: ".12"
  }, kneeGroup);
  P("M .245 " + N(knee.y - .015) + " Q .39 " + N(knee.y + .065) + " .545 " + N(knee.y - .015), {
    fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".72"
  }, kneeGroup);

  const lower = G("lower-leg-" + side, leg);
  const lowerD = [
    "M .23 " + N(knee.y - .055),
    "Q .39 " + N(knee.y + .055) + " .56 " + N(knee.y - .05),
    "C .63 " + N(knee.y + .27) + " .55 " + N(ankle.y - .60) + " .48 " + N(ankle.y - .21),
    "Q .46 " + N(ankle.y + .02) + " .36 " + N(ankle.y + .035),
    "Q .27 " + N(ankle.y + .03) + " .245 " + N(ankle.y - .10),
    "C .20 " + N(knee.y + .32) + " .18 " + N(knee.y + .09) + " .23 " + N(knee.y - .055) + " Z"
  ].join(" ");
  P(lowerD, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, lower);
  P("M .50 " + N(knee.y + .38) + " Q .47 " + N(knee.y + .77) + " .39 " + N(ankle.y - .42), {
    fill: "none", stroke: C.detail, "stroke-width": ".010", opacity: ".34"
  }, lower);

  const foot = G("foot-" + side, leg);
  const footD = [
    "M .27 " + N(ankle.y - .025),
    "Q .38 " + N(ankle.y + .035) + " .48 " + N(ankle.y - .025),
    "L .57 " + N(sole - .24),
    "Q .71 " + N(sole - .17) + " .74 " + N(sole - .055),
    "Q .73 " + N(sole + .015) + " .61 " + N(sole + .005),
    "Q .37 " + N(sole + .015) + " .16 " + N(sole - .005),
    "Q .08 " + N(sole - .035) + " .15 " + N(sole - .15),
    "L .27 " + N(sole - .39) + " Z"
  ].join(" ");
  P(footD, { fill: "url(#limb)", stroke: C.line, "stroke-width": ".016", "stroke-linejoin": "round" }, foot);
  P("M .27 " + N(sole - .055) + " Q .31 " + N(sole - .005) + " .35 " + N(sole - .04) +
    " M .39 " + N(sole - .055) + " Q .43 " + N(sole - .005) + " .47 " + N(sole - .04) +
    " M .51 " + N(sole - .055) + " Q .55 " + N(sole - .005) + " .59 " + N(sole - .04), {
    fill: "none", stroke: C.detail, "stroke-width": ".009", "stroke-linecap": "round"
  }, foot);
}

function drawTorso(parent, rig, back) {
  const y = rig.landmarks;
  const width = rig.widths;
  const sw = width.shoulders / 2;
  const cw = width.chest / 2;
  const ww = width.waist / 2;
  const hw = width.hips / 2;

  const fillGroup = G(back ? "06-back-core" : "06-front-core", parent);
  const ribcage = [
    "M -.16 " + N(y.neckBase),
    "C -.25 " + N(y.neckBase + .05) + " " + N(-sw * .42) + " " + N(y.shoulder - .06) + " " + N(-sw * .76) + " " + N(y.shoulder + .02),
    "C " + N(-sw * .98) + " " + N(y.shoulder + .12) + " " + N(-sw) + " " + N(y.shoulder + .34) + " " + N(-sw * .94) + " " + N(y.shoulder + .59),
    "C " + N(-sw * .89) + " " + N(y.chest + .12) + " " + N(-cw * .84) + " " + N(y.waist - .18) + " " + N(-ww * 1.02) + " " + N(y.waist + .05),
    "Q " + N(-ww * 1.13) + " " + N(y.waist + .29) + " " + N(-ww * 1.02) + " " + N(y.torsoBase + .12),
    "L " + N(ww * 1.02) + " " + N(y.torsoBase + .12),
    "Q " + N(ww * 1.13) + " " + N(y.waist + .29) + " " + N(ww * 1.02) + " " + N(y.waist + .05),
    "C " + N(cw * .84) + " " + N(y.waist - .18) + " " + N(sw * .89) + " " + N(y.chest + .12) + " " + N(sw * .94) + " " + N(y.shoulder + .59),
    "C " + N(sw) + " " + N(y.shoulder + .34) + " " + N(sw * .98) + " " + N(y.shoulder + .12) + " " + N(sw * .76) + " " + N(y.shoulder + .02),
    "C .42 " + N(y.shoulder - .06) + " .25 " + N(y.neckBase + .05) + " .16 " + N(y.neckBase) + " Z"
  ].join(" ");
  P(ribcage, { fill: "url(#skin)", stroke: "none" }, fillGroup);

  const pelvis = G("07-pelvis-mass", parent);
  const pelvisD = [
    "M " + N(-ww * 1.00) + " " + N(y.torsoBase - .12),
    "Q " + N(-hw * .92) + " " + N(y.torsoBase + .02) + " " + N(-hw) + " " + N(y.hip - .34),
    "C " + N(-hw * 1.05) + " " + N(y.hip - .04) + " " + N(-hw * .74) + " " + N(y.hip + .08) + " " + N(-hw * .43) + " " + N(y.hip + .17),
    "Q -.17 " + N(y.hip + .22) + " 0 " + N(y.hip + .15),
    "Q .17 " + N(y.hip + .22) + " " + N(hw * .43) + " " + N(y.hip + .17),
    "C " + N(hw * .74) + " " + N(y.hip + .08) + " " + N(hw * 1.05) + " " + N(y.hip - .04) + " " + N(hw) + " " + N(y.hip - .34),
    "Q " + N(hw * .92) + " " + N(y.torsoBase + .02) + " " + N(ww) + " " + N(y.torsoBase - .12) + " Z"
  ].join(" ");
  P(pelvisD, { fill: "url(#skin)", stroke: "none" }, pelvis);

  // One continuous external contour: no horizontal lower edge, so the pelvis cannot read as a garment hem.
  const contour = [
    "M -.16 " + N(y.neckBase),
    "C -.28 " + N(y.neckBase + .05) + " " + N(-sw * .42) + " " + N(y.shoulder - .06) + " " + N(-sw * .76) + " " + N(y.shoulder + .02),
    "C " + N(-sw * .98) + " " + N(y.shoulder + .12) + " " + N(-sw) + " " + N(y.shoulder + .34) + " " + N(-sw * .94) + " " + N(y.shoulder + .59),
    "C " + N(-sw * .90) + " " + N(y.chest + .15) + " " + N(-cw * .84) + " " + N(y.waist - .18) + " " + N(-ww * 1.02) + " " + N(y.waist + .05),
    "Q " + N(-ww * 1.14) + " " + N(y.waist + .30) + " " + N(-ww * 1.02) + " " + N(y.torsoBase + .10),
    "C " + N(-hw * .98) + " " + N(y.torsoBase + .22) + " " + N(-hw * 1.05) + " " + N(y.hip - .06) + " " + N(-hw) + " " + N(y.hip - .32),
    "Q " + N(-hw * .96) + " " + N(y.hip + .03) + " " + N(-hw * .45) + " " + N(y.hip + .18),
    "Q -.16 " + N(y.hip + .26) + " 0 " + N(y.hip + .16),
    "Q .16 " + N(y.hip + .26) + " " + N(hw * .45) + " " + N(y.hip + .18),
    "Q " + N(hw * .96) + " " + N(y.hip + .03) + " " + N(hw) + " " + N(y.hip - .32),
    "C " + N(hw * 1.05) + " " + N(y.hip - .06) + " " + N(hw * .98) + " " + N(y.torsoBase + .22) + " " + N(ww * 1.02) + " " + N(y.torsoBase + .10),
    "Q " + N(ww * 1.14) + " " + N(y.waist + .30) + " " + N(ww * 1.02) + " " + N(y.waist + .05),
    "C " + N(cw * .84) + " " + N(y.waist - .18) + " " + N(sw * .90) + " " + N(y.chest + .15) + " " + N(sw * .94) + " " + N(y.shoulder + .59),
    "C " + N(sw) + " " + N(y.shoulder + .34) + " " + N(sw * .98) + " " + N(y.shoulder + .12) + " " + N(sw * .76) + " " + N(y.shoulder + .02),
    "C " + N(sw * .42) + " " + N(y.neckBase + .05) + " .28 " + N(y.neckBase + .05) + " .16 " + N(y.neckBase) + " Z"
  ].join(" ");
  P(contour, { fill: "none", stroke: C.line, "stroke-width": ".020", "stroke-linejoin": "round", "stroke-linecap": "round" }, fillGroup);

  const planes = G(back ? "06-back-planes" : "06-front-planes", parent);
  if (back) {
    P("M -.66 " + N(y.shoulder + .42) + " Q -.46 " + N(y.shoulder + .55) + " -.24 " + N(y.chest + .15) +
      " Q -.20 " + N(y.chest + .36) + " -.34 " + N(y.waist - .02) +
      " Q -.48 " + N(y.chest + .42) + " -.66 " + N(y.shoulder + .42) + " Z", {
      fill: C.shade, opacity: ".19", stroke: "none"
    }, planes);
    P("M .66 " + N(y.shoulder + .42) + " Q .46 " + N(y.shoulder + .55) + " .24 " + N(y.chest + .15) +
      " Q .20 " + N(y.chest + .36) + " .34 " + N(y.waist - .02) +
      " Q .48 " + N(y.chest + .42) + " .66 " + N(y.shoulder + .42) + " Z", {
      fill: C.shade, opacity: ".14", stroke: "none"
    }, planes);
    P("M 0 " + N(y.shoulder + .26) + " Q -.02 " + N(y.chest + .12) + " 0 " + N(y.torsoBase + .04), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".6"
    }, planes);
    P("M -.55 " + N(y.shoulder + .40) + " Q -.38 " + N(y.shoulder + .72) + " -.16 " + N(y.chest + .22) +
      " M .55 " + N(y.shoulder + .40) + " Q .38 " + N(y.shoulder + .72) + " .16 " + N(y.chest + .22), {
      fill: "none", stroke: C.detail, "stroke-width": ".014", opacity: ".68"
    }, planes);
    P("M -.20 " + N(y.torsoBase + .34) + " Q 0 " + N(y.torsoBase + .43) + " .20 " + N(y.torsoBase + .34), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".52"
    }, planes);
  } else {
    P("M -.70 " + N(y.shoulder + .28) + " Q -.57 " + N(y.shoulder + .60) + " -.49 " + N(y.chest + .05) +
      " L -.42 " + N(y.waist - .12) + " Q -.53 " + N(y.chest + .46) + " -.70 " + N(y.shoulder + .28) + " Z", {
      fill: C.shade, opacity: ".14", stroke: "none"
    }, planes);
    P("M .70 " + N(y.shoulder + .28) + " Q .57 " + N(y.shoulder + .60) + " .49 " + N(y.chest + .05) +
      " L .42 " + N(y.waist - .12) + " Q .53 " + N(y.chest + .46) + " .70 " + N(y.shoulder + .28) + " Z", {
      fill: C.shade, opacity: ".09", stroke: "none"
    }, planes);
    P("M -.58 " + N(y.shoulder + .35) + " Q -.36 " + N(y.shoulder + .57) + " -.08 " + N(y.shoulder + .48) +
      " M .58 " + N(y.shoulder + .35) + " Q .36 " + N(y.shoulder + .57) + " .08 " + N(y.shoulder + .48), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".68"
    }, planes);
    P("M -.39 " + N(y.hip - .20) + " Q -.28 " + N(y.hip - .03) + " -.12 " + N(y.hip + .05) +
      " M .39 " + N(y.hip - .20) + " Q .28 " + N(y.hip - .03) + " .12 " + N(y.hip + .05), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".62"
    }, planes);
  }
}

function drawProfile(parent, rig, morphology, back) {
  const y = rig.landmarks;

  // Side-view limbs are placed behind the torso so their roots disappear naturally into the body.
  const leg = G("04-profile-leg", parent);
  P("M -.25 " + N(y.hip - .10) + " Q -.48 " + N(y.hip + .14) + " -.37 " + N(y.knee - .10) +
    " Q -.24 " + N(y.knee + .08) + " .10 " + N(y.knee + .04) +
    " Q .34 " + N(y.knee + .01) + " .27 " + N(y.hip - .08) +
    " Q .10 " + N(y.hip - .22) + " -.25 " + N(y.hip - .10) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round"
  }, leg);
  P("M -.37 " + N(y.knee - .045) + " Q -.40 " + N(y.knee + .27) + " -.24 " + N(y.ankle - .60) +
    " Q -.18 " + N(y.ankle + .02) + " -.02 " + N(y.ankle + .035) +
    " Q .15 " + N(y.ankle + .02) + " .16 " + N(y.knee + .24) +
    " L .22 " + N(y.knee - .01) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round"
  }, leg);
  P("M -.26 " + N(y.knee + .28) + " Q -.12 " + N(y.knee + .62) + " -.10 " + N(y.ankle - .48) +
    " M .15 " + N(y.knee + .34) + " Q .08 " + N(y.knee + .78) + " .07 " + N(y.ankle - .38), {
    fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".55"
  }, leg);
  P("M -.34 " + N(y.knee - .02) + " Q -.13 " + N(y.knee + .08) + " .12 " + N(y.knee + .02), {
    fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".70"
  }, leg);
  const foot = G("05-profile-foot", parent);
  P("M -.16 " + N(y.ankle - .025) + " Q -.38 " + N(y.ankle + .03) + " -.43 " + N(y.sole - .13) +
    " Q -.46 " + N(y.sole - .02) + " -.30 " + N(y.sole) + " L .91 " + N(y.sole) +
    " Q 1.00 " + N(y.sole - .02) + " .93 " + N(y.sole - .14) +
    " L .36 " + N(y.sole - .38) + " L .18 " + N(y.ankle - .025) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".016", "stroke-linejoin": "round"
  }, foot);

  const arm = G("03-profile-arm", parent);
  const elbowY = rig.pivots.elbow_R.y, wristY = rig.pivots.wrist_R.y;
  P("M .16 " + N(y.shoulder + .06) + " Q .43 " + N(y.shoulder + .02) + " .46 " + N(y.shoulder + .35) +
    " L .43 " + N(elbowY - .08) + " Q .43 " + N(elbowY + .10) + " .31 " + N(elbowY + .08) +
    " Q .22 " + N(elbowY + .02) + " .23 " + N(y.shoulder + .40) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".016", "stroke-linejoin": "round"
  }, arm);
  P("M .31 " + N(elbowY + .015) + " Q .44 " + N(elbowY + .12) + " .38 " + N(wristY - .03) +
    " L .35 " + N(wristY + .07) + " Q .25 " + N(wristY + .14) + " .18 " + N(wristY + .07) +
    " Q .16 " + N(wristY - .04) + " .23 " + N(elbowY + .10) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".016"
  }, arm);
  P("M .18 " + N(wristY + .04) + " L .36 " + N(wristY + .04) +
    " L .42 " + N(wristY + .55) + " Q .43 " + N(wristY + .70) + " .34 " + N(wristY + .75) +
    " L .18 " + N(wristY + .72) + " Q .14 " + N(wristY + .61) + " .18 " + N(wristY + .04) + " Z", {
    fill: "url(#limb)", stroke: C.line, "stroke-width": ".015"
  }, arm);
  P("M .36 " + N(y.shoulder + .43) + " Q .43 " + N(elbowY - .12) + " .29 " + N(elbowY + .10) +
    " M .28 " + N(elbowY + .28) + " Q .30 " + N(wristY - .18) + " .24 " + N(wristY + .01), {
    fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".60"
  }, arm);

  // One continuous profile torso: posterior curve, ribcage, waist and pelvic projection.
  const body = G("06-profile-core", parent);
  const bodyD = [
    "M -.16 " + N(y.neckBase),
    "C -.30 " + N(y.neckBase + .05) + " -.42 " + N(y.shoulder - .02) + " -.40 " + N(y.shoulder + .25),
    "C -.39 " + N(y.chest + .16) + " -.34 " + N(y.waist - .12) + " -.37 " + N(y.torsoBase + .02),
    "C -.38 " + N(y.hip - .18) + " -.51 " + N(y.hip + .02) + " -.43 " + N(y.hip + .12),
    "Q -.31 " + N(y.hip + .23) + " -.10 " + N(y.hip + .16),
    "C .13 " + N(y.hip + .13) + " .35 " + N(y.hip - .08) + " .38 " + N(y.torsoBase + .04),
    "C .33 " + N(y.waist + .12) + " .47 " + N(y.chest + .16) + " .43 " + N(y.shoulder + .30),
    "Q .40 " + N(y.shoulder + .07) + " .19 " + N(y.shoulder),
    "L .16 " + N(y.neckBase) + " Z"
  ].join(" ");
  P(bodyD, { fill: "url(#skin)", stroke: C.line, "stroke-width": ".020", "stroke-linejoin": "round" }, body);
  if (back) {
    P("M -.34 " + N(y.shoulder + .34) + " Q -.22 " + N(y.chest + .13) + " -.25 " + N(y.waist - .08) +
      " L -.34 " + N(y.waist + .04) + " Z", { fill: C.shade, stroke: "none", opacity: ".14" }, body);
    P("M -.28 " + N(y.shoulder + .46) + " Q -.12 " + N(y.chest + .18) + " -.18 " + N(y.waist - .02), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".63"
    }, body);
  } else {
    P("M .25 " + N(y.shoulder + .40) + " Q .38 " + N(y.chest + .03) + " .29 " + N(y.waist - .05) +
      " L .22 " + N(y.waist + .10) + " Z", { fill: C.shade, stroke: "none", opacity: ".13" }, body);
    P("M .31 " + N(y.chest + .14) + " Q .36 " + N(y.waist - .02) + " .29 " + N(y.torsoBase - .02), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".58"
    }, body);
  }
  if (back) {
    P("M -.29 " + N(y.shoulder + .43) + " Q -.10 " + N(y.chest + .09) + " -.17 " + N(y.waist - .04) +
      " M -.30 " + N(y.waist + .10) + " Q -.12 " + N(y.torsoBase + .16) + " .02 " + N(y.hip - .05), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".55"
    }, body);
  } else {
    P("M -.25 " + N(y.shoulder + .46) + " Q -.07 " + N(y.chest + .08) + " .10 " + N(y.waist - .02) +
      " M .12 " + N(y.waist + .18) + " Q .20 " + N(y.torsoBase - .06) + " .06 " + N(y.hip - .10), {
      fill: "none", stroke: C.detail, "stroke-width": ".012", opacity: ".55"
    }, body);
  }

  const neck = G("08-profile-neck", parent);
  P("M -.13 1.38 Q -.17 1.59 -.19 " + N(y.neckBase) +
    " Q 0 " + N(y.neckBase + .06) + " .17 " + N(y.neckBase) +
    " L .14 1.37 Q 0 1.44 -.13 1.38 Z", {
    fill: "url(#skin)", stroke: C.line, "stroke-width": ".016"
  }, neck);

  const head = G(back ? "09-head-profile-back" : "09-head-profile", parent);
  const headD = back
    ? "M -.31 .12 C .12 -.02 .38 .19 .40 .54 L .36 .96 Q .25 1.32 -.08 1.50 Q -.42 1.36 -.43 .94 L -.40 .40 Q -.39 .19 -.31 .12 Z"
    : "M -.34 .13 C -.18 -.02 .22 -.02 .37 .20 Q .44 .37 .40 .68 L .41 .82 Q .45 .89 .48 .95 Q .47 1.01 .40 1.05 L .39 1.18 Q .28 1.42 -.08 1.50 Q -.43 1.37 -.43 .94 L -.40 .42 Q -.40 .22 -.34 .13 Z";
  P(headD, { fill: "url(#skin)", stroke: C.line, "stroke-width": ".018", "stroke-linejoin": "round" }, head);
  E("ellipse", { cx: "-.34", cy: ".91", rx: ".065", ry: ".13", fill: C.skinMid, stroke: C.line, "stroke-width": ".014" }, head);
  if (!back) {
    P("M .37 1.10 Q .43 1.13 .39 1.15", { fill: "none", stroke: C.detail, "stroke-width": ".011" }, head);
  } else {
    P("M -.04 .22 Q .12 .52 .06 1.14", { fill: "none", stroke: C.detail, "stroke-width": ".011", opacity: ".55" }, head);
  }
}

function drawPivots(svg, rig, view) {
  const markers = G("rig-pivots", svg, { class: "rig-markers" });
  let points = {};
  if (view === "side") {
    points = {
      root: [0, 10], crown: [0, 0], chin: [.39, 1.5], neck: [0, 1.9],
      shoulder_R: [.20, rig.landmarks.shoulder], elbow_R: [.37, rig.pivots.elbow_R.y],
      wrist_R: [.31, rig.pivots.wrist_R.y], hand_tip_R: [.30, rig.pivots.hand_tip_R.y],
      hip_R: [.02, rig.landmarks.hip], knee_R: [.02, rig.landmarks.knee],
      ankle_R: [-.01, rig.landmarks.ankle], toe_R: [.95, 9.92]
    };
  } else {
    Object.entries(rig.pivots).forEach(([name, point]) => { points[name] = [point.x, point.y]; });
  }
  Object.entries(points).forEach(([name, point]) => {
    E("circle", {
      cx: point[0], cy: point[1], r: ".028",
      fill: C.accent, stroke: "#fffaf3", "stroke-width": ".012",
      "data-pivot": name
    }, markers);
  });
}

export function renderCharacter(character, view = "front", showRig = false) {
  const rig = deriveRig(character.morphology);
  const side = view === "side";
  const svg = E("svg", {
    xmlns: NS,
    viewBox: side ? "-.72 -.25 1.86 10.5" : "-1.52 -.25 3.04 10.5",
    role: "img",
    "aria-label": (character.name || "Character") + " " + view + " base anatomy",
    preserveAspectRatio: "xMidYMin meet",
    "data-view": view,
    "data-height-unit": "u"
  });
  addDefs(svg);
  const root = G("character-base-" + view, svg);

  if (side) {
    drawProfile(root, rig, character.morphology, view === "back");
  } else {
    drawLeg(root, "L", rig);
    drawLeg(root, "R", rig);
    drawArm(root, "L", rig);
    drawArm(root, "R", rig);
    drawTorso(root, rig, view === "back");
    drawNeck(root, rig);
    drawHead(root, character.morphology, view === "back");
  }

  if (showRig) drawPivots(root, rig, view);
  return svg;
}
