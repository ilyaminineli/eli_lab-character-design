/**
 * AdjustableHead-relative hair construction.
 *
 * All paths are generated in the same 320 × 357 source plane used by the
 * AdjustableHead renderer, then scaled by the authored head frame. Hair never
 * mutates the source head contour or face parameters.
 */
import { deriveHeadContour } from "./geometry.js";
import { normalizeHair } from "./presentation.js";
import { projectHeadPoint3D, resolveHeadView } from "./projection.js";

const SOURCE_SCALE = 1 / (248 / 1.5);
const SOURCE_TOP = 31;
const SOURCE_UNIT = 1 / SOURCE_SCALE;
const fmt = (value) => Number(value).toFixed(2);
const point = (p) => `${fmt(p.x)} ${fmt(p.y)}`;
const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, Number.isFinite(Number(value)) ? Number(value) : min));

function ringEdge(ring, side, angles) {
  const yaw = (angles.yaw * Math.PI) / 180;
  const radius = Math.hypot(ring.width * Math.cos(yaw), ring.depth * Math.sin(yaw));
  const centre = ring.center * Math.sin(yaw);
  const projected = projectHeadPoint3D(
    { x: centre + side * radius, y: ring.y, z: 0 },
    { yaw: 0, pitch: angles.pitch, roll: angles.roll },
  );
  return {
    x: 160 + projected.x / SOURCE_SCALE,
    y: SOURCE_TOP + projected.y / SOURCE_SCALE,
  };
}

function buildCrown(points, hair) {
  const { crown, capLeft, capRight, foreheadLeft, foreheadRight, templeLeft, templeRight } = points;
  const lift = 11 + hair.crownVolume * 44;
  const centreX = crown.x + hair.partOffset * 8;
  const hairlineY = (foreheadLeft.y + foreheadRight.y) / 2 + 8;
  return [
    `M ${point({ x: templeLeft.x - 3, y: templeLeft.y - 6 })}`,
    `C ${fmt(templeLeft.x - 17)} ${fmt(templeLeft.y - 38)} ${fmt(capLeft.x - 24)} ${fmt(capLeft.y - 23)} ${fmt(crown.x - 25)} ${fmt(crown.y - lift)}`,
    `Q ${fmt(crown.x)} ${fmt(crown.y - lift - 13)} ${fmt(crown.x + 25)} ${fmt(crown.y - lift)}`,
    `C ${fmt(capRight.x + 24)} ${fmt(capRight.y - 23)} ${fmt(templeRight.x + 17)} ${fmt(templeRight.y - 38)} ${fmt(templeRight.x + 3)} ${fmt(templeRight.y - 6)}`,
    `Q ${fmt(foreheadRight.x + 14)} ${fmt(foreheadRight.y - 1)} ${fmt(foreheadRight.x + 5)} ${fmt(hairlineY)}`,
    `Q ${fmt(centreX + 30)} ${fmt(hairlineY + 11)} ${fmt(centreX)} ${fmt(hairlineY + 7)}`,
    `Q ${fmt(centreX - 30)} ${fmt(hairlineY + 11)} ${fmt(foreheadLeft.x - 5)} ${fmt(hairlineY)}`,
    `Q ${fmt(foreheadLeft.x - 14)} ${fmt(foreheadLeft.y - 1)} ${fmt(templeLeft.x - 3)} ${fmt(templeLeft.y - 6)} Z`,
  ].join(" ");
}

function buildRearMass(points, hair) {
  const { crown, capLeft, capRight, foreheadLeft, foreheadRight, templeLeft, templeRight } = points;
  const leftEnd = templeLeft.y + hair.rearLength * SOURCE_UNIT;
  const rightEnd = templeRight.y + hair.rearLength * SOURCE_UNIT;
  const bottom = Math.max(leftEnd, rightEnd);
  const offset = 17 + hair.crownVolume * 16;
  return [
    `M ${point({ x: crown.x, y: crown.y - 9 - hair.crownVolume * 28 })}`,
    `C ${fmt(crown.x + 58)} ${fmt(crown.y - 18)} ${fmt(capRight.x + 36)} ${fmt(capRight.y - 12)} ${fmt(foreheadRight.x + 18)} ${fmt(foreheadRight.y + 3)}`,
    `C ${fmt(templeRight.x + offset)} ${fmt(templeRight.y + 22)} ${fmt(templeRight.x + offset + 5)} ${fmt(rightEnd - 27)} ${fmt(templeRight.x + 13)} ${fmt(rightEnd)}`,
    `Q ${fmt(crown.x + 25)} ${fmt(bottom + 22)} ${fmt(templeLeft.x - 13)} ${fmt(leftEnd)}`,
    `C ${fmt(templeLeft.x - offset - 5)} ${fmt(leftEnd - 27)} ${fmt(templeLeft.x - offset)} ${fmt(templeLeft.y + 22)} ${fmt(foreheadLeft.x - 18)} ${fmt(foreheadLeft.y + 3)}`,
    `C ${fmt(capLeft.x - 36)} ${fmt(capLeft.y - 12)} ${fmt(crown.x - 58)} ${fmt(crown.y - 18)} ${fmt(crown.x)} ${fmt(crown.y - 9 - hair.crownVolume * 28)} Z`,
  ].join(" ");
}

function buildSideLock(anchor, side, endY) {
  const s = side;
  const start = { x: anchor.x - s * 9, y: anchor.y - 18 };
  return [
    `M ${point(start)}`,
    `C ${fmt(anchor.x + s * 20)} ${fmt(anchor.y + 10)} ${fmt(anchor.x + s * 27)} ${fmt(endY - 31)} ${fmt(anchor.x + s * 10)} ${fmt(endY)}`,
    `Q ${fmt(anchor.x - s * 2)} ${fmt(endY + 10)} ${fmt(anchor.x - s * 14)} ${fmt(endY - 3)}`,
    `C ${fmt(anchor.x - s * 25)} ${fmt(endY - 35)} ${fmt(anchor.x - s * 21)} ${fmt(anchor.y + 1)} ${fmt(start.x)} ${fmt(start.y)} Z`,
  ].join(" ");
}

function buildFringe(points, hair) {
  if (hair.fringe === "none") return "";
  const { foreheadLeft, foreheadRight, crown } = points;
  const leftX = foreheadLeft.x + 7;
  const rightX = foreheadRight.x - 7;
  const topY = (foreheadLeft.y + foreheadRight.y) / 2 + 4;
  const depth = hair.fringeDepth * SOURCE_UNIT;
  const middle = crown.x + hair.partOffset * 12;
  if (hair.fringe === "split") {
    const gap = 7;
    return [
      `M ${fmt(leftX)} ${fmt(topY)} C ${fmt(leftX + 24)} ${fmt(topY - 6)} ${fmt(middle - 28)} ${fmt(topY - 1)} ${fmt(middle - gap)} ${fmt(topY + 2)}`,
      `Q ${fmt(middle - 19)} ${fmt(topY + depth * 0.78)} ${fmt(leftX + 12)} ${fmt(topY + depth)} Q ${fmt(leftX - 2)} ${fmt(topY + depth * 0.55)} ${fmt(leftX)} ${fmt(topY)} Z`,
      `M ${fmt(middle + gap)} ${fmt(topY + 2)} C ${fmt(middle + 28)} ${fmt(topY - 1)} ${fmt(rightX - 24)} ${fmt(topY - 6)} ${fmt(rightX)} ${fmt(topY)}`,
      `Q ${fmt(rightX + 2)} ${fmt(topY + depth * 0.55)} ${fmt(rightX - 12)} ${fmt(topY + depth)} Q ${fmt(middle + 19)} ${fmt(topY + depth * 0.78)} ${fmt(middle + gap)} ${fmt(topY + 2)} Z`,
    ].join(" ");
  }
  if (hair.fringe === "side-swept") {
    return [
      `M ${fmt(leftX)} ${fmt(topY)} C ${fmt(leftX + 26)} ${fmt(topY - 8)} ${fmt(middle + 22)} ${fmt(topY - 5)} ${fmt(rightX)} ${fmt(topY + 1)}`,
      `Q ${fmt(rightX - 5)} ${fmt(topY + depth * 0.28)} ${fmt(rightX - 19)} ${fmt(topY + depth * 0.42)}`,
      `C ${fmt(middle + 18)} ${fmt(topY + depth * 0.72)} ${fmt(middle - 24)} ${fmt(topY + depth * 0.82)} ${fmt(leftX + 7)} ${fmt(topY + depth)}`,
      `Q ${fmt(leftX - 3)} ${fmt(topY + depth * 0.48)} ${fmt(leftX)} ${fmt(topY)} Z`,
    ].join(" ");
  }
  return [
    `M ${fmt(leftX)} ${fmt(topY)} C ${fmt(leftX + 28)} ${fmt(topY - 6)} ${fmt(middle - 27)} ${fmt(topY - 4)} ${fmt(middle)} ${fmt(topY + 1)}`,
    `C ${fmt(middle + 28)} ${fmt(topY - 4)} ${fmt(rightX - 28)} ${fmt(topY - 6)} ${fmt(rightX)} ${fmt(topY)}`,
    `L ${fmt(rightX - 9)} ${fmt(topY + depth)} C ${fmt(middle + 34)} ${fmt(topY + depth * 0.72)} ${fmt(middle + 13)} ${fmt(topY + depth * 0.9)} ${fmt(middle)} ${fmt(topY + depth * 0.68)}`,
    `C ${fmt(middle - 17)} ${fmt(topY + depth * 0.91)} ${fmt(middle - 34)} ${fmt(topY + depth * 0.72)} ${fmt(leftX + 9)} ${fmt(topY + depth)} Z`,
  ].join(" ");
}

function buildTail(anchor, side, length) {
  const s = side;
  const root = { x: anchor.x + s * 18, y: anchor.y + 42 };
  const endY = root.y + length * SOURCE_UNIT;
  return {
    path: [
      `M ${point({ x: root.x - s * 11, y: root.y - 8 })}`,
      `C ${fmt(root.x + s * 28)} ${fmt(root.y + 18)} ${fmt(root.x + s * 38)} ${fmt(endY - 48)} ${fmt(root.x + s * 13)} ${fmt(endY - 17)}`,
      `Q ${fmt(root.x + s * 3)} ${fmt(endY + 6)} ${fmt(root.x - s * 10)} ${fmt(endY - 13)}`,
      `C ${fmt(root.x - s * 25)} ${fmt(endY - 48)} ${fmt(root.x - s * 24)} ${fmt(root.y + 14)} ${fmt(root.x - s * 11)} ${fmt(root.y - 8)} Z`,
    ].join(" "),
    tie: `M ${fmt(root.x - 12)} ${fmt(root.y - 8)} Q ${fmt(root.x)} ${fmt(root.y - 17)} ${fmt(root.x + 12)} ${fmt(root.y - 8)} Q ${fmt(root.x)} ${fmt(root.y + 1)} ${fmt(root.x - 12)} ${fmt(root.y - 8)} Z`,
    endY,
  };
}

export function deriveHairGeometry(head = {}, hairInput = {}, view = {}) {
  const hair = normalizeHair(hairInput);
  if (!hair.visible || hair.style === "none") {
    return { hair, layers: {}, bounds: { maxY: 0 } };
  }

  const contour = deriveHeadContour(head.geometry || {});
  const angles = resolveHeadView(view);
  const byName = Object.fromEntries(contour.rings.map((ring) => [ring.name, ring]));
  const edge = (name, side = 0) => ringEdge(byName[name], side, angles);
  const points = {
    crown: edge("crown"),
    capLeft: edge("cranial-cap", -1),
    capRight: edge("cranial-cap", 1),
    foreheadLeft: edge("forehead", -1),
    foreheadRight: edge("forehead", 1),
    templeLeft: edge("temple", -1),
    templeRight: edge("temple", 1),
  };

  const rearPath = buildRearMass(points, hair);
  const crownPath = buildCrown(points, hair);
  const sideLeftEnd = points.templeLeft.y + hair.sideLength * SOURCE_UNIT;
  const sideRightEnd = points.templeRight.y + hair.sideLength * SOURCE_UNIT;
  const sideLeft = hair.sideLength > 0.02
    ? buildSideLock(points.templeLeft, -1, sideLeftEnd)
    : "";
  const sideRight = hair.sideLength > 0.02
    ? buildSideLock(points.templeRight, 1, sideRightEnd)
    : "";
  const fringePath = buildFringe(points, hair);
  const tails = hair.style === "twin-tails"
    ? [
        buildTail(points.templeLeft, -1, Math.max(0.85, hair.rearLength + 0.34)),
        buildTail(points.templeRight, 1, Math.max(0.85, hair.rearLength + 0.34)),
      ]
    : [];
  const bun = hair.style === "bun"
    ? [
        `M ${fmt(points.crown.x - 26)} ${fmt(points.crown.y - 25 - hair.crownVolume * 30)}`,
        `C ${fmt(points.crown.x - 38)} ${fmt(points.crown.y - 66 - hair.crownVolume * 28)} ${fmt(points.crown.x + 34)} ${fmt(points.crown.y - 68 - hair.crownVolume * 26)} ${fmt(points.crown.x + 28)} ${fmt(points.crown.y - 24 - hair.crownVolume * 30)}`,
        `Q ${fmt(points.crown.x)} ${fmt(points.crown.y - 7)} ${fmt(points.crown.x - 26)} ${fmt(points.crown.y - 25 - hair.crownVolume * 30)} Z`,
      ].join(" ")
    : "";
  const maxYSource = Math.max(
    points.templeLeft.y + hair.rearLength * SOURCE_UNIT + 24,
    points.templeRight.y + hair.rearLength * SOURCE_UNIT + 24,
    sideLeftEnd,
    sideRightEnd,
    ...tails.map((tail) => tail.endY + 8),
  );
  const minYSource = hair.style === "bun"
    ? points.crown.y - 76 - hair.crownVolume * 30
    : points.crown.y - 24 - hair.crownVolume * 44;
  return {
    hair,
    layers: {
      back: rearPath,
      tails,
      sides: { left: sideLeft, right: sideRight },
      crown: crownPath,
      bun,
      fringe: fringePath,
    },
    bounds: {
      minY: (minYSource - SOURCE_TOP) * SOURCE_SCALE,
      maxY: Math.max(0, (maxYSource - SOURCE_TOP) * SOURCE_SCALE),
    },
  };
}
