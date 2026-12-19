import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT,
  EYE_PRESETS,
  MOUTH_PHONEMES,
  MOUTH_EXPRESSIONS,
  MOUTH_DEFAULT_CONTROLS,
  normalize,
  makeMouthShape,
  deriveHeadContour,
} from "../src/geometry.js";
import { HEAD_PLAYGROUND_ROLL_PIVOT_Y } from "../src/head-playground.js";
import {
  renderFace,
  renderFaceElement,
  renderCharacter,
  renderStandaloneEye,
  renderStandaloneMouth,
  renderStandaloneHead,
  renderHairElement,
  renderAccessoryElement,
  renderClothingElement,
} from "../src/renderer.js";

class FakeSvgElement {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
  }
  setAttribute(name, value) {
    this.attrs[name] = String(value);
  }
  appendChild(child) {
    this.children.push(child);
    return child;
  }
}
globalThis.document = {
  createElementNS(_namespace, tag) {
    return new FakeSvgElement(tag);
  },
};

const all = (node) => [node, ...(node.children || []).flatMap(all)];
const find = (root, predicate) => all(root).find(predicate);

test("assembled face includes a head base, landmark guide and three feature layers", () => {
  const svg = renderFace(DEFAULT, { guide: true });
  const nodes = all(svg);
  const ids = nodes.map((node) => node.attrs?.id);
  assert.equal(svg.tag, "svg");
  assert.equal(svg.attrs["data-face-preview"], "true");
  for (const id of [
    "head-base",
    "head-neck",
    "head-ears",
    "head-silhouette",
    "head-cranium",
    "head-temples",
    "head-cheeks",
    "head-mandible",
    "head-chin",
    "head-placement-guide",
    "brows",
    "brow-left",
    "brow-right",
    "eyes",
    "eye-left",
    "eye-right",
    "nose",
    "mouth-shape",
  ]) {
    assert.ok(ids.includes(id), "missing " + id);
  }
});

test("head outline uses AdjustableHead rings, a shared source silhouette and clipped planes", () => {
  const face = normalize({
    face: {
      head: {
        geometry: {
          craniumWidth: 1.06,
          jawWidth: 0.64,
          chinWidth: 0.22,
          neckLength: 0.29,
        },
      },
    },
  });
  const svg = renderFace(face, { guide: false });
  const nodes = all(svg);
  const head = find(svg, (node) => node.attrs?.id === "head-base");
  const outline = find(
    svg,
    (node) => node.attrs?.["data-head-outline"] === "true",
  );
  assert.ok(outline, "head contour exists");
  assert.equal(head.attrs["data-surface-model"], "figma-headrig-eight-ring-surface");
  assert.equal(head.attrs["data-source-instrument"], "Figma HeadRig");
  assert.equal(
    outline.attrs["data-contour-model"],
    "figma-headrig-catmull-rom-rings",
  );
  assert.equal(outline.attrs["data-contour-continuity"], "Catmull-Rom");
  assert.equal(outline.attrs.fill, "none");
  assert.ok(outline.attrs.d.startsWith("M 160 31 C "));
  assert.ok(nodes.some((node) => node.tag === "radialGradient"));
  assert.ok(nodes.some((node) => node.attrs?.id === "head-surface-planes"));
  assert.ok(
    nodes.some(
      (node) => node.attrs?.["data-region"] === "temple and cheek side planes",
    ),
  );
  assert.equal(
    outline.attrs["data-contour-bottom"],
    deriveHeadContour(face.face.head.geometry).chinBottomY.toFixed(4),
  );
});
test("HeadRig neck, ears and painted planes stay inside the centered source frame", () => {
  const svg = renderFace(DEFAULT, { guide: false });
  const neck = find(svg, (node) => node.attrs?.id === "head-neck");
  const neckPath = all(neck).find((node) => node.tag === "path");
  const leftEar = find(svg, (node) => node.attrs?.id === "ear-left");
  const cheekGroup = find(
    svg,
    (node) => node.attrs?.id === "head-temples",
  );
  const cheekPath = all(cheekGroup).find((node) => node.tag === "path");

  assert.ok(neckPath, "neck path exists");
  const neckStart = neckPath.attrs.d.match(/^M\s*(-?[\d.]+)/);
  assert.ok(neckStart && Number(neckStart[1]) > 80, "neck begins in the centered head frame");
  assert.ok(
    leftEar.attrs.transform.startsWith("translate(71 "),
    "left ear is offset from the source-frame center, not the source origin",
  );
  assert.match(cheekPath.attrs.d, /^M46 99/);
});

test("assembled eyes use the same AdjustableEye parameters as the nested Eye Lab", () => {
  const face = normalize({
    face: {
      eyes: {
        opening: 42,
        gazeX: 18,
        gazeY: -12,
        pupilSize: 70,
        irisColor: "#ad8c69",
      },
    },
  });
  const svg = renderFace(face, { guide: false });
  const leftEye = find(svg, (node) => node.attrs?.id === "eye-left");
  const rightEye = find(svg, (node) => node.attrs?.id === "eye-right");
  const leftPupil = find(leftEye, (node) => node.attrs?.id === "eye-pupil");
  const rightPupil = find(rightEye, (node) => node.attrs?.id === "eye-pupil");
  const iris = find(
    leftEye,
    (node) => node.tag === "path" && node.attrs?.fill === "#ad8c69",
  );
  const pupilRect = find(leftEye, (node) => node.tag === "rect");

  assert.ok(leftPupil && rightPupil);
  assert.equal(leftPupil.attrs.transform, "translate(-20.1600 -13.9200)");
  assert.equal(rightPupil.attrs.transform, "translate(20.1600 -13.9200)");
  assert.ok(iris, "assembled eye carries the selected iris colour");
  assert.equal(Number(pupilRect.attrs.width), 105);
  assert.equal(leftEye.attrs["data-source-instrument"], "AdjustableEye");

  const standalone = renderStandaloneEye(face);
  assert.ok(
    find(standalone, (node) => node.attrs?.["data-source-instrument"] === "AdjustableEye"),
    "Eye Lab and assembled face share one source renderer",
  );
});

test("a vector-traced reference can replace only the head base while facial layers remain live", () => {
  const trace = {
    version: 1,
    fillPath: "M0 31H320V388H0Z",
    inkPath: "M10 40L12 42Z",
    contourCount: 2,
  };
  const svg = renderFace(DEFAULT, {
    guide: false,
    headTrace: trace,
    faceCalibration: { opacity: 0.7, scale: 1.1, x: 2, y: -1, aspectRatio: 4 / 3 },
  });
  const nodes = all(svg);
  const traceGroup = find(svg, (node) => node.attrs?.id === "head-reference-trace");
  const tracedSilhouette = find(
    traceGroup,
    (node) => node.attrs?.["data-head-outline"] === "true",
  );
  assert.ok(traceGroup);
  assert.ok(tracedSilhouette, "the traced fill itself carries the silhouette outline identity");
  assert.equal(find(traceGroup, (node) => node.attrs?.id === "head-silhouette"), undefined);
  assert.equal(
    all(traceGroup).filter((node) => node.attrs?.["data-head-outline"] === "true").length,
    1,
    "the source contour must not be stroked a second time",
  );
  assert.ok(find(svg, (node) => node.attrs?.id === "face-feature-calibration"));
  assert.ok(find(svg, (node) => node.attrs?.id === "eyes"));
  assert.ok(find(svg, (node) => node.attrs?.id === "mouth-shape"));
  assert.equal(find(svg, (node) => node.attrs?.id === "head-neck"), undefined);
  assert.equal(find(svg, (node) => node.attrs?.id === "head-cranium"), undefined);
  assert.ok(nodes.some((node) => node.attrs?.["data-contour-model"] === "reference-alpha-trace"));
});

test("traced bust references expand the face viewBox to include neck and shoulders", () => {
  const svg = renderFace(DEFAULT, {
    guide: false,
    headTrace: {
      version: 1,
      fillPath: "M0 31H320V388H0Z",
      inkPath: "",
      contourCount: 1,
    },
  });
  const [x, y, width, height] = svg.attrs.viewBox.split(" ").map(Number);
  assert.ok(x < -0.85, "viewBox expands left for the traced bust");
  assert.ok(width > 1.7, "viewBox expands beyond the procedural face width");
  assert.ok(height > 2.2, "viewBox extends below the procedural neck bounds");
});

test("Figma HeadRig tilt is shared by face rendering and wraps all head feature layers", () => {
  const tilted = normalize({ face: { view: { roll: 15 } } });
  const standard = renderFace(tilted, { guide: false });
  const group = find(standard, (node) => node.attrs?.id === "head-rig-transform");
  assert.ok(group);
  assert.equal(group.attrs.transform, "rotate(15.0000 0 0.8770)");
  assert.equal(group.attrs["data-head-rig-tilt"], "15.0000");
  assert.equal(group.attrs["data-roll-pivot-y"], "0.8770");
  assert.ok(find(group, (node) => node.attrs?.id === "head-base"));
  assert.ok(find(group, (node) => node.attrs?.id === "eyes"));
  assert.ok(find(group, (node) => node.attrs?.id === "nose"));
  assert.ok(find(group, (node) => node.attrs?.id === "mouth-shape"));
  assert.equal(standard.attrs["data-head-roll"], "15");
  const neutral = renderFace(DEFAULT, { guide: false });
  assert.equal(
    find(neutral, (node) => node.attrs?.id === "head-rig-transform").attrs.transform,
    "rotate(0.0000 0 0.8770)",
  );
});

test("HeadRig bridge-to-tip nose is used by the standard line and point modes", () => {
  for (const style of ["point", "line"]) {
    const face = normalize({ face: { nose: { style } } });
    const rendered = renderFace(face, { guide: false });
    const nose = find(rendered, (node) => node.attrs?.id === "nose");
    const artwork = find(nose, (node) => node.attrs?.["data-source-instrument"] === "AdjustableHead");
    assert.ok(artwork, style + " uses the source bridge-to-tip path");
    assert.ok(find(artwork, (node) => node.tag === "path").attrs.d.includes("Q"));
  }
});

test("Figma HeadRig guides render as source-local paths inside the head clip", () => {
  const svg = renderFace(DEFAULT, {
    guide: false,
    headPlaygroundGuides: true,
    planes: false,
  });
  const group = find(
    svg,
    (node) => node.attrs?.id === "head-playground-guides",
  );
  assert.ok(group);
  const paths = all(group).filter((node) => node.tag === "path");
  assert.equal(paths.length, 3);
  assert.ok(paths.every((node) => node.attrs.fill === "none"));
  assert.ok(
    paths.some((node) => node.attrs.stroke === "#947e9a"),
    "centerline",
  );
  assert.ok(
    !all(svg).some((node) => node.attrs?.id === "head-placement-guide"),
    "the older placement guide is not layered over the HeadRig guides",
  );
});

test("Figma HeadRig planes mode exports all five source region colors", () => {
  const planes = renderFace(DEFAULT, { guide: false, planes: true });
  const fills = all(planes)
    .filter((node) => node.tag === "path")
    .map((node) => node.attrs.fill)
    .filter(Boolean);
  for (const fill of ["#e6dcef", "#dae5df", "#f3e4d4", "#f1dce3", "#c6c8df", "#a9abc9"]) {
    assert.ok(fills.includes(fill), "missing Figma plane fill " + fill);
  }
  const normal = renderFace(DEFAULT, { guide: false });
  assert.ok(all(normal).some((node) => node.tag === "radialGradient"));
});

test("AdjustableHead source neck respects independent neck width and length controls", () => {
  const baseline = renderFaceElement(DEFAULT, "head");
  const stretched = renderFaceElement(
    normalize({
      face: {
        head: {
          geometry: {
            ...DEFAULT.face.head.geometry,
            neckWidth: 0.4,
            neckLength: 0.35,
          },
        },
      },
    }),
    "head",
  );
  const neckPath = (root) =>
    find(root, (node) => node.attrs?.id === "head-neck")
      .children.filter((node) => node.tag === "path")
      .map((node) => node.attrs.d)
      .join(" ");
  assert.notEqual(neckPath(baseline), neckPath(stretched));
  assert.match(neckPath(stretched), /372/);
});

test("face viewBox expands to contain the full neck for tall heads and long neck settings", () => {
  const face = normalize({
    face: { head: { height: 1.65, geometry: { neckLength: 0.38 } } },
  });
  const svg = renderFace(face, { guide: false });
  const [, y, , viewHeight] = svg.attrs.viewBox.split(" ").map(Number);
  const neckBottom = 1.5 * (1 + 0.38 + 0.025) * 1.1;
  assert.ok(y + viewHeight > neckBottom + 0.07);
  const headOnly = renderFaceElement(face, "head");
  assert.equal(headOnly.attrs.viewBox, svg.attrs.viewBox);
});

test("head base renders independently of optional placement landmark guides", () => {
  const visible = renderFace(DEFAULT, { guide: false });
  const visibleNodes = all(visible);
  assert.ok(visibleNodes.some((node) => node.attrs?.id === "head-base"));
  assert.ok(
    !visibleNodes.some((node) => node.attrs?.id === "head-placement-guide"),
  );

  const headOnly = renderFaceElement(DEFAULT, "head");
  const headNodes = all(headOnly);
  assert.ok(headNodes.some((node) => node.attrs?.id === "head-base"));
  assert.ok(!headNodes.some((node) => node.attrs?.id === "eyes"));
  assert.ok(!headNodes.some((node) => node.attrs?.id === "nose"));
  assert.ok(!headNodes.some((node) => node.attrs?.id === "mouth"));
});

test("standalone head renderer preserves the selected profile and all five landmarks", () => {
  const face = normalize({
    face: { head: { width: 1.2, jawStyle: "narrow" } },
  });
  const svg = renderStandaloneHead(face, { guides: true });
  const nodes = all(svg);
  assert.equal(svg.attrs.viewBox, "-0.72 -0.12 1.44 1.9775");
  assert.equal(svg.attrs["data-head-preview"], "true");
  const head = find(svg, (node) => node.attrs?.id === "head-base");
  assert.equal(head.attrs["data-jaw-style"], "narrow");
  assert.equal(head.attrs["data-head-width"], "1.2");
  assert.deepEqual(
    nodes
      .filter((node) => node.attrs?.["data-guide-landmark"] !== undefined)
      .map((node) => node.attrs["data-guide-landmark"]),
    ["hairline", "brow", "eye", "nose", "mouth", "chin"],
  );
});

test("rear head view keeps both ears, hides front facial planes and exports the shared contour", () => {
  const rear = normalize({ face: { view: { yaw: 180 } } });
  const svg = renderFaceElement(rear, "head");
  const nodes = all(svg);
  const head = find(svg, (node) => node.attrs?.id === "head-base");
  const leftEar = find(svg, (node) => node.attrs?.id === "ear-left");
  const rightEar = find(svg, (node) => node.attrs?.id === "ear-right");
  const cranium = find(svg, (node) => node.attrs?.id === "head-cranium");
  const mandible = find(svg, (node) => node.attrs?.id === "head-mandible");
  const cheeks = find(svg, (node) => node.attrs?.id === "head-cheeks");
  const outline = find(svg, (node) => node.attrs?.["data-head-outline"] === "true");
  assert.equal(head.attrs["data-head-view-yaw"], "180");
  assert.equal(leftEar.attrs["data-visible"], "true");
  assert.equal(rightEar.attrs["data-visible"], "true");
  assert.equal(cranium.attrs.opacity, "0");
  assert.equal(mandible.attrs.opacity, "0");
  assert.equal(cheeks.attrs.opacity, "0");
  assert.equal(all(cranium).filter((node) => node.tag === "path").length, 0);
  assert.equal(all(mandible).filter((node) => node.tag === "path").length, 0);
  assert.equal(all(cheeks).filter((node) => node.tag === "path").length, 0);
  assert.ok(outline.attrs.d.startsWith("M "));
  assert.ok(nodes.some((node) => node.attrs?.id === "head-neck"));
});


test("all four jaw profiles render distinct AdjustableHead ring outlines", () => {
  const paths = new Set();
  for (const jawStyle of ["angular", "neutral", "soft", "narrow"]) {
    const face = normalize({ face: { head: { jawStyle } } });
    const svg = renderFaceElement(face, "head");
    const outline = find(
      svg,
      (node) => node.attrs?.["data-head-outline"] === "true",
    );
    assert.ok(outline, "head outline for " + jawStyle);
    paths.add(outline.attrs.d);
  }
  assert.equal(paths.size, 4);
});
test("assembled HeadRig eye slots use production AdjustableEye artwork", () => {
  const faceSvg = renderFace(DEFAULT, { guide: false });
  const faceEye = find(
    faceSvg,
    (node) => node.attrs?.["data-source-instrument"] === "AdjustableEye",
  );
  assert.ok(faceEye);
  assert.equal(faceEye.attrs.id, "eye-left");
  assert.ok(
    find(
      faceEye,
      (node) =>
        node.tag === "path" &&
        String(node.attrs?.fill || "").startsWith("url(#eli-eye-lid-tone-"),
    ),
  );
  const standalone = renderStandaloneEye(DEFAULT);
  const sourceLid = find(
    standalone,
    (node) =>
      node.tag === "path" &&
      String(node.attrs?.fill || "").startsWith("url(#eli-eye-lid-tone-"),
  );
  assert.ok(sourceLid);
  assert.equal(sourceLid.attrs.opacity, undefined);
});
test("neutral point nose uses the AdjustableHead bridge and tip path", () => {
  const svg = renderFace(DEFAULT, { guide: false });
  const nose = find(svg, (node) => node.attrs?.id === "nose-artwork");
  const path = find(nose, (node) => node.tag === "path");
  assert.ok(path);
  assert.equal(nose.attrs["data-source-instrument"], "AdjustableHead");
  assert.equal(path.attrs.stroke, "#936c79");
  assert.equal(path.attrs.fill, "none");
  assert.ok(path.attrs.d.startsWith("M -0.0087 "));
});
test("four face-eye presentation profiles alter assembled eyes but not standalone Eye Lab geometry", () => {
  const soft = renderFaceElement(DEFAULT, "eyes");
  const open = renderFaceElement(
    normalize({ face: { eyes: { presentation: "open" } } }),
    "eyes",
  );
  const narrow = renderFaceElement(
    normalize({ face: { eyes: { presentation: "narrow" } } }),
    "eyes",
  );
  const focused = renderFaceElement(
    normalize({ face: { eyes: { presentation: "focused" } } }),
    "eyes",
  );
  const leftTransform = (root) =>
    find(root, (node) => node.attrs?.id === "eye-left").attrs.transform;
  const rotation = (root) =>
    find(root, (node) => node.attrs?.id === "eye-rotation").attrs.transform;
  assert.notEqual(leftTransform(soft), leftTransform(open));
  assert.notEqual(leftTransform(soft), leftTransform(narrow));
  assert.notEqual(leftTransform(soft), leftTransform(focused));
  assert.notEqual(rotation(soft), rotation(focused));

  const standaloneSignature = (root) =>
    all(root)
      .filter((node) => node.tag === "path")
      .map((node) => node.attrs.d);
  const standaloneOpen = renderStandaloneEye(
    normalize({ face: { eyes: { presentation: "open" } } }),
  );
  const standaloneFocused = renderStandaloneEye(
    normalize({ face: { eyes: { presentation: "focused" } } }),
  );
  assert.deepEqual(
    standaloneSignature(standaloneOpen),
    standaloneSignature(standaloneFocused),
  );
  assert.equal(
    find(standaloneFocused, (node) => node.attrs?.id === "eye-rotation").attrs
      .transform,
    "rotate(0 512 255)",
  );
});

test("paired face element exports retain one shared viewBox and exclude the guide", () => {
  const assembled = renderFace(DEFAULT, { guide: true });
  for (const element of ["head", "eyes", "nose", "mouth"]) {
    const svg = renderFaceElement(DEFAULT, element);
    const nodes = all(svg);
    assert.equal(svg.attrs.viewBox, assembled.attrs.viewBox);
    assert.ok(!nodes.some((node) => node.attrs?.id === "head-placement-guide"));
    assert.ok(
      nodes.some(
        (node) =>
          node.attrs?.["data-element"] === element ||
          node.attrs?.id === element ||
          (element === "head" && node.attrs?.id === "head-base"),
      ),
    );
  }
});

test("head contour is composed from independent cranium cheek jaw and chin parameters", () => {
  const base = renderFaceElement(DEFAULT, "head");
  const edited = normalize({
    face: {
      head: {
        geometry: {
          craniumWidth: 1.04,
          jawWidth: 0.78,
          chinWidth: 0.36,
          neckWidth: 0.42,
        },
      },
    },
  });
  const changed = renderFaceElement(edited, "head");
  const outline = (root) =>
    all(root).find(
      (node) =>
        node.tag === "path" && node.attrs?.["data-head-outline"] === "true",
    );
  assert.ok(outline(base));
  assert.ok(outline(changed));
  assert.notEqual(outline(base).attrs.d, outline(changed).attrs.d);
  const group = find(changed, (node) => node.attrs?.id === "head-base");
  assert.equal(group.attrs["data-jaw-width"], "0.78");
  assert.equal(group.attrs["data-chin-width"], "0.36");
});

test("three-quarter rendering projects Figma HeadRig outline and feature slots through one surface", () => {
  const face = normalize({ face: { view: { yaw: 45, pitch: 4, roll: -2 } } });
  const svg = renderFace(face, { guide: true });
  const nodes = all(svg);
  const head = find(svg, (node) => node.attrs?.id === "head-base");
  const outline = find(
    svg,
    (node) => node.attrs?.["data-head-outline"] === "true",
  );
  const leftEye = find(svg, (node) => node.attrs?.id === "eye-left");
  const rightEye = find(svg, (node) => node.attrs?.id === "eye-right");
  const nose = find(svg, (node) => node.attrs?.id === "nose-artwork");
  const mouth = find(svg, (node) => node.attrs?.id === "mouth-shape");
  assert.equal(svg.attrs["data-head-yaw"], "45");
  assert.equal(head.attrs["data-surface-model"], "figma-headrig-eight-ring-surface");
  assert.equal(
    outline.attrs["data-contour-model"],
    "projected-figma-headrig-catmull-rom-rings",
  );
  assert.match(leftEye.attrs.transform, /^matrix\(/);
  assert.match(rightEye.attrs.transform, /^matrix\(/);
  assert.ok(nose && find(nose, (node) => node.tag === "path"));
  assert.match(mouth.attrs.transform, /^matrix\(/);
  assert.ok(
    nodes.some(
      (node) => node.attrs?.["data-guide-plane"] === "projected-centreline",
    ),
  );
  assert.ok(find(svg, (node) => node.attrs?.id === "ear-left"));
  assert.ok(find(svg, (node) => node.attrs?.id === "ear-right"));
});
test("profile view culls far-side facial components and retains the near-side eye and ear", () => {
  const face = normalize({ face: { view: { yaw: 85 } } });
  const svg = renderFace(face, { guide: false });
  const leftEye = find(svg, (node) => node.attrs?.id === "eye-left");
  const rightEye = find(svg, (node) => node.attrs?.id === "eye-right");
  const leftEar = find(svg, (node) => node.attrs?.id === "ear-left");
  const rightEar = find(svg, (node) => node.attrs?.id === "ear-right");
  assert.equal(leftEye.attrs["data-surface-visible"], "false");
  assert.equal(rightEye.attrs["data-surface-visible"], "true");
  assert.equal(leftEye.attrs.opacity, "0");
  assert.notEqual(rightEye.attrs.opacity, "0");
  assert.equal(leftEar.attrs["data-visible"], "false");
  assert.equal(rightEar.attrs["data-visible"], "true");
  assert.equal(
    find(svg, (node) => node.attrs?.["data-head-outline"] === "true").attrs[
      "data-contour-model"
    ],
    "projected-figma-headrig-catmull-rom-rings",
  );
});

test("face layout controls move landmarks while keeping both source eyes symmetric", () => {
  const face = normalize({
    face: {
      layout: { eyeLine: 0.8, eyeSpan: 0.6, eyeToNose: 0.22, noseToMouth: 0.2 },
    },
  });
  const svg = renderFace(face, { guide: true });
  const nodes = all(svg);
  const left = find(svg, (node) => node.attrs?.id === "eye-left");
  const right = find(svg, (node) => node.attrs?.id === "eye-right");
  assert.match(left.attrs.transform, /translate\(-0\.3000 0\.8000\)/);
  assert.match(right.attrs.transform, /translate\(0\.3000 0\.8000\)/);
  const nose = find(svg, (node) => node.attrs?.id === "nose");
  const mouth = find(svg, (node) => node.attrs?.id === "mouth");
  assert.ok(nose && mouth);
  const guides = nodes.filter((node) => node.attrs?.["data-guide-landmark"]);
  const noseGuide = guides.find(
    (node) => node.attrs["data-guide-landmark"] === "nose",
  );
  const mouthGuide = guides.find(
    (node) => node.attrs["data-guide-landmark"] === "mouth",
  );
  assert.equal(noseGuide.attrs.d, "M -0.2860 1.0200 H 0.2860");
  assert.equal(mouthGuide.attrs.d, "M -0.2860 1.2200 H 0.2860");
});

test("AdjustableEye standalone renderer preserves source viewBox and layered SVG geometry", () => {
  const svg = renderStandaloneEye(DEFAULT);
  const nodes = all(svg);
  assert.equal(svg.attrs.viewBox, "0 0 1024 512");
  assert.equal(svg.attrs["data-eye-preview"], "true");
  assert.ok(
    nodes.some((node) => node.tag === "clipPath"),
    "source aperture clip path",
  );
  assert.ok(
    nodes.some((node) => node.tag === "linearGradient"),
    "source gradients",
  );
  assert.ok(
    nodes.some((node) => node.tag === "rect" && node.attrs.fill === "#2b2726"),
    "source pupil rectangle",
  );
  assert.ok(
    nodes.some(
      (node) =>
        node.attrs?.d ===
        "M 280 211 Q 512 204 744 211 L 688 347 Q 512 345 336 347 Z",
    ),
    "source aperture path",
  );
  assert.ok(
    nodes.some((node) =>
      String(node.attrs?.fill || "").startsWith("url(#eli-eye-lid-tone-"),
    ),
    "source lid gradient layer",
  );
});

test("AdjustableEye thumbnail renderer uses the source thumbnail viewport", () => {
  const svg = renderStandaloneEye(DEFAULT, { thumbnail: true });
  assert.equal(svg.attrs.viewBox, "105 125 814 285");
  assert.equal(svg.attrs["data-eye-preview"], "thumbnail");
});

test("AdjustableEye closed state draws the original flat line and no iris interior", () => {
  const closed = normalize({ face: { eyes: { opening: 0 } } });
  const svg = renderStandaloneEye(closed);
  const nodes = all(svg);
  assert.ok(nodes.some((node) => node.attrs?.d === "M 249 257 H 775"));
  assert.ok(
    !nodes.some((node) => node.attrs?.["data-layer"] === "eye-interior"),
  );
});

test("all ten AdjustableEye presets render through the source SVG component", () => {
  for (const preset of EYE_PRESETS) {
    const face = normalize({
      face: {
        eyes: {
          opening: preset.opening,
          gazeX: preset.x,
          gazeY: preset.y,
          pupilSize: preset.pupil,
          tilt: preset.tilt,
          curve: preset.curve,
        },
      },
    });
    const svg = renderStandaloneEye(face);
    assert.ok(all(svg).some((node) => node.tag === "svg") || svg.tag === "svg");
  }
});

test("AdjustableMouth standalone renderer preserves the source A/I silhouette", () => {
  const ai = normalize({ face: { mouth: { phoneme: "AI" } } });
  const svg = renderStandaloneMouth(ai);
  const nodes = all(svg);
  assert.equal(svg.attrs.viewBox, "-155 -92 310 184");
  assert.equal(svg.attrs["data-mouth-preview"], "true");
  const path = find(
    svg,
    (node) => node.tag === "path" && node.attrs?.fill === "currentColor",
  );
  assert.ok(path, "source silhouette fill path");
  assert.equal(
    path.attrs.d,
    "M-87 -32.5 Q0 -32.5 87 -32.5 Q88 -32.5 87.44492307692308 -31.5 L52.47507692307692 31.5 Q51.919999999999995 32.5 50.919999999999995 32.5 Q0 32.5 -50.919999999999995 32.5 Q-51.919999999999995 32.5 -52.47507692307692 31.5 L-87.44492307692308 -31.5 Q-88 -32.5 -87 -32.5 Z",
  );
  assert.ok(nodes.some((node) => node.tag === "clipPath"));
});

test("AdjustableMouth insert layer clips and outlines the exact component silhouette", () => {
  const pose = MOUTH_PHONEMES.find((item) => item.key === "E");
  const face = normalize({ face: { mouth: { phoneme: "E" } } });
  const svg = renderStandaloneMouth(face);
  const nodes = all(svg);
  assert.ok(
    nodes.some((node) => node.tag === "rect" && node.attrs.fill === "#c8c0b8"),
  );
  assert.ok(
    nodes.some(
      (node) => node.tag === "path" && node.attrs.stroke === "currentColor",
    ),
  );
  assert.equal(pose.shape[6], 1);
});

test("AdjustableMouth thumbnails use the same component path with the source thumbnail viewport", () => {
  const svg = renderStandaloneMouth(DEFAULT, {
    thumbnail: true,
    shape: MOUTH_PHONEMES[2].shape,
  });
  assert.equal(svg.attrs.viewBox, "-108 -53 216 106");
  assert.equal(svg.attrs["data-mouth-preview"], "thumbnail");
  assert.ok(
    all(svg).some(
      (node) => node.tag === "path" && node.attrs?.fill === "currentColor",
    ),
  );
});

test("all source phonemes and expression geometries render without substitution", () => {
  for (const pose of MOUTH_PHONEMES) {
    const face = normalize({ face: { mouth: { phoneme: pose.key } } });
    assert.ok(
      all(renderStandaloneMouth(face)).some((node) => node.tag === "path"),
    );
  }
  for (const pose of MOUTH_EXPRESSIONS) {
    const customShape = makeMouthShape(pose, MOUTH_DEFAULT_CONTROLS);
    const face = normalize({ face: { mouth: { phoneme: "AI", customShape } } });
    assert.ok(
      all(renderStandaloneMouth(face)).some((node) => node.tag === "path"),
    );
  }
});

test("feature-level render overrides flow through to the source components", () => {
  const closedEye = renderFaceElement(DEFAULT, "eyes", { eyeOpening: 0 });
  assert.ok(
    all(closedEye).some(
      (node) => node.tag === "path" && /^M 249 /.test(String(node.attrs?.d || "")),
    ),
    "closed AdjustableEye uses its source upper-lash line",
  );
  const mouth = renderFaceElement(DEFAULT, "mouth", {
    mouthShape: [70, 5, 0.97, 0, 18, 26, 0, 0],
  });
  assert.ok(
    all(mouth).some(
      (node) => node.tag === "path" && node.attrs?.fill === "currentColor",
    ),
  );
});

test("unknown face element export requests fail explicitly", () => {
  assert.throws(
    () => renderFaceElement(DEFAULT, "hair"),
    /Unknown face element/,
  );
});

test("face-level eye tilt reaches the assembled eye component transform", () => {
  const tilted = normalize({ face: { eyes: { tilt: 8 } } });
  const assembled = renderFaceElement(tilted, "eyes");
  assert.equal(
    find(assembled, (node) => node.attrs?.id === "eye-rotation").attrs
      .transform,
    "rotate(8 512 255)",
  );
  const canonical = renderFaceElement(DEFAULT, "eyes");
  assert.equal(
    find(canonical, (node) => node.attrs?.id === "eye-rotation").attrs
      .transform,
    "rotate(0 512 255)",
  );
});

test("whole-character renderer connects body beneath head in one expanded coordinate frame", () => {
  const character = normalize({ name: "Body test" });
  const svg = renderCharacter(character);
  const nodes = all(svg);
  const body = find(svg, (node) => node.attrs?.id === "character-body");
  const torso = find(svg, (node) => node.attrs?.id === "body-torso");
  const head = find(svg, (node) => node.attrs?.id === "head-base");
  const feet = find(svg, (node) => node.attrs?.id === "foot-left");
  assert.equal(svg.attrs["data-character-preview"], "true");
  assert.ok(Number(svg.attrs["data-figure-height-heads"]) > 5.5);
  assert.ok(body && torso && head && feet);
  assert.ok(
    nodes.indexOf(body) < nodes.indexOf(head),
    "body is painted beneath the head",
  );
  const faceOnly = renderFace(character);
  assert.equal(
    find(faceOnly, (node) => node.attrs?.id === "character-body"),
    undefined,
  );
});

test("body silhouette layer exports without head or face marks", () => {
  const svg = renderFaceElement(normalize(), "body");
  const nodes = all(svg);
  assert.ok(nodes.some((node) => node.attrs?.id === "character-body"));
  assert.ok(nodes.some((node) => node.attrs?.id === "body-torso"));
  assert.ok(nodes.some((node) => node.attrs?.id === "arm-left"));
  assert.ok(nodes.some((node) => node.attrs?.id === "leg-right"));
  assert.ok(!nodes.some((node) => node.attrs?.id === "head-base"));
  assert.ok(!nodes.some((node) => node.attrs?.id === "eyes"));
  assert.ok(!nodes.some((node) => node.attrs?.id === "nose"));
});

test("whole-character front projection does not mutate a stored turned head view", () => {
  const character = normalize({
    face: { view: { yaw: 45, pitch: 5, roll: -2 } },
  });
  const svg = renderCharacter(character);
  assert.equal(svg.attrs["data-head-yaw"], "0");
  assert.equal(svg.attrs["data-head-pitch"], "0");
  assert.equal(svg.attrs["data-head-roll"], "0");
  assert.deepEqual(character.face.view, { yaw: 45, pitch: 5, roll: -2 });
});


test("attachment socket guides are optional, selected and excluded from default character output", () => {
  const character = normalize();
  const baseline = renderCharacter(character);
  assert.equal(
    find(baseline, (node) => node.attrs?.id === "attachment-socket-guides"),
    undefined,
  );

  const inspected = renderCharacter(character, {
    socketGuides: true,
    selectedSocket: "wristRight",
  });
  const group = find(inspected, (node) => node.attrs?.id === "attachment-socket-guides");
  const wrist = find(inspected, (node) => node.attrs?.id === "socket-wristRight");
  const head = find(inspected, (node) => node.attrs?.id === "socket-headTop");
  assert.ok(group);
  assert.equal(wrist.attrs["data-selected"], "true");
  assert.equal(head.attrs["data-selected"], "false");
  assert.ok(Number.isFinite(Number(wrist.attrs["data-socket-x"])));
  assert.ok(Number.isFinite(Number(wrist.attrs["data-socket-y"])));

  const hidden = normalize({
    rig: { hiddenSockets: ["wristRight"] },
  });
  const hiddenPreview = renderCharacter(hidden, { socketGuides: true });
  assert.equal(
    find(hiddenPreview, (node) => node.attrs?.id === "socket-wristRight"),
    undefined,
  );
});


test("assembled hair renders in rear-to-front layer order without changing head construction", () => {
  const character = normalize({
    presentation: {
      hair: {
        style: "bob",
        color: "#123456",
        accent: "#abcdef",
        fringe: "straight",
      },
    },
  });
  const beforeHead = JSON.stringify(character.face.head);
  const svg = renderCharacter(character);
  const nodes = all(svg);
  const indexOf = (id) => nodes.findIndex((node) => node.attrs?.id === id);
  assert.ok(indexOf("hair-back") >= 0);
  assert.ok(indexOf("hair-back") < indexOf("head-base"));
  assert.ok(indexOf("hair-front") > indexOf("head-base"));
  assert.ok(indexOf("hair-side-locks") > indexOf("head-base"));
  assert.ok(indexOf("hair-crown") > indexOf("head-base"));
  assert.ok(indexOf("hair-fringe") > indexOf("mouth"));
  const hairFill = find(svg, (node) => node.tag === "path" && node.attrs?.fill === "#123456");
  assert.ok(hairFill);
  assert.equal(JSON.stringify(character.face.head), beforeHead);
});

test("hair can be hidden from the assembled character and exported as its own aligned SVG", () => {
  const visible = normalize({
    presentation: { hair: { style: "long", fringe: "split" } },
  });
  const hidden = normalize({
    presentation: { hair: { style: "long", visible: false } },
  });
  const visibleSvg = renderCharacter(visible);
  const hiddenSvg = renderCharacter(hidden);
  assert.ok(find(visibleSvg, (node) => node.attrs?.id === "hair-back"));
  assert.equal(
    find(hiddenSvg, (node) => node.attrs?.id === "hair-back"),
    undefined,
  );
  const hairSvg = renderHairElement(visible);
  assert.equal(hairSvg.attrs["data-hair-preview"], "true");
  assert.equal(hairSvg.attrs["data-hair-style"], "long");
  assert.ok(find(hairSvg, (node) => node.attrs?.id === "hair-back"));
  assert.ok(find(hairSvg, (node) => node.attrs?.id === "hair-fringe"));
  const shortSvg = renderFace(normalize({
    presentation: { hair: { style: "short" } },
  }), { guide: false });
  assert.ok(
    Number(hairSvg.attrs.viewBox.split(" ")[3]) >
    Number(shortSvg.attrs.viewBox.split(" ")[3]),
  );
});


test("accessories render as separate stable-ID groups attached to their declared sockets", () => {
  const character = normalize({
    presentation: {
      accessories: [
        {
          id: "main-glasses",
          type: "glasses",
          name: "Round glasses",
          socket: "forehead",
          x: 0.02,
          y: 0.42,
          geometry: { variant: "round" },
          color: "#123456",
          detailColor: "#abcdef",
        },
        {
          id: "left-earring",
          type: "earring",
          socket: "earLeft",
          geometry: { variant: "hoop" },
        },
        {
          id: "right-hand-phone",
          type: "handheld",
          socket: "wristRight",
          geometry: { variant: "phone" },
        },
      ],
    },
  });
  const signature = JSON.stringify(character);
  const svg = renderCharacter(character);
  const glasses = find(svg, (node) => node.attrs?.id === "accessory-main-glasses");
  const earring = find(svg, (node) => node.attrs?.id === "accessory-left-earring");
  const phone = find(svg, (node) => node.attrs?.id === "accessory-right-hand-phone");
  assert.ok(glasses && earring && phone);
  assert.equal(glasses.attrs["data-attachment-socket"], "forehead");
  assert.equal(glasses.attrs["data-accessory-variant"], "round");
  assert.equal(earring.attrs["data-attachment-socket"], "earLeft");
  assert.equal(phone.attrs["data-accessory-type"], "handheld");
  assert.ok(glasses.attrs.transform.includes("translate("));
  assert.ok(find(glasses, (node) => node.tag === "ellipse"));
  assert.ok(find(phone, (node) => node.tag === "rect"));
  assert.equal(JSON.stringify(character), signature);
});

test("hidden accessory records are omitted while other independent instances remain", () => {
  const character = normalize({
    presentation: {
      accessories: [
        { id: "visible-ear", type: "earring", socket: "earRight", visible: true },
        { id: "hidden-ear", type: "earring", socket: "earLeft", visible: false },
      ],
    },
  });
  const svg = renderCharacter(character);
  assert.ok(find(svg, (node) => node.attrs?.id === "accessory-visible-ear"));
  assert.equal(find(svg, (node) => node.attrs?.id === "accessory-hidden-ear"), undefined);
});

test("head-only preview includes head-scope accessories but omits body-scope props", () => {
  const character = normalize({
    presentation: {
      accessories: [
        { id: "head-hat", type: "headwear", socket: "headTop" },
        { id: "wrist-prop", type: "handheld", socket: "wristRight" },
      ],
    },
  });
  const face = renderFace(character, { guide: false });
  assert.ok(find(face, (node) => node.attrs?.id === "accessory-head-hat"));
  assert.equal(find(face, (node) => node.attrs?.id === "accessory-wrist-prop"), undefined);
});

test("accessory SVG output contains only the requested item and shares character viewBox", () => {
  const character = normalize({
    presentation: {
      hair: { style: "long" },
      accessories: [
        { id: "item-one", type: "headwear", socket: "headTop" },
        { id: "item-two", type: "earring", socket: "earRight" },
      ],
    },
  });
  const assembled = renderCharacter(character);
  const standalone = renderAccessoryElement(character, "item-two");
  assert.equal(standalone.attrs["data-accessory-id"], "item-two");
  assert.equal(standalone.attrs.viewBox, assembled.attrs.viewBox);
  assert.ok(find(standalone, (node) => node.attrs?.id === "accessory-item-two"));
  assert.equal(find(standalone, (node) => node.attrs?.id === "accessory-item-one"), undefined);
});


test("garment rendering uses deterministic back-to-front occlusion stages", () => {
  const character = normalize({
    presentation: {
      clothing: [
        { id: "coat", type: "outerwear", geometry: { variant: "coat" }, layer: 1 },
        { id: "shirt", type: "top", geometry: { variant: "shirt" }, layer: 2 },
        { id: "trousers", type: "bottom", geometry: { variant: "trousers" }, layer: 3 },
        { id: "boots", type: "footwear", geometry: { variant: "boots" }, layer: 4 },
      ],
    },
  });
  const bodyBefore = JSON.stringify(character.body);
  const headBefore = JSON.stringify(character.face.head);
  const svg = renderCharacter(character);
  const nodes = all(svg);
  const indexOf = (id) => nodes.findIndex((node) => node.attrs?.id === id);
  assert.ok(indexOf("clothing-back") >= 0);
  assert.ok(indexOf("clothing-back") < indexOf("character-body"));
  assert.ok(indexOf("clothing-lower") > indexOf("character-body"));
  assert.ok(indexOf("clothing-torso") > indexOf("clothing-lower"));
  assert.ok(indexOf("clothing-sleeves") > indexOf("clothing-torso"));
  assert.ok(indexOf("clothing-footwear") > indexOf("clothing-sleeves"));
  assert.ok(indexOf("clothing-front") > indexOf("clothing-footwear"));
  assert.ok(indexOf("head-base") > indexOf("clothing-front"));
  assert.equal(JSON.stringify(character.body), bodyBefore);
  assert.equal(JSON.stringify(character.face.head), headBefore);
});

test("garment visibility, occlusion toggles and body-only preview remain independent", () => {
  const character = normalize({
    presentation: {
      clothing: [
        { id: "visible-top", type: "top", visible: true },
        { id: "hidden-bottom", type: "bottom", visible: false },
        {
          id: "backless-coat",
          type: "outerwear",
          occlusion: { back: false, sleeves: false, front: false },
        },
      ],
    },
  });
  const assembled = renderCharacter(character);
  assert.ok(find(assembled, (node) => node.attrs?.id === "garment-visible-top-torso"));
  assert.equal(find(assembled, (node) => node.attrs?.id === "garment-hidden-bottom-lower"), undefined);
  assert.equal(find(assembled, (node) => node.attrs?.id === "garment-backless-coat-back"), undefined);
  assert.equal(find(assembled, (node) => node.attrs?.id === "garment-backless-coat-sleeves"), undefined);
  assert.equal(find(assembled, (node) => node.attrs?.id === "garment-backless-coat-front"), undefined);

  const bare = renderCharacter(character, { clothing: false });
  assert.equal(find(bare, (node) => node.attrs?.id === "clothing-torso"), undefined);
  assert.ok(find(bare, (node) => node.attrs?.id === "character-body"));
});

test("garment-only SVG is aligned with the assembled character and can isolate one garment", () => {
  const character = normalize({
    presentation: {
      clothing: [
        { id: "top-a", type: "top" },
        { id: "bottom-b", type: "bottom" },
      ],
    },
  });
  const assembled = renderCharacter(character);
  const allGarments = renderClothingElement(character);
  const single = renderClothingElement(character, "bottom-b");
  assert.equal(allGarments.attrs["data-clothing-preview"], "true");
  assert.equal(allGarments.attrs.viewBox, assembled.attrs.viewBox);
  assert.equal(single.attrs.viewBox, assembled.attrs.viewBox);
  assert.ok(find(allGarments, (node) => node.attrs?.id === "garment-top-a-torso"));
  assert.ok(find(allGarments, (node) => node.attrs?.id === "garment-bottom-b-lower"));
  assert.equal(find(single, (node) => node.attrs?.id === "garment-top-a-torso"), undefined);
  assert.ok(find(single, (node) => node.attrs?.id === "garment-bottom-b-lower"));
});
