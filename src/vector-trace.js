const SOURCE_WIDTH = 320;
const SOURCE_HEIGHT = 357;
const SOURCE_TOP = 31;

function pointKey(point) {
  return Math.round(point.x * 2) + ":" + Math.round(point.y * 2);
}

function signedArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a.x * b.y - b.x * a.y;
  }
  return area / 2;
}

function perpendicularDistance(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (dx === 0 && dy === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }
  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * dx + (point.y - start.y) * dy) /
        (dx * dx + dy * dy),
    ),
  );
  return Math.hypot(
    point.x - (start.x + t * dx),
    point.y - (start.y + t * dy),
  );
}

function simplifyOpen(points, tolerance) {
  if (points.length <= 2) return points;
  let maxDistance = 0;
  let split = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = perpendicularDistance(
      points[i],
      points[0],
      points[points.length - 1],
    );
    if (distance > maxDistance) {
      maxDistance = distance;
      split = i;
    }
  }
  if (maxDistance <= tolerance) return [points[0], points[points.length - 1]];
  const left = simplifyOpen(points.slice(0, split + 1), tolerance);
  const right = simplifyOpen(points.slice(split), tolerance);
  return left.slice(0, -1).concat(right);
}

function simplifyClosed(points, tolerance) {
  if (points.length <= 4) return points;
  let farthest = 1;
  let distance = 0;
  for (let i = 1; i < points.length; i += 1) {
    const d = Math.hypot(
      points[i].x - points[0].x,
      points[i].y - points[0].y,
    );
    if (d > distance) {
      distance = d;
      farthest = i;
    }
  }
  const first = simplifyOpen(points.slice(0, farthest + 1), tolerance);
  const second = simplifyOpen(
    points.slice(farthest).concat([points[0]]),
    tolerance,
  );
  const result = first.slice(0, -1).concat(second.slice(0, -1));
  return result.length >= 3 ? result : points;
}

function chooseContinuation(candidates, previous, current, segments) {
  if (candidates.length === 1) return candidates[0];
  const incomingX = current.x - previous.x;
  const incomingY = current.y - previous.y;
  let best = candidates[0];
  let bestScore = -Infinity;
  for (const index of candidates) {
    const segment = segments[index];
    const next = segment.aKey === pointKey(current) ? segment.b : segment.a;
    const outgoingX = next.x - current.x;
    const outgoingY = next.y - current.y;
    const denominator =
      Math.hypot(incomingX, incomingY) *
      Math.hypot(outgoingX, outgoingY);
    const score = denominator
      ? (incomingX * outgoingX + incomingY * outgoingY) / denominator
      : -1;
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }
  return best;
}

function traceMaskContours(mask, width, height, options = {}) {
  const step = Math.max(1, Math.floor(options.step || 1));
  const minArea = Number(options.minArea ?? 2);
  const tolerance = Number(options.tolerance ?? 1.1);
  const maxContours = Number(options.maxContours ?? 500);
  const valueAt = (x, y) =>
    x >= 0 && y >= 0 && x < width && y < height
      ? mask[y * width + x] > 0
      : false;

  const segments = [];
  const add = (a, b) => {
    segments.push({ a, b, aKey: pointKey(a), bKey: pointKey(b) });
  };
  for (let y = -1; y < height; y += step) {
    const y2 = Math.min(y + step, height);
    for (let x = -1; x < width; x += step) {
      const x2 = Math.min(x + step, width);
      const tl = valueAt(x, y);
      const tr = valueAt(x2, y);
      const br = valueAt(x2, y2);
      const bl = valueAt(x, y2);
      const code = (tl ? 1 : 0) | (tr ? 2 : 0) | (br ? 4 : 0) | (bl ? 8 : 0);
      if (code === 0 || code === 15) continue;
      const top = { x: (x + x2) / 2, y };
      const right = { x: x2, y: (y + y2) / 2 };
      const bottom = { x: (x + x2) / 2, y: y2 };
      const left = { x, y: (y + y2) / 2 };
      switch (code) {
        case 1: add(left, top); break;
        case 2: add(top, right); break;
        case 3: add(left, right); break;
        case 4: add(right, bottom); break;
        case 5: add(left, top); add(right, bottom); break;
        case 6: add(top, bottom); break;
        case 7: add(left, bottom); break;
        case 8: add(bottom, left); break;
        case 9: add(top, bottom); break;
        case 10: add(top, right); add(bottom, left); break;
        case 11: add(right, bottom); break;
        case 12: add(left, right); break;
        case 13: add(top, right); break;
        case 14: add(left, top); break;
      }
    }
  }

  const adjacency = new Map();
  segments.forEach((segment, index) => {
    for (const key of [segment.aKey, segment.bKey]) {
      if (!adjacency.has(key)) adjacency.set(key, []);
      adjacency.get(key).push(index);
    }
  });

  const used = new Uint8Array(segments.length);
  const contours = [];
  for (let start = 0; start < segments.length; start += 1) {
    if (used[start]) continue;
    used[start] = 1;
    const first = segments[start].a;
    let previous = first;
    let current = segments[start].b;
    const points = [first, current];
    let closed = false;
    let guard = 0;

    while (guard++ < segments.length + 4) {
      const key = pointKey(current);
      const candidates = (adjacency.get(key) || []).filter((index) => !used[index]);
      if (!candidates.length) break;
      const nextIndex = chooseContinuation(
        candidates,
        previous,
        current,
        segments,
      );
      used[nextIndex] = 1;
      const nextSegment = segments[nextIndex];
      const next =
        nextSegment.aKey === key ? nextSegment.b : nextSegment.a;
      if (pointKey(next) === pointKey(first)) {
        closed = true;
        break;
      }
      points.push(next);
      previous = current;
      current = next;
    }

    if (!closed || points.length < 4) continue;
    const area = Math.abs(signedArea(points));
    if (area < minArea) continue;
    const simplified = simplifyClosed(points, tolerance);
    if (simplified.length >= 3) contours.push(simplified);
    if (contours.length >= maxContours) break;
  }
  return contours.sort(
    (a, b) => Math.abs(signedArea(b)) - Math.abs(signedArea(a)),
  );
}

function pathFromContours(contours, mapPoint = (point) => point) {
  return contours
    .map((contour) => {
      const points = contour.map(mapPoint);
      if (points.length < 3) return "";
      const first = points[0];
      return (
        "M" +
        first.x.toFixed(2) +
        " " +
        first.y.toFixed(2) +
        points
          .slice(1)
          .map((point) => "L" + point.x.toFixed(2) + " " + point.y.toFixed(2))
          .join("") +
        "Z"
      );
    })
    .filter(Boolean)
    .join("");
}

export function traceRgbaToHeadFrame(imageData, options = {}) {
  const width = Number(imageData?.width);
  const height = Number(imageData?.height);
  const data = imageData?.data;
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    !data ||
    data.length < width * height * 4
  ) {
    throw new Error("Invalid RGBA image data.");
  }

  const alphaThreshold = Number(options.alphaThreshold ?? 24);
  const inkThreshold = Number(options.inkThreshold ?? 82);
  const alphaMask = new Uint8Array(width * height);
  const inkMask = new Uint8Array(width * height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const alpha = data[index + 3];
      if (alpha <= alphaThreshold) continue;
      const pixel = y * width + x;
      alphaMask[pixel] = 1;
      const luminance =
        data[index] * 0.2126 +
        data[index + 1] * 0.7152 +
        data[index + 2] * 0.0722;
      if (luminance <= inkThreshold && alpha > 80) inkMask[pixel] = 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX <= minX || maxY <= minY) {
    throw new Error("No visible subject found in the reference image.");
  }

  const boundsWidth = maxX - minX + 1;
  const boundsHeight = maxY - minY + 1;
  const scale = Math.min(
    SOURCE_WIDTH / boundsWidth,
    (SOURCE_HEIGHT - 2) / boundsHeight,
  );
  const offsetX = SOURCE_WIDTH / 2 - ((minX + maxX) / 2) * scale;
  const offsetY = SOURCE_TOP - minY * scale;
  const mapPoint = (point) => ({
    x: point.x * scale + offsetX,
    y: point.y * scale + offsetY,
  });

  const step = Math.max(1, Math.floor(options.step || 1));
  const fillContours = traceMaskContours(alphaMask, width, height, {
    step,
    minArea: 16,
    tolerance: Number(options.fillTolerance ?? 1.3),
    maxContours: 80,
  });
  if (!fillContours.length) {
    throw new Error("Could not trace the reference silhouette.");
  }
  const inkContours = traceMaskContours(inkMask, width, height, {
    step,
    minArea: 2,
    tolerance: Number(options.inkTolerance ?? 0.9),
    maxContours: 700,
  });

  return {
    version: 1,
    source: { width, height, alphaThreshold, inkThreshold },
    frame: { width: SOURCE_WIDTH, height: SOURCE_HEIGHT },
    bounds: { x: minX, y: minY, width: boundsWidth, height: boundsHeight },
    fillPath: pathFromContours(fillContours, mapPoint),
    inkPath: pathFromContours(inkContours, mapPoint),
    contourCount: fillContours.length + inkContours.length,
  };
}

export async function traceImageBlob(blob, options = {}) {
  if (!(blob instanceof Blob)) throw new Error("Choose an image to trace.");
  const maxDimension = Math.max(480, Number(options.maxDimension || 1100));
  let bitmap;
  let objectUrl;
  try {
    if ("createImageBitmap" in window) {
      bitmap = await createImageBitmap(blob);
    } else {
      objectUrl = URL.createObjectURL(blob);
      bitmap = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("The reference image could not be decoded."));
        image.src = objectUrl;
      });
    }
    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(2, Math.round(bitmap.width * scale));
    const height = Math.max(2, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas 2D context is unavailable.");
    context.clearRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    const imageData = context.getImageData(0, 0, width, height);
    return traceRgbaToHeadFrame(imageData, options);
  } finally {
    bitmap?.close?.();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}
