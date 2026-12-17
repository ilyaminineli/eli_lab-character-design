import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const plate = readFileSync(new URL("../assets/head-base-m1.4-reference.svg", import.meta.url), "utf8");

test("M1.4 reference plate is a self-contained SVG with six views and source plane palette", () => {
  assert.match(plate, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(plate, /<\/svg>\s*$/);
  for (const view of [
    "Front",
    "Three-quarter (L)",
    "Profile (L)",
    "Back",
    "Three-quarter (R)",
    "Profile (R)",
  ]) {
    assert.ok(plate.includes(view), "missing reference view " + view);
  }
  for (const color of ["#e6dcef", "#dae5df", "#f3e4d4", "#f1dce3", "#c6c8df"]) {
    assert.ok(plate.includes(color), "missing region color " + color);
  }
  assert.ok(plate.includes("HEAD BASE VARIANTS"));
  assert.ok(plate.includes("EYE COMPONENTS"));
  assert.ok(plate.includes("EYE STATES"));
});

test("reference plate uses unique clip and gradient IDs", () => {
  const ids = [...plate.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, "SVG IDs must be unique");
  assert.ok(ids.includes("m14-skin"));
  assert.ok(ids.some((id) => id.startsWith("m14-head-view-")));
});
