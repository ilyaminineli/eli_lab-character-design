import test from "node:test";
import assert from "node:assert/strict";
import {
  PRESENTATION_DEFAULTS,
  ATTACHMENT_SOCKETS,
  normalizePresentation,
  normalizeHair,
  normalizeRig,
  ACCESSORY_VARIANTS,
  CLOTHING_VARIANTS,
  createAccessory,
  createGarment,
  normalizeGarment,
  deriveAttachmentSockets,
} from "../src/presentation.js";

test("presentation defaults are independent and empty for legacy migration", () => {
  const p = normalizePresentation();
  assert.deepEqual(p.accessories, []);
  assert.deepEqual(p.clothing, []);
  assert.equal(p.hair.style, "none");
  assert.notEqual(p.hair, PRESENTATION_DEFAULTS.hair);
});

test("hair style and layer records normalize without touching geometry", () => {
  const h = normalizeHair({
    style: "twin-tails",
    color: "#123abc",
    layers: [{ id: "rear", kind: "back", path: "M0 0" }],
  });
  assert.equal(h.style, "twin-tails");
  assert.equal(h.layers[0].kind, "back");
  assert.equal(h.layers[0].path, "M0 0");
});

test("accessories clamp transforms and require known attachment sockets", () => {
  const p = normalizePresentation({
    accessories: [
      {
        id: "specs",
        type: "glasses",
        socket: "unknown",
        rotation: 999,
        scaleX: 10,
      },
    ],
  });
  assert.equal(p.accessories[0].socket, "headTop");
  assert.equal(p.accessories[0].rotation, 180);
  assert.equal(p.accessories[0].scaleX, 4);
});

test("accessory factory supplies typed defaults", () => {
  const glasses = createAccessory("glasses", { id: "main-specs" });
  assert.equal(glasses.id, "main-specs");
  assert.equal(glasses.socket, "forehead");
  assert.equal(glasses.type, "glasses");
});

test("rig inspector state only accepts declared sockets", () => {
  const rig = normalizeRig({
    showSockets: true,
    hiddenSockets: ["earLeft", "missing"],
  });
  assert.equal(rig.showSockets, true);
  assert.deepEqual(rig.hiddenSockets, ["earLeft"]);
  assert.ok(Object.keys(ATTACHMENT_SOCKETS).length >= 10);
});

test("attachment sockets are derived from body landmarks and stay finite", () => {
  const sockets = deriveAttachmentSockets({
    anchors: {
      shoulderRight: { x: 0.8, y: 2 },
      wristLeft: { x: -1.1, y: 4 },
      hipRight: { x: 0.3, y: 4.1 },
    },
  });
  assert.equal(sockets.shoulderRight.x, 0.8);
  assert.equal(sockets.wristLeft.y, 4);
  assert.equal(sockets.hipRight.x, 0.3);
  for (const socket of Object.values(sockets))
    assert.ok(Number.isFinite(socket.x) && Number.isFinite(socket.y));
});

test("accessory transform composes socket and local transform without mutating either", async () => {
  const { accessoryTransform } = await import("../src/presentation.js");
  const accessory = {
    x: 0.1,
    y: -0.05,
    rotation: 12,
    scaleX: 1.2,
    scaleY: 0.8,
  };
  const socket = { x: 0.4, y: 0.7 };
  assert.equal(
    accessoryTransform(accessory, socket),
    "translate(0.5000 0.6500) rotate(12.000) scale(1.2000 0.8000)",
  );
  assert.deepEqual(accessory, {
    x: 0.1,
    y: -0.05,
    rotation: 12,
    scaleX: 1.2,
    scaleY: 0.8,
  });
});


test("accessory factory chooses family-specific sockets and construction variants", () => {
  const expectations = [
    ["glasses", "forehead", "rectangular"],
    ["earring", "earRight", "drop"],
    ["headwear", "headTop", "cap"],
    ["neckwear", "neck", "tie"],
    ["handheld", "wristRight", "wand"],
  ];
  for (const [type, socket, variant] of expectations) {
    const item = createAccessory(type);
    assert.equal(item.type, type);
    assert.equal(item.socket, socket);
    assert.equal(item.geometry.variant, variant);
    assert.ok(ACCESSORY_VARIANTS[type].includes(item.geometry.variant));
  }
});

test("accessory normalization constrains variants to the selected accessory family", () => {
  const presentation = normalizePresentation({
    accessories: [
      { id: "glasses", type: "glasses", geometry: { variant: "phone" } },
      { id: "phone", type: "handheld", geometry: { variant: "phone" } },
      { id: "earring", type: "earring", geometry: { variant: "hoop" } },
    ],
  });
  assert.equal(presentation.accessories[0].geometry.variant, "rectangular");
  assert.equal(presentation.accessories[1].geometry.variant, "phone");
  assert.equal(presentation.accessories[2].geometry.variant, "hoop");
});


test("garment families define independent anchors and safe variants", () => {
  const expected = [
    ["top", "torso", "tee"],
    ["bottom", "waist", "trousers"],
    ["one-piece", "torso", "dress"],
    ["outerwear", "torso", "coat"],
    ["footwear", "feet", "shoes"],
  ];
  for (const [type, anchor, variant] of expected) {
    const garment = createGarment(type);
    assert.equal(garment.type, type);
    assert.equal(garment.anchor, anchor);
    assert.equal(garment.geometry.variant, variant);
    assert.ok(CLOTHING_VARIANTS[type].includes(garment.geometry.variant));
    assert.ok(garment.occlusion);
  }
});

test("garment normalization clamps transforms and rejects cross-family variants", () => {
  const garment = normalizeGarment({
    id: "clamped",
    type: "top",
    geometry: { variant: "boots" },
    offsetX: 8,
    offsetY: -8,
    rotation: 180,
    scaleX: 9,
    scaleY: 0.01,
    layer: 200,
    anchor: "invalid",
    occlusion: { torso: false, sleeves: "yes", front: true },
  });
  assert.equal(garment.geometry.variant, "tee");
  assert.equal(garment.offsetX, 1.5);
  assert.equal(garment.offsetY, -1.5);
  assert.equal(garment.rotation, 90);
  assert.equal(garment.scaleX, 2.5);
  assert.equal(garment.scaleY, 0.5);
  assert.equal(garment.layer, 100);
  assert.equal(garment.anchor, "torso");
  assert.equal(garment.occlusion.torso, false);
  assert.equal(garment.occlusion.sleeves, true);
  assert.equal(garment.occlusion.front, true);
});

test("garments normalize as independent stable-ID records", () => {
  const presentation = normalizePresentation({
    clothing: [
      { id: "coat-left", type: "outerwear", geometry: { variant: "jacket" } },
      { id: "boots-right", type: "footwear", geometry: { variant: "boots" } },
    ],
  });
  assert.deepEqual(
    presentation.clothing.map((item) => item.id),
    ["coat-left", "boots-right"],
  );
  assert.equal(presentation.clothing[0].geometry.variant, "jacket");
  assert.equal(presentation.clothing[1].geometry.variant, "boots");
  const copied = normalizePresentation(JSON.parse(JSON.stringify(presentation)));
  assert.deepEqual(copied.clothing, presentation.clothing);
});
