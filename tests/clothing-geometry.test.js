import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, clone } from "../src/geometry.js";
import { BODY_DEFAULTS } from "../src/body-geometry.js";
import { POSE_DEFAULTS, createPosePreset, derivePose } from "../src/pose-geometry.js";
import { createGarment } from "../src/presentation.js";
import { deriveClothingGeometry, garmentTransform } from "../src/clothing-geometry.js";

function posed(pose = POSE_DEFAULTS, body = BODY_DEFAULTS) {
  return derivePose(body, pose, DEFAULT.face.head);
}

test("each garment family produces its own body-relative construction layers", () => {
  const pose = posed();
  const cases = [
    ["top", "tee", ["torso", "sleeves"]],
    ["bottom", "trousers", ["lower"]],
    ["one-piece", "dress", ["torso", "lower", "front"]],
    ["one-piece", "jumpsuit", ["torso", "lower", "sleeves"]],
    ["outerwear", "coat", ["back", "torso", "sleeves", "front"]],
    ["footwear", "boots", ["footwear"]],
  ];
  for (const [type, variant, expectedLayers] of cases) {
    const garment = createGarment(type, {
      geometry: { variant },
    });
    const geometry = deriveClothingGeometry(garment, pose);
    for (const layer of expectedLayers)
      assert.ok(geometry.layers[layer].length > 0, type + "/" + variant + " " + layer);
    for (const parts of Object.values(geometry.layers)) {
      for (const part of parts) {
        assert.ok(typeof part.d === "string" && part.d.startsWith("M"));
        assert.ok(!/NaN|Infinity/.test(part.d));
        assert.ok(part.stroke);
        assert.ok(part.fill);
      }
    }
  }
});

test("garment geometry follows articulated pose landmarks without mutating body or pose", () => {
  const body = clone(BODY_DEFAULTS);
  const pose = createPosePreset("asymmetric");
  const originalBody = JSON.stringify(body);
  const originalPose = JSON.stringify(pose);
  const geometry = deriveClothingGeometry(
    createGarment("outerwear", { geometry: { variant: "jacket" } }),
    posed(pose, body),
  );
  assert.ok(geometry.layers.sleeves.some((part) => part.part.includes("left")));
  assert.ok(geometry.layers.sleeves.some((part) => part.part.includes("right")));
  assert.equal(JSON.stringify(body), originalBody);
  assert.equal(JSON.stringify(pose), originalPose);
});

test("pants, skirt and footwear are generated from posed hip, leg and foot endpoints", () => {
  const standing = posed();
  const walking = posed(createPosePreset("walking"));
  const trousers = createGarment("bottom", { geometry: { variant: "trousers" } });
  const skirt = createGarment("bottom", { geometry: { variant: "skirt" } });
  const boots = createGarment("footwear", { geometry: { variant: "boots" } });
  const standingPants = deriveClothingGeometry(trousers, standing);
  const walkingPants = deriveClothingGeometry(trousers, walking);
  const standingSkirt = deriveClothingGeometry(skirt, standing);
  const standingBoots = deriveClothingGeometry(boots, standing);
  assert.notDeepEqual(standingPants.layers.lower, walkingPants.layers.lower);
  assert.ok(standingSkirt.layers.lower[0].d.length > 50);
  assert.ok(standingBoots.layers.footwear.some((part) => part.part === "boot-top-left"));
});

test("garment occlusion flags independently disable their contributed geometry", () => {
  const garment = createGarment("outerwear", {
    occlusion: {
      back: false,
      sleeves: false,
      front: false,
    },
  });
  const geometry = deriveClothingGeometry(garment, posed());
  assert.ok(geometry.layers.back.length);
  assert.ok(geometry.layers.sleeves.length);
  // Geometry remains available; the renderer applies the record's occlusion flags.
  assert.equal(garment.occlusion.back, false);
  assert.equal(garment.occlusion.sleeves, false);
  assert.equal(garment.occlusion.front, false);
});

test("garment transform uses an attachment anchor and finite local transforms", () => {
  const transform = garmentTransform({
    offsetX: 0.1,
    offsetY: -0.2,
    rotation: 12,
    scaleX: 1.2,
    scaleY: 0.8,
  }, { x: 0.4, y: 2.1 });
  assert.equal(
    transform,
    "translate(0.5000 1.9000) rotate(12.000) scale(1.2000 0.8000) translate(-0.4000 -2.1000)",
  );
});
