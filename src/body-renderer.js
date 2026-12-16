const NS = "http://www.w3.org/2000/svg";
const C = { ink: "#252423", skin: "#e9e0d7", guide: "#8d8178" };
const N = value => Number(value).toFixed(4);
const E = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  parent?.appendChild(node);
  return node;
};
const G = (name, parent, attrs = {}) => E("g", { id: name, "data-layer": name, ...attrs }, parent);
const P = (d, attrs, parent) => E("path", { d, ...attrs }, parent);

/**
 * Draw the front-view connected body as separately inspectable anatomical
 * masses. Coordinates share the head's crown-centred face frame.
 */
export function drawBody(parent, body, options = {}) {
  const { guides = false } = options;
  const h = body.headHeight;
  const x = (value, side = 1) => N(value * side);
  const y = value => N(value);
  const group = G("character-body", parent, {
    "data-body-model": "independent-front-silhouette",
    "data-body-unit": "head-relative",
    "data-figure-height-heads": N(body.figureHeightHeads)
  });

  const legs = G("body-legs", group, { "data-body-region": "lower limbs" });
  for (const side of [-1, 1]) {
    const leg = G(side < 0 ? "leg-left" : "leg-right", legs, { "data-side": side < 0 ? "left" : "right" });
    const d = [
      "M " + x(body.legCenterX - body.thighHalf * .58, side) + " " + y(body.pelvisBottomY - h * .025),
      "C " + x(body.legCenterX - body.thighHalf * .98, side) + " " + y(body.pelvisBottomY + h * .25) +
        " " + x(body.legCenterX + body.thighHalf * 1.03, side) + " " + y(body.kneeY - h * .28) +
        " " + x(body.legCenterX + body.thighHalf * .82, side) + " " + y(body.kneeY),
      "C " + x(body.legCenterX + body.calfHalf * .98, side) + " " + y(body.kneeY + h * .36) +
        " " + x(body.legCenterX + body.ankleHalf, side) + " " + y(body.ankleY - h * .15) +
        " " + x(body.legCenterX + body.ankleHalf, side) + " " + y(body.ankleY),
      "L " + x(body.legCenterX - body.ankleHalf, side) + " " + y(body.ankleY),
      "C " + x(body.legCenterX - body.calfHalf * .98, side) + " " + y(body.kneeY + h * .36) +
        " " + x(body.legCenterX - body.thighHalf * 1.03, side) + " " + y(body.kneeY - h * .28) +
        " " + x(body.legCenterX - body.thighHalf * .82, side) + " " + y(body.kneeY),
      "C " + x(body.legCenterX - body.thighHalf * .56, side) + " " + y(body.pelvisBottomY + h * .24) +
        " " + x(body.legCenterX - body.thighHalf * .20, side) + " " + y(body.pelvisBottomY) +
        " " + x(body.legCenterX - body.thighHalf * .58, side) + " " + y(body.pelvisBottomY - h * .025) + " Z"
    ].join(" ");
    P(d, {
      fill: C.skin, stroke: C.ink, "stroke-width": ".007",
      "stroke-linejoin": "round", "stroke-linecap": "round",
      "data-body-part": "leg"
    }, leg);

    const foot = G(side < 0 ? "foot-left" : "foot-right", group, { "data-body-region": "foot" });
    const footPath = [
      "M " + x(body.legCenterX - body.ankleHalf * .78, side) + " " + y(body.ankleY - h * .015),
      "Q " + x(body.legCenterX - body.footHalf * .62, side) + " " + y(body.ankleY + h * .06) +
        " " + x(body.legCenterX - body.footHalf * .66, side) + " " + y(body.footBottomY - h * .02),
      "Q " + x(body.legCenterX - body.footHalf * .12, side) + " " + y(body.footBottomY + h * .015) +
        " " + x(body.legCenterX + body.footHalf * .92, side) + " " + y(body.footBottomY - h * .03),
      "Q " + x(body.legCenterX + body.footHalf * 1.10, side) + " " + y(body.footBottomY - h * .12) +
        " " + x(body.legCenterX + body.ankleHalf * .72, side) + " " + y(body.ankleY + h * .025) + " Z"
    ].join(" ");
    P(footPath, {
      fill: C.skin, stroke: C.ink, "stroke-width": ".007",
      "stroke-linejoin": "round", "stroke-linecap": "round",
      "data-body-part": "foot"
    }, foot);
  }

  const arms = G("body-arms", group, { "data-body-region": "upper limbs" });
  const hands = G("body-hands", group, { "data-body-region": "hands" });
  const elbowY = body.shoulderY + body.upperArmLength * h;
  const wristY = elbowY + body.forearmLength * h;
  for (const side of [-1, 1]) {
    const arm = G(side < 0 ? "arm-left" : "arm-right", arms, { "data-side": side < 0 ? "left" : "right" });
    const armPath = [
      "M " + x(body.shoulderHalf - body.upperArmHalf * .58, side) + " " + y(body.shoulderY - h * .025),
      "C " + x(body.shoulderHalf + body.upperArmHalf * .94, side) + " " + y(body.shoulderY + h * .22) +
        " " + x(body.elbowX + body.upperArmHalf * .96, side) + " " + y(elbowY - h * .24) +
        " " + x(body.elbowX + body.upperArmHalf * .72, side) + " " + y(elbowY),
      "C " + x(body.elbowX + body.forearmHalf * .94, side) + " " + y(elbowY + h * .34) +
        " " + x(body.wristX + body.forearmHalf * .78, side) + " " + y(wristY - h * .13) +
        " " + x(body.wristX + body.forearmHalf * .58, side) + " " + y(wristY),
      "L " + x(body.wristX - body.forearmHalf * .58, side) + " " + y(wristY),
      "C " + x(body.wristX - body.forearmHalf * .83, side) + " " + y(wristY - h * .16) +
        " " + x(body.elbowX - body.forearmHalf * .90, side) + " " + y(elbowY + h * .34) +
        " " + x(body.elbowX - body.upperArmHalf * .72, side) + " " + y(elbowY),
      "C " + x(body.elbowX - body.upperArmHalf * .92, side) + " " + y(elbowY - h * .24) +
        " " + x(body.shoulderHalf - body.upperArmHalf * .94, side) + " " + y(body.shoulderY + h * .22) +
        " " + x(body.shoulderHalf - body.upperArmHalf * .58, side) + " " + y(body.shoulderY - h * .025) + " Z"
    ].join(" ");
    P(armPath, {
      fill: C.skin, stroke: C.ink, "stroke-width": ".007",
      "stroke-linejoin": "round", "stroke-linecap": "round",
      "data-body-part": "arm"
    }, arm);

    const hand = G(side < 0 ? "hand-left" : "hand-right", hands, { "data-side": side < 0 ? "left" : "right" });
    const handPath = [
      "M " + x(body.wristX - body.handHalf * .58, side) + " " + y(wristY - h * .025),
      "Q " + x(body.wristX - body.handHalf * .82, side) + " " + y(wristY + h * .12) +
        " " + x(body.handX - body.handHalf * .74, side) + " " + y(wristY + body.handLength * h),
      "Q " + x(body.handX, side) + " " + y(wristY + body.handLength * h + h * .025) +
        " " + x(body.handX + body.handHalf * .72, side) + " " + y(wristY + body.handLength * h * .86),
      "Q " + x(body.handX + body.handHalf * .84, side) + " " + y(wristY + h * .14) +
        " " + x(body.wristX + body.handHalf * .58, side) + " " + y(wristY - h * .025) + " Z"
    ].join(" ");
    P(handPath, {
      fill: C.skin, stroke: C.ink, "stroke-width": ".007",
      "stroke-linejoin": "round", "stroke-linecap": "round",
      "data-body-part": "hand"
    }, hand);
  }

  const torso = G("body-torso", group, { "data-body-region": "thorax, waist and pelvis" });
  const chestY = body.shoulderY + body.ribcageHeight * h * .34;
  const pelvisTopY = body.ribcageBottomY;
  const torsoPath = [
    "M " + x(body.neckHalf, -1) + " " + y(body.neckBottomY - h * .015),
    "C " + x(body.neckHalf + h * .025, -1) + " " + y(body.shoulderY - h * .15) +
      " " + x(body.shoulderHalf * .72, -1) + " " + y(body.shoulderY - h * .13) +
      " " + x(body.shoulderHalf, -1) + " " + y(body.shoulderY + body.shoulderDrop),
    "C " + x(body.shoulderHalf * .99, -1) + " " + y(body.shoulderY + h * .30) +
      " " + x(body.ribcageHalf * 1.02, -1) + " " + y(chestY - h * .12) +
      " " + x(body.ribcageHalf, -1) + " " + y(chestY),
    "C " + x(body.ribcageHalf * .98, -1) + " " + y(body.waistY - h * .25) +
      " " + x(body.waistHalf * 1.02, -1) + " " + y(body.waistY - h * .08) +
      " " + x(body.waistHalf, -1) + " " + y(body.waistY),
    "C " + x(body.waistHalf * 1.02, -1) + " " + y(body.waistY + h * .22) +
      " " + x(body.pelvisHalf, -1) + " " + y(pelvisTopY + h * .10) +
      " " + x(body.pelvisHalf, -1) + " " + y(pelvisTopY + h * .18),
    "C " + x(body.pelvisHalf * 1.02, -1) + " " + y(body.pelvisBottomY - h * .22) +
      " " + x(body.pelvisHalf * .78, -1) + " " + y(body.pelvisBottomY + h * .015) +
      " " + x(body.pelvisHalf * .48, -1) + " " + y(body.pelvisBottomY),
    "Q 0 " + y(body.pelvisBottomY + h * .055) +
      " " + x(body.pelvisHalf * .48) + " " + y(body.pelvisBottomY),
    "C " + x(body.pelvisHalf * .78) + " " + y(body.pelvisBottomY + h * .015) +
      " " + x(body.pelvisHalf * 1.02) + " " + y(body.pelvisBottomY - h * .22) +
      " " + x(body.pelvisHalf) + " " + y(pelvisTopY + h * .18),
    "C " + x(body.pelvisHalf) + " " + y(pelvisTopY + h * .10) +
      " " + x(body.waistHalf * 1.02) + " " + y(body.waistY + h * .22) +
      " " + x(body.waistHalf) + " " + y(body.waistY),
    "C " + x(body.waistHalf * 1.02) + " " + y(body.waistY - h * .08) +
      " " + x(body.ribcageHalf * .98) + " " + y(body.waistY - h * .25) +
      " " + x(body.ribcageHalf) + " " + y(chestY),
    "C " + x(body.ribcageHalf * 1.02) + " " + y(chestY - h * .12) +
      " " + x(body.shoulderHalf * .99) + " " + y(body.shoulderY + h * .30) +
      " " + x(body.shoulderHalf) + " " + y(body.shoulderY + body.shoulderDrop),
    "C " + x(body.shoulderHalf * .72) + " " + y(body.shoulderY - h * .13) +
      " " + x(body.neckHalf + h * .025) + " " + y(body.shoulderY - h * .15) +
      " " + x(body.neckHalf) + " " + y(body.neckBottomY - h * .015) + " Z"
  ].join(" ");
  P(torsoPath, {
    fill: C.skin, stroke: C.ink, "stroke-width": ".007",
    "stroke-linejoin": "round", "stroke-linecap": "round",
    "data-body-part": "torso"
  }, torso);

  if (guides) {
    const guide = G("body-construction-guides", group, { "data-body-guides": "true" });
    const line = (x1, y1, x2, y2, name) => P(
      "M " + x(x1) + " " + y(y1) + " L " + x(x2) + " " + y(y2),
      { fill: "none", stroke: C.guide, "stroke-width": ".008", "stroke-dasharray": ".035 .025", "data-body-landmark": name },
      guide
    );
    line(0, body.neckBottomY, 0, body.footBottomY, "spine-axis");
    line(-body.shoulderHalf, body.shoulderY + body.shoulderDrop, body.shoulderHalf, body.shoulderY + body.shoulderDrop, "shoulder-line");
    line(-body.ribcageHalf, chestY, body.ribcageHalf, chestY, "ribcage-line");
    line(-body.waistHalf, body.waistY, body.waistHalf, body.waistY, "waist-line");
    line(-body.pelvisHalf, pelvisTopY, body.pelvisHalf, pelvisTopY, "pelvis-line");
    line(-body.legCenterX, body.kneeY, body.legCenterX, body.kneeY, "knee-level");
    line(-body.legCenterX, body.ankleY, body.legCenterX, body.ankleY, "ankle-level");
  }
  return group;
}
