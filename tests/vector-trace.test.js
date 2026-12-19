import test from "node:test";
import assert from "node:assert/strict";
import { traceRgbaToHeadFrame } from "../src/vector-trace.js";

test("transparent reference raster becomes a head-frame silhouette and separate line-art vector", () => {
  const width = 32;
  const height = 32;
  const data = new Uint8ClampedArray(width * height * 4);

  const setPixel = (x, y, red, green, blue, alpha = 255) => {
    const offset = (y * width + x) * 4;
    data[offset] = red;
    data[offset + 1] = green;
    data[offset + 2] = blue;
    data[offset + 3] = alpha;
  };

  for (let y = 3; y <= 28; y += 1) {
    for (let x = 8; x <= 23; x += 1) setPixel(x, y, 245, 243, 241);
  }
  for (let y = 9; y <= 19; y += 1) setPixel(15, y, 24, 22, 28);

  const trace = traceRgbaToHeadFrame({ width, height, data });

  assert.equal(trace.version, 1);
  assert.deepEqual(trace.frame, { width: 320, height: 357 });
  assert.ok(trace.fillPath.startsWith("M"), "silhouette path is vectorized");
  assert.ok(trace.inkPath.startsWith("M"), "dark line art is a separate vector layer");
  assert.ok(trace.bounds.width > 0 && trace.bounds.height > 0);
  assert.ok(trace.contourCount >= 2);
  assert.match(trace.fillPath, /Z/);
  assert.match(trace.inkPath, /Z/);
});
