import test from "node:test";
import assert from "node:assert/strict";
import { inferReferenceRole } from "../src/reference-plates.js";

test("five-view reference import maps the supplied filenames to their yaw slots", () => {
  assert.equal(inferReferenceRole("front.webp"), "head-front");
  assert.equal(inferReferenceRole("l45.webp"), "head-left-45");
  assert.equal(inferReferenceRole("r45.webp"), "head-right-45");
  assert.equal(inferReferenceRole("l.webp"), "head-left-profile");
  assert.equal(inferReferenceRole("r.webp"), "head-right-profile");
});

test("reference import also recognizes descriptive angle filenames and skips unknown names", () => {
  assert.equal(inferReferenceRole("head_left_45.png"), "head-left-45");
  assert.equal(inferReferenceRole("profile-right.webp"), "head-right-profile");
  assert.equal(inferReferenceRole("random-image.webp"), null);
});
