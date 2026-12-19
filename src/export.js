import { deriveFace, SPEC } from "./geometry.js";
import {
  renderFace,
  renderFaceElement,
  renderCharacter,
  renderHairElement,
  renderAccessoryElement,
  renderClothingElement,
  renderStandaloneEye,
  renderStandaloneMouth,
} from "./renderer.js";

const encoder = new TextEncoder();
const safeName = (value) =>
  (value || "face")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "") || "face";
const viewSlug = (definition) => {
  const yaw = Number(definition.face?.view?.yaw || 0);
  if (Math.abs(yaw) < 2) return "front";
  if (Math.abs(yaw + 45) < 6) return "left-45";
  if (Math.abs(yaw - 45) < 6) return "right-45";
  if (yaw <= -70) return "left-profile";
  if (yaw >= 70) return "right-profile";
  return "yaw-" + String(Math.round(yaw)).replace("-", "minus");
};
function download(blob, filename) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function serialize(svg, width = 960, height = 1040) {
  const copy = svg.cloneNode(true);
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(copy);
}
export function jsonExport(def) {
  download(
    new Blob([JSON.stringify(def, null, 2)], { type: "application/json" }),
    safeName(def.name) + ".face.json",
  );
}
export function svgExport(def, renderOptions = {}) {
  download(
    new Blob([serialize(renderFace(def, { guide: false, ...renderOptions }))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + "." + viewSlug(def) + ".face-preview.svg",
  );
}
export function garmentSvgExport(def, garmentId) {
  download(
    new Blob([serialize(renderClothingElement(def, garmentId))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + "." + safeName(garmentId) + ".garment.svg",
  );
}
export function accessorySvgExport(def, accessoryId) {
  download(
    new Blob([serialize(renderAccessoryElement(def, accessoryId))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + "." + safeName(accessoryId) + ".accessory.svg",
  );
}
export function hairSvgExport(def) {
  download(
    new Blob([serialize(renderHairElement(def))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".hair.svg",
  );
}
export function bodySvgExport(def) {
  download(
    new Blob([serialize(renderFaceElement(def, "body"))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".body.svg",
  );
}
export function characterSvgExport(def) {
  download(
    new Blob([serialize(renderCharacter(def))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".character.svg",
  );
}
export function elementSvgExport(def, element, renderOptions = {}) {
  download(
    new Blob([serialize(renderFaceElement(def, element, renderOptions))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + "." + viewSlug(def) + "." + element + ".svg",
  );
}
export function eyeSvgExport(def) {
  download(
    new Blob([serialize(renderStandaloneEye(def), 1200, 600)], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".eye.svg",
  );
}
export function mouthSvgExport(def) {
  download(
    new Blob([serialize(renderFaceElement(def, "mouth"))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".mouth.svg",
  );
}
export function mouthComponentSvgExport(def) {
  download(
    new Blob([serialize(renderStandaloneMouth(def), 930, 552)], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".mouth-component.svg",
  );
}
export async function pngExport(def, options = {}) {
  const transparent = options.transparent === true;
  const url = URL.createObjectURL(
    new Blob([serialize(renderFace(def, { guide: false, ...(options.renderOptions || {}) }))], {
      type: "image/svg+xml;charset=utf-8",
    }),
  );
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1300;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is unavailable");
    if (!transparent) {
      context.fillStyle = "#f3f0ea";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) throw new Error("PNG rendering failed");
    const suffix = transparent ? ".sticker.png" : ".face-preview.png";
    download(blob, safeName(def.name) + "." + viewSlug(def) + suffix);
  } finally {
    URL.revokeObjectURL(url);
  }
}
function crc32(bytes) {
  let value = ~0;
  for (const byte of bytes) {
    value ^= byte;
    for (let i = 0; i < 8; i++)
      value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  }
  return ~value >>> 0;
}
const u16 = (v) => [v & 255, (v >>> 8) & 255],
  u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
async function zipStore(entries) {
  const local = [],
    central = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = encoder.encode(name),
      crc = crc32(data);
    const header = new Uint8Array([
      80,
      75,
      3,
      4,
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(crc),
      ...u32(data.length),
      ...u32(data.length),
      ...u16(nameBytes.length),
      ...u16(0),
      ...nameBytes,
    ]);
    local.push(header, data);
    const ch = new Uint8Array([
      80,
      75,
      1,
      2,
      ...u16(20),
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(crc),
      ...u32(data.length),
      ...u32(data.length),
      ...u16(nameBytes.length),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(0),
      ...u32(offset),
      ...nameBytes,
    ]);
    central.push(ch);
    offset += header.length + data.length;
  }
  const centralSize = central.reduce((n, x) => n + x.length, 0);
  const end = new Uint8Array([
    80,
    75,
    5,
    6,
    ...u16(0),
    ...u16(0),
    ...u16(entries.length),
    ...u16(entries.length),
    ...u32(centralSize),
    ...u32(offset),
    ...u16(0),
  ]);
  return new Blob([...local, ...central, end], { type: "application/zip" });
}
function makeFacePackage(def, preview = null) {
  const metrics = deriveFace(def.face);
  const renderOptions = preview?.trace
    ? { headTrace: preview.trace, faceCalibration: preview.calibration }
    : {};
  const faceDefinition = {
    format: "eli_lab.2d-emotion-set",
    version: "1.0.0",
    sourceSchemaVersion: def.schemaVersion,
    id: def.id,
    name: def.name,
    face: def.face,
  };
  const readme = [
    "# " + def.name,
    "",
    "eli_lab 2D Emotion Set / version 1.0.0",
    "",
    "- face.json: model-independent 2D facial emotion parameters.",
    "- head.svg: editable vector head base used by this face preview.",
    "- brows.svg: independent eyebrow artwork.",
    "- eyes.svg: paired AdjustableEye artwork.",
    "- eye.svg: standalone AdjustableEye component in its source viewBox.",
    "- nose.svg: nose artwork.",
    "- mouth.svg: mouth artwork.",
    "- mouth-component.svg: standalone AdjustableMouth component in its source viewBox.",
    "- face-preview.svg: assembled 2D face authoring preview.",
    "- geometry.json: derived face metrics and validation only.",
    ...(preview?.trace
      ? [
          "- reference-head.json: vector trace metadata and paths from the active reference plate.",
          "- preview-calibration.json: active view and face alignment used in the assembled preview.",
        ]
      : []),
    "",
    "This package contains the 2D facial system only. A traced reference head, when present, is included as SVG/JSON and remains independent from facial feature geometry.",
  ].join("\n");
  const view = metrics.view || def.face?.view || { yaw: 0, pitch: 0, roll: 0 };
  const manifest = [
    "eli_lab 2D EMOTION SET",
    "Version: 1.0.0",
    "Source schema: " + def.schemaVersion,
    "Name: " + def.name,
    "Assets: face.json / head / brows / eyes / eye / nose / mouth / mouth-component / face-preview / geometry",
    "Face-layer view: yaw " +
      (preview?.yaw ?? view.yaw) +
      "°, pitch " +
      view.pitch +
      "°, roll " +
      view.roll +
      "°",
    "Reference vector included: " + Boolean(preview?.trace),
    "Eyes symmetric in local front view: " + metrics.validation.eyesSymmetric,
    "Generated: " + new Date().toISOString(),
  ].join("\n");
  const entries = [
    ["face.json", encoder.encode(JSON.stringify(faceDefinition, null, 2))],
    ["geometry.json", encoder.encode(JSON.stringify(metrics, null, 2))],
    ["head.svg", encoder.encode(serialize(renderFaceElement(def, "head", renderOptions)))],
    ["brows.svg", encoder.encode(serialize(renderFaceElement(def, "brows", renderOptions)))],
    ["eyes.svg", encoder.encode(serialize(renderFaceElement(def, "eyes", renderOptions)))],
    ["eye.svg", encoder.encode(serialize(renderStandaloneEye(def), 1024, 512))],
    ["nose.svg", encoder.encode(serialize(renderFaceElement(def, "nose", renderOptions)))],
    ["mouth.svg", encoder.encode(serialize(renderFaceElement(def, "mouth", renderOptions)))],
    ["mouth-component.svg", encoder.encode(serialize(renderStandaloneMouth(def), 960, 570))],
    ["face-preview.svg", encoder.encode(serialize(renderFace(def, { guide: false, ...renderOptions })))],
    ["README.md", encoder.encode(readme)],
    ["MANIFEST.txt", encoder.encode(manifest)],
  ];
  if (preview?.trace) {
    entries.push(
      ["reference-head.json", encoder.encode(JSON.stringify(preview.trace, null, 2))],
      ["preview-calibration.json", encoder.encode(JSON.stringify({
        role: preview.role,
        label: preview.label,
        yaw: preview.yaw,
        calibration: preview.calibration,
      }, null, 2))],
    );
  }
  return zipStore(entries);
}
export async function packageExport(def, preview = null) {
  const archive = await makeFacePackage(def, preview);
  download(archive, safeName(def.name) + "." + viewSlug(def) + ".face-elements.zip");
}
