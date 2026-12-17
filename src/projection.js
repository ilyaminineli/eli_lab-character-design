import { SPEC, deriveHeadContour } from "./geometry.js";

const DEG = Math.PI / 180;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function resolveHeadView(view = {}) {
  const rawYaw = Number(view.yaw) || 0;
  // A complete turn is useful for the construction plate's rear view. Keep
  // yaw periodic while pitch and roll retain their bounded illustration range.
  const wrappedYaw = ((rawYaw + 180) % 360 + 360) % 360 - 180;
  return {
    yaw: wrappedYaw === -180 && rawYaw > 0 ? 180 : wrappedYaw,
    pitch: clamp(Number(view.pitch) || 0, -30, 30),
    roll: clamp(Number(view.roll) || 0, -25, 25),
  };
}

function cubicPoint(segment, t) {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return {
    x:
      a * segment.p0.x + b * segment.p1.x + c * segment.p2.x + d * segment.p3.x,
    y:
      a * segment.p0.y + b * segment.p1.y + c * segment.p2.y + d * segment.p3.y,
  };
}

function parameterAtY(segment, y) {
  let low = 0;
  let high = 1;
  for (let iteration = 0; iteration < 28; iteration += 1) {
    const middle = (low + high) / 2;
    if (cubicPoint(segment, middle).y < y) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** Sample the canonical right-side silhouette at a vertical head coordinate. */
export function sampleHeadHalfWidth(contour, y) {
  const segments = contour?.rightSegments || [];
  if (!segments.length) return 0;
  const firstY = segments[0].p0.y;
  const lastY = segments[segments.length - 1].p3.y;
  const target = clamp(Number(y) || firstY, firstY, lastY);
  for (const segment of segments) {
    if (target >= segment.p0.y - 1e-8 && target <= segment.p3.y + 1e-8) {
      return Math.max(0, cubicPoint(segment, parameterAtY(segment, target)).x);
    }
  }
  return 0;
}

/**
 * An artist-directed depth profile derived from the head silhouette.
 * The upper cranium retains volume; the lower face becomes a shallower wedge.
 * Values describe the front-to-back radius as a ratio of the local half-width.
 */
function sampleContourChannel(contour, segmentsKey, y) {
  const segments = contour?.[segmentsKey] || [];
  if (!segments.length) return 0;
  const firstY = segments[0].p0.y;
  const lastY = segments[segments.length - 1].p3.y;
  const target = clamp(Number(y) || firstY, firstY, lastY);
  for (const segment of segments) {
    if (target >= segment.p0.y - 1e-8 && target <= segment.p3.y + 1e-8) {
      return cubicPoint(segment, parameterAtY(segment, target)).x;
    }
  }
  return 0;
}

/** AdjustableHead stores depth and centre offset on the same vertical rings
 * that define the visible silhouette. Keep projection tied to those rings. */
export function sampleHeadDepthRadius(contour, y) {
  if (contour?.depthSegments?.length) {
    return Math.max(0.001, sampleContourChannel(contour, "depthSegments", y));
  }
  const halfWidth = sampleHeadHalfWidth(contour, y);
  return Math.max(0.001, halfWidth * 0.82);
}

export function sampleHeadCenterOffset(contour, y) {
  return sampleContourChannel(contour, "centerSegments", y);
}

export function rotateHeadPoint(point, view = {}) {
  const angles = resolveHeadView(view);
  const yaw = angles.yaw * DEG;
  const pitch = angles.pitch * DEG;
  const roll = angles.roll * DEG;

  // Y is positive down and Z is positive toward the viewer.
  const yawX = point.x * Math.cos(yaw) - point.z * Math.sin(yaw);
  const yawZ = point.x * Math.sin(yaw) + point.z * Math.cos(yaw);
  const requestedPivot = Number(view.rollPivotY);
  const pivotY = Number.isFinite(requestedPivot)
    ? requestedPivot
    : SPEC.head.height * 0.5;
  const centeredY = point.y - pivotY;
  const pitchY = centeredY * Math.cos(pitch) - yawZ * Math.sin(pitch);
  const pitchZ = centeredY * Math.sin(pitch) + yawZ * Math.cos(pitch);
  return {
    x: yawX * Math.cos(roll) - pitchY * Math.sin(roll),
    y: yawX * Math.sin(roll) + pitchY * Math.cos(roll) + pivotY,
    z: pitchZ,
  };
}

/** Project a raw point already expressed in canonical head coordinates. */
export function projectHeadPoint3D(point, view = {}, headScale = {}) {
  const rotated = rotateHeadPoint(point, view);
  return {
    x: rotated.x * Number(headScale.x ?? 1),
    y: rotated.y * Number(headScale.y ?? 1),
    z: rotated.z * Number(headScale.x ?? 1),
  };
}

/** Map a 2D front-view landmark onto the curved ellipsoid/wedge head surface. */
function sampleLocalSurfacePoint(localX, localY, contour, depthOffset = 0) {
  const halfWidth = Math.max(0.001, sampleHeadHalfWidth(contour, localY));
  const depthRadius = sampleHeadDepthRadius(contour, localY);
  const u = clamp(localX / halfWidth, -0.999, 0.999);
  const surfaceZ = depthRadius * Math.sqrt(Math.max(0, 1 - u * u));
  return {
    x: localX,
    y: localY,
    z: surfaceZ - sampleHeadCenterOffset(contour, localY) + depthOffset,
    surfaceU: u,
    surfaceZ,
  };
}

/** Map a 2D front-view landmark onto the curved ellipsoid/wedge head surface. */
export function projectHeadSurfacePoint(x, y, head, view = {}, options = {}) {
  const scaleX = Number(head.scaleX ?? 1);
  const scaleY = Number(head.scaleY ?? 1);
  const localX = Number(x) / scaleX;
  const localY = Number(y) / scaleY;
  const contour = options.contour || deriveHeadContour(head.geometry);
  const sampled = sampleLocalSurfacePoint(
    localX,
    localY,
    contour,
    Number(options.depthOffset || 0),
  );
  const point = projectHeadPoint3D(sampled, view, { x: scaleX, y: scaleY });
  return {
    ...point,
    localX,
    localY,
    surfaceU: sampled.surfaceU,
    surfaceZ: sampled.surfaceZ,
  };
}

/** Estimate the transformed surface normal and compare it with the front camera. */
export function headSurfaceVisibility(x, y, head, view = {}, options = {}) {
  const scaleX = Number(head.scaleX ?? 1);
  const scaleY = Number(head.scaleY ?? 1);
  const localX = Number(x) / scaleX;
  const localY = Number(y) / scaleY;
  const contour = options.contour || deriveHeadContour(head.geometry);
  const stepX = Math.max(0.0015, sampleHeadHalfWidth(contour, localY) * 0.004);
  const stepY = 0.0015;
  const sample = (dx, dy) =>
    projectHeadPoint3D(
      sampleLocalSurfacePoint(localX + dx, localY + dy, contour),
      view,
      { x: scaleX, y: scaleY },
    );

  const left = sample(-stepX, 0);
  const right = sample(stepX, 0);
  const top = sample(0, -stepY);
  const bottom = sample(0, stepY);
  const tangentX = {
    x: right.x - left.x,
    y: right.y - left.y,
    z: right.z - left.z,
  };
  const tangentY = {
    x: bottom.x - top.x,
    y: bottom.y - top.y,
    z: bottom.z - top.z,
  };
  const normal = {
    x: tangentX.y * tangentY.z - tangentX.z * tangentY.y,
    y: tangentX.z * tangentY.x - tangentX.x * tangentY.z,
    z: tangentX.x * tangentY.y - tangentX.y * tangentY.x,
  };
  const length = Math.hypot(normal.x, normal.y, normal.z) || 1;
  // The transformed camera looks along +Z; a positive dot is front-facing.
  return normal.z / length;
}

/**
 * Build an SVG matrix for a source-owned feature component.
 * The component's own path data/viewBox is unchanged; only its placement frame
 * is projected and foreshortened on the common head surface.
 */
export function projectFeatureMatrix(x, y, head, view, options = {}) {
  const {
    unitScaleX = 1,
    unitScaleY = 1,
    sourceCenterX = 0,
    sourceCenterY = 0,
    mirrorX = 1,
    depthOffset = 0,
    contour,
  } = options;
  const step = 0.004;
  const center = projectHeadSurfacePoint(x, y, head, view, {
    depthOffset,
    contour,
  });
  const horizontal = projectHeadSurfacePoint(x + step, y, head, view, {
    depthOffset,
    contour,
  });
  const vertical = projectHeadSurfacePoint(x, y + step, head, view, {
    depthOffset,
    contour,
  });
  const dx = {
    x: (horizontal.x - center.x) / step,
    y: (horizontal.y - center.y) / step,
  };
  const dy = {
    x: (vertical.x - center.x) / step,
    y: (vertical.y - center.y) / step,
  };
  const a = dx.x * unitScaleX * mirrorX;
  const b = dx.y * unitScaleX * mirrorX;
  const c = dy.x * unitScaleY;
  const d = dy.y * unitScaleY;
  const e = center.x - a * sourceCenterX - c * sourceCenterY;
  const f = center.y - b * sourceCenterX - d * sourceCenterY;
  return {
    center,
    matrix: `matrix(${a.toFixed(6)} ${b.toFixed(6)} ${c.toFixed(6)} ${d.toFixed(6)} ${e.toFixed(6)} ${f.toFixed(6)})`,
    values: { a, b, c, d, e, f },
  };
}

function smoothClosedPath(points) {
  if (points.length < 3) return "";
  const number = (value) => Number(value).toFixed(4);
  let path = `M ${number(points[0].x)} ${number(points[0].y)}`;
  for (let index = 0; index < points.length; index += 1) {
    const p0 = points[(index - 1 + points.length) % points.length];
    const p1 = points[index];
    const p2 = points[(index + 1) % points.length];
    const p3 = points[(index + 2) % points.length];
    const c1 = {
      x: p1.x + (p2.x - p0.x) / 6,
      y: p1.y + (p2.y - p0.y) / 6,
    };
    const c2 = {
      x: p2.x - (p3.x - p1.x) / 6,
      y: p2.y - (p3.y - p1.y) / 6,
    };
    path += ` C ${number(c1.x)} ${number(c1.y)} ${number(c2.x)} ${number(c2.y)} ${number(p2.x)} ${number(p2.y)}`;
  }
  return path + " Z";
}

/** Project the shared head volume to a single smooth outer silhouette. */
export function projectHeadOutline(
  head,
  view = {},
  contour = deriveHeadContour(head.geometry),
) {
  const angles = resolveHeadView(view);
  if (
    Math.abs(angles.yaw) < 0.001 &&
    Math.abs(angles.pitch) < 0.001 &&
    Math.abs(angles.roll) < 0.001
  ) {
    return null;
  }

  if (contour?.rings?.length) {
    // Port the source AdjustableHead ring projection: each ring has a
    // horizontal half-width, depth radius and view-dependent depth centre.
    // Pitch and roll remain supported by the studio's existing transform.
    const yaw = angles.yaw * DEG;
    const projectedView = { yaw: 0, pitch: angles.pitch, roll: angles.roll };
    const right = [];
    const left = [];
    for (const ring of contour.rings) {
      const radius = Math.hypot(
        ring.width * Math.cos(yaw),
        ring.depth * Math.sin(yaw),
      );
      const center = ring.center * Math.sin(yaw);
      const r = projectHeadPoint3D(
        { x: center + radius, y: ring.y, z: 0 },
        projectedView,
      );
      const l = projectHeadPoint3D(
        { x: center - radius, y: ring.y, z: 0 },
        projectedView,
      );
      right.push({ x: r.x, y: r.y });
      left.push({ x: l.x, y: l.y });
    }
    return smoothClosedPath([...right, ...left.slice(1, -1).reverse()]);
  }

  const top = contour.rightSegments[0].p0.y;
  const bottom = contour.chinBottomY;
  const sampleCount = 72;
  const yaw = angles.yaw * DEG;
  const pointsRight = [];
  const pointsLeft = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const y = top + ((bottom - top) * index) / sampleCount;
    const halfWidth = sampleHeadHalfWidth(contour, y);
    const depthRadius = sampleHeadDepthRadius(contour, y);
    const projectedRadius = Math.hypot(
      halfWidth * Math.cos(yaw),
      depthRadius * Math.sin(yaw),
    );
    if (projectedRadius < 0.0005) continue;
    const surfaceX = (halfWidth * halfWidth * Math.cos(yaw)) / projectedRadius;
    const surfaceZ =
      (depthRadius * depthRadius * Math.sin(yaw)) / projectedRadius;
    const right = projectHeadPoint3D({ x: surfaceX, y, z: -surfaceZ }, angles);
    const left = projectHeadPoint3D({ x: -surfaceX, y, z: surfaceZ }, angles);
    pointsRight.push({ x: right.x, y: right.y });
    pointsLeft.push({ x: left.x, y: left.y });
  }
  return smoothClosedPath([...pointsRight, ...pointsLeft.reverse()]);
}
