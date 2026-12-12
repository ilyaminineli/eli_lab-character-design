import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, PRESETS, deriveRig } from "../src/geometry.js";
import { renderCharacter } from "../src/renderer.js";

class FakeSvgElement {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
  }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  appendChild(child) { this.children.push(child); return child; }
}
globalThis.document = {
  createElementNS(_namespace, tag) { return new FakeSvgElement(tag); }
};

function countNodes(node, predicate) {
  return (predicate(node) ? 1 : 0) +
    (node.children || []).reduce((sum, child) => sum + countNodes(child, predicate), 0);
}

test("renderer creates front, side and back orthographic SVGs", () => {
  for (const view of ["front", "side", "back"]) {
    const svg = renderCharacter(DEFAULT, view, false);
    assert.equal(svg.tag, "svg");
    assert.equal(svg.attrs["data-view"], view);
    assert.equal(svg.attrs["data-height-unit"], "u");
    assert.ok(countNodes(svg, node => node.attrs?.["data-layer"] !== undefined) >= 8);
  }
});

test("pivot overlay exposes all twenty rig landmarks", () => {
  const svg = renderCharacter(DEFAULT, "front", true);
  assert.equal(countNodes(svg, node => node.attrs?.["data-pivot"] !== undefined), 20);
});

test("all morphology presets render all three views without breaking geometry", () => {
  for (const morphology of Object.values(PRESETS)) {
    const character = { ...DEFAULT, morphology };
    const rig = deriveRig(morphology);
    assert.equal(rig.validation.closed, true);
    assert.equal(rig.validation.leftRightSymmetric, true);
    for (const view of ["front", "side", "back"]) {
      assert.equal(renderCharacter(character, view).attrs["data-view"], view);
    }
  }
});
