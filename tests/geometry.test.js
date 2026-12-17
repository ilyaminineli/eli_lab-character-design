import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT,
  SPEC,
  HEAD_JAW_STYLES,
  HEAD_WIDTH_VARIANTS,
  HEAD_SCALE_PRESETS,
  HEAD_VIEWS,
  HEAD_SHAPE_DEFAULTS,
  HEAD_SHAPE_FIELDS,
  deriveHeadContour,
  VIEW_DEFAULTS,
  VIEW_FIELDS,
  FACE_LAYOUT_DEFAULTS,
  FACE_LAYOUT_FIELDS,
  EYE_PRESETS,
  EYE_PALETTES,
  NOSE_STYLES,
  BROW_DEFAULTS,
  BROW_STYLES,
  EYE_PRESENTATION_STYLES,
  MOUTH_PHONEMES,
  MOUTH_EXPRESSIONS,
  MOUTH_SHAPES,
  MOUTH_DEFAULT_CONTROLS,
  normalize,
  deriveFace,
  makeMouthShape,
  findMouthPose,
} from "../src/geometry.js";

import {
  BODY_DEFAULTS,
  BODY_FIELDS,
  normalizeBody,
  deriveBody,
} from "../src/body-geometry.js";

const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} to be within ${tolerance} of ${expected}`,
  );

test("schema 3.1 stores independent body, pose and presentation layers with the AdjustableHead face layout", () => {
  assert.equal(DEFAULT.schemaVersion, "3.1.0");
  assert.equal(SPEC.version, "1.10.0");
  assert.deepEqual(Object.keys(DEFAULT.face).sort(), [
    "brows",
    "eyes",
    "head",
    "layout",
    "mouth",
    "nose",
    "view",
  ]);
  assert.deepEqual(DEFAULT.face.head, {
    width: 1.1,
    height: 1.5,
    jawStyle: "neutral",
    geometry: { ...HEAD_SHAPE_DEFAULTS },
  });
  assert.deepEqual(DEFAULT.face.layout, { ...FACE_LAYOUT_DEFAULTS });
  assert.deepEqual(DEFAULT.face.view, { ...VIEW_DEFAULTS });
  assert.deepEqual(DEFAULT.face.brows, { ...BROW_DEFAULTS });
  assert.equal(DEFAULT.face.eyes.presentation, "soft");
  assert.deepEqual(Object.keys(EYE_PRESENTATION_STYLES), [
    "soft",
    "open",
    "narrow",
    "focused",
  ]);
  assert.deepEqual(Object.keys(BROW_STYLES), [
    "straight",
    "soft",
    "arched",
    "angled",
  ]);
  assert.deepEqual(SPEC.landmarks, {
    hairline: 0.25,
    eye: 0.75,
    nose: 1.0,
    mouth: 1.25,
    chin: 1.5,
  });
  assert.equal(SPEC.unit, "u");
  assert.equal(SPEC.head.width, 1.1);
  assert.equal(SPEC.head.height, 1.5);
  assert.equal(DEFAULT.face.mouth.phoneme, "REST");
  assert.equal(DEFAULT.face.nose.style, "point");
});

test("head width variants and jaw profile options match the character-system sheet", () => {
  assert.deepEqual(
    HEAD_WIDTH_VARIANTS.map((item) => [item.label, item.width]),
    [
      ["−10%", 0.99],
      ["Standard", 1.1],
      ["+10%", 1.21],
    ],
  );
  assert.deepEqual(
    HEAD_SCALE_PRESETS.map((item) => [item.id, item.width, item.height, item.jaw]),
    [
      ["narrow-long", 1.1 * 0.89, 1.5 * 1.08, 24],
      ["balanced", 1.1, 1.5, 50],
      ["wide", 1.1 * 1.13, 1.5 * 0.97, 76],
      ["short-compact", 1.1 * 1.07, 1.5 * 0.88, 61],
    ],
  );
  assert.deepEqual(
    HEAD_VIEWS.map((item) => [item.id, item.yaw]),
    [
      ["front", 0],
      ["three-quarter-left", -45],
      ["profile-left", -90],
      ["back", 180],
      ["three-quarter-right", 45],
      ["profile-right", 90],
    ],
  );
  assert.deepEqual(Object.keys(HEAD_JAW_STYLES), [
    "angular",
    "neutral",
    "soft",
    "narrow",
  ]);
});

test("head geometry is normalized, backward-compatible and independently editable", () => {
  const legacy = normalize({
    schemaVersion: "2.2.0",
    face: { eyes: { opening: 50 } },
  });
  assert.deepEqual(legacy.face.head.geometry, { ...HEAD_SHAPE_DEFAULTS });
  assert.equal(legacy.face.head.jawStyle, "neutral");
  assert.deepEqual(legacy.face.layout, { ...FACE_LAYOUT_DEFAULTS });
  assert.deepEqual(legacy.face.brows, { ...BROW_DEFAULTS });
  assert.equal(legacy.face.eyes.presentation, "soft");

  const custom = normalize({
    face: { head: { width: 1.2, height: 1.5, jawStyle: "angular" } },
  });
  assert.equal(custom.face.head.width, 1.2);
  assert.equal(custom.face.head.height, 1.5);
  assert.equal(custom.face.head.jawStyle, "angular");
  assert.deepEqual(custom.face.head.geometry, {
    ...HEAD_SHAPE_DEFAULTS,
    ...HEAD_JAW_STYLES.angular.geometry,
  });
  const derived = deriveFace(custom.face);
  close(derived.head.width, 1.2);
  close(derived.head.height, 1.5);
  assert.equal(derived.head.jawStyle, "angular");
  close(derived.eyes.centers[1].x, 0.22 * (1.2 / 1.1));
  close(derived.eyes.centers[1].y, 0.75);
});

test("untouched 1.1 balanced heads migrate to the broader mixed construction baseline", () => {
  const previousBalanced = {
    craniumWidth: 0.97,
    craniumHeight: 0.49,
    foreheadWidth: 0.94,
    templeWidth: 0.88,
    cheekboneWidth: 0.89,
    cheekboneHeight: 0.78,
    jawWidth: 0.69,
    jawTaper: 0.52,
    chinWidth: 0.29,
    chinRoundness: 0.82,
    neckWidth: 0.26,
    neckLength: 0.16,
  };
  const migrated = normalize({
    schemaVersion: "2.6.0",
    face: { head: { jawStyle: "neutral", geometry: previousBalanced } },
  });
  assert.deepEqual(migrated.face.head.geometry, { ...HEAD_SHAPE_DEFAULTS });
  assert.equal(migrated.face.head.geometry.jawWidth, 0.75);
  assert.equal(migrated.face.head.geometry.chinWidth, 0.32);

  const authored = normalize({
    schemaVersion: "2.6.0",
    face: {
      head: {
        jawStyle: "neutral",
        geometry: { ...previousBalanced, jawWidth: 0.71 },
      },
    },
  });
  assert.equal(authored.face.head.geometry.jawWidth, 0.71);
  assert.equal(authored.face.head.geometry.chinWidth, 0.29);
});

test("head contour uses AdjustableHead's shared Catmull-Rom construction rings", () => {
  const contour = deriveHeadContour();
  assert.equal(contour.model, "adjustable-head-catmull-rom-rings");
  assert.equal(contour.rings.length, 8);
  assert.deepEqual(
    contour.rings.map((ring) => ring.name),
    [
      "crown",
      "cranial-cap",
      "forehead",
      "temple",
      "cheekbone",
      "jaw-angle",
      "chin-shoulder",
      "chin-bottom",
    ],
  );
  for (let index = 1; index < contour.rings.length; index += 1) {
    assert.ok(contour.rings[index].y > contour.rings[index - 1].y);
  }
  assert.ok(
    contour.segments.every((segment) =>
      [segment.p0, segment.p1, segment.p2, segment.p3].every(
        (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
      ),
    ),
  );
  assert.equal(contour.chinBottomY, SPEC.head.height);
  assert.ok(contour.depthSegments.length > 0);
  assert.ok(contour.centerSegments.length > 0);
});

test("chin roundness independently reshapes the AdjustableHead chin ring", () => {
  const round = deriveHeadContour({
    ...HEAD_SHAPE_DEFAULTS,
    chinRoundness: 0.9,
  });
  const narrow = deriveHeadContour({
    ...HEAD_SHAPE_DEFAULTS,
    chinRoundness: 0.1,
  });
  const roundShoulder = round.stations.find(
    (station) => station.name === "chin-shoulder",
  );
  const narrowShoulder = narrow.stations.find(
    (station) => station.name === "chin-shoulder",
  );
  assert.ok(roundShoulder.x > narrowShoulder.x);
  assert.ok(roundShoulder.y < narrowShoulder.y);
  assert.equal(
    round.stations.find((station) => station.name === "temple").x,
    narrow.stations.find((station) => station.name === "temple").x,
  );
});

test("cranium and cheek-height controls deform their corresponding AdjustableHead rings", () => {
  const baseline = deriveHeadContour();
  const tallerCranium = deriveHeadContour({
    ...HEAD_SHAPE_DEFAULTS,
    craniumHeight: 0.56,
  });
  const fullerCheek = deriveHeadContour({
    ...HEAD_SHAPE_DEFAULTS,
    cheekboneHeight: 0.88,
  });
  const station = (contour, name) =>
    contour.stations.find((item) => item.name === name);
  assert.notEqual(
    station(tallerCranium, "temple").y,
    station(baseline, "temple").y,
  );
  assert.notEqual(
    station(fullerCheek, "cheekbone").y,
    station(baseline, "cheekbone").y,
  );
  assert.equal(
    station(tallerCranium, "temple").x,
    station(baseline, "temple").x,
  );
  assert.equal(
    station(fullerCheek, "jaw-angle").x,
    station(baseline, "jaw-angle").x,
  );
});

test("head contour remains finite and ordered at geometry extremes", () => {
  const contour = deriveHeadContour({
    craniumWidth: 1.06,
    craniumHeight: 0.58,
    foreheadWidth: 1.02,
    templeWidth: 0.72,
    cheekboneWidth: 1.04,
    cheekboneHeight: 0.9,
    jawWidth: 0.88,
    jawTaper: 0.85,
    chinWidth: 0.2,
    chinRoundness: 0.9,
  });
  assert.ok(contour.segments.length >= 14);
  assert.ok(
    contour.segments.every((segment) =>
      [segment.p0, segment.p1, segment.p2, segment.p3].every(
        (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
      ),
    ),
  );
});

test("schema 2.4 untouched Standard head migrates to balanced defaults without replacing custom heads", () => {
  const oldDefaultGeometry = {
    craniumWidth: 1.0,
    craniumHeight: 0.65,
    foreheadWidth: 0.94,
    templeWidth: 0.87,
    cheekboneWidth: 0.97,
    cheekboneHeight: 0.77,
    jawWidth: 0.64,
    jawTaper: 0.54,
    chinWidth: 0.22,
    chinRoundness: 0.45,
    neckWidth: 0.32,
    neckLength: 0.27,
  };
  const oldDefault = normalize({
    schemaVersion: "2.4.0",
    face: {
      head: {
        width: 1.1,
        height: 1.5,
        jawStyle: "standard",
        geometry: oldDefaultGeometry,
      },
    },
  });
  assert.equal(oldDefault.face.head.jawStyle, "neutral");
  assert.deepEqual(oldDefault.face.head.geometry, { ...HEAD_SHAPE_DEFAULTS });

  const custom = normalize({
    schemaVersion: "2.4.0",
    face: {
      head: {
        jawStyle: "standard",
        geometry: { ...oldDefaultGeometry, jawWidth: 0.7 },
      },
    },
  });
  assert.equal(custom.face.head.jawStyle, "neutral");
  assert.equal(custom.face.head.geometry.jawWidth, 0.7);
  assert.notEqual(
    custom.face.head.geometry.craniumHeight,
    HEAD_SHAPE_DEFAULTS.craniumHeight,
  );
});

test("schema 2.9 untouched assembled-eye lash weight migrates to AdjustableHead source appearance", () => {
  const migrated = normalize({
    schemaVersion: "2.9.0",
    face: { eyes: { lidWeight: 0.48 } },
  });
  assert.equal(migrated.schemaVersion, "3.1.0");
  assert.equal(migrated.face.eyes.lidWeight, 1);
});

test("schema 2.5 faces migrate to default brows and soft face-eye presentation", () => {
  const old = normalize({
    schemaVersion: "2.5.0",
    face: {
      eyes: { width: 1.05, lidWeight: 0.6 },
      head: { jawStyle: "neutral", geometry: { ...HEAD_SHAPE_DEFAULTS } },
    },
  });
  assert.deepEqual(old.face.brows, { ...BROW_DEFAULTS });
  assert.equal(old.face.eyes.presentation, "soft");
  assert.equal(old.face.eyes.width, 1.05);
  assert.equal(old.face.eyes.lidWeight, 0.6);
  assert.equal(old.schemaVersion, "3.1.0");
});

test("head view orientation defaults to front and persists independently from geometry", () => {
  assert.deepEqual(DEFAULT.face.view, { ...VIEW_DEFAULTS });
  const turned = normalize({
    schemaVersion: "2.6.0",
    face: { view: { yaw: 42, pitch: -8, roll: 4 } },
  });
  assert.deepEqual(turned.face.view, { yaw: 42, pitch: -8, roll: 4 });
  assert.equal(turned.schemaVersion, "3.1.0");
  assert.deepEqual(turned.face.head.geometry, { ...HEAD_SHAPE_DEFAULTS });
  assert.equal(VIEW_FIELDS.length, 3);
});

test("invalid and out-of-range view angles are safely normalized", () => {
  const turned = normalize({
    face: { view: { yaw: 140, pitch: -80, roll: "not-a-number" } },
  });
  assert.deepEqual(turned.face.view, { yaw: 140, pitch: -30, roll: 0 });
});

test("custom brow parameters and eye presentation are independently normalized", () => {
  const face = normalize({
    face: {
      eyes: { presentation: "open", lidWeight: 0.55 },
      brows: {
        style: "arched",
        width: 1.12,
        thickness: 0.009,
        curve: 0.021,
        angle: -3,
        offsetY: -0.012,
        opacity: 0.82,
      },
    },
  });
  assert.equal(face.face.eyes.presentation, "open");
  assert.equal(face.face.brows.style, "arched");
  assert.equal(face.face.brows.width, 1.12);
  assert.equal(face.face.brows.thickness, 0.009);
  assert.equal(face.face.brows.curve, 0.021);
  assert.equal(face.face.brows.angle, -3);
  assert.equal(face.face.brows.offsetY, -0.012);
  assert.equal(face.face.brows.opacity, 0.82);
  const derived = deriveFace(face.face);
  assert.ok(derived.eyes.height > deriveFace(DEFAULT.face).eyes.height);
  assert.equal(derived.brows.style, "arched");
  assert.equal(derived.eyes.lidWeight, 0.55);
});

test("invalid imported brow numbers fall back to the documented defaults", () => {
  const face = normalize({
    face: {
      brows: {
        width: "not-a-number",
        thickness: NaN,
        curve: "bad",
        angle: "bad",
        offsetY: "bad",
        opacity: "bad",
      },
    },
  });
  assert.deepEqual(face.face.brows, { ...BROW_DEFAULTS });
});

test("head width is constrained to the three documented ratio limits", () => {
  assert.equal(
    normalize({ face: { head: { width: 0.5 } } }).face.head.width,
    0.902,
  );
  assert.equal(
    normalize({ face: { head: { width: 2.0 } } }).face.head.width,
    1.298,
  );
  assert.equal(
    normalize({ face: { head: { jawStyle: "unlisted" } } }).face.head.jawStyle,
    "neutral",
  );
});

test("head construction parameters are clamped and independently affect the derived head", () => {
  const base = normalize({});
  const edited = normalize({
    face: {
      head: {
        geometry: {
          craniumWidth: 1.04,
          jawWidth: 0.78,
          chinWidth: 0.35,
          neckWidth: 0.42,
        },
      },
    },
  });
  assert.equal(edited.face.head.geometry.craniumWidth, 1.04);
  assert.equal(edited.face.head.geometry.jawWidth, 0.78);
  assert.equal(edited.face.head.geometry.chinWidth, 0.35);
  assert.equal(edited.face.head.geometry.neckWidth, 0.42);
  assert.equal(
    deriveFace(base.face).head.geometry.jawWidth,
    HEAD_SHAPE_DEFAULTS.jawWidth,
  );
  assert.equal(deriveFace(edited.face).head.geometry.jawWidth, 0.78);
  const clamped = normalize({
    face: { head: { geometry: { craniumWidth: 9, chinWidth: 0 } } },
  });
  assert.equal(clamped.face.head.geometry.craniumWidth, 1.06);
  assert.equal(clamped.face.head.geometry.chinWidth, 0.2);
  assert.ok(HEAD_SHAPE_FIELDS.length >= 4);
});

test("face layout derives all features from shared landmark relationships", () => {
  const face = deriveFace(DEFAULT.face);
  assert.deepEqual(face.layout, {
    browLine: 0.66,
    eyeLine: 0.75,
    eyeSpan: 0.44,
    noseLine: 1.0,
    mouthLine: 1.25,
    browOffset: -0.09,
    eyeToNose: 0.25,
    noseToMouth: 0.25,
  });
  assert.equal(face.validation.layoutOrderValid, true);
  close(face.nose.centerY, 1.0);
  close(face.mouth.centerY, 1.25);
  const custom = normalize({
    face: {
      layout: {
        eyeLine: 0.8,
        browOffset: -0.12,
        eyeSpan: 0.6,
        eyeToNose: 0.22,
        noseToMouth: 0.2,
      },
    },
  });
  const derived = deriveFace(custom.face);
  close(derived.eyes.centers[0].y, 0.8);
  close(derived.eyes.centers[1].x, 0.3);
  close(derived.layout.browLine, 0.68);
  close(derived.nose.centerY, 1.02);
  close(derived.mouth.centerY, 1.22);
  assert.equal(derived.validation.layoutOrderValid, true);
  assert.equal(FACE_LAYOUT_FIELDS.length, 5);
});

test("head width, eye span and feature size remain distinct layout parameters", () => {
  const face = normalize({
    face: {
      head: { width: 1.2 },
      eyes: { width: 1.1, spacing: 0.9 },
      layout: { eyeSpan: 0.6 },
    },
  });
  const derived = deriveFace(face.face);
  close(derived.eyes.width, 0.3 * 1.1);
  close(derived.eyes.centers[1].x, 0.3 * 0.9 * (1.2 / 1.1));
  close(derived.head.width, 1.2);
});

test("AdjustableEye preset bank and palette match the source component", () => {
  assert.deepEqual(
    EYE_PRESETS.map((p) => p.name),
    [
      "Neutral",
      "Tired",
      "Relaxed",
      "Focused",
      "Surprised",
      "Smile",
      "Doubt",
      "Thinking",
      "Down",
      "Closed",
    ],
  );
  assert.deepEqual(EYE_PRESETS[0], {
    id: "neutral",
    name: "Neutral",
    opening: 72,
    x: 0,
    y: 0,
    pupil: 52,
    tilt: 0,
    curve: 0,
  });
  assert.deepEqual(EYE_PRESETS[4], {
    id: "surprised",
    name: "Surprised",
    opening: 100,
    x: 0,
    y: 36,
    pupil: 34,
    tilt: 0,
    curve: 10,
  });
  assert.deepEqual(EYE_PRESETS[9], {
    id: "closed",
    name: "Closed",
    opening: 0,
    x: 0,
    y: 0,
    pupil: 52,
    tilt: 0,
    curve: 0,
  });
  assert.deepEqual(EYE_PALETTES, [
    { name: "Graphite", color: "#a19895" },
    { name: "Sand", color: "#ad8c69" },
    { name: "Sage", color: "#829680" },
    { name: "Slate", color: "#8194a8" },
    { name: "Rose", color: "#ad7875" },
  ]);
});

test("AdjustableMouth contains the source phoneme and expression banks", () => {
  assert.equal(MOUTH_PHONEMES.length, 9);
  assert.deepEqual(
    MOUTH_PHONEMES.map((p) => p.label),
    ["A / I", "E", "O", "U", "F / V", "L", "M / B / P", "W / Q", "Rest"],
  );
  assert.deepEqual(MOUTH_PHONEMES[0].shape, [176, 65, 0.59, 1, 0, 0, 0, 0]);
  assert.deepEqual(MOUTH_PHONEMES[4].shape, [152, 5, 1, 1, -1, 1, 0, 0]);
  assert.equal(MOUTH_EXPRESSIONS.length, 10);
  assert.deepEqual(
    MOUTH_EXPRESSIONS.map((p) => p.label),
    [
      "Neutral",
      "Slight open",
      "Speaking",
      "Laugh",
      "Soft smile",
      "Tired",
      "Surprised",
      "Murmur",
      "Doubt",
      "Closed",
    ],
  );
  assert.equal(Object.keys(MOUTH_SHAPES).length, 10);
  assert.equal(MOUTH_SHAPES.CGKNRSTYZ.legacy, true);
});

test("source Mouth Lab geometry defaults preserve all eight shape values", () => {
  const ai = MOUTH_PHONEMES[0];
  assert.deepEqual(makeMouthShape(ai, MOUTH_DEFAULT_CONTROLS), ai.shape);
  const adjusted = makeMouthShape(ai, {
    width: 145,
    opening: 100,
    cornerRadius: 30,
    curve: 35,
  });
  assert.deepEqual(adjusted, [255.2, 120, 0.59, 31, 35, 35, 0, 0]);
});

test("mouth controls are applied to every phoneme and expression", () => {
  const values = { width: 120, opening: 70, cornerRadius: 9, curve: -8 };
  for (const pose of [...MOUTH_PHONEMES, ...MOUTH_EXPRESSIONS]) {
    const shape = makeMouthShape(pose, values);
    assert.equal(shape.length, 8);
    close(shape[0], pose.shape[0] * 1.2);
    close(shape[1], Math.max(1.5, pose.shape[1] + 22));
    assert.equal(shape[2], pose.shape[2]);
    close(shape[3], pose.shape[3] + 9);
    close(shape[4], pose.shape[4] - 8);
    close(shape[5], pose.shape[5] - 8);
    assert.equal(shape[6], pose.shape[6]);
    assert.equal(shape[7], pose.shape[7]);
  }
});

test("face derivation places the eye pair symmetrically in normalized face units", () => {
  const face = deriveFace(DEFAULT.face);
  assert.equal(face.validation.eyesSymmetric, true);
  assert.equal(face.validation.featuresInsideGuide, true);
  close(face.eyes.width, 0.3);
  close(face.eyes.height, 0.145);
  close(face.eyes.lidWeight, 1.0);
  assert.equal(face.eyes.presentation, "soft");
  assert.equal(face.brows.style, "soft");
  close(face.brows.centers[0].y, 0.66);
  close(face.brows.centers[1].y, 0.66);
  close(face.brows.width, 0.3 * BROW_DEFAULTS.width);
  close(face.eyes.centers[0].x, -0.22);
  close(face.eyes.centers[1].x, 0.22);
  close(face.eyes.centers[0].y, 0.75);
  close(face.eyes.centers[1].y, 0.75);
});

test("face derivation maps the original mouth component into shared face units", () => {
  const face = deriveFace(DEFAULT.face);
  close(face.mouth.width, 157 * (0.34 / 176));
  close(face.mouth.height, 2 * (0.34 / 176));
  close(face.mouth.centerY, 1.25);
  assert.equal(face.validation.mouthInsideGuide, true);
  assert.deepEqual(
    face.mouth.shape,
    MOUTH_PHONEMES.find((pose) => pose.key === "REST").shape,
  );
});

test("custom eight-value mouth geometry retains raw component units in schema 2.2", () => {
  const customShape = [124, 24, 0.57, 4, 0, 13, 1, 0];
  const imported = normalize({
    face: { mouth: { phoneme: "AI", customShape } },
  });
  assert.deepEqual(imported.face.mouth.customShape, customShape);
  const derived = deriveFace(imported.face);
  close(derived.mouth.width, 124 * (0.34 / 176));
  close(derived.mouth.height, 24 * (0.34 / 176));
  assert.equal(derived.validation.mouthInsideGuide, true);
});

test("schema 2.1 normalized custom mouth arrays migrate to source component units", () => {
  const previousShape = [0.28, 0.18, 0.6, 0.02, 0.01, 0.02, 1, 0];
  const imported = normalize({
    schemaVersion: "2.1.0",
    face: { mouth: { phoneme: "AI", customShape: previousShape } },
  });
  const derived = deriveFace(imported.face);
  close(derived.mouth.width, 0.28);
  close(derived.mouth.height, 0.18);
  assert.equal(derived.validation.mouthInsideGuide, true);
});

test("legacy face JSON preserves phoneme strings, gaze and iris scale", () => {
  const legacy = normalize({
    schemaVersion: "2.0.0",
    id: "legacy-face",
    name: "Legacy",
    face: {
      eyes: { gaze: 0.03, irisScale: 1.2 },
      eyeStyle: "standard",
      eyelid: "heavy",
      iris: "outline",
      mouth: "O",
    },
  });
  assert.equal(legacy.schemaVersion, "3.1.0");
  assert.equal(legacy.id, "legacy-face");
  assert.equal(legacy.face.mouth.phoneme, "O");
  close(legacy.face.eyes.gazeX, 0.03 * (526 / (0.44 * 1.12)));
  close(legacy.face.eyes.pupilSize, 62.4);
});

test("legacy face mouth width/opening multipliers migrate into source controls", () => {
  const legacy = normalize({
    schemaVersion: "2.0.0",
    face: { mouth: { phoneme: "O", width: 1.1, opening: 1.05 } },
  });
  const derived = deriveFace(legacy.face).mouth;
  close(derived.width, 0.34 * 0.55 * 1.1);
  close(derived.height, 0.16 * 1.05);
  assert.ok(
    legacy.face.mouth.editor.width >= 55 &&
      legacy.face.mouth.editor.width <= 145,
  );
  assert.ok(
    legacy.face.mouth.editor.opening >= 0 &&
      legacy.face.mouth.editor.opening <= 100,
  );
});

test("legacy consonant grouping remains importable without entering source phoneme bank", () => {
  const legacy = normalize({ face: { mouth: "CGKNRSTYZ" } });
  assert.equal(legacy.face.mouth.phoneme, "CGKNRSTYZ");
  assert.equal(findMouthPose(legacy.face.mouth).id, "cgknrstyz");
});

test("new and legacy mouth placements remain within the placement guide", () => {
  const maximumExpression = MOUTH_EXPRESSIONS.find((p) => p.id === "laugh");
  const custom = makeMouthShape(maximumExpression, {
    width: 145,
    opening: 100,
    cornerRadius: 30,
    curve: 35,
  });
  const face = normalize({
    face: {
      mouth: { bank: "expressions", expression: "laugh", customShape: custom },
    },
  });
  assert.equal(deriveFace(face.face).validation.mouthInsideGuide, true);
  for (const key of ["AI", "O", "L", "REST"]) {
    const item = normalize({ face: { mouth: { phoneme: key } } });
    assert.equal(deriveFace(item.face).validation.mouthInsideGuide, true, key);
  }
});

test("nose construction styles remain unchanged by component integration", () => {
  assert.deepEqual(Object.keys(NOSE_STYLES), [
    "line",
    "angular",
    "soft",
    "point",
  ]);
  for (const style of Object.keys(NOSE_STYLES)) {
    const result = deriveFace(normalize({ face: { nose: { style } } }).face);
    assert.equal(result.nose.style, style);
  }
});

test("face eye tilt is independently bounded in the character schema", () => {
  const base = normalize();
  assert.equal(base.face.eyes.tilt, 0);
  const authored = normalize({
    face: { eyes: { tilt: 7.5, presentation: "open" } },
  });
  assert.equal(authored.face.eyes.tilt, 7.5);
  assert.equal(deriveFace(authored.face).eyes.tilt, 7.5);
  assert.equal(normalize({ face: { eyes: { tilt: 90 } } }).face.eyes.tilt, 18);
  assert.equal(
    normalize({ face: { eyes: { tilt: -90 } } }).face.eyes.tilt,
    -18,
  );
});

test("schema 3.0 retains independent body geometry without changing face parameter groups", () => {
  assert.deepEqual(DEFAULT.body, { ...BODY_DEFAULTS });
  assert.deepEqual(Object.keys(DEFAULT.face).sort(), [
    "brows",
    "eyes",
    "head",
    "layout",
    "mouth",
    "nose",
    "view",
  ]);
  assert.equal(BODY_FIELDS.length, 4);
  const migrated = normalize({ schemaVersion: "2.7.0", face: DEFAULT.face });
  assert.deepEqual(migrated.body, { ...BODY_DEFAULTS });
  assert.equal(migrated.schemaVersion, "3.1.0");
});

test("body measurements normalize independently and clamp to documented ranges", () => {
  const body = normalizeBody({
    shoulderSpan: 1.52,
    ribcageWidth: "not-a-number",
    waistWidth: 1.12,
    thighLength: 1.55,
    calfWidth: 0.41,
  });
  assert.equal(body.shoulderSpan, 1.52);
  assert.equal(body.ribcageWidth, BODY_DEFAULTS.ribcageWidth);
  assert.equal(body.waistWidth, 1.12);
  assert.equal(body.thighLength, 1.55);
  assert.equal(body.calfWidth, 0.41);
  const clamped = normalizeBody({
    shoulderSpan: 9,
    waistWidth: 0,
    legSpacing: -1,
  });
  assert.equal(clamped.shoulderSpan, 1.75);
  assert.equal(clamped.waistWidth, 0.52);
  assert.equal(clamped.legSpacing, 0.12);
});

test("derived body uses head-relative width and height and validates connected proportions", () => {
  const face = normalize();
  const metrics = deriveBody(face.body, face.face.head);
  assert.equal(metrics.validation.dimensionsFinite, true);
  assert.equal(metrics.validation.lowerBodyFitsFrame, true);
  assert.equal(metrics.validation.armsReachPastTorso, true);
  assert.equal(metrics.validation.leftRightSymmetric, true);
  assert.ok(metrics.figureHeightHeads > 5.5 && metrics.figureHeightHeads < 7.0);
  assert.equal(metrics.headWidth, face.face.head.width);
  assert.equal(metrics.headHeight, face.face.head.height);
});

test("body region controls remain independent rather than selecting a bundled body type", () => {
  const base = deriveBody(BODY_DEFAULTS);
  const authored = deriveBody({
    ...BODY_DEFAULTS,
    shoulderSpan: 1.62,
    waistWidth: 1.08,
    pelvisWidth: 0.88,
    thighLength: 1.48,
  });
  assert.equal(authored.shoulderSpan, 1.62);
  assert.equal(authored.waistWidth, 1.08);
  assert.equal(authored.pelvisWidth, 0.88);
  assert.equal(authored.thighLength, 1.48);
  assert.notEqual(authored.shoulderHalf, base.shoulderHalf);
  assert.notEqual(authored.waistHalf, base.waistHalf);
  assert.notEqual(authored.figureHeightHeads, base.figureHeightHeads);
});


test("schema 3.1 defaults presentation and rig state without adding artwork", () => {
  assert.deepEqual(DEFAULT.rig, { version: 1, showSockets: false, hiddenSockets: [] });
  assert.deepEqual(DEFAULT.presentation, {
    hair: {
      style: "none",
      fringe: "none",
      rearLength: 0,
      sideLength: 0,
      crownVolume: 0,
      fringeDepth: 0.14,
      partOffset: 0,
      color: "#34313a",
      accent: "#6b5665",
      visible: true,
      layers: [],
    },
    accessories: [],
    clothing: [],
  });
});

test("schema 3.0 characters migrate to 3.1 with empty presentation data", () => {
  const legacy = normalize({
    schemaVersion: "3.0.0",
    id: "legacy-character",
    name: "Legacy",
    body: { shoulderSpan: 1.52 },
    pose: { torsoLean: 4, supportFoot: "left" },
    face: { head: { width: 1.14, height: 1.53 }, view: { yaw: 24, pitch: 3, roll: -2 } },
  });
  assert.equal(legacy.schemaVersion, "3.1.0");
  assert.equal(legacy.id, "legacy-character");
  assert.equal(legacy.body.shoulderSpan, 1.52);
  assert.equal(legacy.pose.torsoLean, 4);
  assert.equal(legacy.pose.supportFoot, "left");
  assert.deepEqual(legacy.face.view, { yaw: 24, pitch: 3, roll: -2 });
  assert.deepEqual(legacy.presentation.accessories, []);
  assert.deepEqual(legacy.presentation.clothing, []);
  assert.equal(legacy.presentation.hair.style, "none");
  assert.equal(legacy.rig.showSockets, false);
});

test("presentation records survive normalization and JSON round-trip independently", () => {
  const source = {
    hair: { style: "bob", color: "#112233", layers: [{ id: "fringe-a", kind: "fringe", path: "M0 0L1 1" }] },
    accessories: [{
      id: "glasses-main", type: "glasses", socket: "forehead",
      x: 0.12, y: -0.04, rotation: 8, scaleX: 1.2, scaleY: 0.9, color: "#334455",
    }],
    clothing: [{
      id: "outercoat", type: "outerwear", name: "Coat",
      color: "#445566", layer: 4, geometry: { silhouette: "long" },
    }],
  };
  const character = normalize({
    presentation: source,
    rig: { showSockets: true, hiddenSockets: ["earRight"] },
  });
  const roundTrip = normalize(JSON.parse(JSON.stringify(character)));
  assert.deepEqual(roundTrip.presentation, character.presentation);
  assert.deepEqual(roundTrip.rig, character.rig);
  assert.equal(roundTrip.presentation.hair.layers[0].id, "fringe-a");
  assert.equal(roundTrip.presentation.accessories[0].socket, "forehead");
  assert.equal(roundTrip.presentation.clothing[0].id, "outercoat");
  assert.equal(roundTrip.body.shoulderSpan, DEFAULT.body.shoulderSpan);
  assert.equal(roundTrip.face.head.geometry.chinWidth, DEFAULT.face.head.geometry.chinWidth);
});
