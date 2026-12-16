const NS = "http://www.w3.org/2000/svg";
const C = {
  ink: "#252423",
  skin: "#e9e0d7",
  guide: "#8d8178",
  balance: "#a63b35",
};
const N = (v) => Number(v).toFixed(4);
const E = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v)));
  parent?.appendChild(n);
  return n;
};
const G = (id, parent, attrs = {}) =>
  E("g", { id, "data-layer": id, ...attrs }, parent);
const P = (d, attrs, parent) => E("path", { d, ...attrs }, parent);
const fmt = (p) => N(p.x) + " " + N(p.y);
function segmentPath(a, b, r0, r1) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.max(0.0001, Math.hypot(dx, dy)),
    ux = dx / len,
    uy = dy / len,
    nx = -uy,
    ny = ux;
  const off = (p, r, t = 0) => ({
    x: p.x + nx * r + ux * t,
    y: p.y + ny * r + uy * t,
  });
  const a1 = off(a, r0),
    a2 = off(a, -r0),
    b1 = off(b, r1),
    b2 = off(b, -r1);
  return [
    "M",
    fmt(a1),
    "C",
    fmt(off(a, r0, len * 0.34)),
    fmt(off(b, r1, -len * 0.34)),
    fmt(b1),
    "Q",
    fmt(off(b, 0, r1)),
    fmt(b2),
    "C",
    fmt(off(b, -r1, -len * 0.34)),
    fmt(off(a, -r0, len * 0.34)),
    fmt(a2),
    "Q",
    fmt(off(a, 0, -r0)),
    fmt(a1),
    "Z",
  ].join(" ");
}
const limb = (parent, id, a, b, r0, r1, type) =>
  P(
    segmentPath(a, b, r0, r1),
    {
      id,
      fill: C.skin,
      stroke: C.ink,
      "stroke-width": ".007",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "data-body-part": type,
    },
    parent,
  );
// A fill-only overlap patch masks the doubled end-cap stroke without adding a
// visible ball joint or changing the outer limb contour.
const jointPatch = (parent, name, point, radius) =>
  E(
    "circle",
    {
      id: "joint-patch-" + name,
      cx: N(point.x),
      cy: N(point.y),
      r: N(radius),
      fill: C.skin,
      stroke: "none",
      "data-joint-attachment": name,
    },
    parent,
  );

/** Articulated front-view body; all limb dimensions remain sourced from M1.6 body parameters. */
export function drawBody(parent, posed, { guides = false } = {}) {
  const b = posed.body,
    h = b.headHeight,
    p = posed.pose,
    v = posed.validation;
  const root = G("character-body", parent, {
    "data-body-model": "independent-front-silhouette",
    "data-body-unit": "head-relative",
    "data-pose-preset": p.preset,
    "data-support-foot": p.supportFoot,
    "data-projected-com-x": N(posed.centerOfMass.x),
    "data-projected-com-y": N(posed.centerOfMass.y),
    "data-projected-support":
      v.projectedSupport === null
        ? "unassigned"
        : v.projectedSupport
          ? "inside"
          : "outside",
    "data-arm-order": v.armsKeepSideOrder ? "left-to-right" : "crossed",
    "data-leg-order": v.legsKeepSideOrder ? "left-to-right" : "crossed",
    "data-min-arm-center-separation": N(v.minimumArmCenterSeparation),
    "data-min-leg-center-separation": N(v.minimumLegCenterSeparation),
  });
  const lower = G("body-lower", root, { "data-pelvis-tilt": N(p.pelvisTilt) });
  const legs = G("body-legs", lower);
  // The selected support side sits behind the swing side. With no single support
  // selection, use a stable front-view convention rather than inventing depth.
  const legOrder =
    p.supportFoot === "right" ? ["right", "left"] : ["left", "right"];
  legOrder.forEach((side, index) => {
    const l = posed.legs[side],
      j = p.joints[side],
      isFront = index === 1;
    const group = G("leg-" + side, legs, {
      "data-side": side,
      "data-depth-order": isFront ? "front" : "back",
      "data-joint-hip": N(j.hip),
      "data-joint-knee": N(j.knee),
      "data-joint-ankle": N(j.ankle),
      "data-hip-attachment": "covered-by-torso",
    });
    limb(
      group,
      "leg-upper-" + side,
      l.hip,
      l.knee,
      b.thighHalf * 0.76,
      b.thighHalf * 0.68,
      "thigh",
    );
    limb(
      group,
      "leg-lower-" + side,
      l.knee,
      l.ankle,
      b.calfHalf * 0.92,
      b.ankleHalf,
      "calf",
    );
    const foot = G("foot-" + side, group, {
      "data-support-foot":
        p.supportFoot === "both" || p.supportFoot === side ? "true" : "false",
      "data-foot-angle": N(l.footAngle),
    });
    limb(
      foot,
      "foot-shape-" + side,
      l.ankle,
      l.toe,
      b.footHeight * h * 0.52,
      b.footHeight * h * 0.34,
      "foot",
    );
    const kneeRadius = Math.min(b.thighHalf * 0.68, b.calfHalf * 0.92) + 0.0035;
    const ankleRadius = Math.min(b.ankleHalf, b.footHeight * h * 0.52) + 0.0035;
    const joints = G("leg-joint-attachments-" + side, group);
    jointPatch(joints, "knee-" + side, l.knee, kneeRadius);
    jointPatch(joints, "ankle-" + side, l.ankle, ankleRadius);
  });
  const upper = G("body-upper", root, {
    transform: posed.transform,
    "data-torso-lean": N(p.torsoLean),
    "data-ribcage-tilt": N(p.ribcageTilt),
    "data-pelvis-tilt": N(p.pelvisTilt),
  });
  const x = (v, s = 1) => N(v * s),
    y = N,
    top = b.shoulderY,
    chest = top + b.ribcageHeight * h * 0.34,
    pelvisTop = b.ribcageBottomY;
  const torso = G("body-torso", upper, {
    "data-body-region": "ribcage, waist and pelvis",
  });
  const d = [
    "M",
    x(b.neckHalf, -1),
    y(b.neckBottomY - h * 0.015),
    "C",
    x(b.neckHalf + h * 0.025, -1),
    y(top - h * 0.15),
    x(b.shoulderHalf * 0.72, -1),
    y(top - h * 0.13),
    x(b.shoulderHalf, -1),
    y(top + b.shoulderDrop),
    "C",
    x(b.shoulderHalf * 0.99, -1),
    y(top + h * 0.3),
    x(b.ribcageHalf * 1.02, -1),
    y(chest - h * 0.12),
    x(b.ribcageHalf, -1),
    y(chest),
    "C",
    x(b.ribcageHalf * 0.98, -1),
    y(b.waistY - h * 0.25),
    x(b.waistHalf * 1.02, -1),
    y(b.waistY - h * 0.08),
    x(b.waistHalf, -1),
    y(b.waistY),
    "C",
    x(b.waistHalf * 1.02, -1),
    y(b.waistY + h * 0.22),
    x(b.pelvisHalf, -1),
    y(pelvisTop + h * 0.1),
    x(b.pelvisHalf, -1),
    y(pelvisTop + h * 0.18),
    "C",
    x(b.pelvisHalf * 1.02, -1),
    y(b.pelvisBottomY - h * 0.22),
    x(b.pelvisHalf * 0.78, -1),
    y(b.pelvisBottomY + h * 0.015),
    x(b.pelvisHalf * 0.48, -1),
    y(b.pelvisBottomY),
    "Q",
    "0 " + y(b.pelvisBottomY + h * 0.055),
    x(b.pelvisHalf * 0.48),
    y(b.pelvisBottomY),
    "C",
    x(b.pelvisHalf * 0.78),
    y(b.pelvisBottomY + h * 0.015),
    x(b.pelvisHalf * 1.02),
    y(b.pelvisBottomY - h * 0.22),
    x(b.pelvisHalf),
    y(pelvisTop + h * 0.18),
    "C",
    x(b.pelvisHalf),
    y(pelvisTop + h * 0.1),
    x(b.waistHalf * 1.02),
    y(b.waistY + h * 0.22),
    x(b.waistHalf),
    y(b.waistY),
    "C",
    x(b.waistHalf * 1.02),
    y(b.waistY - h * 0.08),
    x(b.ribcageHalf * 0.98),
    y(b.waistY - h * 0.25),
    x(b.ribcageHalf),
    y(chest),
    "C",
    x(b.ribcageHalf * 1.02, -1),
    y(chest - h * 0.12),
    x(b.shoulderHalf * 0.99, -1),
    y(top + h * 0.3),
    x(b.shoulderHalf, -1),
    y(top + b.shoulderDrop),
    "C",
    x(b.shoulderHalf * 0.72),
    y(top - h * 0.13),
    x(b.neckHalf + h * 0.025),
    y(top - h * 0.15),
    x(b.neckHalf),
    y(b.neckBottomY - h * 0.015),
    "Z",
  ].join(" ");
  P(
    d,
    {
      id: "body-torso-silhouette",
      fill: C.skin,
      stroke: C.ink,
      "stroke-width": ".007",
      "stroke-linejoin": "round",
      "data-body-part": "torso",
    },
    torso,
  );
  // Limb endpoints are already derived in posed/world coordinates. Keep them outside body-upper
  // so torso and head share one transform without applying it to articulated arms twice.
  const arms = G("body-arms", root);
  const armOrder = ["left", "right"];
  armOrder.forEach((side, index) => {
    const a = posed.arms[side],
      j = p.joints[side],
      group = G("arm-" + side, arms, {
        "data-side": side,
        "data-depth-order": index === 1 ? "front" : "back",
        "data-joint-shoulder": N(j.shoulder),
        "data-joint-elbow": N(j.elbow),
      });
    limb(
      group,
      "arm-upper-" + side,
      a.shoulder,
      a.elbow,
      b.upperArmHalf,
      b.upperArmHalf * 0.78,
      "upper arm",
    );
    limb(
      group,
      "arm-forearm-" + side,
      a.elbow,
      a.wrist,
      b.forearmHalf * 0.96,
      b.forearmHalf * 0.68,
      "forearm",
    );
    const hand = G("hand-" + side, group);
    limb(
      hand,
      "hand-shape-" + side,
      a.wrist,
      a.handTip,
      b.handHalf * 0.72,
      b.handHalf * 0.36,
      "hand",
    );
    const joints = G("arm-joint-attachments-" + side, group);
    jointPatch(joints, "shoulder-" + side, a.shoulder, b.upperArmHalf * 0.82);
    jointPatch(
      joints,
      "elbow-" + side,
      a.elbow,
      Math.min(b.upperArmHalf * 0.78, b.forearmHalf * 0.96) + 0.0035,
    );
    jointPatch(
      joints,
      "wrist-" + side,
      a.wrist,
      Math.min(b.forearmHalf * 0.68, b.handHalf * 0.72) + 0.0035,
    );
  });
  // The projected mass marker is a diagnostic, not a guide-only decoration.
  E(
    "circle",
    {
      id: "projected-center-of-mass",
      cx: N(posed.centerOfMass.x),
      cy: N(posed.centerOfMass.y),
      r: ".035",
      fill: C.balance,
      stroke: "#fff",
      "stroke-width": ".009",
      "data-projected-center-of-mass": "true",
    },
    root,
  );
  if (guides) {
    const guide = G("body-construction-guides", root, {
      "data-body-guides": "true",
    });
    const dot = (name, pt, r = 0.022) =>
      E(
        "circle",
        {
          id: "joint-" + name,
          cx: N(pt.x),
          cy: N(pt.y),
          r: N(r),
          fill: C.skin,
          stroke: C.guide,
          "stroke-width": ".008",
        },
        guide,
      );
    for (const side of ["left", "right"]) {
      const a = posed.arms[side],
        l = posed.legs[side];
      dot("shoulder-" + side, a.shoulder);
      dot("elbow-" + side, a.elbow);
      dot("wrist-" + side, a.wrist, 0.016);
      dot("hip-" + side, l.hip);
      dot("knee-" + side, l.knee);
      dot("ankle-" + side, l.ankle, 0.016);
    }
    if (posed.supportBounds)
      P(
        "M " +
          N(posed.supportBounds.minX) +
          " " +
          N(b.bounds.maxY - h * 0.05) +
          " L " +
          N(posed.supportBounds.maxX) +
          " " +
          N(b.bounds.maxY - h * 0.05),
        {
          fill: "none",
          stroke: C.guide,
          "stroke-width": ".008",
          "stroke-dasharray": ".035 .025",
          "data-body-landmark": "support-interval",
        },
        guide,
      );
  }
  return root;
}
