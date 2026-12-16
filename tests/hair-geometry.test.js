import test from "node:test";
import assert from "node:assert/strict";
import { HEAD_SHAPE_DEFAULTS } from "../src/geometry.js";
import {
  HAIR_PRESETS,
  createHairPreset,
  normalizeHair,
} from "../src/presentation.js";
import { deriveHairGeometry } from "../src/hair-geometry.js";

const head = (geometry = HEAD_SHAPE_DEFAULTS, width = 1.1, height = 1.5) => ({
  width,
  height,
  scaleX: width / 1.1,
  scaleY: height / 1.5,
  geometry,
});

test("hair presets define independent construction values and retain palette overrides", () => {
  for (const key of ["none", "short", "bob", "long", "twin-tails", "bun", "custom"]) {
    const preset = createHairPreset(key, {
      color: "#123456",
      accent: "#abcdef",
      visible: false,
    });
    assert.equal(preset.style, key);
    assert.equal(preset.color, "#123456");
    assert.equal(preset.accent, "#abcdef");
    assert.equal(preset.visible, false);
    assert.ok(Number.isFinite(preset.rearLength));
    assert.ok(Number.isFinite(preset.sideLength));
    assert.ok(Number.isFinite(preset.crownVolume));
  }
  assert.deepEqual(Object.keys(HAIR_PRESETS).sort(), [
    "bob", "bun", "custom", "long", "none", "short", "twin-tails",
  ]);
});

test("hair normalization clamps editable dimensions and validates fringe styles", () => {
  const hair = normalizeHair({
    style: "bob",
    fringe: "invalid",
    rearLength: 9,
    sideLength: -1,
    crownVolume: 2,
    fringeDepth: 2,
    partOffset: -9,
  });
  assert.equal(hair.fringe, "straight");
  assert.equal(hair.rearLength, 2.1);
  assert.equal(hair.sideLength, 0);
  assert.equal(hair.crownVolume, 0.6);
  assert.equal(hair.fringeDepth, 0.42);
  assert.equal(hair.partOffset, -0.7);
});

test("no-hair and hidden-hair states produce no construction layers", () => {
  const none = deriveHairGeometry(head(), createHairPreset("none"));
  const hidden = deriveHairGeometry(head(), {
    ...createHairPreset("bob"),
    visible: false,
  });
  assert.deepEqual(none.layers, {});
  assert.deepEqual(hidden.layers, {});
});

test("bob produces independent rear, side, crown and fringe geometry", () => {
  const result = deriveHairGeometry(head(), createHairPreset("bob"));
  assert.ok(result.layers.back.startsWith("M "));
  assert.ok(result.layers.sides.left.startsWith("M "));
  assert.ok(result.layers.sides.right.startsWith("M "));
  assert.ok(result.layers.crown.startsWith("M "));
  assert.ok(result.layers.fringe.startsWith("M "));
  assert.equal(result.layers.tails.length, 0);
  for (const path of [
    result.layers.back,
    result.layers.sides.left,
    result.layers.sides.right,
    result.layers.crown,
    result.layers.fringe,
  ]) {
    assert.ok(!/NaN|Infinity/.test(path));
  }
});

test("twin-tail and bun presets add their own construction masses", () => {
  const twinTails = deriveHairGeometry(head(), createHairPreset("twin-tails"));
  const bun = deriveHairGeometry(head(), createHairPreset("bun"));
  assert.equal(twinTails.layers.tails.length, 2);
  assert.ok(twinTails.layers.tails.every((tail) => tail.path && tail.tie));
  assert.ok(bun.layers.bun.startsWith("M "));
  assert.ok(bun.bounds.minY < 0);
});

test("fringe modes produce distinct geometry and none removes only the fringe layer", () => {
  const straight = deriveHairGeometry(head(), createHairPreset("bob", { fringe: "straight" }));
  const swept = deriveHairGeometry(head(), createHairPreset("bob", { fringe: "side-swept" }));
  const split = deriveHairGeometry(head(), createHairPreset("bob", { fringe: "split" }));
  const noFringe = deriveHairGeometry(head(), createHairPreset("bob", { fringe: "none" }));
  assert.notEqual(straight.layers.fringe, swept.layers.fringe);
  assert.notEqual(straight.layers.fringe, split.layers.fringe);
  assert.equal(noFringe.layers.fringe, "");
  assert.ok(noFringe.layers.crown);
  assert.ok(noFringe.layers.back);
});

test("scalp-relative crown geometry responds to authored cranium and forehead dimensions", () => {
  const narrow = deriveHairGeometry(
    head({ ...HEAD_SHAPE_DEFAULTS, craniumWidth: 0.88, foreheadWidth: 0.8 }),
    createHairPreset("short"),
  );
  const wide = deriveHairGeometry(
    head({ ...HEAD_SHAPE_DEFAULTS, craniumWidth: 1.06, foreheadWidth: 1.02 }),
    createHairPreset("short"),
  );
  assert.notEqual(narrow.layers.crown, wide.layers.crown);
  assert.notEqual(narrow.layers.back, wide.layers.back);
});

test("long hair extends its generated bounds while keeping head geometry untouched", () => {
  const original = { ...HEAD_SHAPE_DEFAULTS };
  const short = deriveHairGeometry(head(original), createHairPreset("short"));
  const long = deriveHairGeometry(head(original), createHairPreset("long"));
  assert.ok(long.bounds.maxY > short.bounds.maxY);
  assert.deepEqual(original, HEAD_SHAPE_DEFAULTS);
});
