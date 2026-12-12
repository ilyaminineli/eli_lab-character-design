import { deriveFace, SPEC } from "./geometry.js";
import { renderFace, renderFaceElement } from "./renderer.js";

const encoder = new TextEncoder();
const safeName = value => (value || "face").toLowerCase().trim().replace(/[^a-z0-9-_]+/g, "-").replace(/^-|-$/g, "") || "face";

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function serialize(svg) {
  const copy = svg.cloneNode(true);
  copy.setAttribute("width", "960");
  copy.setAttribute("height", "1040");
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(copy);
}

export function jsonExport(faceDefinition) {
  download(
    new Blob([JSON.stringify(faceDefinition, null, 2)], { type: "application/json" }),
    safeName(faceDefinition.name) + ".face.json"
  );
}

export function svgExport(faceDefinition) {
  const svg = renderFace(faceDefinition, { guide: true });
  download(new Blob([serialize(svg)], { type: "image/svg+xml;charset=utf-8" }), safeName(faceDefinition.name) + ".face-preview.svg");
}

export function elementSvgExport(faceDefinition, element) {
  const svg = renderFaceElement(faceDefinition, element);
  download(new Blob([serialize(svg)], { type: "image/svg+xml;charset=utf-8" }), safeName(faceDefinition.name) + "." + element + ".svg");
}

export async function pngExport(faceDefinition) {
  const svg = renderFace(faceDefinition, { guide: true });
  const xml = serialize(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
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
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG rendering failed");
    download(blob, safeName(faceDefinition.name) + ".face-preview.png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function crc32(bytes) {
  let value = ~0;
  for (const byte of bytes) {
    value ^= byte;
    for (let i = 0; i < 8; i++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  }
  return (~value) >>> 0;
}
const u16 = value => [value & 255, value >>> 8 & 255];
const u32 = value => [value & 255, value >>> 8 & 255, value >>> 16 & 255, value >>> 24 & 255];

async function zipStore(entries) {
  const local = [], central = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = encoder.encode(name);
    const crc = crc32(data);
    const header = new Uint8Array([
      80, 75, 3, 4, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0), ...nameBytes
    ]);
    local.push(header, data);
    const centralHeader = new Uint8Array([
      80, 75, 1, 2, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length),
      ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...nameBytes
    ]);
    central.push(centralHeader);
    offset += header.length + data.length;
  }
  const centralSize = central.reduce((sum, item) => sum + item.length, 0);
  const end = new Uint8Array([
    80, 75, 5, 6, ...u16(0), ...u16(0), ...u16(entries.length), ...u16(entries.length),
    ...u32(centralSize), ...u32(offset), ...u16(0)
  ]);
  return new Blob([...local, ...central, end], { type: "application/zip" });
}

export async function packageExport(faceDefinition) {
  const metrics = deriveFace(faceDefinition.face);
  const readme = [
    "# " + faceDefinition.name,
    "",
    "ELI LAB Face Element Package / schema " + SPEC.schemaVersion,
    "",
    "- face.json: canonical editable face-element parameters.",
    "- eyes.svg: transparent paired eye artwork.",
    "- nose.svg: transparent nose artwork.",
    "- mouth.svg: transparent mouth artwork.",
    "- face-preview.svg: assembled face with a non-production placement guide.",
    "- geometry.json: normalized feature dimensions and validation.",
    "",
    "All feature SVGs share the same face coordinate system and viewBox. The head guide is not included in the separate feature files."
  ].join("\n");
  const manifest = [
    "ELI LAB FACE ELEMENT PACKAGE",
    "Schema: " + faceDefinition.schemaVersion,
    "Name: " + faceDefinition.name,
    "Elements: eyes / nose / mouth",
    "Unit: " + SPEC.unit,
    "Symmetric eyes: " + metrics.validation.eyesSymmetric,
    "Generated: " + new Date().toISOString()
  ].join("\n");
  const entries = [
    ["face.json", encoder.encode(JSON.stringify(faceDefinition, null, 2))],
    ["geometry.json", encoder.encode(JSON.stringify(metrics, null, 2))],
    ["eyes.svg", encoder.encode(serialize(renderFaceElement(faceDefinition, "eyes")))],
    ["nose.svg", encoder.encode(serialize(renderFaceElement(faceDefinition, "nose")))],
    ["mouth.svg", encoder.encode(serialize(renderFaceElement(faceDefinition, "mouth")))],
    ["face-preview.svg", encoder.encode(serialize(renderFace(faceDefinition, { guide: true })))],
    ["README.md", encoder.encode(readme)],
    ["MANIFEST.txt", encoder.encode(manifest)]
  ];
  const archive = await zipStore(entries);
  download(archive, safeName(faceDefinition.name) + ".face-elements.zip");
}
