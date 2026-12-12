import { deriveRig } from "./geometry.js";
const encoder = new TextEncoder();
const safeName = value => (value || "character").toLowerCase().trim().replace(/[^a-z0-9-_]+/g, "-").replace(/^-|-$/g, "") || "character";
function download(blob, filename) {
  const url = URL.createObjectURL(blob), anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function svgString(svg, width = 720, height = 1840) {
  const copy = svg.cloneNode(true);
  copy.setAttribute("width", String(width)); copy.setAttribute("height", String(height));
  return new XMLSerializer().serializeToString(copy);
}
export function jsonExport(character) {
  download(new Blob([JSON.stringify(character, null, 2)], { type: "application/json" }), safeName(character.name) + ".character.json");
}
function createOrthographicSheet(views, character) {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
    parent?.appendChild(node); return node;
  };
  const sheet = el("svg", { xmlns: NS, width: 1800, height: 1120, viewBox: "0 0 1800 1120" });
  el("rect", { x: 0, y: 0, width: 1800, height: 1120, fill: "#efeee9" }, sheet);
  el("text", { x: 44, y: 42, fill: "#242321", "font-family": "monospace", "font-size": 22, "font-weight": 600 }, sheet).textContent = "ELI LAB / CHARACTER SYSTEM — ORTHOGRAPHIC MASTER";
  el("text", { x: 44, y: 70, fill: "#898780", "font-family": "monospace", "font-size": 12 }, sheet).textContent = character.name + " / CANONICAL HEIGHT 10.00 u / SCHEMATIC EXPORT";
  const panels = [
    { key: "front", label: "01 / FRONT", x: 24, width: 570 },
    { key: "side", label: "02 / SIDE", x: 615, width: 570 },
    { key: "back", label: "03 / BACK", x: 1206, width: 570 }
  ];
  panels.forEach(panel => {
    el("rect", { x: panel.x, y: 92, width: panel.width, height: 990, fill: "#f7f6f1", stroke: "#d8d6cf" }, sheet);
    el("text", { x: panel.x + 18, y: 122, fill: "#a63b35", "font-family": "monospace", "font-size": 13, "font-weight": 600 }, sheet).textContent = panel.label;
    const source = views[panel.key];
    const nested = el("svg", {
      x: panel.x + 18, y: 140, width: panel.width - 36, height: 900,
      viewBox: source.getAttribute("viewBox"), preserveAspectRatio: "xMidYMin meet"
    }, sheet);
    const child = source.cloneNode(true);
    const idMap = new Map();
    child.querySelectorAll("[id]").forEach(node => {
      const original = node.getAttribute("id");
      const replacement = panel.key + "-" + original;
      idMap.set(original, replacement);
      node.setAttribute("id", replacement);
    });
    child.querySelectorAll("*").forEach(node => {
      Array.from(node.attributes).forEach(attribute => {
        if (attribute.value.includes("url(#")) {
          let value = attribute.value;
          idMap.forEach((replacement, original) => {
            value = value.replaceAll("url(#" + original + ")", "url(#" + replacement + ")");
          });
          node.setAttribute(attribute.name, value);
        }
      });
    });
    while (child.firstChild) nested.appendChild(child.firstChild);
  });
  return sheet;
}
export function svgExport(views, character) {
  const sheet = createOrthographicSheet(views, character);
  download(new Blob([new XMLSerializer().serializeToString(sheet)], { type: "image/svg+xml;charset=utf-8" }), safeName(character.name) + ".orthographic.svg");
}
export async function pngExport(views, character) {
  const sheet = createOrthographicSheet(views, character);
  const xml = new XMLSerializer().serializeToString(sheet);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = url; });
    const canvas = document.createElement("canvas"); canvas.width = 1800; canvas.height = 1120;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG rendering failed");
    download(blob, safeName(character.name) + ".orthographic.png");
  } finally { URL.revokeObjectURL(url); }
}
function crc32(bytes) {
  let value = ~0;
  for (const byte of bytes) { value ^= byte; for (let i = 0; i < 8; i++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0); }
  return (~value) >>> 0;
}
const u16 = n => [n & 255, n >>> 8 & 255];
const u32 = n => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24 & 255];
async function zipStore(entries) {
  const local = [], central = []; let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = encoder.encode(name), crc = crc32(data);
    const header = new Uint8Array([80, 75, 3, 4, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0), ...nameBytes]);
    local.push(header, data);
    const centralHeader = new Uint8Array([80, 75, 1, 2, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...nameBytes]);
    central.push(centralHeader); offset += header.length + data.length;
  }
  const centralSize = central.reduce((sum, item) => sum + item.length, 0);
  const end = new Uint8Array([80, 75, 5, 6, ...u16(0), ...u16(0), ...u16(entries.length), ...u16(entries.length), ...u32(centralSize), ...u32(offset), ...u16(0)]);
  return new Blob([...local, ...central, end], { type: "application/zip" });
}
export async function packageExport(views, character) {
  const rig = deriveRig(character.morphology);
  const readme = "# " + character.name + "\n\nELI LAB Character System v0.2 package.\n\n- character.json: canonical editable character parameters.\n- anatomy.json: derived segment schedule, landmarks, named pivots and validation.\n- front.svg / side.svg / back.svg: individual orthographic vectors.\n- orthographic.svg: three-view assembly sheet.\n\nJSON is the source of truth. Dimensions use normalized units (u); screen pixels are not serialized as geometry.\n";
  const manifest = "ELI LAB CHARACTER PACKAGE\nSchema: " + character.schemaVersion + "\nCharacter: " + character.name + "\nCanonical height: " + rig.totalHeight + " u\nGeometry closed: " + rig.validation.closed + "\nGenerated: " + new Date().toISOString() + "\n";
  const sheet = new XMLSerializer().serializeToString(createOrthographicSheet(views, character));
  const entries = [
    ["character.json", encoder.encode(JSON.stringify(character, null, 2))],
    ["anatomy.json", encoder.encode(JSON.stringify(rig, null, 2))],
    ["front.svg", encoder.encode(svgString(views.front))],
    ["side.svg", encoder.encode(svgString(views.side))],
    ["back.svg", encoder.encode(svgString(views.back))],
    ["orthographic.svg", encoder.encode(sheet)],
    ["README.md", encoder.encode(readme)],
    ["MANIFEST.txt", encoder.encode(manifest)]
  ];
  const blob = await zipStore(entries);
  download(blob, safeName(character.name) + ".character-package.zip");
}
