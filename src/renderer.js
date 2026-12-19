import {
  SPEC,
  deriveFace,
  deriveHeadContour,
  BROW_STYLES,
  DEFAULT,
} from "./geometry.js";
import { derivePose } from "./pose-geometry.js";
import { drawBody } from "./body-renderer.js";
import { deriveAttachmentSockets, accessoryTransform } from "./presentation.js";
import { deriveAccessoryArtwork } from "./accessory-geometry.js";
import { deriveHairGeometry } from "./hair-geometry.js";
import { deriveClothingGeometry, garmentTransform } from "./clothing-geometry.js";
import {
  headSurfaceVisibility,
  projectFeatureMatrix,
  projectHeadOutline,
  projectHeadPoint3D,
  sampleHeadHalfWidth,
  projectHeadSurfacePoint,
  resolveHeadView,
} from "./projection.js";

const NS = "http://www.w3.org/2000/svg";
const C = {
  ink: "#252423",
  inkSoft: "#4a4642",
  skin: "#e9e0d7",
  skinShade: "#d8ccc1",
  detail: "#8d8178",
  guide: "#c7bdb3",
};

const E = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) =>
    node.setAttribute(key, String(value)),
  );
  parent?.appendChild(node);
  return node;
};
const G = (name, parent, attrs = {}) =>
  E("g", { id: name, "data-layer": name, ...attrs }, parent);
const P = (d, attrs, parent) => E("path", { d, ...attrs }, parent);
const N = (value) => Number(value).toFixed(4);
let componentId = 0;

const isFrontView = (view) => {
  const angles = resolveHeadView(view);
  return (
    Math.abs(angles.yaw) < 0.001 &&
    Math.abs(angles.pitch) < 0.001 &&
    Math.abs(angles.roll) < 0.001
  );
};
const PTS = (points) =>
  points
    .map(
      (point, index) => (index ? "L " : "M ") + N(point.x) + " " + N(point.y),
    )
    .join(" ");

function headBottom(head = {}) {
  const heightScale = Number(
    head.scaleY || Number(head.height || SPEC.head.height) / SPEC.head.height,
  );
  const neckLength = Number(head.geometry?.neckLength ?? 0.18);
  const neckBottom = SPEC.head.height * (1 + neckLength + 0.025) * heightScale;
  return neckBottom + 0.08;
}

function sourceCatmullRomPath(points, closed = true) {
  const last = points.length - 1;
  const at = (index) =>
    points[
      closed
        ? (index + points.length) % points.length
        : Math.max(0, Math.min(last, index))
    ];
  const pair = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  let path = `M ${at(0).join(" ")}`;
  for (let index = 0; index < (closed ? points.length : last); index += 1) {
    const [a, b, c, d] = [
      at(index - 1),
      at(index),
      at(index + 1),
      at(index + 2),
    ];
    path += ` C ${pair(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)} ${pair(c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6)} ${c.join(" ")}`;
  }
  return closed ? `${path} Z` : path;
}

function adjustableHeadSourceOutline(contour, angles, sourceScale) {
  const yaw = (angles.yaw * Math.PI) / 180;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const projectedView = { yaw: 0, pitch: angles.pitch, roll: angles.roll };
  const edge = (ring, side = 0) => {
    const radius = Math.hypot(ring.width * cos, ring.depth * sin);
    const centre = ring.center * sin;
    const point = projectHeadPoint3D(
      { x: centre + side * radius, y: ring.y, z: 0 },
      projectedView,
    );
    return [160 + point.x / sourceScale, 31 + point.y / sourceScale];
  };
  const rings = contour.rings;
  const points = [
    edge(rings[0]),
    ...rings.slice(1, -1).map((ring) => edge(ring, 1)),
    edge(rings[rings.length - 1]),
    ...rings
      .slice(1, -1)
      .reverse()
      .map((ring) => edge(ring, -1)),
  ];
  return sourceCatmullRomPath(points, true);
}

function drawHeadBase(parent, head = {}, view = {}, options = {}) {
  const planes = Boolean(options.planes);
  const width = Number(head.width || SPEC.head.width);
  const height = Number(head.height || SPEC.head.height);
  const scaleX = Number(head.scaleX || width / SPEC.head.width);
  const scaleY = Number(head.scaleY || height / SPEC.head.height);
  const shape = head.geometry || {};
  const neckWidth = Number(shape.neckWidth ?? 0.28);
  const neckLength = Number(shape.neckLength ?? 0.16);
  const angles = resolveHeadView(view);
  const contour = deriveHeadContour(shape);
  const sourceScale = 1 / (248 / 1.5);
  const sourceTransform = `translate(${N(-160 * sourceScale)} ${N(-31 * sourceScale)}) scale(${N(sourceScale)})`;
  const sourcePath = adjustableHeadSourceOutline(contour, angles, sourceScale);
  const group = G("head-base", parent, {
    transform: `scale(${N(scaleX)} ${N(scaleY)})`,
    "data-head-width": width,
    "data-head-height": height,
    "data-jaw-style": head.jawStyle || "neutral",
    "data-cranium-width": shape.craniumWidth ?? 0.97,
    "data-jaw-width": shape.jawWidth ?? 0.75,
    "data-chin-width": shape.chinWidth ?? 0.32,
    "data-head-view-yaw": angles.yaw,
    "data-head-view-pitch": angles.pitch,
    "data-head-view-roll": angles.roll,
    "data-surface-model": "figma-headrig-eight-ring-surface",
    "data-source-instrument": "Figma HeadRig",
  });
  const art = G("adjustable-head-source", group, {
    transform: sourceTransform,
    "data-source-viewbox": "0 0 320 357",
  });
  if (
    options.headTrace &&
    typeof options.headTrace.fillPath === "string" &&
    options.headTrace.fillPath.length > 0
  ) {
    const traced = G("head-reference-trace", art, {
      "data-source-instrument": "Reference Plate Vector Trace",
      "data-trace-version": options.headTrace.version || 1,
      "data-contour-count": options.headTrace.contourCount || 0,
    });
    P(
      options.headTrace.fillPath,
      {
        fill: "#f4f1ee",
        stroke: "none",
        "fill-rule": "evenodd",
        "data-trace-layer": "silhouette",
      },
      traced,
    );
    if (typeof options.headTrace.inkPath === "string" && options.headTrace.inkPath) {
      P(
        options.headTrace.inkPath,
        {
          fill: "#332e36",
          stroke: "none",
          "fill-rule": "evenodd",
          "data-trace-layer": "line-art",
        },
        traced,
      );
    }
    const silhouetteGroup = G("head-silhouette", art, {
      "data-region": "traced reference silhouette",
    });
    return P(
      options.headTrace.fillPath,
      {
        fill: "none",
        stroke: "#332e36",
        "stroke-width": "1.5",
        "stroke-linejoin": "round",
        "data-head-outline": "true",
        "data-contour-model": "reference-alpha-trace",
        "data-contour-continuity": "marching-squares",
      },
      silhouetteGroup,
    );
  }
  const defs = E("defs", {}, art);
  const clipId = "eli-adjustable-head-clip-" + ++componentId;
  const paintId = "eli-adjustable-head-paint-" + componentId;
  const clip = E("clipPath", { id: clipId }, defs);
  P(sourcePath, {}, clip);
  const paint = E(
    "radialGradient",
    {
      id: paintId,
      cx: `${44 + Math.sin((angles.yaw * Math.PI) / 180) * 22}%`,
      cy: "26%",
      r: "77%",
    },
    defs,
  );
  E("stop", { offset: "0%", "stop-color": "#fcf7f7" }, paint);
  E("stop", { offset: "72%", "stop-color": "#f2e8eb" }, paint);
  E("stop", { offset: "100%", "stop-color": "#e7d9e1" }, paint);

  const yaw = (angles.yaw * Math.PI) / 180;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const project = (x, z) => 160 + x * cos + z * sin;
  const y = (value) => 31 + value * (248 / 1.5);
  const jaw = Number(contour.jawControl ?? 50);
  const neckCenter = 160 - 27 * sin;
  const neckHalf = (37 + jaw * 0.08) * (neckWidth / 0.28);
  const neckLeft = neckCenter - neckHalf;
  const neckRight = neckCenter + neckHalf;
  const neckBottom =
    31 + (SPEC.head.height * (1 + neckLength + 0.025)) / sourceScale;
  const neckYScale = (neckBottom - 219) / (325 - 219);
  const neckY = (value) => 219 + (value - 219) * neckYScale;
  const pivotX = project(0, 78);
  const midfaceX = project(0, 72);
  const lipX = project(0, 64);
  const chinX = project(0, 51);

  // Neck and under-jaw are the source HeadRig's two separate painted masses.
  const neck = G("head-neck", art, {
    "data-region": "neck",
    "data-source-shape": "AdjustableHead",
  });
  P(
    `M ${neckLeft - 7} ${neckY(219)} C ${neckLeft + 1} ${neckY(266)} ${neckLeft + 10} ${neckY(302)} ${neckLeft - 27} ${neckY(325)} Q ${neckCenter} ${neckY(341)} ${neckRight + 27} ${neckY(325)} C ${neckRight - 10} ${neckY(302)} ${neckRight - 1} ${neckY(266)} ${neckRight + 7} ${neckY(219)} Z`,
    { fill: planes ? "#c6c8df" : "#eee5e9", stroke: "none" },
    neck,
  );
  P(
    `M ${neckLeft - 4} ${neckY(234)} Q ${neckCenter} ${neckY(256)} ${neckRight + 4} ${neckY(234)} L ${neckRight - 3} ${neckY(283)} Q ${chinX * 0.5 + neckCenter * 0.5} ${neckY(299 - Math.abs(sin) * 10)} ${neckLeft + 3} ${neckY(283)} Z`,
    { fill: planes ? "#a9abc9" : "#bcaec0", stroke: "none" },
    neck,
  );
  P(
    `M ${neckLeft - 7} ${neckY(219)} C ${neckLeft + 1} ${neckY(266)} ${neckLeft + 10} ${neckY(302)} ${neckLeft - 27} ${neckY(325)} M ${neckRight + 7} ${neckY(219)} C ${neckRight - 1} ${neckY(266)} ${neckRight - 10} ${neckY(302)} ${neckRight + 27} ${neckY(325)}`,
    {
      fill: "none",
      stroke: "#382f3a",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
    },
    neck,
  );

  const ears = G("head-ears", art, {
    "data-region": "surface-attached ears",
  });
  const drawSourceEar = (side, opacity, id, parentNode = ears) => {
    const ear = G(id, parentNode, {
      opacity,
      transform: `translate(${project(side * 89, -22)} ${y(0.75) + 2}) scale(${side * (1 - side * sin * 0.28)} 1)`,
      "data-visible": String(opacity > 0.015),
    });
    P(
      "M-6 6 C6-13 21-11 21 6 C21 21 9 40-4 39 Q-10 24-6 6 Z",
      {
        fill: planes ? "#ede0d7" : "#ebdfe5",
        stroke: "#382f3a",
        "stroke-width": "1.55",
        "stroke-linejoin": "round",
      },
      ear,
    );
    P(
      "M3 5 C15-7 19 3 13 14 Q7 18 7 26 M5 12 Q11 11 12 15",
      {
        fill: "none",
        stroke: "#987580",
        "stroke-width": "1",
        "stroke-linecap": "round",
      },
      ear,
    );
    return ear;
  };
  const isRearView = Math.abs(angles.yaw) >= 150;
  // Back-view contour remains the same continuous surface. Feature visibility
  // still follows the surface normal, rather than edited feature coordinates.
  for (const side of [-1, 1]) {
    const x = side * 89 * sourceScale;
    const profileSide =
      Math.abs(angles.yaw) >= 60 && !isRearView
        ? (angles.yaw > 0 ? 1 : -1)
        : null;
    const visible = isRearView
      ? true
      : profileSide === null
        ? headSurfaceVisibility(
            x,
            0.75,
            { ...head, scaleX: 1, scaleY: 1 },
            angles,
            { contour },
          ) > 0.015
        : side === profileSide;
    drawSourceEar(side, visible ? 1 : 0, side < 0 ? "ear-left" : "ear-right");
  }

  const silhouetteGroup = G("head-silhouette", art, {
    "data-region": "continuous projected head contour",
  });

  const clipped = G("head-surface-planes", art, {
    "clip-path": `url(#${clipId})`,
    "data-region": "source head planes",
  });
  P(sourcePath, { fill: planes ? "#e6dcef" : `url(#${paintId})`, stroke: "none" }, clipped);
  const rearOpacity = isRearView ? "0" : "1";
  const midface = G("head-cranium", clipped, {
    "data-region": "cranium and midface surface",
    opacity: rearOpacity,
  });
  if (!isRearView) {
    P(
      `M48 143 Q${pivotX} 163 272 143 V208 Q${midfaceX} 239 48 208 Z`,
      { fill: planes ? "#f3e4d4" : "#f1e3e7", opacity: planes ? "1" : "0.44", stroke: "none" },
      midface,
    );
  }
  const jawPlane = G("head-mandible", clipped, {
    "data-region": "jaw and underface plane",
    opacity: rearOpacity,
  });
  if (!isRearView) {
    P(
      `M48 208 Q${midfaceX} 239 272 208 V300 H48 Z`,
      { fill: planes ? "#f1dce3" : "#e6d7e0", opacity: planes ? "1" : "0.45", stroke: "none" },
      jawPlane,
    );
  }
  const cheeks = G("head-cheeks", clipped, {
    "data-region": "temple and cheek side planes",
    opacity: rearOpacity,
  });
  const temples = G("head-temples", cheeks, {
    "data-region": "temple and cheek source contours",
  });
  if (!isRearView) {
    for (const side of [-1, 1]) {
      const browSide = project(side * 75, 33);
      const cheekSide = project(side * 70, 48);
      P(
        `M${160 + side * 114} 99 Q${browSide} 108 ${browSide} 142 Q${browSide} 172 ${cheekSide} 199 Q${cheekSide} 215 ${lipX + side * 34} 248 L${160 + side * 120} 260 Z`,
        {
          fill: planes ? "#dae5df" : "#cbb8cb",
          opacity: planes ? 1 : 0.19 + Math.max(0, -side * sin) * 0.31,
          stroke: "none",
        },
        temples,
      );
    }
  }
  const chin = G("head-chin", clipped, {
    "data-region": "chin plane",
    opacity: "0",
    "data-source-plane": "integrated-with-jaw-plane",
  });
  if (options.headPlaygroundGuides) {
    const constructionGuides = G("head-playground-guides", clipped, {
      "data-region": "Figma M1.4 head construction guides",
      "data-guide-system": "HeadRig",
    });
    P(
      sourceCatmullRomPath(
        [
          [project(0, -12), 31],
          [project(0, 54), y(0.25)],
          [pivotX, y(0.75)],
          [midfaceX, y(1)],
          [lipX, y(1.25)],
          [chinX, y(1.5)],
        ],
        false,
      ),
      {
        fill: "none",
        stroke: "#947e9a",
        "stroke-width": "0.9",
        "stroke-dasharray": "3 4",
      },
      constructionGuides,
    );
    P(
      `M 54 ${y(0.75) - 8} Q ${pivotX} ${y(0.75) + 8} 266 ${y(0.75) - 8}`,
      {
        fill: "none",
        stroke: "#a05d61",
        "stroke-width": "0.9",
        "stroke-dasharray": "3 4",
      },
      constructionGuides,
    );
    P(
      `M 54 ${y(0.25) - 10} Q ${project(0, 54)} ${y(0.25) + 10} 266 ${y(0.25) - 10} M ${midfaceX - 8} ${y(1)} h 16 M ${lipX - 9} ${y(1.25)} h 18`,
      {
        fill: "none",
        stroke: "#a58da4",
        "stroke-width": "0.9",
        "stroke-dasharray": "3 4",
      },
      constructionGuides,
    );
  }
  // A faint cranial highlight preserves the source's soft spherical read.
  if (!isRearView && !planes) {
    E(
      "ellipse",
      {
        cx: "0",
        cy: "94",
        rx: "92",
        ry: "86",
        fill: "#fffaf3",
        opacity: "0.055",
      },
      midface,
    );
  }

  const silhouette = P(
    sourcePath,
    {
      fill: "none",
      stroke: "#382f3a",
      "stroke-width": "1.7",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "data-head-outline": "true",
      "data-contour-model":
        angles.yaw === 0 && angles.pitch === 0 && angles.roll === 0
          ? contour.model
          : `projected-${contour.model}`,
      "data-contour-continuity": "Catmull-Rom",
      "data-contour-bottom": N(contour.chinBottomY),
    },
    silhouetteGroup,
  );

  // The source draws the near ear again in front once the head is turned far
  // enough for its silhouette to overlap the side plane.
  if (Math.abs(sin) > 0.35) {
    const foreground = G("head-ear-foreground", art, {
      "data-region": "near ear foreground overlap",
    });
    drawSourceEar(
      sin > 0 ? -1 : 1,
      Math.min(1, (Math.abs(sin) - 0.35) / 0.32),
      sin > 0 ? "ear-front-left" : "ear-front-right",
      foreground,
    );
  }

  return silhouette;
}

function drawGuide(parent, head = {}, layout = {}, view = {}) {
  const width = Number(head.width || SPEC.head.width);
  const height = Number(head.height || SPEC.head.height);
  const scaleX = Number(head.scaleX || width / SPEC.head.width);
  const scaleY = Number(head.scaleY || height / SPEC.head.height);
  const guide = G("head-placement-guide", parent, {
    opacity: ".86",
    "data-guide": "construction",
    "data-view-yaw": resolveHeadView(view).yaw,
  });
  const front = isFrontView(view);
  const half = width / 2;
  const marks = {
    hairline: SPEC.landmarks.hairline * scaleY,
    brow: layout.browLine ?? (SPEC.landmarks.eye - 0.09) * scaleY,
    eye: layout.eyeLine ?? SPEC.landmarks.eye * scaleY,
    nose: layout.noseLine ?? SPEC.landmarks.nose * scaleY,
    mouth: layout.mouthLine ?? SPEC.landmarks.mouth * scaleY,
    chin: height,
  };

  if (front) {
    const geometry = head.geometry || {};
    const craniumWidth = Number(geometry.craniumWidth ?? 1);
    const craniumHeight = Number(geometry.craniumHeight ?? 0.65);
    E(
      "ellipse",
      {
        cx: "0",
        cy: N(height * craniumHeight * 0.5),
        rx: N(half * craniumWidth),
        ry: N(height * craniumHeight * 0.5),
        fill: "none",
        stroke: C.guide,
        "stroke-width": ".008",
        "stroke-dasharray": ".018 .014",
        "data-guide-plane": "cranium",
      },
      guide,
    );
    P(
      "M 0 0 V " + N(height),
      {
        fill: "none",
        stroke: C.guide,
        "stroke-width": ".006",
        "stroke-dasharray": ".018 .014",
      },
      guide,
    );
    for (const [name, yValue] of Object.entries(marks)) {
      P(
        "M " + N(-half * 0.52) + " " + N(yValue) + " H " + N(half * 0.52),
        {
          fill: "none",
          stroke: C.guide,
          "stroke-width": ".006",
          "stroke-dasharray":
            name === "eye" || name === "nose" || name === "mouth"
              ? ".022 .014"
              : ".010 .020",
          "data-guide-landmark": name,
        },
        guide,
      );
    }
    return guide;
  }

  const contour = deriveHeadContour(head.geometry);
  const centerline = [];
  const top = contour.rightSegments[0].p0.y * scaleY;
  const bottom = contour.chinBottomY * scaleY;
  for (let index = 0; index <= 32; index += 1) {
    const yValue = top + ((bottom - top) * index) / 32;
    centerline.push(
      projectHeadSurfacePoint(0, yValue, head, view, { contour }),
    );
  }
  P(
    PTS(centerline),
    {
      fill: "none",
      stroke: C.guide,
      "stroke-width": ".006",
      "stroke-dasharray": ".018 .014",
      "data-guide-plane": "projected-centreline",
    },
    guide,
  );

  for (const [name, yValue] of Object.entries(marks)) {
    const localY = yValue / scaleY;
    const localHalfWidth = sampleHeadHalfWidth(contour, localY) * 0.52 * scaleX;
    const line = [];
    for (let index = 0; index <= 10; index += 1) {
      const x = -localHalfWidth + (localHalfWidth * 2 * index) / 10;
      line.push(projectHeadSurfacePoint(x, yValue, head, view, { contour }));
    }
    P(
      PTS(line),
      {
        fill: "none",
        stroke: C.guide,
        "stroke-width": ".006",
        "stroke-dasharray":
          name === "eye" || name === "nose" || name === "mouth"
            ? ".022 .014"
            : ".010 .020",
        "data-guide-landmark": name,
      },
      guide,
    );
  }
  return guide;
}

function drawEyeComponent(parent, eye, options = {}) {
  const {
    thumbnail = false,
    transform = "",
    elementId = "eye-component",
    lidOpacity = 1,
  } = options;
  const clip = "eli-eye-clip-" + ++componentId;
  const tone = "eli-eye-tone-" + componentId;
  const lidTone = "eli-eye-lid-tone-" + componentId;

  // Keep this geometry aligned with AdjustableEye/src/App.tsx.
  const amount = Math.max(0, Math.min(100, eye.opening)) / 72;
  const open = Math.min(1, amount * 5);
  const lift = (amount - 1) * 46;
  const top = 211 - lift;
  const bottom = 211 + 136 * amount - lift;
  const inset = 56 * open;
  const upperWidth = 92 * open;
  const arch = eye.curve * open;
  const aperture = `M 280 ${top} Q 512 ${top - 7 * open - arch} 744 ${top} L ${744 - inset} ${bottom} Q 512 ${bottom - 2 * open} ${280 + inset} ${bottom} Z`;
  const lid = `M ${280 - upperWidth - 31} ${top + 8 * open} L ${280 - 31 * open} ${top - 39 * open} Q 512 ${top - 39 * open - arch} ${744 + 31 * open} ${top - 39 * open} L ${744 + upperWidth + 31} ${top + 8 * open} Q 512 ${top - 16 * open - arch} ${280 - upperWidth - 31} ${top + 8 * open} Z`;
  const pupilWidth = 78 * (eye.pupil / 52);
  const pupilHeight = 112 * (eye.pupil / 52);
  const pupilTop = amount < 0.65 ? top - 31 : 176;
  const lidBase = thumbnail ? "#302a28" : "#2e2928";

  const artwork = G(elementId, parent, {
    transform,
    "data-element": elementId,
    "data-source-instrument": "AdjustableEye",
  });
  const defs = E("defs", {}, artwork);
  const clipPath = E("clipPath", { id: clip }, defs);
  P(aperture, {}, clipPath);
  const toneGradient = E(
    "linearGradient",
    { id: tone, x2: ".85", y2: "1" },
    defs,
  );
  E("stop", { "stop-color": "#fff", "stop-opacity": ".11" }, toneGradient);
  E(
    "stop",
    { offset: ".52", "stop-color": "#fff", "stop-opacity": "0" },
    toneGradient,
  );
  E(
    "stop",
    { offset: "1", "stop-color": "#1f1614", "stop-opacity": ".16" },
    toneGradient,
  );
  const lidGradient = E(
    "linearGradient",
    { id: lidTone, x2: "0", y2: "1" },
    defs,
  );
  E("stop", { "stop-color": thumbnail ? "#302a28" : "#322d2c" }, lidGradient);
  E("stop", { offset: "1", "stop-color": lidBase }, lidGradient);

  const rotated = G("eye-rotation", artwork, {
    transform: `rotate(${eye.tilt * open} 512 255)`,
  });

  if (amount > 0) {
    P(aperture, { fill: "#ded8d7" }, rotated);
    const clipped = G("eye-interior", rotated, {
      "clip-path": `url(#${clip})`,
    });
    const pupilGroup = G("eye-pupil", clipped, {
      transform: `translate(${N(eye.x * 1.12)} ${N(eye.y * 1.16)})`,
    });
    const irisShape =
      "M 340 147 H 684 Q 665 320 629 365 H 395 Q 359 320 340 147 Z";
    P(
      irisShape,
      { fill: eye.color, stroke: "#514846", "stroke-width": "4" },
      pupilGroup,
    );
    P(irisShape, { fill: `url(#${tone})` }, pupilGroup);
    E(
      "rect",
      {
        x: N(512 - pupilWidth / 2),
        y: N(pupilTop),
        width: N(pupilWidth),
        height: N(pupilHeight),
        rx: N(pupilWidth * 0.36),
        fill: "#2b2726",
      },
      pupilGroup,
    );
    P(
      aperture,
      {
        fill: "none",
        stroke: thumbnail ? "#49413d" : "#453c38",
        "stroke-width": 8 * open,
        "stroke-linejoin": "round",
      },
      rotated,
    );
    P(
      lid,
      {
        fill: `url(#${lidTone})`,
        stroke: thumbnail ? "#302a28" : "#443b38",
        "stroke-width": open,
        ...(lidOpacity < 1 ? { opacity: lidOpacity } : {}),
      },
      rotated,
    );
  }
  if (amount < 0.2) {
    P(
      `M 249 ${top} H 775`,
      {
        stroke: thumbnail ? "#302a28" : "#817471",
        "stroke-width": 8 * (1 - open),
      },
      rotated,
    );
  }
  return artwork;
}

function drawHeadEyeComponent(parent, eye, options = {}) {
  const {
    transform = "",
    elementId = "eye-component",
    lidOpacity = 1,
  } = options;
  const artwork = G(elementId, parent, {
    transform,
    "data-element": elementId,
    "data-source-instrument": "AdjustableHead",
  });
  const amount = Math.max(0, Math.min(100, Number(eye.opening ?? 72))) / 72;
  const open = Math.max(0, Math.min(1, amount));
  const rotated = G("eye-rotation", artwork, {
    transform: `rotate(${Number(eye.tilt || 0) * open} 0 0)`,
  });
  if (open > 0.025) {
    const aperture = G("eye-aperture", rotated, {
      transform: `scale(1 ${open})`,
    });
    P(
      "M-24 1 -19-2 16-3 23 0 17 11 -17 11Z",
      {
        fill: "#fcf8f8",
        stroke: "#4b424d",
        "stroke-width": "1.05",
        "stroke-linejoin": "round",
      },
      aperture,
    );
    const gaze = G("eye-gaze", aperture, {
      transform: `translate(${Number(eye.x || 0) / 10} ${Number(eye.y || 0) / 10})`,
    });
    const iris = G("eye-iris", gaze, {
      transform: `scale(${Math.max(0.35, Math.min(1.5, Number(eye.pupil || 52) / 52))})`,
    });
    P(
      "M-11-2H10L8 10H-8Z",
      {
        fill: eye.color || "#aaa0b0",
        stroke: "#726779",
        "stroke-width": ".65",
        "stroke-linejoin": "round",
      },
      iris,
    );
    P("M-3-2H3V5Q0 8-3 5Z", { fill: "#29242f" }, iris);
    P(
      "M-26 2 -19-3 17-4 25 0 16-1 -19 0Z",
      {
        fill: "#28242f",
        opacity: Math.max(0.7, Math.min(1, Number(lidOpacity ?? 1))),
      },
      aperture,
    );
    P(
      "M-14 11Q0 13 14 11",
      {
        fill: "none",
        stroke: "#645969",
        "stroke-width": ".85",
      },
      aperture,
    );
  } else {
    P(
      "M-22 0Q0 3 22 0",
      {
        fill: "none",
        stroke: "#28242f",
        "stroke-width": "2",
        "stroke-linecap": "round",
      },
      rotated,
    );
  }
  return artwork;
}

function drawEyes(parent, face) {
  const view = face.view || {};
  const head = face.head;
  const contour = deriveHeadContour(head.geometry);
  const group = G("eyes", parent, {
    "data-element": "eyes",
    "data-view-yaw": resolveHeadView(view).yaw,
  });
  const sourceUnit = 1 / (248 / 1.5);
  // Fit the production AdjustableEye artwork into Figma's 52 × 16 feature slot.
  const eyeScaleX =
    ((52 * sourceUnit) / 588) *
    (face.eyes.width / SPEC.face.eye.width);
  const eyeScaleY =
    ((16 * sourceUnit) / 175) *
    (face.eyes.height / SPEC.face.eye.height);
  const eyeScale = (value) => Number(value).toFixed(7);
  face.eyes.centers.forEach((center, index) => {
    const left = index === 0;
    const eye = {
      ...face.eyes,
      x: left ? -face.eyes.x : face.eyes.x,
    };
    const visible =
      headSurfaceVisibility(center.x, center.y, head, view, { contour }) >
      0.015;
    const transform = isFrontView(view)
      ? "translate(" +
        N(center.x) +
        " " +
        N(center.y) +
        ") scale(" +
        eyeScale(left ? -eyeScaleX : eyeScaleX) +
        " " +
        eyeScale(eyeScaleY) +
        ") translate(-512 -259.5)"
      : projectFeatureMatrix(center.x, center.y, head, view, {
          unitScaleX: eyeScaleX,
          unitScaleY: eyeScaleY,
          sourceCenterX: 512,
          sourceCenterY: 259.5,
          mirrorX: left ? -1 : 1,
          contour,
        }).matrix;
    drawEyeComponent(group, eye, {
      transform,
      elementId: left ? "eye-left" : "eye-right",
      lidOpacity: face.eyes.lidWeight ?? 0.48,
    });
    const artwork = group.children
      ? group.children[group.children.length - 1]
      : null;
    if (artwork && !visible) artwork.setAttribute("opacity", "0");
    if (artwork) artwork.setAttribute("data-surface-visible", String(visible));
  });
  return group;
}

function drawBrows(parent, face) {
  const brows = face.brows;
  const view = face.view || {};
  const head = face.head;
  const contour = deriveHeadContour(head.geometry);
  const front = isFrontView(view);
  const group = G("brows", parent, {
    "data-element": "brows",
    "data-style": brows.style,
    "data-view-yaw": resolveHeadView(view).yaw,
  });
  const style = BROW_STYLES[brows.style] || BROW_STYLES.soft;

  brows.centers.forEach((center, index) => {
    const halfWidth = brows.width / 2;
    const left = center.x - halfWidth;
    const right = center.x + halfWidth;
    const curve = brows.curve * style.curve;
    const angle = (brows.angle + style.angle) * (index === 0 ? -1 : 1);
    let d;

    if (front) {
      if (brows.style === "straight") {
        d =
          "M " +
          N(left) +
          " " +
          N(center.y) +
          " Q " +
          N(center.x) +
          " " +
          N(center.y - curve) +
          " " +
          N(right) +
          " " +
          N(center.y);
      } else if (brows.style === "arched") {
        d =
          "M " +
          N(left) +
          " " +
          N(center.y + curve * 0.3) +
          " Q " +
          N(center.x) +
          " " +
          N(center.y - curve) +
          " " +
          N(right) +
          " " +
          N(center.y + curve * 0.3);
      } else if (brows.style === "angled") {
        d =
          "M " +
          N(left) +
          " " +
          N(center.y + curve * 0.35) +
          " Q " +
          N(center.x) +
          " " +
          N(center.y + curve * 0.08) +
          " " +
          N(right) +
          " " +
          N(center.y - curve * 0.55);
      } else {
        d =
          "M " +
          N(left) +
          " " +
          N(center.y + curve * 0.18) +
          " Q " +
          N(center.x) +
          " " +
          N(center.y - curve * 0.68) +
          " " +
          N(right) +
          " " +
          N(center.y + curve * 0.12);
      }
      const pathGroup = G(index === 0 ? "brow-left" : "brow-right", group, {
        transform:
          "rotate(" + N(angle) + " " + N(center.x) + " " + N(center.y) + ")",
        "data-brow": index === 0 ? "left" : "right",
      });
      P(
        d,
        {
          fill: "none",
          stroke: C.detail,
          "stroke-width": N(brows.thickness),
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: N(brows.opacity),
        },
        pathGroup,
      );
      return;
    }

    const visible =
      headSurfaceVisibility(center.x, center.y, head, view, { contour }) >
      0.015;
    const slope = Math.tan((angle * Math.PI) / 180);
    const start = projectHeadSurfacePoint(
      left,
      center.y - halfWidth * slope,
      head,
      view,
      { contour },
    );
    const finish = projectHeadSurfacePoint(
      right,
      center.y + halfWidth * slope,
      head,
      view,
      { contour },
    );
    let controlY = center.y - curve * 0.45;
    if (brows.style === "straight") controlY = center.y - curve;
    if (brows.style === "angled") controlY = center.y + curve * 0.08;
    const control = projectHeadSurfacePoint(center.x, controlY, head, view, {
      contour,
    });
    const pathGroup = G(index === 0 ? "brow-left" : "brow-right", group, {
      "data-brow": index === 0 ? "left" : "right",
      opacity: visible ? 1 : 0,
      "data-surface-visible": String(visible),
    });
    P(
      "M " +
        N(start.x) +
        " " +
        N(start.y) +
        " Q " +
        N(control.x) +
        " " +
        N(control.y) +
        " " +
        N(finish.x) +
        " " +
        N(finish.y),
      {
        fill: "none",
        stroke: C.detail,
        "stroke-width": N(brows.thickness),
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: N(brows.opacity),
      },
      pathGroup,
    );
  });
  return group;
}

function drawAdjustableHeadNose(parent, nose, head, view, contour) {
  const sourceScale = 1 / (248 / 1.5);
  const yaw = (view.yaw * Math.PI) / 180;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const scale = Math.max(0.1, Number(nose.length || 0.18) / 0.18);
  const sourcePoints = [
    { x: -2, z: 75, y: 0.85 },
    { x: -1, z: 76, y: 0.94 },
    { x: 0, z: 86, y: 0.98 },
    { x: 1, z: 86, y: 1.0 },
    { x: 6, z: 78, y: 1.0 + sourceScale },
  ];
  const points = sourcePoints.map((point) =>
    projectHeadPoint3D(
      {
        x:
          Number(nose.centerX || 0) +
          (point.x * cos + point.z * sin) * sourceScale * scale,
        y: Number(nose.centerY || 1) + (point.y - 1) * scale,
        z: 0,
      },
      { yaw: 0, pitch: view.pitch, roll: view.roll },
    ),
  );
  const [a, b, c, d, e] = points;
  const group = G("nose-artwork", parent, {
    "data-source-instrument": "AdjustableHead",
    "data-element": "nose-artwork",
  });
  P(
    `M ${N(a.x)} ${N(a.y)} Q ${N(b.x)} ${N(b.y)} ${N(c.x)} ${N(c.y)} Q ${N(d.x)} ${N(d.y)} ${N(e.x)} ${N(e.y)}`,
    {
      fill: "none",
      stroke: "#936c79",
      "stroke-width": N(1.15 * sourceScale),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    group,
  );
  return group;
}

function drawHeadPlaygroundNose(parent, face) {
  const head = face.head;
  const yaw = resolveHeadView(face.view).yaw * (Math.PI / 180);
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const project = (x, z) => 160 + x * cos + z * sin;
  const y = (value) => 31 + value * (248 / 1.5);
  const sourceScale = 1 / (248 / 1.5);
  const group = G("nose", parent, {
    "data-element": "nose",
    "data-view-yaw": resolveHeadView(face.view).yaw,
    "data-source-instrument": "Figma HeadRig",
    transform: `scale(${N(head.scaleX)} ${N(head.scaleY)})`,
  });
  const source = G("head-rig-nose-source", group, {
    transform: `translate(${N(-160 * sourceScale)} ${N(-31 * sourceScale)}) scale(${N(sourceScale)})`,
  });
  const path =
    `M ${project(-2, 75)} ${y(0.85)} Q ${project(-1, 76)} ${y(0.94)} ${project(0, 86)} ${y(0.98)} Q ${project(1, 86)} ${y(1)} ${project(6, 78)} ${y(1) + 1}`;
  P(
    path,
    {
      fill: "none",
      stroke: "#936c79",
      "stroke-width": "1.15",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    source,
  );
  return group;
}

function drawNose(parent, face) {
  const nose = face.nose;
  const view = face.view || {};
  const head = face.head;
  const contour = deriveHeadContour(head.geometry);
  const angles = resolveHeadView(view);
  const front = isFrontView(view);
  const group = G("nose", parent, {
    "data-element": "nose",
    "data-view-yaw": angles.yaw,
  });
  if (nose.style === "point" || nose.style === "line") {
    drawAdjustableHeadNose(group, nose, head, angles, contour);
    return group;
  }
  const x = nose.centerX,
    y = nose.centerY,
    h = nose.length,
    w = nose.width;

  if (front) {
    if (nose.style === "angular") {
      P(
        "M " +
          N(x - w * 0.18) +
          " " +
          N(y - h * 0.37) +
          " L " +
          N(x - w * 0.12) +
          " " +
          N(y + h * 0.3) +
          " L " +
          N(x + w * 0.54) +
          " " +
          N(y + h * 0.42) +
          " L " +
          N(x + w * 0.3) +
          " " +
          N(y + h * 0.5),
        {
          fill: "none",
          stroke: C.ink,
          "stroke-width": ".014",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
        group,
      );
    } else if (nose.style === "soft") {
      P(
        "M " +
          N(x - w * 0.05) +
          " " +
          N(y - h * 0.44) +
          " Q " +
          N(x - w * 0.16) +
          " " +
          N(y + h * 0.24) +
          " " +
          N(x + w * 0.35) +
          " " +
          N(y + h * 0.44),
        {
          fill: "none",
          stroke: C.inkSoft,
          "stroke-width": ".016",
          "stroke-linecap": "round",
        },
        group,
      );
      P(
        "M " +
          N(x + w * 0.1) +
          " " +
          N(y + h * 0.48) +
          " Q " +
          N(x + w * 0.34) +
          " " +
          N(y + h * 0.4) +
          " " +
          N(x + w * 0.5) +
          " " +
          N(y + h * 0.48),
        {
          fill: "none",
          stroke: C.detail,
          "stroke-width": ".009",
          "stroke-linecap": "round",
        },
        group,
      );
    } else if (nose.style === "point") {
      E(
        "ellipse",
        {
          cx: N(x),
          cy: N(y + h * 0.36),
          rx: N(Math.max(0.0045, w * 0.09)),
          ry: N(Math.max(0.0035, w * 0.065)),
          fill: C.detail,
        },
        group,
      );
    } else {
      P(
        "M " +
          N(x - w * 0.06) +
          " " +
          N(y - h * 0.44) +
          " Q " +
          N(x - w * 0.08) +
          " " +
          N(y + h * 0.26) +
          " " +
          N(x + w * 0.34) +
          " " +
          N(y + h * 0.39),
        {
          fill: "none",
          stroke: C.ink,
          "stroke-width": ".014",
          "stroke-linecap": "round",
        },
        group,
      );
    }
    return group;
  }

  // The tip is displaced forward from the face surface; the source visual
  // style is retained as an independent mark around the projected tip.
  const frame = projectFeatureMatrix(x, y, head, view, {
    unitScaleX: 1,
    unitScaleY: 1,
    depthOffset: h * 0.38,
    contour,
  });
  const artwork = G("nose-artwork", group, { transform: frame.matrix });
  if (nose.style === "point") {
    E(
      "ellipse",
      {
        cx: "0",
        cy: N(h * 0.18),
        rx: N(Math.max(0.0045, w * 0.09)),
        ry: N(Math.max(0.0035, w * 0.065)),
        fill: C.detail,
      },
      artwork,
    );
  } else if (nose.style === "angular") {
    P(
      "M " +
        N(-w * 0.18) +
        " " +
        N(-h * 0.22) +
        " L " +
        N(-w * 0.12) +
        " " +
        N(h * 0.1) +
        " L " +
        N(w * 0.54) +
        " " +
        N(h * 0.22),
      {
        fill: "none",
        stroke: C.ink,
        "stroke-width": ".014",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
      artwork,
    );
  } else {
    P(
      "M " +
        N(-w * 0.06) +
        " " +
        N(-h * 0.32) +
        " Q " +
        N(-w * 0.08) +
        " " +
        N(h * 0.08) +
        " " +
        N(w * 0.34) +
        " " +
        N(h * 0.24),
      {
        fill: "none",
        stroke: C.inkSoft,
        "stroke-width": ".014",
        "stroke-linecap": "round",
      },
      artwork,
    );
  }

  // Profile turns reveal a small bridge-to-tip contour, rather than leaving a
  // front-view point floating beside the projected face.
  if (Math.abs(angles.yaw) >= 48) {
    const bridge = projectHeadSurfacePoint(x, y - h * 0.8, head, view, {
      depthOffset: h * 0.08,
      contour,
    });
    const mid = projectHeadSurfacePoint(x, y - h * 0.1, head, view, {
      depthOffset: h * 0.31,
      contour,
    });
    const tip = projectHeadSurfacePoint(x, y + h * 0.28, head, view, {
      depthOffset: h * 0.68,
      contour,
    });
    const base = projectHeadSurfacePoint(x, y + h * 0.62, head, view, {
      depthOffset: h * 0.34,
      contour,
    });
    P(
      "M " +
        N(bridge.x) +
        " " +
        N(bridge.y) +
        " Q " +
        N(mid.x) +
        " " +
        N(mid.y) +
        " " +
        N(tip.x) +
        " " +
        N(tip.y) +
        " Q " +
        N(base.x) +
        " " +
        N(base.y) +
        " " +
        N(base.x - 0.012 * Math.sign(angles.yaw)) +
        " " +
        N(base.y + 0.006),
      {
        fill: "none",
        stroke: C.inkSoft,
        "stroke-width": ".012",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
      group,
    );
  }
  return group;
}

// Exact AdjustableMouth silhouette function.
function mouthSilhouette(shape) {
  const [width, height, taper, radius, upper, lower] = shape;
  const a = width / 2,
    b = a * taper,
    y = height / 2;
  const r = Math.min(radius, y, b);
  const dx = (a - b) * (height ? r / height : 0);
  return `M${-a + r} ${-y} Q0 ${-y + upper} ${a - r} ${-y} Q${a} ${-y} ${a - dx} ${-y + r} L${b + dx} ${y - r} Q${b} ${y} ${b - r} ${y} Q0 ${y + lower} ${-b + r} ${y} Q${-b} ${y} ${-b - dx} ${y - r} L${-a + dx} ${-y + r} Q${-a} ${-y} ${-a + r} ${-y} Z`;
}

function drawAdjustableHeadMouth(parent, face, contour) {
  const sourceScale = 1 / (248 / 1.5);
  const defaultWidth = (157 * SPEC.face.mouth.width) / 176;
  const scale = sourceScale * (face.mouth.width / defaultWidth);
  const transform = isFrontView(face.view)
    ? `translate(${N(face.mouth.centerX)} ${N(face.mouth.centerY)}) scale(${N(scale)})`
    : projectFeatureMatrix(
        face.mouth.centerX,
        face.mouth.centerY,
        face.head,
        face.view,
        {
          unitScaleX: scale,
          unitScaleY: scale,
          sourceCenterX: 0,
          sourceCenterY: 0,
          depthOffset: 0.006,
          contour,
        },
      ).matrix;
  const artwork = G("mouth-shape", parent, {
    transform,
    "data-element": "mouth-shape",
    "data-source-instrument": "AdjustableHead",
  });
  P(
    "M-13-1Q-4 1 0 0Q5 1 13-1",
    {
      fill: "none",
      stroke: "#54414d",
      "stroke-width": "1.4",
      "stroke-linecap": "round",
    },
    artwork,
  );
  P(
    "M-5 5Q0 6 5 5",
    {
      fill: "none",
      stroke: "#a8818b",
      "stroke-width": ".9",
      "stroke-linecap": "round",
    },
    artwork,
  );
  return artwork;
}

function drawMouthComponent(parent, shape, options = {}) {
  const {
    thumbnail = false,
    transform = "",
    elementId = "mouth-shape",
  } = options;
  const [width, height, , , , , insert, tilt] = shape;
  const d = mouthSilhouette(shape);
  const clip = "eli-mouth-clip-" + ++componentId;
  const insetY = height * (0.5 - insert * 0.96) + (1 - insert) * height;
  const artwork = G(elementId, parent, {
    transform,
    color: C.ink,
    "data-element": elementId,
    "data-source-instrument": "AdjustableMouth",
  });
  const rotated = G("mouth-rotation", artwork, {
    transform: `rotate(${tilt})`,
  });
  const defs = E("defs", {}, rotated);
  const clipPath = E("clipPath", { id: clip }, defs);
  P(d, {}, clipPath);
  P(d, { fill: "currentColor" }, rotated);
  if (insert > 0) {
    E(
      "rect",
      {
        x: "-155",
        y: insetY,
        width: "310",
        height: "185",
        fill: "#c8c0b8",
        "clip-path": `url(#${clip})`,
      },
      rotated,
    );
    P(
      d,
      {
        fill: "none",
        stroke: "currentColor",
        "stroke-width": Math.min(6, height * 0.29) * Math.min(1, insert * 5),
      },
      rotated,
    );
  }
  return artwork;
}



function hairSourceFrame(parent, name, head) {
  const width = Number(head.width || SPEC.head.width);
  const height = Number(head.height || SPEC.head.height);
  const scaleX = Number(head.scaleX || width / SPEC.head.width);
  const scaleY = Number(head.scaleY || height / SPEC.head.height);
  const sourceScale = 1 / (248 / 1.5);
  const transform = `translate(${N(-160 * sourceScale)} ${N(-31 * sourceScale)}) scale(${N(sourceScale)})`;
  const frame = G(name, parent, {
    transform: `scale(${N(scaleX)} ${N(scaleY)})`,
    "data-head-width": width,
    "data-head-height": height,
  });
  return G(name + "-source", frame, {
    transform,
    "data-source-viewbox": "0 0 320 357",
  });
}

function drawHairBack(parent, head, geometry) {
  const hair = geometry.hair;
  const layers = geometry.layers;
  if (!layers.back && !layers.tails?.length && !layers.bun) return null;
  const art = hairSourceFrame(parent, "hair-back", head);
  for (const tail of layers.tails || []) {
    P(tail.path, {
      fill: hair.color,
      stroke: "#382f3a",
      "stroke-width": "2.1",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }, art);
  }
  if (layers.back) {
    P(layers.back, {
      fill: hair.color,
      stroke: "#382f3a",
      "stroke-width": "2.1",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "data-hair-mass": "rear",
    }, art);
  }
  if (layers.bun) {
    P(layers.bun, {
      fill: hair.color,
      stroke: "#382f3a",
      "stroke-width": "2.1",
      "stroke-linejoin": "round",
      "data-hair-mass": "bun",
    }, art);
  }
  for (const tail of layers.tails || []) {
    P(tail.tie, {
      fill: hair.accent,
      stroke: "#382f3a",
      "stroke-width": "1.4",
      "stroke-linejoin": "round",
    }, art);
  }
  return art;
}

function drawHairFront(parent, head, geometry) {
  const hair = geometry.hair;
  const layers = geometry.layers;
  if (!layers.crown && !layers.sides?.left && !layers.sides?.right) return null;
  const art = hairSourceFrame(parent, "hair-front", head);
  const sides = G("hair-side-locks", art, {
    "data-hair-layer": "side-locks",
  });
  if (layers.sides?.left)
    P(layers.sides.left, {
      fill: hair.color,
      stroke: "#382f3a",
      "stroke-width": "2.0",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "data-side": "left",
    }, sides);
  if (layers.sides?.right)
    P(layers.sides.right, {
      fill: hair.color,
      stroke: "#382f3a",
      "stroke-width": "2.0",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "data-side": "right",
    }, sides);
  if (layers.crown) {
    const crown = G("hair-crown", art, {
      "data-hair-layer": "crown",
    });
    P(layers.crown, {
      fill: hair.color,
      stroke: "#382f3a",
      "stroke-width": "2.2",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }, crown);
  }
  return art;
}

function drawHairFringe(parent, head, geometry) {
  const path = geometry.layers.fringe;
  if (!path) return null;
  const art = hairSourceFrame(parent, "hair-fringe", head);
  P(path, {
    fill: geometry.hair.color,
    stroke: "#382f3a",
    "stroke-width": "1.9",
    "stroke-linejoin": "round",
    "stroke-linecap": "round",
    "data-hair-layer": "fringe",
  }, art);
  return art;
}

function drawClothingStage(parent, garments, stage, posed) {
  const visible = garments
    .filter(({ item, geometry }) =>
      item.visible !== false &&
      item.occlusion?.[stage] !== false &&
      geometry.layers[stage]?.length,
    )
    .sort((a, b) => Number(a.item.layer || 0) - Number(b.item.layer || 0));
  if (!visible.length) return null;
  const stageGroup = G("clothing-" + stage, parent, {
    "data-clothing-occlusion": stage,
  });
  for (const { item, geometry } of visible) {
    const group = G("garment-" + item.id + "-" + stage, stageGroup, {
      "data-garment-id": item.id,
      "data-garment-type": geometry.type,
      "data-garment-variant": geometry.variant,
      "data-garment-anchor": item.anchor,
      "data-garment-layer": item.layer,
    });
    const localSpace = ["back", "torso", "front"].includes(stage);
    const anchor = localSpace
      ? (geometry.anchors.local?.[item.anchor] || geometry.anchors.local?.torso)
      : (geometry.anchors[item.anchor] || geometry.anchors.torso);
    const coordinateGroup = G("garment-" + item.id + "-coordinates", group, {
      transform: localSpace
        ? posed.transform
        : garmentTransform(item, anchor),
    });
    const transformGroup = localSpace
      ? G("garment-" + item.id + "-transform", coordinateGroup, {
          transform: garmentTransform(item, anchor),
        })
      : coordinateGroup;
    geometry.layers[stage].forEach((part, index) => {
      P(part.d, {
        id: "garment-part-" + item.id + "-" + part.part + "-" + index,
        fill: part.fill,
        stroke: part.stroke,
        "stroke-width": part.strokeWidth,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "data-garment-part": part.part,
      }, transformGroup);
    });
  }
  return stageGroup;
}

function deriveVisibleClothing(character, posed, options = {}) {
  if (options.clothing === false || !Array.isArray(character.presentation?.clothing))
    return [];
  return character.presentation.clothing
    .filter((item) => item.visible !== false)
    .map((item) => ({
      item,
      geometry: deriveClothingGeometry(item, posed),
    }));
}

function drawAccessoryItems(parent, character, poseOutput, options = {}) {
  const accessories = Array.isArray(character.presentation?.accessories)
    ? character.presentation.accessories
    : [];
  if (!accessories.length) return [];
  const sockets = deriveAttachmentSockets(poseOutput);
  const ordered = accessories
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item?.visible !== false)
    .sort((a, b) => Number(a.item.layer || 0) - Number(b.item.layer || 0) || a.index - b.index);
  const groups = [];
  for (const { item } of ordered) {
    const socket = sockets[item.socket];
    if (!socket) continue;
    if (options.scope && socket.scope !== options.scope) continue;
    if (!options.includeBody && socket.scope === "body") continue;
    const artwork = deriveAccessoryArtwork(item);
    const group = G("accessory-" + item.id, parent, {
      transform: accessoryTransform(item, socket),
      "data-accessory-id": item.id,
      "data-accessory-type": artwork.type,
      "data-accessory-variant": artwork.variant,
      "data-attachment-socket": item.socket,
      "data-accessory-layer": item.layer,
    });
    for (const shape of artwork.shapes) {
      if (shape.tag === "path") P(shape.attrs.d, Object.fromEntries(
        Object.entries(shape.attrs).filter(([key]) => key !== "d"),
      ), group);
      else E(shape.tag, shape.attrs, group);
    }
    groups.push(group);
  }
  return groups;
}

function drawAttachmentSocketGuides(parent, posed, selectedSocket, hiddenSockets = []) {
  const sockets = deriveAttachmentSockets(posed);
  const hidden = new Set(hiddenSockets);
  const group = G("attachment-socket-guides", parent, {
    "data-layer": "attachment-socket-guides",
    "data-guide-only": "true",
  });
  for (const [key, socket] of Object.entries(sockets)) {
    if (hidden.has(key)) continue;
    const selected = key === selectedSocket;
    const marker = G("socket-" + key, group, {
      transform: "translate(" + N(socket.x) + " " + N(socket.y) + ")",
      "data-socket": key,
      "data-socket-scope": socket.scope,
      "data-socket-x": N(socket.x),
      "data-socket-y": N(socket.y),
      "data-selected": String(selected),
      "pointer-events": "none",
    });
    E("circle", {
      cx: 0,
      cy: 0,
      r: selected ? 0.033 : 0.022,
      fill: selected ? "#a33e36" : "#f7f4ee",
      stroke: "#a33e36",
      "stroke-width": 0.008,
    }, marker);
    E("path", {
      d: "M-0.048 0H0.048M0-0.048V0.048",
      fill: "none",
      stroke: selected ? "#fff" : "#a33e36",
      "stroke-width": 0.007,
      "stroke-linecap": "round",
    }, marker);
    if (selected) {
      const label = E("text", {
        x: 0.052,
        y: -0.046,
        fill: "#8c302b",
        "font-size": 0.065,
        "font-family": "monospace",
        "paint-order": "stroke",
        stroke: "#f7f4ee",
        "stroke-width": 0.012,
        "stroke-linejoin": "round",
      }, marker);
      label.textContent = socket.label;
    }
  }
  return group;
}

export function renderFace(character, options = {}) {
  const includeBody = options.includeBody === true || options.only === "body";
  const baseFace = deriveFace(character.face || DEFAULT.face, {
    eyeOpening: options.eyeOpening,
    eyeX: options.eyeX,
    eyeY: options.eyeY,
  });
  const sourceHeadTilt = Number(baseFace.view.roll || 0);
  // HeadRig roll belongs to one parent transform around the source pivot.
  const face = {
    ...baseFace,
    view: { ...baseFace.view, roll: 0 },
  };
  const posed = includeBody
      ? derivePose(character.body, character.pose, face.head)
      : null,
    attachmentPose = posed || derivePose(character.body, undefined, face.head),
    body = posed?.body || null;
  if (options.mouthShape) face.mouth.shape = options.mouthShape;
  const hairGeometry = !options.only
    ? deriveHairGeometry(face.head, character.presentation?.hair, face.view)
    : null;
  const svg = E("svg", {
    xmlns: NS,
    viewBox: (() => {
      if (includeBody) {
        const minX = Math.min(SPEC.canvas.x, body.bounds.minX),
          maxX = Math.max(SPEC.canvas.x + SPEC.canvas.width, body.bounds.maxX);
        const hairTop = hairGeometry?.bounds?.minY
          ? hairGeometry.bounds.minY *
            Number(face.head.scaleY || Number(face.head.height || SPEC.head.height) / SPEC.head.height)
          : 0;
        const top = Math.min(SPEC.canvas.y, body.bounds.minY, hairTop),
          bottom = Math.max(
            SPEC.canvas.y + SPEC.canvas.height,
            headBottom(face.head),
            body.bounds.maxY,
            hairGeometry?.bounds?.maxY
              ? hairGeometry.bounds.maxY *
                Number(face.head.scaleY || Number(face.head.height || SPEC.head.height) / SPEC.head.height)
              : 0,
          );
        return [minX, top, maxX - minX, bottom - top].join(" ");
      }
      const scaleX = Number(
        face.head.scaleX || Number(face.head.width || SPEC.head.width) / SPEC.head.width,
      );
      const scaleY = Number(
        face.head.scaleY || Number(face.head.height || SPEC.head.height) / SPEC.head.height,
      );
      const sourceScale = 1 / (248 / 1.5);
      const hairBottom = hairGeometry?.bounds?.maxY
        ? hairGeometry.bounds.maxY * scaleY
        : 0;
      const top = Math.min(
        SPEC.canvas.y,
        hairGeometry?.bounds?.minY
          ? hairGeometry.bounds.minY * scaleY
          : 0,
      );
      const traceHalfWidth = options.headTrace ? 160 * sourceScale * scaleX : 0;
      const traceBottom = options.headTrace ? 357 * sourceScale * scaleY + 0.08 : 0;
      const minX = Math.min(SPEC.canvas.x, -traceHalfWidth - 0.08);
      const maxX = Math.max(SPEC.canvas.x + SPEC.canvas.width, traceHalfWidth + 0.08);
      const bottom = Math.max(
        SPEC.canvas.y + SPEC.canvas.height,
        headBottom(face.head),
        hairBottom,
        traceBottom,
      );
      return [minX, top, maxX - minX, bottom - top].join(" ");
    })(),
    role: "img",
    "aria-label":
      (character.name || "Character") +
      (includeBody
        ? " posed full character construction"
        : " geometric face element preview"),
    preserveAspectRatio: "xMidYMid meet",
    "data-face-preview": "true",
    ...(includeBody
      ? {
          "data-character-preview": "true",
          "data-figure-height-heads": N(body.figureHeightHeads),
          "data-pose-preset": posed.pose.preset,
          "data-pose-balance":
            posed.validation.projectedSupport === null
              ? "unassigned"
              : posed.validation.projectedSupport
                ? "inside"
                : "outside",
        }
      : {}),
    "data-head-yaw": face.view.yaw,
    "data-head-pitch": face.view.pitch,
    "data-head-roll": sourceHeadTilt,
  });
  const root = G("face-artwork", svg);
  const clothing = includeBody
    ? deriveVisibleClothing(character, posed, options)
    : [];
  if (includeBody) drawClothingStage(root, clothing, "back", posed);
  if (includeBody)
    drawBody(root, posed, {
      guides: Boolean(options.bodyGuides || options.poseGuides),
    });
  if (options.only === "body") return svg;
  if (includeBody) {
    for (const stage of ["lower", "torso", "sleeves", "footwear", "front"])
      drawClothingStage(root, clothing, stage, posed);
  }
  const unrotatedFaceRoot = includeBody
    ? G("character-head", root, {
        transform: posed.transform,
        "data-head-follows-torso": "true",
      })
    : root;
  const rollPivotY = options.rollPivotY ?? (176 - 31) / (248 / 1.5);
  const faceRoot = G("head-rig-transform", unrotatedFaceRoot, {
    transform: `rotate(${N(sourceHeadTilt)} 0 ${N(rollPivotY)})`,
    "data-head-rig-tilt": N(sourceHeadTilt),
    "data-roll-pivot-y": N(rollPivotY),
    "data-source-transform": "Figma HeadRig parent roll around (160, 176)",
  });
  if (hairGeometry && hairGeometry.hair.visible && hairGeometry.hair.style !== "none")
    drawHairBack(faceRoot, face.head, hairGeometry);
  if (!options.only || options.only === "head")
    drawHeadBase(faceRoot, face.head, face.view, options);
  if (hairGeometry && hairGeometry.hair.visible && hairGeometry.hair.style !== "none")
    drawHairFront(faceRoot, face.head, hairGeometry);

  let featureRoot = faceRoot;
  const calibration = options.faceCalibration;
  if (calibration && typeof calibration === "object") {
    const scale = Math.max(0.5, Math.min(1.8, Number(calibration.scale ?? 1)));
    const x = Number(calibration.x || 0);
    const y = Number(calibration.y || 0);
    const aspect = Math.max(0.2, Math.min(3, Number(calibration.aspectRatio || 1)));
    const centreY = 1.1;
    const offsetX = (x / 100) * 2.2 * aspect;
    const offsetY = (y / 100) * 2.2;
    featureRoot = G("face-feature-calibration", faceRoot, {
      transform:
        "translate(" + N(offsetX) + " " + N(offsetY) + ") " +
        "translate(0 " + N(centreY) + ") scale(" + N(scale) + ") " +
        "translate(0 " + N(-centreY) + ")",
      opacity: N(Math.max(0.05, Math.min(1, Number(calibration.opacity ?? 1)))),
      "data-calibration-source": "reference-plate",
    });
  }
  if (!options.only && options.guide !== false && !options.headPlaygroundGuides)
    drawGuide(featureRoot, face.head, face.layout, face.view);
  if (!options.only || options.only === "brows") drawBrows(featureRoot, face);
  if (!options.only || options.only === "eyes") drawEyes(featureRoot, face);
  if (!options.only || options.only === "nose") {
    if (options.headPlaygroundNose) drawHeadPlaygroundNose(featureRoot, face);
    else drawNose(featureRoot, face);
  }
  if (!options.only || options.only === "mouth") {
    const unitScale = face.mouth.unitScale,
      contour = deriveHeadContour(face.head.geometry);
    const transform = isFrontView(face.view)
      ? "translate(" +
        N(face.mouth.centerX) +
        " " +
        N(face.mouth.centerY) +
        ") scale(" +
        N(unitScale) +
        ")"
      : projectFeatureMatrix(
          face.mouth.centerX,
          face.mouth.centerY,
          face.head,
          face.view,
          {
            unitScaleX: unitScale,
            unitScaleY: unitScale,
            depthOffset: 0.006,
            contour,
          },
        ).matrix;
    const mouthGroup = G("mouth", featureRoot, { "data-element": "mouth" });
    drawMouthComponent(mouthGroup, face.mouth.shape, {
      transform,
      elementId: "mouth-shape",
    });
  }
  if (hairGeometry && hairGeometry.hair.visible && hairGeometry.hair.style !== "none")
    drawHairFringe(faceRoot, face.head, hairGeometry);
  // Keep body props in body space; head props follow the HeadRig transform.
  drawAccessoryItems(root, character, attachmentPose, {
    includeBody,
    scope: "body",
  });
  drawAccessoryItems(faceRoot, character, attachmentPose, {
    includeBody,
    scope: "head",
  });
  if (includeBody && options.socketGuides) {
    drawAttachmentSocketGuides(
      root,
      posed,
      options.selectedSocket,
      character.rig?.hiddenSockets || [],
    );
  }
  return svg;
}

export function renderFaceElement(character, element, options = {}) {
  if (!["head", "brows", "eyes", "nose", "mouth", "body"].includes(element))
    throw new Error("Unknown face element: " + element);
  return renderFace(character, { ...options, guide: false, only: element });
}

export function renderCharacter(character, options = {}) {
  const frontCharacter = {
    ...character,
    face: {
      ...(character.face || DEFAULT.face),
      view: { yaw: 0, pitch: 0, roll: 0 },
    },
  };
  return renderFace(frontCharacter, {
    ...options,
    includeBody: true,
    guide: options.guide ?? false,
  });
}

export function renderClothingElement(character, garmentId = null) {
  const frontCharacter = {
    ...character,
    face: {
      ...(character.face || DEFAULT.face),
      view: { yaw: 0, pitch: 0, roll: 0 },
    },
  };
  const face = deriveFace(frontCharacter.face);
  const posed = derivePose(frontCharacter.body, frontCharacter.pose, face.head);
  const body = posed.body;
  const hairGeometry = deriveHairGeometry(
    face.head,
    frontCharacter.presentation?.hair,
    face.view,
  );
  const scaleY = Number(
    face.head.scaleY || Number(face.head.height || SPEC.head.height) / SPEC.head.height,
  );
  const minX = Math.min(SPEC.canvas.x, body.bounds.minX);
  const maxX = Math.max(SPEC.canvas.x + SPEC.canvas.width, body.bounds.maxX);
  const top = Math.min(
    SPEC.canvas.y,
    body.bounds.minY,
    hairGeometry.bounds.minY ? hairGeometry.bounds.minY * scaleY : 0,
  );
  const bottom = Math.max(
    SPEC.canvas.y + SPEC.canvas.height,
    headBottom(face.head),
    body.bounds.maxY,
    hairGeometry.bounds.maxY ? hairGeometry.bounds.maxY * scaleY : 0,
  );
  const svg = E("svg", {
    xmlns: NS,
    viewBox: [minX, top, maxX - minX, bottom - top].join(" "),
    role: "img",
    "aria-label": "eli_lab independent garment layers",
    "data-clothing-preview": "true",
    "data-garment-id": garmentId || "all",
  });
  const items = (frontCharacter.presentation?.clothing || [])
    .filter((item) => !garmentId || item.id === garmentId)
    .filter((item) => item.visible !== false)
    .map((item) => ({ item, geometry: deriveClothingGeometry(item, posed) }));
  for (const stage of ["back", "lower", "torso", "sleeves", "footwear", "front"])
    drawClothingStage(svg, items, stage, posed);
  return svg;
}

export function renderAccessoryElement(character, accessoryId) {
  const frontCharacter = {
    ...character,
    face: {
      ...(character.face || DEFAULT.face),
      view: { yaw: 0, pitch: 0, roll: 0 },
    },
  };
  const face = deriveFace(frontCharacter.face);
  const posed = derivePose(frontCharacter.body, frontCharacter.pose, face.head);
  const body = posed.body;
  const hairGeometry = deriveHairGeometry(
    face.head,
    frontCharacter.presentation?.hair,
    face.view,
  );
  const scaleY = Number(
    face.head.scaleY || Number(face.head.height || SPEC.head.height) / SPEC.head.height,
  );
  const minX = Math.min(SPEC.canvas.x, body.bounds.minX);
  const maxX = Math.max(SPEC.canvas.x + SPEC.canvas.width, body.bounds.maxX);
  const top = Math.min(
    SPEC.canvas.y,
    body.bounds.minY,
    hairGeometry.bounds.minY ? hairGeometry.bounds.minY * scaleY : 0,
  );
  const bottom = Math.max(
    SPEC.canvas.y + SPEC.canvas.height,
    headBottom(face.head),
    body.bounds.maxY,
    hairGeometry.bounds.maxY ? hairGeometry.bounds.maxY * scaleY : 0,
  );
  const svg = E("svg", {
    xmlns: NS,
    viewBox: [minX, top, maxX - minX, bottom - top].join(" "),
    role: "img",
    "aria-label": "eli_lab accessory layer " + accessoryId,
    "data-accessory-preview": "true",
    "data-accessory-id": accessoryId,
  });
  const accessory = frontCharacter.presentation?.accessories?.find(
    (item) => item.id === accessoryId,
  );
  if (accessory)
    drawAccessoryItems(
      svg,
      { ...frontCharacter, presentation: { accessories: [accessory] } },
      posed,
      { includeBody: true },
    );
  return svg;
}

export function renderHairElement(character) {
  const face = deriveFace(character.face || DEFAULT.face);
  const hairGeometry = deriveHairGeometry(
    face.head,
    character.presentation?.hair,
    face.view,
  );
  const scaleY = Number(
    face.head.scaleY || Number(face.head.height || SPEC.head.height) / SPEC.head.height,
  );
  const top = Math.min(-0.15, hairGeometry.bounds.minY * scaleY);
  const bottom = Math.max(
    headBottom(face.head),
    hairGeometry.bounds.maxY * scaleY,
  );
  const svg = E("svg", {
    xmlns: NS,
    viewBox: [-0.85, top, 1.7, bottom - top + 0.3].join(" "),
    role: "img",
    "aria-label": "eli_lab independent hair construction",
    "data-hair-preview": "true",
    "data-hair-style": hairGeometry.hair.style,
  });
  if (hairGeometry.hair.visible && hairGeometry.hair.style !== "none") {
    drawHairBack(svg, face.head, hairGeometry);
    drawHairFront(svg, face.head, hairGeometry);
    drawHairFringe(svg, face.head, hairGeometry);
  }
  return svg;
}

export function renderStandaloneHead(character, options = {}) {
  const face = deriveFace(character.face || character);
  const svg = E("svg", {
    xmlns: NS,
    viewBox: (() => {
      const bottom = Math.max(1.8, headBottom(face.head));
      return [-0.72, -0.12, 1.44, bottom + 0.12].join(" ");
    })(),
    role: "img",
    "aria-label": "eli_lab geometric head base",
    "data-head-preview": "true",
  });
  const pivotY = (176 - 31) / (248 / 1.5);
  const sourceView = { ...face.view, roll: 0 };
  const rig = G("head-rig-transform", svg, {
    transform: `rotate(${N(face.view.roll || 0)} 0 ${N(pivotY)})`,
    "data-head-rig-tilt": N(face.view.roll || 0),
    "data-roll-pivot-y": N(pivotY),
  });
  drawHeadBase(rig, face.head, sourceView, options);
  if (options.guides) drawGuide(rig, face.head, face.layout, sourceView);
  return svg;
}

export function renderStandaloneEye(character, options = {}) {
  const definition = character.face || character;
  const face = deriveFace(definition, {
    eyeOpening: options.opening,
    eyeX: options.x,
    eyeY: options.y,
  });
  // Face-eye presentation profiles belong to the assembled character only.
  // The standalone Eye Lab keeps AdjustableEye's own rotation and source presentation.
  face.eyes.tilt = Number(definition.eyes?.tilt || 0);
  const svg = E("svg", {
    xmlns: NS,
    viewBox: options.thumbnail ? "105 125 814 285" : "0 0 1024 512",
    role: "img",
    "aria-label": "AdjustableEye geometric eye",
    "data-eye-preview": options.thumbnail ? "thumbnail" : "true",
  });
  drawEyeComponent(svg, face.eyes, {
    thumbnail: Boolean(options.thumbnail),
    elementId: "eye-artwork",
  });
  return svg;
}

export function renderStandaloneMouth(character, options = {}) {
  const face = deriveFace(character.face);
  const shape = options.shape || face.mouth.shape;
  const svg = E("svg", {
    xmlns: NS,
    viewBox: options.thumbnail ? "-108 -53 216 106" : "-155 -92 310 184",
    role: "img",
    "aria-label": "AdjustableMouth geometric mouth",
    "data-mouth-preview": options.thumbnail ? "thumbnail" : "true",
  });
  drawMouthComponent(svg, shape, {
    thumbnail: Boolean(options.thumbnail),
    elementId: "mouth-artwork",
  });
  return svg;
}
