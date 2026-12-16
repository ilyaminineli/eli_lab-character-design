/**
 * Presentation geometry primitives.
 * These records are independent from body dimensions and pose. The current
 * renderer places them in the canonical front-reference character plane.
 */
export const PRESENTATION_DEFAULTS = Object.freeze({
  hair: Object.freeze({
    style: "none",
    color: "#34313a",
    accent: "#6b5665",
    visible: true,
    layers: [],
  }),
  accessories: Object.freeze([]),
  clothing: Object.freeze([]),
});

export const ATTACHMENT_SOCKETS = Object.freeze({
  headTop: { label: "Head top", x: 0, y: 0.02, scope: "head" },
  forehead: { label: "Forehead", x: 0, y: 0.34, scope: "head" },
  earLeft: { label: "Left ear", x: -0.51, y: 0.78, scope: "head" },
  earRight: { label: "Right ear", x: 0.51, y: 0.78, scope: "head" },
  neck: { label: "Neck", x: 0, y: 1.62, scope: "body" },
  shoulderLeft: { label: "Left shoulder", x: -0.76, y: 1.98, scope: "body" },
  shoulderRight: { label: "Right shoulder", x: 0.76, y: 1.98, scope: "body" },
  wristLeft: { label: "Left wrist", x: -0.96, y: 3.45, scope: "body" },
  wristRight: { label: "Right wrist", x: 0.96, y: 3.45, scope: "body" },
  waist: { label: "Waist", x: 0, y: 3.62, scope: "body" },
  hipLeft: { label: "Left hip", x: -0.28, y: 4.02, scope: "body" },
  hipRight: { label: "Right hip", x: 0.28, y: 4.02, scope: "body" },
});

const clamp = (value, min, max, fallback) => {
  const n = Number(value);
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : fallback));
};
const safeId = (value, fallback) => {
  const id = String(value ?? fallback)
    .trim()
    .slice(0, 64);
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id) ? id : fallback;
};
const safeColor = (value, fallback) =>
  /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value) : fallback;

export function normalizeHair(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const style = [
    "none",
    "short",
    "bob",
    "long",
    "twin-tails",
    "bun",
    "custom",
  ].includes(source.style)
    ? source.style
    : "none";
  return {
    style,
    color: safeColor(source.color, PRESENTATION_DEFAULTS.hair.color),
    accent: safeColor(source.accent, PRESENTATION_DEFAULTS.hair.accent),
    visible: source.visible !== false,
    layers: Array.isArray(source.layers)
      ? source.layers.slice(0, 12).map((layer, index) => ({
          id: safeId(layer?.id, `hair-layer-${index + 1}`),
          kind: ["back", "side-left", "side-right", "fringe", "top"].includes(
            layer?.kind,
          )
            ? layer.kind
            : "top",
          visible: layer?.visible !== false,
          path:
            typeof layer?.path === "string" ? layer.path.slice(0, 12000) : "",
        }))
      : [],
  };
}

export function normalizePresentation(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const accessories = Array.isArray(source.accessories)
    ? source.accessories.slice(0, 64).map((item, index) => {
        const id = safeId(item?.id, `accessory-${index + 1}`);
        const socket = Object.hasOwn(ATTACHMENT_SOCKETS, item?.socket)
          ? item.socket
          : "headTop";
        return {
          id,
          type: [
            "glasses",
            "earring",
            "headwear",
            "neckwear",
            "handheld",
            "custom",
          ].includes(item?.type)
            ? item.type
            : "custom",
          name: String(item?.name || `Accessory ${index + 1}`).slice(0, 80),
          socket,
          visible: item?.visible !== false,
          x: clamp(item?.x, -1.5, 1.5, 0),
          y: clamp(item?.y, -1, 7, 0),
          rotation: clamp(item?.rotation, -180, 180, 0),
          scaleX: clamp(item?.scaleX, 0.1, 4, 1),
          scaleY: clamp(item?.scaleY, 0.1, 4, 1),
          layer: clamp(item?.layer, -100, 100, 0),
          color: safeColor(item?.color, "#34313a"),
          detailColor: safeColor(item?.detailColor, "#b18a58"),
          geometry:
            item?.geometry && typeof item.geometry === "object"
              ? structuredClone(item.geometry)
              : {},
        };
      })
    : [];
  const clothing = Array.isArray(source.clothing)
    ? source.clothing.slice(0, 48).map((item, index) => ({
        id: safeId(item?.id, `garment-${index + 1}`),
        type: [
          "top",
          "bottom",
          "dress",
          "outerwear",
          "footwear",
          "custom",
        ].includes(item?.type)
          ? item.type
          : "custom",
        name: String(item?.name || `Garment ${index + 1}`).slice(0, 80),
        visible: item?.visible !== false,
        layer: clamp(item?.layer, -100, 100, 0),
        color: safeColor(item?.color, "#6b5665"),
        detailColor: safeColor(item?.detailColor, "#cbb8cb"),
        geometry:
          item?.geometry && typeof item.geometry === "object"
            ? structuredClone(item.geometry)
            : {},
      }))
    : [];
  return { hair: normalizeHair(source.hair), accessories, clothing };
}

export function createAccessory(type = "glasses", overrides = {}) {
  const defaults = {
    glasses: {
      name: "Glasses",
      socket: "headTop",
      x: 0,
      y: 0.73,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
    earring: {
      name: "Earring",
      socket: "earRight",
      x: 0,
      y: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
    headwear: {
      name: "Headwear",
      socket: "headTop",
      x: 0,
      y: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
    neckwear: {
      name: "Neckwear",
      socket: "neck",
      x: 0,
      y: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
    handheld: {
      name: "Handheld prop",
      socket: "wristRight",
      x: 0,
      y: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
  };
  const base = defaults[type] || {
    name: "Custom accessory",
    socket: "headTop",
  };
  return normalizePresentation({
    accessories: [
      {
        id: `accessory-${Date.now().toString(36)}`,
        type,
        ...base,
        ...overrides,
      },
    ],
  }).accessories[0];
}

export function normalizeRig(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const hiddenSockets = Array.isArray(source.hiddenSockets)
    ? source.hiddenSockets.filter((key) =>
        Object.hasOwn(ATTACHMENT_SOCKETS, key),
      )
    : [];
  return {
    version: 1,
    showSockets: Boolean(source.showSockets),
    hiddenSockets,
  };
}

export function deriveAttachmentSockets(bodyMetrics = {}) {
  const h = Number(bodyMetrics.headHeight) || 1.5;
  const y = Number(bodyMetrics.shoulderY) || h * 1.3;
  const shoulder = Number(bodyMetrics.shoulderHalf) || 0.748;
  const wristY = Number(bodyMetrics.armEndY) || y + 1.4 * h;
  const pelvisY = Number(bodyMetrics.pelvisBottomY) || y + 2.0 * h;
  const waistY = Number(bodyMetrics.waistY) || y + 0.7 * h;
  const leg = Number(bodyMetrics.legCenterX) || 0.297;
  const map = {
    headTop: { x: 0, y: 0.02 },
    forehead: { x: 0, y: 0.34 },
    earLeft: { x: -0.51, y: 0.78 },
    earRight: { x: 0.51, y: 0.78 },
    neck: { x: 0, y: h + 0.16 },
    shoulderLeft: { x: -shoulder, y },
    shoulderRight: { x: shoulder, y },
    wristLeft: { x: -shoulder - 0.25, y: wristY },
    wristRight: { x: shoulder + 0.25, y: wristY },
    waist: { x: 0, y: waistY },
    hipLeft: { x: -leg, y: pelvisY },
    hipRight: { x: leg, y: pelvisY },
  };
  return Object.fromEntries(
    Object.entries(ATTACHMENT_SOCKETS).map(([key, socket]) => [
      key,
      { ...socket, ...(map[key] || {}) },
    ]),
  );
}

/** Convert a socket-local accessory transform to a canonical SVG transform. */
export function accessoryTransform(accessory, socket) {
  const x = Number(socket?.x || 0) + Number(accessory?.x || 0);
  const y = Number(socket?.y || 0) + Number(accessory?.y || 0);
  const rotation = clamp(accessory?.rotation, -180, 180, 0);
  const sx = clamp(accessory?.scaleX, 0.1, 4, 1);
  const sy = clamp(accessory?.scaleY, 0.1, 4, 1);
  return `translate(${x.toFixed(4)} ${y.toFixed(4)}) rotate(${rotation.toFixed(3)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`;
}
