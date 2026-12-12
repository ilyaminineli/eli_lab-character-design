import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT } from "../src/geometry.js";
import { renderFace, renderFaceElement } from "../src/renderer.js";

class FakeSvgElement {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  appendChild(child) { this.children.push(child); return child; }
}
globalThis.document = {
  createElementNS(_namespace, tag) { return new FakeSvgElement(tag); }
};

function all(node) {
  return [node, ...(node.children || []).flatMap(all)];
}

test("assembled face renderer includes guide and all three feature groups", () => {
  const svg = renderFace(DEFAULT, { guide: true });
  assert.equal(svg.tag, "svg");
  assert.equal(svg.attrs["data-face-preview"], "true");
  const ids = all(svg).map(node => node.attrs?.id);
  assert.ok(ids.includes("head-placement-guide"));
  assert.ok(ids.includes("eyes"));
  assert.ok(ids.includes("nose"));
  assert.ok(ids.includes("mouth"));
});

test("individual feature renderers export only their own semantic element", () => {
  for (const element of ["eyes", "nose", "mouth"]) {
    const svg = renderFaceElement(DEFAULT, element);
    const nodes = all(svg);
    const featureGroups = nodes.filter(node => node.attrs?.["data-element"]);
    const expectedGroups = element === "eyes" ? ["eyes", "eye-left", "eye-right"] : [element];
    assert.deepEqual(featureGroups.map(node => node.attrs["data-element"]), expectedGroups);
    assert.ok(!nodes.some(node => node.attrs?.id === "head-placement-guide"));
  }
});

test("eye renderer contains distinct left and right eye groups", () => {
  const svg = renderFaceElement(DEFAULT, "eyes");
  const ids = all(svg).map(node => node.attrs?.id);
  assert.ok(ids.includes("eye-left"));
  assert.ok(ids.includes("eye-right"));
});

test("unknown feature export requests fail explicitly", () => {
  assert.throws(() => renderFaceElement(DEFAULT, "hair"), /Unknown face element/);
});
