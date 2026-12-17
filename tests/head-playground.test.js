import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, clone, HEAD_SCALE_PRESETS, SPEC } from "../src/geometry.js";
import { rotateHeadPoint } from "../src/projection.js";
import {
  HEAD_PLAYGROUND_CONTROLS,
  HEAD_PLAYGROUND_NEUTRAL,
  HEAD_PLAYGROUND_VIEWS,
  HEAD_PLAYGROUND_ROLL_PIVOT_Y,
  readHeadPlaygroundGeometry,
  applyHeadPlaygroundGeometry,
} from "../src/head-playground.js";

const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} ≈ ${expected}`);

test("Head Playground tilt pivots at the original Figma HeadRig centre", () => {
  close(HEAD_PLAYGROUND_ROLL_PIVOT_Y, (176 - 31) / (248 / 1.5));
  const pivot = {
    x: 0,
    y: HEAD_PLAYGROUND_ROLL_PIVOT_Y,
    z: 0,
  };
  const rotated = rotateHeadPoint(pivot, {
    yaw: 0,
    pitch: 0,
    roll: 15,
    rollPivotY: HEAD_PLAYGROUND_ROLL_PIVOT_Y,
  });
  close(rotated.x, pivot.x);
  close(rotated.y, pivot.y);
  close(rotated.z, pivot.z);
  const defaultPivot = rotateHeadPoint(
    { x: 0, y: 0.75, z: 0 },
    { yaw: 0, pitch: 0, roll: 15 },
  );
  close(defaultPivot.x, 0);
  close(defaultPivot.y, 0.75);
});

test("Head Playground neutral geometry maps the canonical saved head without drift", () => {
  const character = clone(DEFAULT);
  assert.deepEqual(HEAD_PLAYGROUND_NEUTRAL, {
    width: 100,
    height: 100,
    jaw: 50,
    turn: 0,
    tilt: 0,
  });
  assert.deepEqual(readHeadPlaygroundGeometry(character), {
    width: 100,
    height: 100,
    jaw: 50,
    turn: 0,
    tilt: 0,
  });
  assert.equal(character.face.head.width, SPEC.head.width);
  assert.equal(character.face.head.height, SPEC.head.height);
});

test("Head Playground geometry round-trips all five Figma controls into the shared face definition", () => {
  const character = clone(DEFAULT);
  applyHeadPlaygroundGeometry(character, {
    width: 89,
    height: 108,
    jaw: 24,
    turn: -45,
    tilt: 12,
  });
  close(character.face.head.width, 1.1 * 0.89);
  close(character.face.head.height, 1.5 * 1.08);
  close(character.face.head.geometry.jawWidth, 0.6 + ((24 - 10) / 80) * 0.3);
  assert.equal(character.face.view.yaw, -45);
  assert.equal(character.face.view.roll, 12);
  assert.deepEqual(readHeadPlaygroundGeometry(character), {
    width: 89,
    height: 108,
    jaw: 24,
    turn: -45,
    tilt: 12,
  });
});

test("Head Playground bounds match the Figma source controls", () => {
  assert.deepEqual(
    HEAD_PLAYGROUND_CONTROLS.map(({ key, min, max }) => [key, min, max]),
    [
      ["width", 82, 118],
      ["height", 84, 114],
      ["jaw", 10, 90],
      ["turn", -55, 55],
      ["tilt", -15, 15],
    ],
  );
  assert.deepEqual(
    HEAD_PLAYGROUND_VIEWS.map(({ id, turn }) => [id, turn]),
    [
      ["three-quarter-left", -45],
      ["front", 0],
      ["three-quarter-right", 45],
    ],
  );
});

test("four source presets retain their independent width, height and jaw values", () => {
  assert.deepEqual(
    HEAD_SCALE_PRESETS.map(({ id, width, height, jaw }) => [id, width, height, jaw]),
    [
      ["narrow-long", 1.1 * 0.89, 1.5 * 1.08, 24],
      ["balanced", 1.1, 1.5, 50],
      ["wide", 1.1 * 1.13, 1.5 * 0.97, 76],
      ["short-compact", 1.1 * 1.07, 1.5 * 0.88, 61],
    ],
  );
  for (const preset of HEAD_SCALE_PRESETS) {
    const character = clone(DEFAULT);
    applyHeadPlaygroundGeometry(character, {
      width: (preset.width / 1.1) * 100,
      height: (preset.height / 1.5) * 100,
      jaw: preset.jaw,
      turn: 0,
      tilt: 0,
    });
    const roundTrip = readHeadPlaygroundGeometry(character);
    assert.equal(roundTrip.jaw, preset.jaw);
  }
});
