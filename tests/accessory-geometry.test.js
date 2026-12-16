import test from "node:test";
import assert from "node:assert/strict";
import { deriveAccessoryArtwork } from "../src/accessory-geometry.js";
import { ACCESSORY_VARIANTS, createAccessory } from "../src/presentation.js";

test("every accessory family has declarative construction primitives", () => {
  for (const type of Object.keys(ACCESSORY_VARIANTS)) {
    const item = createAccessory(type, { id: "test-" + type });
    const artwork = deriveAccessoryArtwork(item);
    assert.equal(artwork.type, type);
    assert.ok(artwork.shapes.length > 0, type + " has artwork");
    for (const shape of artwork.shapes) {
      assert.ok(["path", "ellipse", "rect"].includes(shape.tag));
      assert.ok(shape.attrs && typeof shape.attrs === "object");
      assert.ok(!JSON.stringify(shape.attrs).match(/NaN|Infinity/));
    }
  }
});

test("glasses variants build distinct frame constructions", () => {
  const rectangular = deriveAccessoryArtwork(createAccessory("glasses", {
    id: "rect",
    geometry: { variant: "rectangular" },
  }));
  const round = deriveAccessoryArtwork(createAccessory("glasses", {
    id: "round",
    geometry: { variant: "round" },
  }));
  assert.ok(rectangular.shapes.some((shape) => shape.tag === "path"));
  assert.ok(round.shapes.some((shape) => shape.tag === "ellipse"));
  assert.notDeepEqual(rectangular.shapes, round.shapes);
});

test("earring, headwear, neckwear and handheld variants remain independently selectable", () => {
  const cases = [
    ["earring", "hoop"],
    ["headwear", "beanie"],
    ["neckwear", "scarf"],
    ["handheld", "phone"],
  ];
  for (const [type, variant] of cases) {
    const item = createAccessory(type, {
      id: type + "-variant",
      geometry: { variant },
    });
    const artwork = deriveAccessoryArtwork(item);
    assert.equal(artwork.variant, variant);
    assert.ok(artwork.shapes.length >= 2);
  }
});

test("accessory primitives use item palettes without accepting arbitrary markup", () => {
  const item = createAccessory("headwear", {
    id: "palette",
    color: "#123456",
    detailColor: "#abcdef",
    geometry: {
      variant: "cap",
      path: "<script>unsafe</script>",
    },
  });
  const artwork = deriveAccessoryArtwork(item);
  const serialized = JSON.stringify(artwork);
  assert.ok(serialized.includes("#123456"));
  assert.ok(serialized.includes("#abcdef"));
  assert.ok(!serialized.includes("<script>"));
  assert.ok(!serialized.includes("unsafe"));
});

test("unknown accessory type and variant fall back to safe construction", () => {
  const artwork = deriveAccessoryArtwork({
    type: "unknown",
    geometry: { variant: "unexpected" },
  });
  assert.equal(artwork.type, "custom");
  assert.equal(artwork.variant, "simple");
  assert.ok(artwork.shapes.length > 0);
});
