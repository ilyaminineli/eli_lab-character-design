import test from "node:test";
import assert from "node:assert/strict";
import {
  PRESENTATION_DEFAULTS,
  ATTACHMENT_SOCKETS,
  normalizePresentation,
  normalizeHair,
  normalizeRig,
  createAccessory,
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
  assert.equal(glasses.socket, "headTop");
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
    headHeight: 1.5,
    shoulderY: 2,
    shoulderHalf: 0.8,
    armEndY: 4,
    waistY: 3.2,
    pelvisBottomY: 4.1,
    legCenterX: 0.3,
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
