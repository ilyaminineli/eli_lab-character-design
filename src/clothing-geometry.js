/**
 * Body-relative garment primitives. Geometry is derived from the existing
 * posed body landmarks; this module never mutates the body or pose definition.
 *
 * Coordinate spaces:
 * - torso/back/front paths use the unposed torso-local frame and are rendered
 *   under posed.transform, exactly like body-torso.
 * - lower/sleeve/footwear paths use already posed limb endpoints.
 */
const n = (value) => Number(value).toFixed(4);
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const mul = (a, value) => ({ x: a.x * value, y: a.y * value });
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const length = (a, b) => Math.max(0.0001, Math.hypot(b.x - a.x, b.y - a.y));
const lerp = (a, b, t) => add(a, mul(sub(b, a), t));
const fmt = (point) => `${n(point.x)} ${n(point.y)}`;

function segmentPath(a, b, r0, r1, extension = 0) {
  const delta = sub(b, a);
  const len = length(a, b);
  const ux = delta.x / len;
  const uy = delta.y / len;
  const nx = -uy;
  const ny = ux;
  const start = add(a, { x: -ux * extension, y: -uy * extension });
  const end = add(b, { x: ux * extension, y: uy * extension });
  const offset = (point, radius, along = 0) => ({
    x: point.x + nx * radius + ux * along,
    y: point.y + ny * radius + uy * along,
  });
  return [
    "M", fmt(offset(start, r0)),
    "C", fmt(offset(start, r0, len * 0.34)),
    fmt(offset(end, r1, -len * 0.34)),
    fmt(offset(end, r1)),
    "Q", fmt(offset(end, 0, r1)), fmt(offset(end, -r1)),
    "C", fmt(offset(end, -r1, -len * 0.34)),
    fmt(offset(start, -r0, len * 0.34)),
    fmt(offset(start, -r0)),
    "Q", fmt(offset(start, 0, -r0)), fmt(offset(start, r0)), "Z",
  ].join(" ");
}

function shape(d, part, fill, stroke = "#252423", width = 0.009) {
  return { d, part, fill, stroke, strokeWidth: width };
}
function line(d, part, stroke = "#77736e", width = 0.008) {
  return { d, part, fill: "none", stroke, strokeWidth: width };
}

function torsoPanel(body, type, variant) {
  const b = body;
  const h = b.headHeight;
  const shoulderY = b.shoulderY + b.shoulderDrop * 0.22;
  const chestY = b.shoulderY + b.ribcageHeight * h * 0.34;
  const hemY = type === "outerwear"
    ? (variant === "jacket" ? b.ribcageBottomY + h * 0.1 : b.pelvisBottomY + h * 0.18)
    : type === "one-piece" || type === "dress"
      ? b.waistY + h * 0.12
      : variant === "sweater"
        ? b.ribcageBottomY + h * 0.12
        : variant === "shirt"
          ? b.waistY + h * 0.16
          : b.waistY + h * 0.05;
  const shoulder = b.shoulderHalf * (type === "outerwear" ? 1.04 : 0.94);
  const chest = b.ribcageHalf * 0.99;
  const waist = b.waistHalf * (type === "outerwear" ? 1.12 : 1.06);
  const neck = b.neckHalf;
  const d = [
    "M", fmt({ x: -neck * 1.05, y: b.neckBottomY - h * 0.015 }),
    "C", fmt({ x: -neck * 1.3, y: shoulderY - h * 0.2 }),
    fmt({ x: -shoulder * 0.78, y: shoulderY - h * 0.12 }),
    fmt({ x: -shoulder, y: shoulderY }),
    "C", fmt({ x: -shoulder * 1.02, y: chestY - h * 0.05 }),
    fmt({ x: -chest * 1.02, y: chestY - h * 0.02 }),
    fmt({ x: -chest, y: chestY }),
    "C", fmt({ x: -chest * 0.97, y: b.waistY - h * 0.12 }),
    fmt({ x: -waist * 1.02, y: b.waistY - h * 0.04 }),
    fmt({ x: -waist, y: b.waistY }),
    "L", n(waist), n(hemY),
    "Q", "0", n(hemY + h * 0.025), n(-waist), n(hemY),
    "L", n(-waist), n(b.waistY),
    "C", fmt({ x: waist * 1.02, y: b.waistY - h * 0.04 }),
    fmt({ x: chest * 0.97, y: b.waistY - h * 0.12 }),
    fmt({ x: chest, y: chestY }),
    "C", fmt({ x: chest * 1.02, y: chestY - h * 0.02 }),
    fmt({ x: shoulder * 1.02, y: chestY - h * 0.05 }),
    fmt({ x: shoulder, y: shoulderY }),
    "C", fmt({ x: shoulder * 0.78, y: shoulderY - h * 0.12 }),
    fmt({ x: neck * 1.3, y: shoulderY - h * 0.2 }),
    fmt({ x: neck * 1.05, y: b.neckBottomY - h * 0.015 }),
    "Z",
  ].join(" ");
  return { d, hemY, shoulderY, chestY, shoulder, chest, waist };
}

function skirtPanel(body, posed, variant, onePiece = false) {
  const b = posed.body;
  const hips = mid(posed.legs.left.hip, posed.legs.right.hip);
  const h = b.headHeight;
  const waist = onePiece ? b.waistY : b.pelvisBottomY - h * 0.28;
  const lengthFactor = variant === "shorts" ? 0.55 : variant === "skirt" ? 0.92 : 1.2;
  const hemY = waist + h * lengthFactor;
  const topHalf = b.pelvisHalf * (variant === "shorts" ? 0.98 : 0.82);
  const hemHalf = variant === "skirt" ? b.pelvisHalf * 1.58 : b.thighHalf * 1.08;
  const d = [
    "M", n(hips.x - topHalf), n(hips.y + (waist - b.pelvisBottomY) * 0.3),
    "Q", n(hips.x), n(hips.y - h * 0.06), n(hips.x + topHalf), n(hips.y + (waist - b.pelvisBottomY) * 0.3),
    "L", n(hips.x + hemHalf), n(hemY),
    "Q", n(hips.x), n(hemY + h * 0.06), n(hips.x - hemHalf), n(hemY),
    "Z",
  ].join(" ");
  return {
    path: d,
    hemY,
    anchor: hips,
    topHalf,
    hemHalf,
  };
}

function trouserParts(posed, color, detail, short = false) {
  const b = posed.body;
  const h = b.headHeight;
  const parts = [];
  for (const side of ["left", "right"]) {
    const leg = posed.legs[side];
    if (short) {
      const cuff = lerp(leg.hip, leg.knee, 0.56);
      parts.push(shape(
        segmentPath(leg.hip, cuff, b.thighHalf * 1.02, b.thighHalf * 0.9, 0.025),
        "shorts-leg-" + side,
        color,
      ));
      parts.push(line(
        "M " + fmt(add(cuff, { x: -b.thighHalf * 0.8, y: 0 })) +
        " L " + fmt(add(cuff, { x: b.thighHalf * 0.8, y: 0 })),
        "shorts-cuff-" + side,
        detail,
        0.009,
      ));
    } else {
      parts.push(shape(
        segmentPath(leg.hip, leg.knee, b.thighHalf * 1.01, b.thighHalf * 0.96, 0.03),
        "trouser-upper-" + side,
        color,
      ));
      parts.push(shape(
        segmentPath(leg.knee, leg.ankle, b.calfHalf * 1.08, b.ankleHalf * 1.2, 0.025),
        "trouser-lower-" + side,
        color,
      ));
      parts.push(line(
        "M " + fmt(lerp(leg.hip, leg.knee, 0.2)) + " L " + fmt(lerp(leg.hip, leg.knee, 0.82)),
        "trouser-crease-" + side,
        detail,
        0.006,
      ));
    }
  }
  return parts;
}

function sleeveParts(posed, body, variant, color) {
  const result = [];
  const fullLength = variant === "sweater" || variant === "coat" || variant === "jacket" || variant === "jumpsuit";
  for (const side of ["left", "right"]) {
    const arm = posed.arms[side];
    const end = fullLength ? arm.wrist : variant === "shirt" ? arm.elbow : lerp(arm.shoulder, arm.elbow, 0.72);
    const radius = variant === "sweater" || variant === "coat" || variant === "jacket"
      ? body.upperArmHalf * 1.12
      : body.upperArmHalf * 1.02;
    if (fullLength) {
      result.push(shape(
        segmentPath(arm.shoulder, arm.elbow, radius, body.forearmHalf * 1.2, 0.02),
        "sleeve-upper-" + side,
        color,
      ));
      result.push(shape(
        segmentPath(arm.elbow, arm.wrist, body.forearmHalf * 1.2, body.handHalf * 0.92, 0.015),
        "sleeve-lower-" + side,
        color,
      ));
    } else {
      result.push(shape(
        segmentPath(arm.shoulder, end, radius, radius * 0.82, 0.02),
        "sleeve-" + side,
        color,
      ));
    }
  }
  return result;
}

function shoeParts(posed, body, variant, color, detail) {
  const parts = [];
  for (const side of ["left", "right"]) {
    const leg = posed.legs[side];
    const h = body.headHeight;
    const extension = variant === "boots" ? h * 0.12 : h * 0.025;
    const a = add(leg.ankle, { x: 0, y: -extension });
    const half = body.footHalf * (variant === "boots" ? 1.08 : 1.02);
    const toe = add(leg.toe, { x: body.footHalf * 0.04, y: h * 0.015 });
    const d = [
      "M", fmt(add(a, { x: -half * 0.72, y: 0 })),
      "Q", fmt(add(a, { x: 0, y: -h * 0.08 })), fmt(add(a, { x: half * 0.72, y: 0 })),
      "L", fmt(add(toe, { x: half * 0.3, y: h * 0.01 })),
      "Q", fmt(add(toe, { x: half * 0.45, y: h * 0.09 })), fmt(add(toe, { x: -half * 0.48, y: h * 0.08 })),
      "Q", fmt(add(a, { x: -half * 0.78, y: h * 0.08 })), fmt(add(a, { x: -half * 0.72, y: 0 })),
      "Z",
    ].join(" ");
    parts.push(shape(d, "shoe-" + side, color, "#252423", 0.009));
    parts.push(line(
      "M " + fmt(add(a, { x: -half * 0.7, y: h * 0.08 })) +
      " Q " + fmt(add(a, { x: 0, y: h * 0.12 })) +
      " " + fmt(add(toe, { x: half * 0.32, y: h * 0.09 })),
      "shoe-sole-" + side,
      detail,
      0.011,
    ));
    if (variant === "boots") {
      parts.push(line(
        "M " + fmt(add(a, { x: -half * 0.62, y: -h * 0.06 })) +
        " L " + fmt(add(a, { x: half * 0.62, y: -h * 0.06 })),
        "boot-top-" + side,
        detail,
        0.009,
      ));
    }
  }
  return parts;
}

export function deriveClothingGeometry(garment = {}, posed) {
  if (!posed?.body || !posed?.legs || !posed?.arms) {
    return { layers: {}, anchors: {}, type: garment.type || "custom" };
  }
  const b = posed.body;
  const type = ["top", "bottom", "one-piece", "dress", "outerwear", "footwear"].includes(garment.type)
    ? garment.type
    : "custom";
  const variant = garment.geometry?.variant || "simple";
  const color = /^#[0-9a-f]{6}$/i.test(String(garment.color || "")) ? garment.color : "#b9b2aa";
  const detail = /^#[0-9a-f]{6}$/i.test(String(garment.detailColor || "")) ? garment.detailColor : "#8e8981";
  const layers = {
    back: [],
    lower: [],
    torso: [],
    sleeves: [],
    footwear: [],
    front: [],
  };
  const torsoAnchor = { x: 0, y: b.shoulderY };
  const hipsAnchor = mid(posed.legs.left.hip, posed.legs.right.hip);
  const feetAnchor = mid(posed.legs.left.ankle, posed.legs.right.ankle);
  const anchors = {
    torso: posed.anchors?.neck || torsoAnchor,
    waist: posed.anchors?.waist || { x: 0, y: b.waistY },
    hips: hipsAnchor,
    feet: feetAnchor,
    local: {
      torso: torsoAnchor,
      waist: { x: 0, y: b.waistY },
      hips: { x: 0, y: b.pelvisBottomY },
      feet: { x: 0, y: b.pelvisBottomY },
    },
  };

  if (type === "top" || type === "custom") {
    const panel = torsoPanel(b, type, variant);
    layers.torso.push(shape(panel.d, "top-panel", color));
    if (garment.occlusion?.sleeves !== false)
      layers.sleeves.push(...sleeveParts(posed, b, variant, color));
    if (variant === "shirt") {
      layers.front.push(line(
        "M 0 " + n(panel.shoulderY + 0.05) + " L 0 " + n(panel.hemY - 0.04),
        "shirt-placket",
        detail,
        0.009,
      ));
      layers.front.push(shape(
        [
          "M", n(-0.11), n(panel.shoulderY + 0.08),
          "L", "0", n(panel.shoulderY + 0.22),
          "L", n(0.11), n(panel.shoulderY + 0.08),
          "L", "0", n(panel.shoulderY - 0.015), "Z",
        ].join(" "),
        "shirt-collar",
        detail,
        "#252423",
        0.007,
      ));
    }
  } else if (type === "bottom") {
    if (variant === "skirt") {
      const skirt = skirtPanel(garment, posed, variant);
      layers.lower.push(shape(skirt.path, "skirt-panel", color));
      layers.front.push(line(
        "M " + n(skirt.anchor.x - skirt.hemHalf) + " " + n(skirt.hemY) +
        " Q " + n(skirt.anchor.x) + " " + n(skirt.hemY + b.headHeight * 0.04) +
        " " + n(skirt.anchor.x + skirt.hemHalf) + " " + n(skirt.hemY),
        "skirt-hem",
        detail,
        0.009,
      ));
    } else {
      layers.lower.push(...trouserParts(posed, color, detail, variant === "shorts"));
    }
  } else if (type === "one-piece" || type === "dress") {
    const panel = torsoPanel(b, type, variant);
    layers.torso.push(shape(panel.d, "one-piece-bodice", color));
    if (variant === "jumpsuit") {
      layers.lower.push(...trouserParts(posed, color, detail, false));
      if (garment.occlusion?.sleeves !== false)
        layers.sleeves.push(...sleeveParts(posed, b, variant, color));
    } else {
      const skirt = skirtPanel(garment, posed, "skirt", true);
      layers.lower.push(shape(skirt.path, "dress-skirt", color));
      layers.front.push(line(
        "M " + n(-b.waistHalf * 1.02) + " " + n(b.waistY + b.headHeight * 0.12) +
        " Q 0 " + n(b.waistY + b.headHeight * 0.18) +
        " " + n(b.waistHalf * 1.02) + " " + n(b.waistY + b.headHeight * 0.12),
        "dress-waist-seam",
        detail,
      ));
    }
  } else if (type === "outerwear") {
    const panel = torsoPanel(b, type, variant);
    const backPath = [
      "M", n(-panel.shoulder), n(panel.shoulderY),
      "Q", n(-panel.shoulder * 1.16), n(panel.shoulderY + b.headHeight * 0.42),
      n(-panel.waist * 1.1), n(panel.hemY),
      "Q", "0", n(panel.hemY + b.headHeight * 0.025),
      n(panel.waist * 1.1), n(panel.hemY),
      "Q", n(panel.shoulder * 1.16), n(panel.shoulderY + b.headHeight * 0.42),
      n(panel.shoulder), n(panel.shoulderY),
      "Z",
    ].join(" ");
    layers.back.push(shape(backPath, "outerwear-back", color, "#252423", 0.012));
    layers.torso.push(shape(panel.d, "outerwear-front", color, "#252423", 0.011));
    if (garment.occlusion?.sleeves !== false)
      layers.sleeves.push(...sleeveParts(posed, b, variant, color));
    layers.front.push(line(
      "M " + n(-0.06) + " " + n(panel.shoulderY + 0.04) +
      " L " + n(-0.19) + " " + n(panel.hemY),
      "outerwear-opening-left",
      detail,
      0.012,
    ));
    layers.front.push(line(
      "M " + n(0.06) + " " + n(panel.shoulderY + 0.04) +
      " L " + n(0.19) + " " + n(panel.hemY),
      "outerwear-opening-right",
      detail,
      0.012,
    ));
    layers.front.push(line(
      "M " + n(-0.16) + " " + n(panel.shoulderY + 0.08) +
      " L 0 " + n(panel.shoulderY + 0.48) +
      " L " + n(0.16) + " " + n(panel.shoulderY + 0.08),
      "outerwear-lapels",
      detail,
      0.012,
    ));
  } else if (type === "footwear") {
    layers.footwear.push(...shoeParts(posed, b, variant, color, detail));
  }

  return { type, variant, layers, anchors };
}

export function garmentTransform(garment = {}, anchor = { x: 0, y: 0 }) {
  const x = Number(anchor.x || 0);
  const y = Number(anchor.y || 0);
  const ox = Number(garment.offsetX || 0);
  const oy = Number(garment.offsetY || 0);
  const rotation = Math.max(-90, Math.min(90, Number(garment.rotation) || 0));
  const sx = Math.max(0.5, Math.min(2.5, Number(garment.scaleX) || 1));
  const sy = Math.max(0.5, Math.min(2.5, Number(garment.scaleY) || 1));
  return `translate(${n(x + ox)} ${n(y + oy)}) rotate(${rotation.toFixed(3)}) scale(${n(sx)} ${n(sy)}) translate(${n(-x)} ${n(-y)})`;
}
