import { deriveFace, SPEC } from "./geometry.js";
import { deriveBody } from "./body-geometry.js";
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
export function svgExport(def) {
  download(
    new Blob([serialize(renderFace(def, { guide: false }))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + ".face-preview.svg",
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
export function elementSvgExport(def, element) {
  download(
    new Blob([serialize(renderFaceElement(def, element))], {
      type: "image/svg+xml;charset=utf-8",
    }),
    safeName(def.name) + "." + element + ".svg",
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
export async function pngExport(def) {
  const url = URL.createObjectURL(
    new Blob([serialize(renderFace(def, { guide: false }))], {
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
    context.fillStyle = "#f3f0ea";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) throw new Error("PNG rendering failed");
    download(blob, safeName(def.name) + ".face-preview.png");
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
function makeFacePackage(def) {
  const metrics = deriveFace(def.face);
  const readme = [
    "# " + def.name,
    "",
    "eli_lab Character Construction Package / schema " + def.schemaVersion,
    "",
    "- face.json: canonical editable parameters, including independent body geometry and face.view yaw / pitch / roll.",
    "- character.svg: assembled front-view character, with body beneath the connected head and face.",
    "- body.svg: independent whole-body silhouette layer in the shared character coordinate frame.",
    "- hair.svg: independent rear, side, crown and fringe layers aligned to the head source frame.",
    "- accessories/: one aligned transparent SVG per accessory record, named by stable item ID.",
    "- head.svg: normalized head base with width, jaw/chin profile and saved projected view.",
    "- brows.svg: independent eyebrow pair aligned in shared face coordinates.",
    "- eyes.svg: paired AdjustableEye components aligned in shared face coordinates.",
    "- eye.svg: standalone AdjustableEye component in its source viewBox.",
    "- nose.svg: nose aligned in shared face coordinates.",
    "- mouth.svg: mouth layer aligned in shared face coordinates.",
    "- mouth-component.svg: standalone AdjustableMouth component in its source viewBox.",
    "- face-preview.svg: assembled face without construction guides.",
    "- geometry.json: derived face and body metrics plus validation.",
    "",
    "character.svg and body.svg share the expanded front-view character viewBox. Face feature SVGs share the face viewBox and retain the saved face.view orientation. Standalone component SVGs retain their source-local viewBoxes.",
  ].join("\n");
  const view = metrics.view || def.face?.view || { yaw: 0, pitch: 0, roll: 0 };
  const manifest = [
    "eli_lab CHARACTER CONSTRUCTION PACKAGE",
    "Schema: " + def.schemaVersion,
    "Name: " + def.name,
    "Assets: character / body / hair / accessories/*.svg / garments/*.svg / head / brows / eyes / eye / nose / mouth / mouth-component / face-preview",
    "Unit: " + SPEC.unit,
    "Body and character SVG view: front reference",
    "Face-layer view: yaw " +
      view.yaw +
      "°, pitch " +
      view.pitch +
      "°, roll " +
      view.roll +
      "°",
    "Eyes symmetric in local front view: " + metrics.validation.eyesSymmetric,
    "Generated: " + new Date().toISOString(),
  ].join("\n");
  const bodyMetrics = deriveBody(def.body, metrics.head);
  const garmentEntries = (def.presentation?.clothing || [])
    .map((item) => [
      "garments/" + safeName(item.id) + ".svg",
      encoder.encode(serialize(renderClothingElement(def, item.id))),
    ]);
  const accessoryEntries = (def.presentation?.accessories || [])
    .map((item) => [
      "accessories/" + safeName(item.id) + ".svg",
      encoder.encode(serialize(renderAccessoryElement(def, item.id))),
    ]);
  const entries = [
    ["face.json", encoder.encode(JSON.stringify(def, null, 2))],
    [
      "geometry.json",
      encoder.encode(
        JSON.stringify({ ...metrics, body: bodyMetrics }, null, 2),
      ),
    ],
    ["character.svg", encoder.encode(serialize(renderCharacter(def)))],
    ["hair.svg", encoder.encode(serialize(renderHairElement(def)))],
    ...accessoryEntries,
    ...garmentEntries,
    ["body.svg", encoder.encode(serialize(renderFaceElement(def, "body")))],
    ["head.svg", encoder.encode(serialize(renderFaceElement(def, "head")))],
    ["brows.svg", encoder.encode(serialize(renderFaceElement(def, "brows")))],
    ["eyes.svg", encoder.encode(serialize(renderFaceElement(def, "eyes")))],
    ["eye.svg", encoder.encode(serialize(renderStandaloneEye(def), 1024, 512))],
    ["nose.svg", encoder.encode(serialize(renderFaceElement(def, "nose")))],
    ["mouth.svg", encoder.encode(serialize(renderFaceElement(def, "mouth")))],
    [
      "mouth-component.svg",
      encoder.encode(serialize(renderStandaloneMouth(def), 960, 570)),
    ],
    [
      "face-preview.svg",
      encoder.encode(serialize(renderFace(def, { guide: false }))),
    ],
    ["README.md", encoder.encode(readme)],
    ["MANIFEST.txt", encoder.encode(manifest)],
  ];
  return zipStore(entries);
}
export async function packageExport(def) {
  const archive = await makeFacePackage(def);
  download(archive, safeName(def.name) + ".face-elements.zip");
}
