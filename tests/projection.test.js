import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, deriveFace, HEAD_SHAPE_DEFAULTS, deriveHeadContour } from "../src/geometry.js";
import {
  headSurfaceVisibility, projectFeatureMatrix, projectHeadOutline,
  projectHeadSurfacePoint, resolveHeadView, rotateHeadPoint, sampleHeadDepthRadius, sampleHeadHalfWidth
} from "../src/projection.js";

const close = (a, b, tolerance = 1e-6) =>
  assert.ok(Math.abs(a - b) <= tolerance, `expected ${a} to be within ${tolerance} of ${b}`);

const head = deriveFace(DEFAULT.face).head;
const contour = deriveHeadContour(HEAD_SHAPE_DEFAULTS);

test("zero-angle surface projection preserves the canonical front-view landmark coordinates", () => {
  for (const point of [{ x: 0, y: .75 }, { x: -.26, y: .75 }, { x: .12, y: 1.0 }, { x: 0, y: 1.25 }]) {
    const projected = projectHeadSurfacePoint(point.x, point.y, head, { yaw: 0, pitch: 0, roll: 0 }, { contour });
    close(projected.x, point.x);
    close(projected.y, point.y);
    assert.ok(projected.surfaceZ > 0);
  }
});

test("front-facing landmarks remain visible and opposite eyes become occluded toward profile", () => {
  assert.ok(headSurfaceVisibility(-.26, .75, head, { yaw: 0 }, { contour }) > 0);
  assert.ok(headSurfaceVisibility(.26, .75, head, { yaw: 0 }, { contour }) > 0);
  assert.ok(headSurfaceVisibility(.26, .75, head, { yaw: 70 }, { contour }) > 0);
  assert.ok(headSurfaceVisibility(-.26, .75, head, { yaw: 70 }, { contour }) < 0);
});

test("three-quarter feature frame foreshortens and shifts the turned eye on the same surface", () => {
  const near = projectFeatureMatrix(.26, .75, head, { yaw: 45 }, {
    unitScaleX: .30 / 526, unitScaleY: .145 / 175,
    sourceCenterX: 512, sourceCenterY: 255, contour
  });
  const front = projectFeatureMatrix(.26, .75, head, { yaw: 0 }, {
    unitScaleX: .30 / 526, unitScaleY: .145 / 175,
    sourceCenterX: 512, sourceCenterY: 255, contour
  });
  assert.notEqual(near.matrix, front.matrix);
  assert.ok(Object.values(near.values).every(Number.isFinite));
  assert.ok(Math.abs(near.center.x - front.center.x) > .005);
});

test("profile projection exposes depth as the horizontal silhouette and yields one visible eye", () => {
  const outline = projectHeadOutline(head, { yaw: 90 }, contour);
  assert.ok(outline.startsWith("M "));
  assert.ok(outline.includes(" C "));
  assert.ok(headSurfaceVisibility(.26, .75, head, { yaw: 90 }, { contour }) > 0);
  assert.ok(headSurfaceVisibility(-.26, .75, head, { yaw: 90 }, { contour }) < 0);
  assert.ok(sampleHeadDepthRadius(contour, .75) > 0);
  assert.ok(sampleHeadHalfWidth(contour, .75) > 0);
});

test("pitch and roll rotate around the head centre instead of translating the pivot", () => {
  const pivot = { x: 0, y: .75, z: 0 };
  const transformed = rotateHeadPoint(pivot, { yaw: 38, pitch: 24, roll: -16 });
  close(transformed.x, pivot.x);
  close(transformed.y, pivot.y);
  close(transformed.z, pivot.z);
});

test("pitch and roll alter projected coordinates without changing head geometry", () => {
  const front = projectHeadSurfacePoint(0, .75, head, { yaw: 0, pitch: 0, roll: 0 }, { contour });
  const tilted = projectHeadSurfacePoint(0, .75, head, { yaw: 0, pitch: 12, roll: -8 }, { contour });
  assert.ok(Math.abs(front.x - tilted.x) > .005);
  assert.ok(Math.abs(front.y - tilted.y) > .005);
  assert.deepEqual(resolveHeadView({ yaw: 140, pitch: -80, roll: 40 }), {
    yaw: 90, pitch: -30, roll: 25
  });
});
