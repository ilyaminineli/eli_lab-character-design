/**
 * Type-specific, declarative SVG primitives for accessories.
 * No user-supplied SVG is inserted here; every shape is source-controlled.
 */
const path = (d, fill = "none", stroke = "currentColor", width = 0.025) => ({
  tag: "path",
  attrs: {
    d,
    fill,
    stroke,
    "stroke-width": width,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  },
});
const ellipse = (cx, cy, rx, ry, fill = "none", stroke = "currentColor", width = 0.025) => ({
  tag: "ellipse",
  attrs: { cx, cy, rx, ry, fill, stroke, "stroke-width": width },
});
const rect = (x, y, width, height, rx, fill = "none", stroke = "currentColor", strokeWidth = 0.025) => ({
  tag: "rect",
  attrs: { x, y, width, height, rx, fill, stroke, "stroke-width": strokeWidth },
});

function glasses(variant, color, detail) {
  const frame = variant === "round"
    ? [
        ellipse(-0.22, 0, 0.145, 0.135, "none", color, 0.027),
        ellipse(0.22, 0, 0.145, 0.135, "none", color, 0.027),
      ]
    : [
        path("M-0.39-0.105 Q-0.39-0.14-0.345-0.14 H-0.115 Q-0.075-0.14-0.075-0.095 V0.055 Q-0.075 0.12-0.14 0.12 H-0.33 Q-0.39 0.12-0.39 0.055 Z", "none", color, 0.027),
        path("M0.39-0.105 Q0.39-0.14 0.345-0.14 H0.115 Q0.075-0.14 0.075-0.095 V0.055 Q0.075 0.12 0.14 0.12 H0.33 Q0.39 0.12 0.39 0.055 Z", "none", color, 0.027),
      ];
  return [
    ...frame,
    path("M-0.08-0.045 Q0-0.09 0.08-0.045", "none", detail, 0.023),
    path("M-0.39-0.055 Q-0.47-0.07-0.535-0.015 M0.39-0.055 Q0.47-0.07 0.535-0.015", "none", color, 0.022),
  ];
}

function earring(variant, color, detail) {
  if (variant === "hoop")
    return [
      path("M0-0.12 C-0.18-0.12-0.18 0.17 0 0.17 C0.18 0.17 0.18-0.12 0-0.12 Z", "none", color, 0.03),
      ellipse(0, 0.18, 0.035, 0.035, detail, color, 0.012),
    ];
  return [
    path("M0-0.12 C-0.16-0.12-0.16 0.11 0 0.11 C0.16 0.11 0.16-0.12 0-0.12 Z", "none", color, 0.025),
    path("M0 0.08 C-0.12 0.24-0.085 0.36 0 0.39 C0.085 0.36 0.12 0.24 0 0.08 Z", detail, color, 0.018),
  ];
}

function headwear(variant, color, detail) {
  if (variant === "beanie")
    return [
      path("M-0.48 0.11 C-0.43-0.18-0.27-0.34 0-0.35 C0.27-0.34 0.43-0.18 0.48 0.11 Z", color, color, 0.022),
      path("M-0.51 0.09 Q0 0.17 0.51 0.09 L0.48 0.19 Q0 0.26-0.48 0.19 Z", detail, color, 0.022),
      path("M-0.3-0.12 Q0-0.2 0.3-0.12", "none", detail, 0.018),
    ];
  return [
    path("M-0.49 0.12 C-0.4-0.15-0.25-0.31 0-0.34 C0.25-0.31 0.4-0.15 0.49 0.12 Z", color, color, 0.023),
    path("M-0.56 0.1 Q0 0.22 0.56 0.1 Q0.35 0.24 0 0.22 Q-0.35 0.24-0.56 0.1 Z", detail, color, 0.02),
    path("M-0.25-0.16 Q0-0.22 0.25-0.16", "none", detail, 0.018),
  ];
}

function neckwear(variant, color, detail) {
  if (variant === "scarf")
    return [
      path("M-0.34-0.12 Q0-0.22 0.34-0.12 L0.39 0.04 Q0 0.14-0.39 0.04 Z", color, color, 0.02),
      path("M0.16 0.025 Q0.31 0.12 0.27 0.32 L0.2 0.54 Q0.03 0.58-0.02 0.45 L0.04 0.19 Z", detail, color, 0.02),
      path("M-0.15 0.02 Q-0.32 0.12-0.27 0.3", "none", detail, 0.018),
    ];
  return [
    path("M-0.3-0.13 L-0.08-0.19 L0-0.08 L0.08-0.19 L0.3-0.13 L0.12 0.08 L0 0.0 L-0.12 0.08 Z", detail, color, 0.02),
    path("M-0.075 0.01 L0.075 0.01 L0.14 0.56 L0 0.72 L-0.14 0.56 Z", color, color, 0.02),
    path("M0 0.1 L0 0.59", "none", detail, 0.014),
  ];
}

function handheld(variant, color, detail) {
  if (variant === "phone")
    return [
      rect(-0.14, -0.32, 0.28, 0.62, 0.035, color, color, 0.025),
      rect(-0.105, -0.25, 0.21, 0.46, 0.014, "#f3f0ea", detail, 0.014),
      ellipse(0, 0.25, 0.018, 0.018, detail, detail, 0.006),
    ];
  if (variant === "book")
    return [
      path("M-0.32-0.26 Q-0.08-0.33 0-0.2 Q0.08-0.33 0.32-0.26 V0.31 Q0.08 0.22 0 0.34 Q-0.08 0.22-0.32 0.31 Z", color, color, 0.022),
      path("M0-0.2 V0.34 M-0.25-0.14 Q-0.1-0.18-0.06-0.12 M0.06-0.12 Q0.1-0.18 0.25-0.14", "none", detail, 0.016),
    ];
  return [
    path("M0-0.35 L0 0.33", "none", color, 0.035),
    path("M0-0.38 C-0.09-0.26-0.19-0.27-0.2-0.38 C-0.21-0.49-0.07-0.52 0-0.42 C0.07-0.52 0.21-0.49 0.2-0.38 C0.19-0.27 0.09-0.26 0-0.38 Z", detail, color, 0.018),
    path("M-0.08 0.33 H0.08", "none", color, 0.035),
  ];
}

export function deriveAccessoryArtwork(accessory = {}) {
  const type = ["glasses", "earring", "headwear", "neckwear", "handheld"].includes(accessory.type)
    ? accessory.type
    : "custom";
  const variants = {
    glasses: ["rectangular", "round"],
    earring: ["drop", "hoop"],
    headwear: ["cap", "beanie"],
    neckwear: ["tie", "scarf"],
    handheld: ["wand", "phone", "book"],
    custom: ["simple"],
  };
  const variant = variants[type].includes(accessory.geometry?.variant)
    ? accessory.geometry.variant
    : variants[type][0];
  const color = /^#[0-9a-f]{6}$/i.test(String(accessory.color || ""))
    ? accessory.color
    : "#34313a";
  const detail = /^#[0-9a-f]{6}$/i.test(String(accessory.detailColor || ""))
    ? accessory.detailColor
    : "#b18a58";
  let shapes = [];
  if (type === "glasses") shapes = glasses(variant, color, detail);
  else if (type === "earring") shapes = earring(variant, color, detail);
  else if (type === "headwear") shapes = headwear(variant, color, detail);
  else if (type === "neckwear") shapes = neckwear(variant, color, detail);
  else if (type === "handheld") shapes = handheld(variant, color, detail);
  else shapes = [ellipse(0, 0, 0.12, 0.12, color, detail, 0.02)];
  return { type, variant, shapes };
}
