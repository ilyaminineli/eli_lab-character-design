/**
 * Presentation geometry primitives.
 * These records are independent from body dimensions and pose. The current
 * renderer places them in the canonical front-reference character plane.
 */
export const PRESENTATION_DEFAULTS = Object.freeze({
  hair: Object.freeze({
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

export const HAIR_PRESETS = Object.freeze({
  none: Object.freeze({
    style: "none", fringe: "none", rearLength: 0, sideLength: 0,
    crownVolume: 0, fringeDepth: 0.14, partOffset: 0,
  }),
  short: Object.freeze({
    style: "short", fringe: "side-swept", rearLength: 0.42, sideLength: 0.42,
    crownVolume: 0.16, fringeDepth: 0.2, partOffset: 0.3,
  }),
  bob: Object.freeze({
    style: "bob", fringe: "straight", rearLength: 0.88, sideLength: 0.86,
    crownVolume: 0.13, fringeDepth: 0.23, partOffset: 0,
  }),
  long: Object.freeze({
    style: "long", fringe: "split", rearLength: 1.76, sideLength: 1.7,
    crownVolume: 0.12, fringeDepth: 0.2, partOffset: 0,
  }),
  "twin-tails": Object.freeze({
    style: "twin-tails", fringe: "straight", rearLength: 0.72, sideLength: 0.7,
    crownVolume: 0.16, fringeDepth: 0.22, partOffset: 0,
  }),
  bun: Object.freeze({
    style: "bun", fringe: "side-swept", rearLength: 0.46, sideLength: 0.48,
    crownVolume: 0.2, fringeDepth: 0.2, partOffset: -0.28,
  }),
  custom: Object.freeze({
    style: "custom", fringe: "side-swept", rearLength: 0.9, sideLength: 0.9,
    crownVolume: 0.14, fringeDepth: 0.22, partOffset: 0,
  }),
});

export function createHairPreset(style = "short", overrides = {}) {
  const preset = HAIR_PRESETS[style] || HAIR_PRESETS.short;
  return normalizeHair({ ...preset, ...overrides, style: preset.style });
}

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
  const preset = HAIR_PRESETS[style] || HAIR_PRESETS.none;
  const fringe = ["none", "straight", "side-swept", "split"].includes(
    source.fringe,
  )
    ? source.fringe
    : preset.fringe;
  return {
    style,
    fringe,
    rearLength: clamp(source.rearLength, 0, 2.1, preset.rearLength),
    sideLength: clamp(source.sideLength, 0, 2.1, preset.sideLength),
    crownVolume: clamp(source.crownVolume, 0, 0.6, preset.crownVolume),
    fringeDepth: clamp(source.fringeDepth, 0.06, 0.42, preset.fringeDepth),
    partOffset: clamp(source.partOffset, -0.7, 0.7, preset.partOffset),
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

export const ACCESSORY_VARIANTS = Object.freeze({
  glasses: ["rectangular", "round"],
  earring: ["drop", "hoop"],
  headwear: ["cap", "beanie"],
  neckwear: ["tie", "scarf"],
  handheld: ["wand", "phone", "book"],
  custom: ["simple"],
});

export const CLOTHING_VARIANTS = Object.freeze({
  top: ["tee", "shirt", "sweater"],
  bottom: ["trousers", "shorts", "skirt"],
  "one-piece": ["dress", "jumpsuit"],
  dress: ["dress"],
  outerwear: ["coat", "jacket"],
  footwear: ["shoes", "boots"],
  custom: ["simple"],
});

const GARMENT_DEFAULTS = Object.freeze({
  top: {
    name: "Top",
    anchor: "torso",
    color: "#d8d2c9",
    detailColor: "#8e8981",
    geometry: { variant: "tee" },
    occlusion: { back: false, lower: false, torso: true, sleeves: true, footwear: false, front: true },
  },
  bottom: {
    name: "Bottom",
    anchor: "waist",
    color: "#aaa8a3",
    detailColor: "#77736e",
    geometry: { variant: "trousers" },
    occlusion: { back: false, lower: true, torso: false, sleeves: false, footwear: false, front: true },
  },
  "one-piece": {
    name: "One-piece",
    anchor: "torso",
    color: "#c8bcb2",
    detailColor: "#8e8981",
    geometry: { variant: "dress" },
    occlusion: { back: false, lower: true, torso: true, sleeves: true, footwear: false, front: true },
  },
  dress: {
    name: "Dress",
    anchor: "torso",
    color: "#c8bcb2",
    detailColor: "#8e8981",
    geometry: { variant: "dress" },
    occlusion: { back: false, lower: true, torso: true, sleeves: false, footwear: false, front: true },
  },
  outerwear: {
    name: "Outerwear",
    anchor: "torso",
    color: "#9e9b95",
    detailColor: "#6b5665",
    geometry: { variant: "coat" },
    occlusion: { back: true, lower: false, torso: true, sleeves: true, footwear: false, front: true },
  },
  footwear: {
    name: "Footwear",
    anchor: "feet",
    color: "#504b48",
    detailColor: "#b18a58",
    geometry: { variant: "shoes" },
    occlusion: { back: false, lower: false, torso: false, sleeves: false, footwear: true, front: true },
  },
  custom: {
    name: "Custom garment",
    anchor: "torso",
    color: "#b9b2aa",
    detailColor: "#8e8981",
    geometry: { variant: "simple" },
    occlusion: { back: false, lower: false, torso: true, sleeves: false, footwear: false, front: true },
  },
});

const garmentTypes = Object.keys(CLOTHING_VARIANTS);
const garmentAnchors = ["torso", "waist", "hips", "feet"];
const garmentOcclusionKeys = ["back", "lower", "torso", "sleeves", "footwear", "front"];

export function normalizeGarment(input = {}, index = 0) {
  const source = input && typeof input === "object" ? input : {};
  const rawType = source.type === "dress" ? "dress" : source.type;
  const type = garmentTypes.includes(rawType) ? rawType : "custom";
  const defaults = GARMENT_DEFAULTS[type];
  const variants = CLOTHING_VARIANTS[type];
  const geometry = source.geometry && typeof source.geometry === "object"
    ? structuredClone(source.geometry)
    : {};
  geometry.variant = variants.includes(geometry.variant)
    ? geometry.variant
    : defaults.geometry.variant;
  const incomingOcclusion = source.occlusion && typeof source.occlusion === "object"
    ? source.occlusion
    : {};
  return {
    id: safeId(source.id, `garment-${index + 1}`),
    type,
    name: String(source.name || defaults.name).slice(0, 80),
    anchor: garmentAnchors.includes(source.anchor) ? source.anchor : defaults.anchor,
    visible: source.visible !== false,
    layer: clamp(source.layer, -100, 100, 0),
    offsetX: clamp(source.offsetX, -1.5, 1.5, 0),
    offsetY: clamp(source.offsetY, -1.5, 1.5, 0),
    rotation: clamp(source.rotation, -90, 90, 0),
    scaleX: clamp(source.scaleX, 0.5, 2.5, 1),
    scaleY: clamp(source.scaleY, 0.5, 2.5, 1),
    color: safeColor(source.color, defaults.color),
    detailColor: safeColor(source.detailColor, defaults.detailColor),
    occlusion: Object.fromEntries(
      garmentOcclusionKeys.map((key) => [
        key,
        typeof incomingOcclusion[key] === "boolean"
          ? incomingOcclusion[key]
          : defaults.occlusion[key],
      ]),
    ),
    geometry,
  };
}

let garmentSequence = 0;
export function createGarment(type = "top", overrides = {}) {
  const key = Object.hasOwn(GARMENT_DEFAULTS, type) ? type : "custom";
  const defaults = GARMENT_DEFAULTS[key];
  return normalizeGarment({
    id: `garment-${Date.now().toString(36)}-${(++garmentSequence).toString(36)}`,
    type: key,
    ...defaults,
    ...overrides,
    occlusion: { ...defaults.occlusion, ...(overrides.occlusion || {}) },
    geometry: { ...defaults.geometry, ...(overrides.geometry || {}) },
  });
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
          geometry: {
            ...(item?.geometry && typeof item.geometry === "object"
              ? structuredClone(item.geometry)
              : {}),
            variant: ACCESSORY_VARIANTS[
              ["glasses", "earring", "headwear", "neckwear", "handheld", "custom"].includes(item?.type)
                ? item.type
                : "custom"
            ].includes(item?.geometry?.variant)
              ? item.geometry.variant
              : ACCESSORY_VARIANTS[
                  ["glasses", "earring", "headwear", "neckwear", "handheld", "custom"].includes(item?.type)
                    ? item.type
                    : "custom"
                ][0],
          },
        };
      })
    : [];
  const clothing = Array.isArray(source.clothing)
    ? source.clothing.slice(0, 48).map((item, index) => normalizeGarment(item, index))
    : [];
  return { hair: normalizeHair(source.hair), accessories, clothing };
}

let accessorySequence = 0;
export function createAccessory(type = "glasses", overrides = {}) {
  const defaults = {
    glasses: {
      name: "Glasses",
      socket: "forehead",
      x: 0,
      y: 0.43,
      geometry: { variant: "rectangular" },
    },
    earring: {
      name: "Earring",
      socket: "earRight",
      x: 0,
      y: 0.02,
      geometry: { variant: "drop" },
    },
    headwear: {
      name: "Headwear",
      socket: "headTop",
      x: 0,
      y: -0.02,
      geometry: { variant: "cap" },
    },
    neckwear: {
      name: "Neckwear",
      socket: "neck",
      x: 0,
      y: -0.02,
      geometry: { variant: "tie" },
    },
    handheld: {
      name: "Handheld prop",
      socket: "wristRight",
      x: 0.08,
      y: -0.06,
      geometry: { variant: "wand" },
    },
  };
  const base = defaults[type] || {
    name: "Custom accessory",
    socket: "headTop",
    geometry: { variant: "simple" },
  };
  return normalizePresentation({
    accessories: [
      {
        id: `accessory-${Date.now().toString(36)}-${(++accessorySequence).toString(36)}`,
        type,
        ...base,
        ...overrides,
        geometry: { ...base.geometry, ...(overrides.geometry || {}) },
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

export function deriveAttachmentSockets(poseOutput = {}) {
  const anchors = poseOutput.anchors || {};
  return Object.fromEntries(
    Object.entries(ATTACHMENT_SOCKETS).map(([key, socket]) => {
      const point = anchors[key] || socket;
      const x = Number(point.x);
      const y = Number(point.y);
      return [
        key,
        {
          ...socket,
          x: Number.isFinite(x) ? x : socket.x,
          y: Number.isFinite(y) ? y : socket.y,
        },
      ];
    }),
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
