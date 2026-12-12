import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, SPEC, EYE_STYLES, NOSE_STYLES, MOUTH_SHAPES, deriveFace, normalize } from "../src/geometry.js";

const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);

test("default face uses schema 2 and exactly three feature groups", () => {
  assert.equal(DEFAULT.schemaVersion, "2.0.0");
  assert.deepEqual(Object.keys(DEFAULT.face).sort(), ["eyes", "mouth", "nose"]);
  assert.equal(SPEC.head.width, 1.1);
  assert.equal(SPEC.head.height, 1.5);
});

test("paired eye geometry is symmetric and remains inside the head guide", () => {
  const face = deriveFace(DEFAULT.face);
  assert.equal(face.validation.eyesSymmetric, true);
  assert.equal(face.validation.featuresInsideGuide, true);
  close(face.eyes.centers[0].x, -face.eyes.centers[1].x);
  close(face.eyes.centers[0].y, face.eyes.centers[1].y);

  const maximum = normalize({
    face: { eyes: { width: 1.2, spacing: 1.2, height: 1.3, irisScale: 1.3 } }
  });
  const expanded = deriveFace(maximum.face);
  assert.equal(expanded.validation.eyesSymmetric, true);
  assert.equal(expanded.validation.featuresInsideGuide, true);
});

test("all eye construction, eyelid and nose styles are represented", () => {
  assert.deepEqual(Object.keys(EYE_STYLES), ["standard", "narrow", "round", "angular"]);
  assert.deepEqual(Object.keys(NOSE_STYLES), ["line", "angular", "soft", "point"]);
  for (const style of Object.keys(EYE_STYLES)) {
    const result = deriveFace({ ...DEFAULT.face, eyes: { ...DEFAULT.face.eyes, style } });
    assert.equal(result.eyes.style, style);
  }
  for (const style of Object.keys(NOSE_STYLES)) {
    const result = deriveFace({ ...DEFAULT.face, nose: { ...DEFAULT.face.nose, style } });
    assert.equal(result.nose.style, style);
  }
});

test("mouth library contains ten distinct phoneme groups", () => {
  assert.equal(Object.keys(MOUTH_SHAPES).length, 10);
  for (const [phoneme, shape] of Object.entries(MOUTH_SHAPES)) {
    const result = deriveFace({ ...DEFAULT.face, mouth: { ...DEFAULT.face.mouth, phoneme } });
    assert.equal(result.mouth.phoneme, phoneme);
    assert.equal(result.mouth.mode, shape.mode);
    assert.ok(result.mouth.width > 0);
    assert.ok(result.mouth.height >= 0);
  }
});

test("largest mouth shapes remain within the head guide at vertical offset limits", () => {
  for (const phoneme of ["AI", "O", "L"]) {
    const face = normalize({ face: { mouth: { phoneme, opening: 1.15, offsetY: 0.06 } } });
    const result = deriveFace(face.face);
    assert.equal(result.validation.mouthInsideGuide, true, phoneme + " mouth boundary");
    assert.ok(result.mouth.centerY + result.mouth.height <= result.head.height);
  }
});

test("feature values are independent and do not change other feature geometry", () => {
  const base = deriveFace(DEFAULT.face);
  const changed = normalize({
    face: {
      eyes: { width: 1.15, spacing: 1.1 },
      nose: { style: "angular", scale: 1.2, offsetX: 0.03 },
      mouth: { phoneme: "O", width: 1.1, opening: 1.1, offsetY: -0.02 }
    }
  });
  const result = deriveFace(changed.face);
  close(result.eyes.width, base.eyes.width * 1.15);
  close(result.nose.length, base.nose.length * 1.2);
  assert.equal(result.nose.style, "angular");
  assert.equal(result.mouth.phoneme, "O");
  assert.equal(result.eyes.style, base.eyes.style);
});

test("legacy face settings import into the face-only schema", () => {
  const legacy = normalize({
    schemaVersion: "1.1.0",
    id: "legacy-character",
    name: "Legacy",
    morphology: { headScale: 1.05 },
    face: { eyeStyle: "standard", eyelid: "heavy", iris: "outline", mouth: "O" },
    appearance: { hairEnabled: true, clothesEnabled: true }
  });
  assert.equal(legacy.schemaVersion, "2.0.0");
  assert.equal(legacy.id, "legacy-character");
  assert.equal(legacy.face.eyes.style, "standard");
  assert.equal(legacy.face.eyes.lid, "heavy");
  assert.equal(legacy.face.eyes.iris, "outline");
  assert.equal(legacy.face.mouth.phoneme, "O");
  assert.deepEqual(Object.keys(legacy.face).sort(), ["eyes", "mouth", "nose"]);
  assert.equal("morphology" in legacy, false);
  assert.equal("appearance" in legacy, false);
});
