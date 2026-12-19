import {
  DEFAULT,
  clone,
  normalize,
  deriveFace,
  EYE_PRESETS,
  EYE_PALETTES,
  MOUTH_SHAPES,
  MOUTH_PHONEMES,
  MOUTH_EXPRESSIONS,
  MOUTH_DEFAULT_CONTROLS,
  findMouthPose,
  makeMouthShape,
  HEAD_JAW_STYLES,
  HEAD_WIDTH_VARIANTS,
  HEAD_SCALE_PRESETS,
  HEAD_VIEWS,
  HEAD_SHAPE_DEFAULTS,
  HEAD_SHAPE_FIELDS,
  FACE_LAYOUT_DEFAULTS,
  FACE_LAYOUT_FIELDS,
  BROW_STYLES,
  BROW_DEFAULTS,
  EYE_PRESENTATION_STYLES,
  VIEW_DEFAULTS,
  VIEW_FIELDS,
} from "./geometry.js";
import { BODY_DEFAULTS, BODY_FIELDS, deriveBody } from "./body-geometry.js";
import { HEAD_PLAYGROUND_CONTROLS, HEAD_PLAYGROUND_VIEWS, HEAD_PLAYGROUND_ROLL_PIVOT_Y, readHeadPlaygroundGeometry, applyHeadPlaygroundGeometry } from "./head-playground.js";
import { createPosePreset, derivePose } from "./pose-geometry.js";
import { ATTACHMENT_SOCKETS, deriveAttachmentSockets, ACCESSORY_VARIANTS, CLOTHING_VARIANTS, createAccessory, createGarment, normalizePresentation, normalizeHair, createHairPreset } from "./presentation.js";
import { POSE_SEQUENCES, createPoseSequenceFrame } from "./pose-sequences.js";
import {
  renderFace,
  renderFaceElement,
  renderCharacter,
  renderStandaloneEye,
  renderStandaloneMouth,
  renderStandaloneHead,
  renderAccessoryElement,
  renderClothingElement,
} from "./renderer.js";
import { initModelViewer } from "./model-viewer.js";
import { initReferencePlates } from "./reference-plates.js";
import {
  jsonExport,
  svgExport,
  pngExport,
  packageExport,
  elementSvgExport,
  eyeSvgExport,
  mouthSvgExport,
  mouthComponentSvgExport,
  characterSvgExport,
  hairSvgExport,
  accessorySvgExport,
  garmentSvgExport,
} from "./export.js";

let faceDefinition = clone();
const $ = (id) => document.getElementById(id);
const libraryKey = "eliLab.faceElements.library.v1";
const sessionKey = "eliLab.faceElements.current.v1";
let activeView = "construct";
let modelViewer = null;
let referencePlates = null;
let activePoseSequence = "reachReturn";
let activePoseSequenceIndex = 0;
let selectedRigSocket = "headTop";
let selectedAccessoryId = null;
let selectedGarmentId = null;
const poseReviewStoragePrefix = "eliLab.poseReview.m1.7.1.v1.";

let eyeTrackEnabled = false;
let eyeAutoEnabled = false;
let eyePointer = null;
let blinkAmount = 0;
let blinkFrame = 0;
let blinkTimer = null;
let reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
let headPlaygroundGuides = true;
let headPlaygroundPlanes = false;
let headPlaygroundReferenceVisible = false;
let headPlaygroundPlaying = false;
let headPlaygroundMotionFrame = 0;
let headPlaygroundMotionStart = 0;
let headPlaygroundLastFrame = -1;
let headPlaygroundMotionBase = null;

let mouthPlaying = false;
let mouthPlayTimer = null;
let mouthMorphFrame = 0;
let mouthDisplayShape = null;

function freshFace() {
  const next = clone(DEFAULT);
  next.id = "eli-face-" + Date.now().toString(36);
  next.createdAt = new Date().toISOString();
  next.updatedAt = next.createdAt;
  return next;
}

function persist() {
  faceDefinition.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(sessionKey, JSON.stringify(faceDefinition));
    const status = $("status");
    if (status) status.textContent = "SAVED LOCALLY";
  } catch {
    const status = $("status");
    if (status) status.textContent = "LOCAL STORAGE UNAVAILABLE";
  }
}

function setText(id, value) {
  const node = $(id);
  if (node) node.textContent = value;
}

function setPath(path, value) {
  let target = faceDefinition;
  const keys = path.split(".");
  for (const key of keys.slice(0, -1)) target = target[key];
  target[keys[keys.length - 1]] = value;
}

function readLibrary() {
  try {
    return JSON.parse(localStorage.getItem(libraryKey) || "[]");
  } catch {
    return [];
  }
}

function saveLibrary() {
  const list = readLibrary();
  const index = list.findIndex((item) => item.id === faceDefinition.id);
  if (index < 0) list.unshift(clone(faceDefinition));
  else list[index] = clone(faceDefinition);
  localStorage.setItem(libraryKey, JSON.stringify(list));
  $("status").textContent = "SAVED TO LIBRARY";
  showLibrary();
}

function showLibrary() {
  const host = $("library");
  host.replaceChildren();
  const list = readLibrary();
  if (!list.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent =
      "NO SAVED CHARACTERS YET / SAVE A CHARACTER FROM THE CONSTRUCTOR.";
    host.append(empty);
    return;
  }
  for (const item of list) {
    const card = document.createElement("article");
    card.className = "card";
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    thumb.append(renderFace(normalize(item), { guide: true }));
    const title = document.createElement("h3");
    title.textContent = item.name || "Untitled face";
    const date = document.createElement("p");
    date.textContent =
      "UPDATED " +
      new Date(item.updatedAt || item.createdAt).toLocaleDateString();
    const open = document.createElement("button");
    open.textContent = "OPEN";
    open.onclick = () => {
      stopMouthLoop();
      cancelMouthMorph();
      stopEyeActivities();
      faceDefinition = normalize(item);
      mouthDisplayShape = currentMouthTarget();
      syncControls();
      render();
      activate("construct");
    };
    const remove = document.createElement("button");
    remove.textContent = "DELETE";
    remove.onclick = () => {
      localStorage.setItem(
        libraryKey,
        JSON.stringify(readLibrary().filter((entry) => entry.id !== item.id)),
      );
      showLibrary();
    };
    card.append(thumb, title, date, open, remove);
    host.append(card);
  }
}

function syncControls() {
  const values = {
    name: faceDefinition.name,
    "head-width-construct": faceDefinition.face.head.width,
    "head-jaw": faceDefinition.face.head.jawStyle,
    "eye-width": faceDefinition.face.eyes.width,
    "eye-height": faceDefinition.face.eyes.height,
    "eye-spacing": faceDefinition.face.eyes.spacing,
    "eye-lid-weight": faceDefinition.face.eyes.lidWeight,
    "eye-tilt": faceDefinition.face.eyes.tilt,
    "eye-presentation": faceDefinition.face.eyes.presentation,
    "brow-style": faceDefinition.face.brows.style,
    "brow-width": faceDefinition.face.brows.width,
    "brow-thickness": faceDefinition.face.brows.thickness,
    "brow-curve": faceDefinition.face.brows.curve,
    "brow-angle": faceDefinition.face.brows.angle,
    "brow-offset": faceDefinition.face.brows.offsetY,
    "brow-opacity": faceDefinition.face.brows.opacity,
    "nose-style": faceDefinition.face.nose.style,
    "nose-scale": faceDefinition.face.nose.scale,
    "nose-offset": faceDefinition.face.nose.offsetX,
    "mouth-phoneme": faceDefinition.face.mouth.phoneme,
    "mouth-offset": faceDefinition.face.mouth.offsetY,
  };
  for (const [id, value] of Object.entries(values)) {
    const input = $(id);
    if (input) input.value = value;
  }
  const headWidth = $("head-width-construct");
  const headWidthOut = $("head-width-construct-out");
  if (headWidth && headWidthOut)
    headWidthOut.textContent = Number(headWidth.value).toFixed(2) + " u";
  for (const id of [
    "eye-width",
    "eye-height",
    "eye-spacing",
    "eye-lid-weight",
    "eye-tilt",
    "brow-width",
    "brow-thickness",
    "brow-curve",
    "brow-angle",
    "brow-offset",
    "brow-opacity",
    "nose-scale",
    "nose-offset",
    "mouth-offset",
  ]) {
    const input = $(id);
    const output = $(id + "-out");
    if (input && output) output.textContent = Number(input.value).toFixed(2);
  }
}

function eyePreviewOptions() {
  const eye = faceDefinition.face.eyes;
  return {
    opening: eye.opening * (1 - blinkAmount),
    x: eyePointer ? eyePointer.x : eye.gazeX,
    y: eyePointer ? eyePointer.y : eye.gazeY,
  };
}

function currentMouthTarget() {
  const mouth = faceDefinition.face.mouth;
  if (Array.isArray(mouth.customShape) && mouth.customShape.length === 8)
    return mouth.customShape.slice();
  return makeMouthShape(
    findMouthPose(mouth),
    mouth.editor || MOUTH_DEFAULT_CONTROLS,
  );
}

function renderElementThumbnail(element) {
  const options = {
    eyeOpening: faceDefinition.face.eyes.opening * (1 - blinkAmount),
    eyeX: eyePointer ? eyePointer.x : faceDefinition.face.eyes.gazeX,
    eyeY: eyePointer ? eyePointer.y : faceDefinition.face.eyes.gazeY,
    mouthShape: mouthDisplayShape || currentMouthTarget(),
  };
  const svg = renderFaceElement(faceDefinition, element, options);
  const zoom = {
    brows: "-0.66 0.54 1.32 0.34",
    eyes: "-0.66 0.48 1.32 0.56",
    nose: "-0.34 0.66 0.68 0.72",
    mouth: "-0.52 0.91 1.04 0.66",
  };
  svg.setAttribute("viewBox", zoom[element]);
  return svg;
}

function currentFaceRenderState(guide = false) {
  const eye = eyePreviewOptions();
  const reference = referencePlates?.getFacePreview?.() || null;
  const definition = reference ? clone(faceDefinition) : faceDefinition;
  if (reference && definition.face) {
    definition.face.view = {
      ...definition.face.view,
      yaw: reference.yaw,
      pitch: 0,
      roll: 0,
    };
  }
  const options = {
    guide,
    eyeOpening: eye.opening,
    eyeX: eye.x,
    eyeY: eye.y,
    mouthShape: mouthDisplayShape || currentMouthTarget(),
    ...(reference
      ? {
          headTrace: reference.trace,
          faceCalibration: reference.calibration,
        }
      : {}),
  };
  return { definition, options, reference };
}

function renderLiveFaceContext(id) {
  const host = $(id);
  if (!host) return;
  const state = currentFaceRenderState(false);
  host.replaceChildren(renderFace(state.definition, state.options));
}

function currentFaceExportState() {
  const reference = referencePlates?.getFacePreview?.() || null;
  if (!reference) {
    return {
      definition: faceDefinition,
      renderOptions: {},
      reference: null,
    };
  }
  const definition = clone(faceDefinition);
  definition.face.view = {
    ...definition.face.view,
    yaw: reference.yaw,
    pitch: 0,
    roll: 0,
  };
  return {
    definition,
    renderOptions: {
      headTrace: reference.trace,
      faceCalibration: reference.calibration,
    },
    reference,
  };
}



function renderFaceStage() {
  const state = currentFaceRenderState(
    $("guide-toggle") ? $("guide-toggle").checked : true,
  );
  $("face-preview").replaceChildren(renderFace(state.definition, state.options));
  setText(
    "face-preview-source-label",
    state.reference
      ? state.reference.label + " / VECTOR HEAD / LIVE FACIAL ELEMENTS"
      : "FRONT / PROCEDURAL HEAD / LIVE FACIAL ELEMENTS",
  );
  for (const element of ["brows", "eyes", "nose", "mouth"]) {
    const host = $("element-" + element);
    if (host) host.replaceChildren(renderElementThumbnail(element));
  }

  const metrics = deriveFace(state.definition.face, {
    eyeOpening: state.options.eyeOpening,
    eyeX: state.options.eyeX,
    eyeY: state.options.eyeY,
  });
  const eyeName = eyeStateName(faceDefinition.face.eyes);
  setText(
    "brow-summary",
    faceDefinition.face.brows.style.toUpperCase() +
      " / " +
      Number(faceDefinition.face.brows.opacity).toFixed(2) +
      " WEIGHT",
  );
  setText(
    "eye-summary",
    eyeName.toUpperCase() +
      " / " +
      faceDefinition.face.eyes.irisColor.toUpperCase(),
  );
  setText(
    "nose-summary",
    faceDefinition.face.nose.style.toUpperCase() +
      " / " +
      Number(faceDefinition.face.nose.scale).toFixed(2) +
      " SCALE",
  );
  setText("mouth-summary", currentMouthLabel().toUpperCase());

  const pass =
    metrics.validation.eyesSymmetric &&
    metrics.validation.featuresInsideGuide &&
    metrics.validation.mouthInsideGuide &&
    metrics.validation.layoutOrderValid &&
    metrics.validation.faceFitsHead;
  const status = $("eye-validation");
  if (status) {
    status.textContent = pass ? "PASS" : "CHECK";
    status.classList.toggle("pass", pass);
  }
}

function render(options = {}) {
  const persistState = options.persistState !== false;
  const labs = options.labs !== false;
  renderFaceStage();
  if (activeView === "eye") renderLiveFaceContext("eye-face-context-preview");
  if (activeView === "mouth") renderLiveFaceContext("mouth-face-context-preview");
  if (labs && activeView === "head") renderHeadLab();
  if (labs && activeView === "head-playground") renderHeadPlayground();
  if (labs && activeView === "layout") renderLayoutLab();
  if (labs && activeView === "eye") renderEyeLab();
  if (labs && activeView === "mouth") renderMouthLab();
  if (labs && activeView === "review") renderReviewLab();
  if (labs && activeView === "body") renderBodyLab();
  if (labs && activeView === "hair") renderHairLab();
  if (labs && activeView === "accessories") renderAccessoryLab();
  if (labs && activeView === "clothing") renderClothingLab();
  if (labs && activeView === "pose") renderPoseLab();
  if (labs && activeView === "sequence") renderPoseSequenceReview();
  if (persistState) persist();
}

function renderLayoutLab() {
  const preview = $("face-layout-preview");
  if (preview)
    preview.replaceChildren(renderFace(faceDefinition, { guide: true }));

  const metrics = deriveFace(faceDefinition.face);
  const values = {
    "layout-brow-offset": faceDefinition.face.layout.browOffset,
    "layout-eye-line": faceDefinition.face.layout.eyeLine,
    "layout-eye-span": faceDefinition.face.layout.eyeSpan,
    "layout-eye-to-nose": faceDefinition.face.layout.eyeToNose,
    "layout-nose-to-mouth": faceDefinition.face.layout.noseToMouth,
  };
  for (const [id, value] of Object.entries(values)) {
    const input = $(id);
    if (input) input.value = value;
    setText(id + "-out", Number(value).toFixed(2) + " u");
  }
  setText("layout-brow-value", metrics.layout.browLine.toFixed(2) + " u");
  setText("layout-eye-value", metrics.layout.eyeLine.toFixed(2) + " u");
  setText("layout-nose-value", metrics.layout.noseLine.toFixed(2) + " u");
  setText("layout-mouth-value", metrics.layout.mouthLine.toFixed(2) + " u");
  setText(
    "layout-eye-gap-value",
    (metrics.layout.eyeSpan - metrics.eyes.width).toFixed(2) + " u",
  );
  const status = $("layout-validation");
  if (status) {
    status.textContent =
      metrics.validation.layoutOrderValid && metrics.validation.faceFitsHead
        ? "PASS"
        : "CHECK";
    status.classList.toggle("pass", status.textContent === "PASS");
  }
}


function currentHeadPlaygroundGeometry() {
  return readHeadPlaygroundGeometry(faceDefinition);
}

function renderHeadPlayground() {
  const preview = $("head-playground-preview");
  if (preview) {
    preview.replaceChildren(
      renderFace(faceDefinition, {
        guide: false,
        headPlaygroundGuides,
        headPlaygroundNose: true,
        headPlaygroundTilt: true,
        rollPivotY: HEAD_PLAYGROUND_ROLL_PIVOT_Y,
        planes: headPlaygroundPlanes,
      }),
    );
  }

  const geometry = currentHeadPlaygroundGeometry();
  const sizeReadout = $("head-playground-size-readout");
  if (sizeReadout) {
    sizeReadout.textContent =
      faceDefinition.face.head.width.toFixed(2) +
      " × " +
      faceDefinition.face.head.height.toFixed(2) +
      " u";
  }
  const selectedPresetIndex = HEAD_SCALE_PRESETS.findIndex((preset) =>
    geometry.width === Math.round((preset.width / 1.1) * 100) &&
    geometry.height === Math.round((preset.height / 1.5) * 100) &&
    geometry.jaw === preset.jaw
  );
  setText(
    "head-playground-preset-index",
    String(selectedPresetIndex >= 0 ? selectedPresetIndex + 1 : 0).padStart(2, "0"),
  );
  setText(
    "head-playground-preset-label",
    selectedPresetIndex >= 0 ? HEAD_SCALE_PRESETS[selectedPresetIndex].label : "Custom",
  );
  const currentView = $("head-playground-current-view");
  if (currentView) {
    const turn = Number(faceDefinition.face.view.yaw || 0);
    currentView.textContent =
      Math.abs(turn) < 4
        ? "Front view"
        : Math.abs(turn) >= 35
          ? "Three-quarter " + (turn < 0 ? "left" : "right")
          : "Turn " + (turn < 0 ? "left" : "right");
  }

  const guideButton = $("head-playground-guides");
  const stageGrid = document.querySelector(".head-playground-stage-grid");
  const planeButton = $("head-playground-planes");
  const planeLegend = $("head-playground-plane-legend");
  const motionButton = $("head-playground-motion");
  if (guideButton) {
    guideButton.setAttribute("aria-pressed", String(headPlaygroundGuides));
    guideButton.classList.toggle("active", headPlaygroundGuides);
  }
  if (stageGrid) stageGrid.hidden = !headPlaygroundGuides;
  if (planeButton) {
    planeButton.setAttribute("aria-pressed", String(headPlaygroundPlanes));
    planeButton.classList.toggle("active", headPlaygroundPlanes);
  }
  if (planeLegend) planeLegend.hidden = !headPlaygroundPlanes;
  if (motionButton) {
    motionButton.textContent = headPlaygroundPlaying ? "STOP MOTION" : "PLAY MOTION";
    motionButton.setAttribute("aria-pressed", String(headPlaygroundPlaying));
    motionButton.disabled = reducedMotion;
    motionButton.title = reducedMotion ? "Motion disabled by system preference" : "";
  }

  const viewHost = $("head-playground-views");
  if (viewHost && viewHost.dataset.initialized !== "true") {
    for (const preset of HEAD_PLAYGROUND_VIEWS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "head-playground-view";
      button.dataset.headPlaygroundView = preset.id;
      button.textContent = preset.label.toUpperCase();
      button.onclick = () => {
        if (headPlaygroundPlaying) stopHeadPlaygroundMotion();
        applyHeadPlaygroundGeometry(faceDefinition, {
          ...currentHeadPlaygroundGeometry(),
          turn: preset.turn,
        });
        render();
      };
      viewHost.append(button);
    }
    viewHost.dataset.initialized = "true";
  }
  if (viewHost) {
    viewHost.querySelectorAll("[data-head-playground-view]").forEach((button) => {
      const preset = HEAD_PLAYGROUND_VIEWS.find(
        (item) => item.id === button.dataset.headPlaygroundView,
      );
      const selected =
        preset &&
        Math.abs(Number(faceDefinition.face.view.yaw || 0) - preset.turn) < 0.5 &&
        Math.abs(Number(faceDefinition.face.view.roll || 0)) < 0.5;
      button.classList.toggle("active", Boolean(selected));
      button.setAttribute("aria-pressed", String(Boolean(selected)));
    });
  }

  const controlsHost = $("head-playground-controls");
  if (controlsHost && controlsHost.dataset.initialized !== "true") {
    for (const field of HEAD_PLAYGROUND_CONTROLS) {
      const label = document.createElement("label");
      label.className = "head-playground-range";
      const heading = document.createElement("span");
      heading.className = "head-playground-range-heading";
      const name = document.createElement("b");
      name.textContent = field.label;
      const output = document.createElement("output");
      output.id = "head-playground-" + field.key + "-value";
      heading.append(name, output);
      const input = document.createElement("input");
      input.type = "range";
      input.min = field.min;
      input.max = field.max;
      input.step = 1;
      input.dataset.headPlaygroundControl = field.key;
      input.setAttribute("aria-label", field.label);
      input.oninput = () => {
        const next = currentHeadPlaygroundGeometry();
        next[field.key] = Number(input.value);
        applyHeadPlaygroundGeometry(faceDefinition, next);
        render();
      };
      label.append(heading, input);
      controlsHost.append(label);
    }
    controlsHost.dataset.initialized = "true";
  }
  if (controlsHost) {
    for (const field of HEAD_PLAYGROUND_CONTROLS) {
      const input = controlsHost.querySelector(
        '[data-head-playground-control="' + field.key + '"]',
      );
      const value = geometry[field.key];
      if (input && document.activeElement !== input) input.value = value;
      setText(
        "head-playground-" + field.key + "-value",
        value + field.unit,
      );
    }
  }

  const variantsHost = $("head-playground-presets");
  const variantKey = JSON.stringify({ width: geometry.width, height: geometry.height, jaw: geometry.jaw });
  if (variantsHost && variantsHost.dataset.rendered !== variantKey) {
    variantsHost.replaceChildren();
    const selectedPreset = HEAD_SCALE_PRESETS.find((preset) => {
      const jawWidth = 0.6 + ((preset.jaw - 10) / 80) * 0.3;
      return (
        Math.abs(preset.width - faceDefinition.face.head.width) < 0.006 &&
        Math.abs(preset.height - faceDefinition.face.head.height) < 0.006 &&
        Math.abs(jawWidth - faceDefinition.face.head.geometry.jawWidth) < 0.006
      );
    });
    HEAD_SCALE_PRESETS.forEach((preset, index) => {
      const cardFace = clone(faceDefinition);
      applyHeadPlaygroundGeometry(cardFace, {
        width: (preset.width / 1.1) * 100,
        height: (preset.height / 1.5) * 100,
        jaw: preset.jaw,
        turn: 0,
        tilt: 0,
      });
      const button = document.createElement("button");
      button.type = "button";
      button.className =
        "head-playground-variant" +
        (selectedPreset === preset ? " active" : "");
      button.setAttribute("aria-pressed", String(selectedPreset === preset));
      const number = document.createElement("small");
      number.className = "head-playground-variant-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const thumbnail = document.createElement("span");
      thumbnail.className = "head-playground-variant-preview";
      thumbnail.append(renderStandaloneHead(cardFace, { headPlaygroundGuides: true }));
      const copy = document.createElement("span");
      copy.className = "head-playground-variant-copy";
      const title = document.createElement("b");
      title.textContent = preset.label;
      const note = document.createElement("small");
      note.textContent = preset.note;
      copy.append(title, note);
      button.append(number, thumbnail, copy);
      button.onclick = () => {
        if (headPlaygroundPlaying) stopHeadPlaygroundMotion();
        applyHeadPlaygroundGeometry(faceDefinition, {
          ...currentHeadPlaygroundGeometry(),
          width: (preset.width / 1.1) * 100,
          height: (preset.height / 1.5) * 100,
          jaw: preset.jaw,
        });
        render();
      };
      variantsHost.append(button);
    });
    variantsHost.dataset.rendered = variantKey;
  }

  const reference = $("head-playground-reference");
  const referenceToggle = $("head-playground-reference-toggle");
  if (reference && referenceToggle) {
    reference.hidden = !headPlaygroundReferenceVisible;
    referenceToggle.setAttribute(
      "aria-expanded",
      String(headPlaygroundReferenceVisible),
    );
  }
}

function stopHeadPlaygroundMotion() {
  if (headPlaygroundMotionFrame) {
    cancelAnimationFrame(headPlaygroundMotionFrame);
    headPlaygroundMotionFrame = 0;
  }
  headPlaygroundPlaying = false;
  if (headPlaygroundMotionBase) {
    faceDefinition.face.view.yaw = headPlaygroundMotionBase.turn;
    faceDefinition.face.view.roll = headPlaygroundMotionBase.tilt;
    // Blinking is a render-time motion channel in Figma HeadRig. Never leave
    // a transient blink value stored in the persistent character definition.
    faceDefinition.face.eyes.opening = headPlaygroundMotionBase.opening;
  }
  headPlaygroundMotionBase = null;
  if (activeView === "head-playground") render({ persistState: false });
}

function startHeadPlaygroundMotion() {
  if (reducedMotion || headPlaygroundPlaying) return;
  const current = currentHeadPlaygroundGeometry();
  headPlaygroundMotionBase = {
    turn: current.turn,
    tilt: current.tilt,
    opening: Number(faceDefinition.face.eyes.opening ?? 72),
  };
  headPlaygroundPlaying = true;
  headPlaygroundMotionStart = performance.now();
  headPlaygroundLastFrame = -1;

  const tick = (now) => {
    if (!headPlaygroundPlaying || !headPlaygroundMotionBase) return;
    const elapsed = (now - headPlaygroundMotionStart) / 1000;
    const frame = Math.floor(elapsed * 24);
    if (frame !== headPlaygroundLastFrame) {
      headPlaygroundLastFrame = frame;
      const base = headPlaygroundMotionBase;
      const wave = Math.sin(elapsed * 1.5);
      const amplitude = Math.max(0, Math.min(38, 55 - Math.abs(base.turn)));
      const blink = Math.max(
        0,
        1 - Math.abs((elapsed % 3.8) - 2) / 0.105,
      );
      applyHeadPlaygroundGeometry(faceDefinition, {
        ...currentHeadPlaygroundGeometry(),
        turn: base.turn + amplitude * wave,
        tilt: Math.max(-15, Math.min(15, base.tilt + 4 * wave)),
      });
      faceDefinition.face.eyes.opening = base.opening * (1 - blink);
      render({ persistState: false });
    }
    headPlaygroundMotionFrame = requestAnimationFrame(tick);
  };
  headPlaygroundMotionFrame = requestAnimationFrame(tick);
  renderHeadPlayground();
}

function renderHeadLab() {
  const head = faceDefinition.face.head;
  const preview = $("head-lab-preview");
  if (preview)
    preview.replaceChildren(renderFace(faceDefinition, { guide: true }));

  const widthInput = $("head-width");
  if (widthInput) widthInput.value = head.width;
  setText("head-width-out", Number(head.width).toFixed(2) + " u");
  setText("head-height-value", Number(head.height).toFixed(2) + " u");
  setText("head-width-value", Number(head.width).toFixed(2) + " u");
  setText(
    "head-jaw-value",
    HEAD_JAW_STYLES[head.jawStyle]?.label || "CUSTOM / MANUAL",
  );
  const jawSelect = $("head-jaw");
  if (jawSelect) jawSelect.value = head.jawStyle;

  const ratioHost = $("head-width-presets");
  if (ratioHost) {
    ratioHost.replaceChildren();
    for (const variant of HEAD_WIDTH_VARIANTS) {
      const button = document.createElement("button");
      button.type = "button";
      const selected = Math.abs(variant.width - head.width) < 0.005;
      button.className = selected ? "active" : "";
      button.setAttribute("aria-pressed", String(selected));
      const label = document.createElement("b");
      label.textContent = variant.label.toUpperCase();
      const value = document.createElement("small");
      value.textContent = variant.width.toFixed(2) + " u";
      button.append(label, value);
      button.onclick = () => {
        faceDefinition.face.head.width = variant.width;
        render();
      };
      ratioHost.append(button);
    }
  }

  const scaleHost = $("head-scale-presets");
  if (scaleHost) {
    scaleHost.replaceChildren();
    for (const preset of HEAD_SCALE_PRESETS) {
      const button = document.createElement("button");
      button.type = "button";
      const presetJawWidth = 0.6 + ((preset.jaw - 10) / 80) * 0.3;
      const selected =
        Math.abs(Number(head.width) - preset.width) < 0.005 &&
        Math.abs(Number(head.height) - preset.height) < 0.005 &&
        Math.abs(Number(head.geometry.jawWidth) - presetJawWidth) < 0.005;
      button.className = selected ? "active" : "";
      button.setAttribute("aria-pressed", String(selected));
      const label = document.createElement("b");
      label.textContent = preset.label.toUpperCase();
      const value = document.createElement("small");
      value.textContent =
        preset.width.toFixed(2) + " × " + preset.height.toFixed(2) + " u";
      button.append(label, value);
      button.onclick = () => {
        faceDefinition.face.head.width = preset.width;
        faceDefinition.face.head.height = preset.height;
        faceDefinition.face.head.geometry.jawWidth = presetJawWidth;
        faceDefinition.face.head.jawStyle = "custom";
        render();
      };
      scaleHost.append(button);
    }
  }

  const shapeHost = $("head-shape-controls");
  if (shapeHost && shapeHost.dataset.initialized !== "true") {
    for (const group of HEAD_SHAPE_FIELDS) {
      const section = document.createElement("section");
      section.className = "head-shape-group";
      const heading = document.createElement("h3");
      heading.textContent = group.group;
      section.append(heading);
      for (const field of group.fields) {
        const label = document.createElement("label");
        label.className = "range";
        label.textContent = field.label;
        const output = document.createElement("output");
        output.id = "head-shape-" + field.key + "-out";
        const input = document.createElement("input");
        input.type = "range";
        input.id = "head-shape-" + field.key;
        input.min = field.min;
        input.max = field.max;
        input.step = field.step;
        input.dataset.headShapeField = field.key;
        label.append(output, input);
        section.append(label);
        input.oninput = () => {
          faceDefinition.face.head.geometry[field.key] = Number(input.value);
          faceDefinition.face.head.jawStyle = "custom";
          render();
        };
      }
      shapeHost.append(section);
    }
    shapeHost.dataset.initialized = "true";
  }
  for (const group of HEAD_SHAPE_FIELDS) {
    for (const field of group.fields) {
      const input = $("head-shape-" + field.key);
      if (input) input.value = faceDefinition.face.head.geometry[field.key];
      setText(
        "head-shape-" + field.key + "-out",
        Number(faceDefinition.face.head.geometry[field.key]).toFixed(2),
      );
    }
  }

  const viewHost = $("head-view-controls");
  if (viewHost && viewHost.dataset.initialized !== "true") {
    const section = document.createElement("section");
    section.className = "head-view-group";
    const heading = document.createElement("h3");
    heading.textContent = "HEAD ORIENTATION / VIEW TRANSFORM";
    section.append(heading);
    const presetHost = document.createElement("div");
    presetHost.className = "head-view-presets";
    const viewPresets = HEAD_VIEWS.map((view) => ({
      id: view.id,
      label: view.label.toUpperCase(),
      yaw: view.yaw,
    }));
    for (const preset of viewPresets) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = preset.label;
      button.dataset.headViewPreset = preset.id;
      button.onclick = () => {
        faceDefinition.face.view = { ...VIEW_DEFAULTS, yaw: preset.yaw };
        render();
      };
      presetHost.append(button);
    }
    section.append(presetHost);
    for (const field of VIEW_FIELDS) {
      const label = document.createElement("label");
      label.className = "range";
      label.textContent = field.label;
      const output = document.createElement("output");
      output.id = "head-view-" + field.key + "-out";
      const input = document.createElement("input");
      input.type = "range";
      input.id = "head-view-" + field.key;
      input.min = field.min;
      input.max = field.max;
      input.step = field.step;
      input.dataset.headViewField = field.key;
      label.append(output, input);
      section.append(label);
      input.oninput = () => {
        faceDefinition.face.view[field.key] = Number(input.value);
        render();
      };
    }
    const resetView = document.createElement("button");
    resetView.type = "button";
    resetView.className = "quiet";
    resetView.textContent = "RESET VIEW";
    resetView.onclick = () => {
      faceDefinition.face.view = { ...VIEW_DEFAULTS };
      render();
    };
    section.append(resetView);
    viewHost.append(section);
    viewHost.dataset.initialized = "true";
  }
  for (const field of VIEW_FIELDS) {
    const input = $("head-view-" + field.key);
    const value = Number(
      faceDefinition.face.view[field.key] ?? VIEW_DEFAULTS[field.key],
    );
    if (input) input.value = value;
    setText("head-view-" + field.key + "-out", value.toFixed(0) + "°");
  }
  const presetYaw = Object.fromEntries(
    HEAD_VIEWS.map((view) => [view.id, view.yaw]),
  );
  const selectedPreset =
    faceDefinition.face.view.pitch === 0 && faceDefinition.face.view.roll === 0
      ? Object.entries(presetYaw).find(
          ([, yaw]) => faceDefinition.face.view.yaw === yaw,
        )?.[0]
      : null;
  viewHost.querySelectorAll("[data-head-view-preset]").forEach((button) => {
    const selected = button.dataset.headViewPreset === selectedPreset;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  const jawHost = $("head-jaw-presets");
  if (!jawHost) return;
  jawHost.replaceChildren();
  for (const [id, style] of Object.entries(HEAD_JAW_STYLES)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "head-jaw-option" + (head.jawStyle === id ? " selected" : "");
    button.setAttribute("aria-pressed", String(head.jawStyle === id));
    const art = document.createElement("span");
    art.className = "head-jaw-art";
    const temp = clone(faceDefinition);
    temp.face.head.jawStyle = id;
    temp.face.head.geometry = {
      ...HEAD_SHAPE_DEFAULTS,
      ...HEAD_JAW_STYLES[id].geometry,
    };
    art.append(renderStandaloneHead(temp));
    const label = document.createElement("b");
    label.textContent = style.label;
    const detail = document.createElement("small");
    detail.textContent = style.description;
    button.append(art, label, detail);
    button.onclick = () => {
      faceDefinition.face.head.jawStyle = id;
      faceDefinition.face.head.geometry = {
        ...faceDefinition.face.head.geometry,
        ...HEAD_JAW_STYLES[id].geometry,
      };
      render();
    };
    jawHost.append(button);
  }
}

function eyeStateName(eye) {
  const preset = EYE_PRESETS.find((item) => item.id === eye.expression);
  if (!preset) return "Custom";
  const matches = ["opening", "x", "y", "pupil", "tilt", "curve"].every(
    (key) => {
      const field =
        key === "x"
          ? "gazeX"
          : key === "y"
            ? "gazeY"
            : key === "pupil"
              ? "pupilSize"
              : key;
      return Number(eye[field]) === Number(preset[key]);
    },
  );
  return matches ? preset.name : "Custom";
}

function renderEyePreviewOnly() {
  const eye = $("eye-lab-preview");
  if (eye)
    eye.replaceChildren(
      renderStandaloneEye(faceDefinition, eyePreviewOptions()),
    );
}

function renderEyeLab() {
  const eye = faceDefinition.face.eyes;
  renderEyePreviewOnly();

  const values = {
    "eye-open": eye.opening,
    "eye-gaze-x": eye.gazeX,
    "eye-pupil-size": eye.pupilSize,
  };
  for (const [id, value] of Object.entries(values)) {
    const input = $(id);
    if (input) input.value = value;
    const output = $(id + "-out");
    if (output)
      output.textContent =
        String(value) +
        (id === "eye-open" || id === "eye-pupil-size" ? "%" : "");
  }

  setText("eye-state-label", eyeStateName(eye));
  setText(
    "eye-auto-label",
    reducedMotion ? "Auto blink (reduced motion)" : "Auto blink",
  );
  const follow = $("eye-track");
  if (follow) {
    follow.setAttribute("aria-pressed", String(eyeTrackEnabled));
    follow.classList.toggle("active", eyeTrackEnabled);
  }
  const auto = $("eye-auto-blink");
  if (auto) {
    auto.setAttribute("aria-checked", String(eyeAutoEnabled && !reducedMotion));
    auto.disabled = reducedMotion;
    auto.classList.toggle("active", eyeAutoEnabled && !reducedMotion);
  }
  const blink = $("eye-blink");
  if (blink) blink.disabled = eye.opening === 0;

  const paletteLabel =
    EYE_PALETTES.find((item) => item.color === eye.irisColor)?.name ||
    "Graphite";
  setText("eye-palette-label", paletteLabel);
  for (const palette of EYE_PALETTES) {
    const button = document.querySelector(
      '[data-iris-color="' + palette.color + '"]',
    );
    if (button)
      button.classList.toggle("selected", eye.irisColor === palette.color);
  }

  const host = $("eye-presets");
  if (!host) return;
  host.replaceChildren();
  for (const preset of EYE_PRESETS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "eye-preset" + (eye.expression === preset.id ? " selected" : "");
    button.setAttribute("aria-pressed", String(eye.expression === preset.id));
    const art = document.createElement("span");
    art.className = "preset-art";
    const temp = clone(faceDefinition);
    Object.assign(temp.face.eyes, {
      opening: preset.opening,
      gazeX: preset.x,
      gazeY: preset.y,
      pupilSize: preset.pupil,
      tilt: preset.tilt,
      curve: preset.curve,
      expression: preset.id,
    });
    art.append(renderStandaloneEye(temp, { thumbnail: true }));
    const label = document.createElement("b");
    label.textContent = preset.name;
    button.append(art, label);
    button.onclick = () => setEyeExpression(preset);
    host.append(button);
  }
}

function setEyeExpression(preset) {
  const eye = faceDefinition.face.eyes;
  eye.expression = preset.id;
  eye.opening = preset.opening;
  eye.gazeX = preset.x;
  eye.gazeY = preset.y;
  eye.pupilSize = preset.pupil;
  eye.tilt = preset.tilt;
  eye.curve = preset.curve;
  render();
}

function stopEyeBlink() {
  if (blinkFrame) cancelAnimationFrame(blinkFrame);
  blinkFrame = 0;
  blinkAmount = 0;
}

function blinkEye() {
  if (faceDefinition.face.eyes.opening === 0) return;
  if (blinkFrame) cancelAnimationFrame(blinkFrame);
  const start = performance.now();
  function frame(now) {
    const elapsed = now - start;
    const progress =
      elapsed < 95 ? elapsed / 95 : Math.max(0, 1 - (elapsed - 125) / 175);
    blinkAmount = reducedMotion
      ? Number(elapsed < 125)
      : Math.min(1, progress) ** 1.35;
    render({ persistState: false, labs: false });
    renderEyePreviewOnly();
    if (elapsed < 300) {
      blinkFrame = requestAnimationFrame(frame);
    } else {
      blinkFrame = 0;
      blinkAmount = 0;
      render({ persistState: false, labs: false });
      renderEyePreviewOnly();
    }
  }
  blinkFrame = requestAnimationFrame(frame);
}

function syncAutoBlink() {
  if (blinkTimer) clearInterval(blinkTimer);
  blinkTimer = null;
  if (eyeAutoEnabled && !reducedMotion)
    blinkTimer = setInterval(blinkEye, 4200);
}

function stopEyeActivities() {
  stopEyeBlink();
  eyeAutoEnabled = false;
  eyeTrackEnabled = false;
  eyePointer = null;
  syncAutoBlink();
}

function followEyePointer(event) {
  if (!eyeTrackEnabled || event.pointerType === "touch") return;
  const rect = event.currentTarget.getBoundingClientRect();
  eyePointer = {
    x: ((event.clientX - rect.left) / rect.width - 0.5) * 145,
    y: ((event.clientY - rect.top) / rect.height - 0.5) * 88,
  };
  render({ persistState: false, labs: false });
  renderEyePreviewOnly();
}

function clearEyePointer() {
  if (!eyePointer) return;
  eyePointer = null;
  render({ persistState: false, labs: false });
  renderEyePreviewOnly();
}

function activeMouthPoses() {
  const mouth = faceDefinition.face.mouth;
  return mouth.bank === "expressions" ? MOUTH_EXPRESSIONS : MOUTH_PHONEMES;
}

function currentMouthPoseIndex() {
  const mouth = faceDefinition.face.mouth;
  const poses = activeMouthPoses();
  return mouth.bank === "expressions"
    ? Math.max(
        0,
        poses.findIndex((pose) => pose.id === mouth.expression),
      )
    : Math.max(
        0,
        poses.findIndex((pose) => pose.key === mouth.phoneme),
      );
}

function currentMouthLabel() {
  const mouth = faceDefinition.face.mouth;
  const pose = findMouthPose(mouth);
  return pose.label;
}

function renderMouthPreviewOnly() {
  const preview = $("mouth-lab-preview");
  if (preview) {
    preview.replaceChildren(
      renderStandaloneMouth(faceDefinition, {
        shape: mouthDisplayShape || currentMouthTarget(),
      }),
    );
  }
}

function renderMouthLab() {
  const mouth = faceDefinition.face.mouth;
  const controls = mouth.editor || MOUTH_DEFAULT_CONTROLS;
  renderMouthPreviewOnly();

  const values = {
    width: ["mouth-geom-width", "%"],
    opening: ["mouth-geom-opening", "%"],
    cornerRadius: ["mouth-corner", " px"],
    curve: ["mouth-curve", "%"],
  };
  for (const [key, [id, unit]] of Object.entries(values)) {
    const input = $(id);
    if (input) input.value = controls[key];
    const output = $(id + "-out");
    if (output) output.textContent = String(controls[key]) + unit;
  }

  const play = $("mouth-play");
  if (play) {
    play.textContent = mouthPlaying ? "Ⅱ PAUSE LOOP" : "▶ PLAY LOOP";
    play.setAttribute("aria-pressed", String(mouthPlaying));
  }
  const host = $("mouth-pose-bank");
  if (!host) return;
  host.replaceChildren();

  const poses = activeMouthPoses();
  host.dataset.bank = mouth.bank;
  setText("mouth-bank-count", poses.length + " STATES");
  for (const pose of poses) {
    const selected =
      mouth.bank === "expressions"
        ? mouth.expression === pose.id
        : mouth.phoneme === pose.key;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pose-tile" + (selected ? " selected" : "");
    button.setAttribute("aria-pressed", String(selected));
    const index = poses.indexOf(pose);
    const number = document.createElement("span");
    number.className = "pose-index";
    number.textContent = String(index + 1).padStart(2, "0");

    const art = document.createElement("span");
    art.className = "pose-art";
    // The source component thumbnails use the unmodified base pose.
    art.append(
      renderStandaloneMouth(faceDefinition, {
        shape: pose.shape,
        thumbnail: true,
      }),
    );

    const label = document.createElement("b");
    label.textContent = pose.label;
    const detail = document.createElement("small");
    detail.textContent = pose.detail;
    button.append(number, art, label, detail);
    button.onclick = () => {
      stopMouthLoop();
      setMouthPose(pose, true);
    };
    host.append(button);
  }

  document.querySelectorAll("[data-mouth-bank]").forEach((button) => {
    const selected = button.dataset.mouthBank === mouth.bank;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  setText("mouth-current-label", currentMouthLabel());
  const guides = $("mouth-guides");
  const stage = $("mouth-stage");
  if (guides && stage) {
    guides.setAttribute("aria-pressed", String(mouthGuides));
    guides.classList.toggle("active", mouthGuides);
    stage.classList.toggle("no-guides", !mouthGuides);
  }
}

let mouthGuides = true;

function cancelMouthMorph() {
  if (mouthMorphFrame) cancelAnimationFrame(mouthMorphFrame);
  mouthMorphFrame = 0;
}

function stopMouthLoop() {
  mouthPlaying = false;
  if (mouthPlayTimer) clearInterval(mouthPlayTimer);
  mouthPlayTimer = null;
  const button = $("mouth-play");
  if (button) {
    button.textContent = "▶ PLAY LOOP";
    button.setAttribute("aria-pressed", "false");
  }
}

function animateMouthTo(target) {
  if (mouthMorphFrame) cancelAnimationFrame(mouthMorphFrame);
  const from = (mouthDisplayShape || target).slice();
  const to = target.slice();
  if (reducedMotion) {
    mouthDisplayShape = to;
    render();
    return;
  }
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - start) / 235);
    const amount = 1 - (1 - progress) ** 3;
    mouthDisplayShape = from.map(
      (value, i) => value + (to[i] - value) * amount,
    );
    render({ persistState: false, labs: false });
    renderMouthPreviewOnly();
    if (progress < 1) {
      mouthMorphFrame = requestAnimationFrame(tick);
    } else {
      mouthMorphFrame = 0;
      mouthDisplayShape = to;
      render();
    }
  }
  mouthMorphFrame = requestAnimationFrame(tick);
}

function setMouthPose(pose, animate = true) {
  const mouth = faceDefinition.face.mouth;
  if (mouth.bank === "expressions") {
    mouth.expression = pose.id;
    mouth.phoneme = "AI";
  } else {
    mouth.phoneme = pose.key;
    mouth.expression = "neutral";
  }
  mouth.customShape = null;
  render({ persistState: true });
  if (animate) animateMouthTo(currentMouthTarget());
  else {
    mouthDisplayShape = currentMouthTarget();
    render();
  }
}

function setMouthBank(bank) {
  const mouth = faceDefinition.face.mouth;
  if (bank === mouth.bank) return;
  stopMouthLoop();
  mouth.bank = bank;
  mouth.customShape = null;
  if (bank === "phonemes") {
    mouth.phoneme = MOUTH_PHONEMES[0].key;
    mouth.expression = "neutral";
  } else {
    mouth.expression = MOUTH_EXPRESSIONS[0].id;
    mouth.phoneme = "AI";
  }
  render({ persistState: true });
  animateMouthTo(currentMouthTarget());
}

function toggleMouthLoop() {
  if (mouthPlaying) {
    stopMouthLoop();
    return;
  }
  mouthPlaying = true;
  renderMouthLab();
  mouthPlayTimer = setInterval(() => {
    const poses = activeMouthPoses();
    const next = (currentMouthPoseIndex() + 1) % poses.length;
    setMouthPose(poses[next], true);
  }, 730);
}

function changeMouthControl(key, value) {
  faceDefinition.face.mouth.editor[key] = value;
  faceDefinition.face.mouth.customShape = null;
  render({ persistState: true });
  animateMouthTo(currentMouthTarget());
}

function resetMouthControls() {
  stopMouthLoop();
  faceDefinition.face.mouth.editor = { ...MOUTH_DEFAULT_CONTROLS };
  faceDefinition.face.mouth.customShape = null;
  render({ persistState: true });
  animateMouthTo(currentMouthTarget());
}

function importFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      stopMouthLoop();
      cancelMouthMorph();
      stopEyeActivities();
      faceDefinition = normalize(JSON.parse(reader.result));
      mouthDisplayShape = currentMouthTarget();
      syncControls();
      render();
      activate("construct");
    } catch (error) {
      alert("Character import failed: " + error.message);
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function renderBodyLab() {
  const host = $("body-controls");
  if (host && host.dataset.initialized !== "true") {
    for (const group of BODY_FIELDS) {
      const section = document.createElement("section");
      section.className = "body-control-group";
      const heading = document.createElement("h3");
      heading.textContent = group.group;
      section.append(heading);
      for (const field of group.fields) {
        const label = document.createElement("label");
        label.className = "source-range";
        const title = document.createElement("span");
        title.textContent = field.label;
        const output = document.createElement("output");
        output.id = "body-" + field.key + "-out";
        const input = document.createElement("input");
        input.type = "range";
        input.id = "body-" + field.key;
        input.min = field.min;
        input.max = field.max;
        input.step = field.step;
        input.dataset.bodyField = field.key;
        label.append(title, output, input);
        section.append(label);
        input.oninput = () => {
          faceDefinition.body[field.key] = Number(input.value);
          render();
        };
      }
      host.append(section);
    }
    host.dataset.initialized = "true";
  }
  for (const group of BODY_FIELDS)
    for (const field of group.fields) {
      const input = $("body-" + field.key);
      const value = Number(
        faceDefinition.body[field.key] ?? BODY_DEFAULTS[field.key],
      );
      if (input) input.value = value;
      const output = $("body-" + field.key + "-out");
      if (output) output.textContent = value.toFixed(2) + " " + field.unit;
    }
  const definition = clone(faceDefinition);
  definition.face.view = { ...VIEW_DEFAULTS };
  const preview = $("character-body-preview");
  if (preview)
    preview.replaceChildren(
      renderCharacter(definition, { bodyGuides: $("body-guides")?.checked }),
    );
  const silhouette = $("character-silhouette-preview");
  if (silhouette) silhouette.replaceChildren(renderCharacter(definition));
  const metrics = deriveBody(definition.body, definition.face.head);
  setText(
    "body-height-readout",
    metrics.figureHeightHeads.toFixed(2) + " HEAD HEIGHTS",
  );
  const valid = metrics.validation;
  const pass =
    valid.dimensionsFinite &&
    valid.lowerBodyFitsFrame &&
    valid.armsReachPastTorso &&
    valid.leftRightSymmetric;
  const status = $("body-validation");
  if (status) {
    status.textContent = pass
      ? "BODY CONSTRUCTION / PASS"
      : "BODY CONSTRUCTION / REVIEW";
    status.dataset.state = pass ? "pass" : "review";
  }
}

function bindBodyLab() {
  $("body-guides").onchange = () => renderBodyLab();
  $("body-reset").onclick = () => {
    faceDefinition.body = { ...BODY_DEFAULTS };
    render();
  };
}


function renderHairLab() {
  const hair = faceDefinition.presentation.hair;
  const values = {
    "hair-preset": hair.style,
    "hair-fringe": hair.fringe,
    "hair-rear-length": hair.rearLength,
    "hair-side-length": hair.sideLength,
    "hair-crown-volume": hair.crownVolume,
    "hair-fringe-depth": hair.fringeDepth,
    "hair-color": hair.color,
    "hair-accent": hair.accent,
    "hair-visible": hair.visible,
  };
  for (const [id, value] of Object.entries(values)) {
    const input = $(id);
    if (!input) continue;
    if (input.type === "checkbox") input.checked = Boolean(value);
    else input.value = value;
  }
  for (const [id, value] of [
    ["hair-rear-length-value", hair.rearLength],
    ["hair-side-length-value", hair.sideLength],
    ["hair-crown-volume-value", hair.crownVolume],
    ["hair-fringe-depth-value", hair.fringeDepth],
  ]) setText(id, Number(value).toFixed(2));
  const definition = clone(faceDefinition);
  const preview = $("hair-preview");
  if (preview)
    preview.replaceChildren(renderFace(definition, { guide: false }));
  setText(
    "hair-summary",
    hair.style.toUpperCase() + " / " + hair.fringe.toUpperCase() + " FRINGE",
  );
}

function bindHairLab() {
  const update = (changes) => {
    faceDefinition.presentation.hair = normalizeHair({
      ...faceDefinition.presentation.hair,
      ...changes,
    });
    render();
  };
  $("hair-preset").onchange = (event) => {
    const current = faceDefinition.presentation.hair;
    faceDefinition.presentation.hair = createHairPreset(event.target.value, {
      color: current.color,
      accent: current.accent,
      visible: current.visible,
    });
    render();
  };
  $("hair-fringe").onchange = (event) => update({ fringe: event.target.value });
  for (const [id, key] of [
    ["hair-rear-length", "rearLength"],
    ["hair-side-length", "sideLength"],
    ["hair-crown-volume", "crownVolume"],
    ["hair-fringe-depth", "fringeDepth"],
  ]) {
    const input = $(id);
    if (input) input.oninput = () => update({ [key]: Number(input.value) });
  }
  $("hair-color").oninput = (event) => update({ color: event.target.value });
  $("hair-accent").oninput = (event) => update({ accent: event.target.value });
  $("hair-visible").onchange = (event) => update({ visible: event.target.checked });
  $("hair-reset").onclick = () => {
    faceDefinition.presentation.hair = createHairPreset("none");
    render();
  };
  $("hair-export").onclick = () => hairSvgExport(faceDefinition);
}


function selectedAccessory() {
  const accessories = faceDefinition.presentation.accessories;
  const item = accessories.find((entry) => entry.id === selectedAccessoryId);
  if (!item && accessories.length) selectedAccessoryId = accessories[0].id;
  return accessories.find((entry) => entry.id === selectedAccessoryId) || null;
}

function updateSelectedAccessory(changes) {
  const current = selectedAccessory();
  if (!current) return;
  faceDefinition.presentation = normalizePresentation({
    ...faceDefinition.presentation,
    accessories: faceDefinition.presentation.accessories.map((item) =>
      item.id === current.id ? { ...item, ...changes,
        geometry: { ...item.geometry, ...(changes.geometry || {}) },
      } : item,
    ),
  });
  render();
}

function renderAccessoryLab() {
  const list = $("accessory-list");
  const accessories = faceDefinition.presentation.accessories;
  const selected = selectedAccessory();
  if (list) {
    list.replaceChildren();
    if (!accessories.length) {
      const empty = document.createElement("p");
      empty.className = "accessory-empty";
      empty.textContent = "No accessories yet. Add an item to begin.";
      list.append(empty);
    }
    for (const item of accessories) {
      const row = document.createElement("div");
      row.className = "accessory-list-row";
      const select = document.createElement("button");
      select.type = "button";
      select.className = "accessory-list-select" +
        (item.id === selectedAccessoryId ? " active" : "");
      select.textContent = item.name + " / " + item.type.toUpperCase();
      select.onclick = () => {
        selectedAccessoryId = item.id;
        renderAccessoryLab();
      };
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "accessory-list-remove";
      remove.textContent = "×";
      remove.title = "Remove " + item.name;
      remove.onclick = () => {
        faceDefinition.presentation = normalizePresentation({
          ...faceDefinition.presentation,
          accessories: accessories.filter((entry) => entry.id !== item.id),
        });
        selectedAccessoryId = faceDefinition.presentation.accessories[0]?.id || null;
        render();
      };
      row.append(select, remove);
      list.append(row);
    }
  }

  const controls = [
    "accessory-name", "accessory-socket", "accessory-variant",
    "accessory-x", "accessory-y", "accessory-rotation",
    "accessory-scale-x", "accessory-scale-y", "accessory-layer",
    "accessory-color", "accessory-detail-color", "accessory-visible",
    "accessory-export", "accessory-remove",
  ];
  for (const id of controls) {
    const node = $(id);
    if (node) node.disabled = !selected;
  }
  const preview = $("accessory-preview");
  if (preview)
    preview.replaceChildren(renderCharacter(clone(faceDefinition)));
  if (!selected) {
    setText("accessory-summary", "NO ACCESSORY SELECTED");
    return;
  }

  const fields = {
    "accessory-name": selected.name,
    "accessory-socket": selected.socket,
    "accessory-x": selected.x,
    "accessory-y": selected.y,
    "accessory-rotation": selected.rotation,
    "accessory-scale-x": selected.scaleX,
    "accessory-scale-y": selected.scaleY,
    "accessory-layer": selected.layer,
    "accessory-color": selected.color,
    "accessory-detail-color": selected.detailColor,
    "accessory-visible": selected.visible,
  };
  for (const [id, value] of Object.entries(fields)) {
    const input = $(id);
    if (!input) continue;
    if (input.type === "checkbox") input.checked = Boolean(value);
    else input.value = value;
  }
  const variant = $("accessory-variant");
  const options = ACCESSORY_VARIANTS[selected.type] || ACCESSORY_VARIANTS.custom;
  if (variant) {
    variant.replaceChildren();
    for (const value of options) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value.replaceAll("-", " ").toUpperCase();
      variant.append(option);
    }
    variant.value = options.includes(selected.geometry?.variant)
      ? selected.geometry.variant
      : options[0];
    variant.disabled = false;
  }
  setText(
    "accessory-summary",
    selected.name.toUpperCase() + " / " + selected.socket.toUpperCase(),
  );
}

function bindAccessoryLab() {
  $("accessory-add").onclick = () => {
    const type = $("accessory-new-type").value;
    const item = createAccessory(type);
    faceDefinition.presentation = normalizePresentation({
      ...faceDefinition.presentation,
      accessories: [...faceDefinition.presentation.accessories, item],
    });
    selectedAccessoryId = item.id;
    render();
  };
  $("accessory-remove").onclick = () => {
    const current = selectedAccessory();
    if (!current) return;
    faceDefinition.presentation = normalizePresentation({
      ...faceDefinition.presentation,
      accessories: faceDefinition.presentation.accessories.filter((item) => item.id !== current.id),
    });
    selectedAccessoryId = faceDefinition.presentation.accessories[0]?.id || null;
    render();
  };
  $("accessory-name").oninput = (event) => updateSelectedAccessory({ name: event.target.value });
  $("accessory-socket").onchange = (event) => updateSelectedAccessory({ socket: event.target.value });
  $("accessory-variant").onchange = (event) =>
    updateSelectedAccessory({ geometry: { variant: event.target.value } });
  for (const [id, key] of [
    ["accessory-x", "x"],
    ["accessory-y", "y"],
    ["accessory-rotation", "rotation"],
    ["accessory-scale-x", "scaleX"],
    ["accessory-scale-y", "scaleY"],
    ["accessory-layer", "layer"],
  ]) {
    const input = $(id);
    input.oninput = () => updateSelectedAccessory({ [key]: Number(input.value) });
  }
  $("accessory-color").oninput = (event) => updateSelectedAccessory({ color: event.target.value });
  $("accessory-detail-color").oninput = (event) => updateSelectedAccessory({ detailColor: event.target.value });
  $("accessory-visible").onchange = (event) => updateSelectedAccessory({ visible: event.target.checked });
  $("accessory-export").onclick = () => {
    const current = selectedAccessory();
    if (current) accessorySvgExport(faceDefinition, current.id);
  };
}


function selectedGarment() {
  const garments = faceDefinition.presentation.clothing;
  const item = garments.find((entry) => entry.id === selectedGarmentId);
  if (!item && garments.length) selectedGarmentId = garments[0].id;
  return garments.find((entry) => entry.id === selectedGarmentId) || null;
}

function updateSelectedGarment(changes) {
  const current = selectedGarment();
  if (!current) return;
  faceDefinition.presentation = normalizePresentation({
    ...faceDefinition.presentation,
    clothing: faceDefinition.presentation.clothing.map((item) =>
      item.id === current.id
        ? {
            ...item,
            ...changes,
            geometry: { ...item.geometry, ...(changes.geometry || {}) },
            occlusion: { ...item.occlusion, ...(changes.occlusion || {}) },
          }
        : item,
    ),
  });
  render();
}

function renderClothingLab() {
  const list = $("clothing-list");
  const garments = faceDefinition.presentation.clothing;
  const selected = selectedGarment();
  if (list) {
    list.replaceChildren();
    if (!garments.length) {
      const empty = document.createElement("p");
      empty.className = "clothing-empty";
      empty.textContent = "No garments yet. Add a construction to begin.";
      list.append(empty);
    }
    for (const item of garments) {
      const row = document.createElement("div");
      row.className = "clothing-list-row";
      const select = document.createElement("button");
      select.type = "button";
      select.className = "clothing-list-select" +
        (item.id === selectedGarmentId ? " active" : "");
      select.textContent = item.name + " / " + item.type.toUpperCase();
      select.onclick = () => {
        selectedGarmentId = item.id;
        renderClothingLab();
      };
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "clothing-list-remove";
      remove.textContent = "×";
      remove.title = "Remove " + item.name;
      remove.onclick = () => {
        faceDefinition.presentation = normalizePresentation({
          ...faceDefinition.presentation,
          clothing: garments.filter((entry) => entry.id !== item.id),
        });
        selectedGarmentId = faceDefinition.presentation.clothing[0]?.id || null;
        render();
      };
      row.append(select, remove);
      list.append(row);
    }
  }

  const controlIds = [
    "clothing-name", "clothing-anchor", "clothing-variant",
    "clothing-x", "clothing-y", "clothing-rotation",
    "clothing-scale-x", "clothing-scale-y", "clothing-layer",
    "clothing-color", "clothing-detail-color", "clothing-visible",
    "clothing-export", "clothing-remove",
  ];
  for (const id of controlIds) {
    const node = $(id);
    if (node) node.disabled = !selected;
  }
  document.querySelectorAll("[data-clothing-occlusion]").forEach((input) => {
    input.disabled = !selected;
  });

  const preview = $("clothing-preview");
  const mode = $("clothing-preview-mode")?.value || "assembled";
  if (preview) {
    const definition = clone(faceDefinition);
    const drawing = mode === "body"
      ? renderCharacter(definition, { clothing: false })
      : mode === "garments"
        ? renderClothingElement(definition)
        : renderCharacter(definition);
    preview.replaceChildren(drawing);
  }
  if (!selected) {
    setText("clothing-summary", "NO GARMENTS SELECTED");
    return;
  }

  const fields = {
    "clothing-name": selected.name,
    "clothing-anchor": selected.anchor,
    "clothing-x": selected.offsetX,
    "clothing-y": selected.offsetY,
    "clothing-rotation": selected.rotation,
    "clothing-scale-x": selected.scaleX,
    "clothing-scale-y": selected.scaleY,
    "clothing-layer": selected.layer,
    "clothing-color": selected.color,
    "clothing-detail-color": selected.detailColor,
    "clothing-visible": selected.visible,
  };
  for (const [id, value] of Object.entries(fields)) {
    const input = $(id);
    if (!input) continue;
    if (input.type === "checkbox") input.checked = Boolean(value);
    else input.value = value;
  }
  const variant = $("clothing-variant");
  const variants = CLOTHING_VARIANTS[selected.type] || CLOTHING_VARIANTS.custom;
  if (variant) {
    variant.replaceChildren();
    for (const value of variants) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value.replaceAll("-", " ").toUpperCase();
      variant.append(option);
    }
    variant.value = variants.includes(selected.geometry?.variant)
      ? selected.geometry.variant
      : variants[0];
  }
  document.querySelectorAll("[data-clothing-occlusion]").forEach((input) => {
    const group = input.dataset.clothingOcclusion;
    input.checked = Boolean(selected.occlusion[group]);
  });
  setText(
    "clothing-summary",
    selected.name.toUpperCase() + " / " + selected.type.toUpperCase(),
  );
}

function bindClothingLab() {
  $("clothing-add").onclick = () => {
    const type = $("clothing-new-type").value;
    const garment = createGarment(type);
    faceDefinition.presentation = normalizePresentation({
      ...faceDefinition.presentation,
      clothing: [...faceDefinition.presentation.clothing, garment],
    });
    selectedGarmentId = garment.id;
    render();
  };
  $("clothing-remove").onclick = () => {
    const current = selectedGarment();
    if (!current) return;
    faceDefinition.presentation = normalizePresentation({
      ...faceDefinition.presentation,
      clothing: faceDefinition.presentation.clothing.filter((item) => item.id !== current.id),
    });
    selectedGarmentId = faceDefinition.presentation.clothing[0]?.id || null;
    render();
  };
  $("clothing-name").oninput = (event) => updateSelectedGarment({ name: event.target.value });
  $("clothing-anchor").onchange = (event) => updateSelectedGarment({ anchor: event.target.value });
  $("clothing-variant").onchange = (event) =>
    updateSelectedGarment({ geometry: { variant: event.target.value } });
  for (const [id, key] of [
    ["clothing-x", "offsetX"],
    ["clothing-y", "offsetY"],
    ["clothing-rotation", "rotation"],
    ["clothing-scale-x", "scaleX"],
    ["clothing-scale-y", "scaleY"],
    ["clothing-layer", "layer"],
  ]) {
    const input = $(id);
    input.oninput = () => updateSelectedGarment({ [key]: Number(input.value) });
  }
  $("clothing-color").oninput = (event) => updateSelectedGarment({ color: event.target.value });
  $("clothing-detail-color").oninput = (event) => updateSelectedGarment({ detailColor: event.target.value });
  $("clothing-visible").onchange = (event) => updateSelectedGarment({ visible: event.target.checked });
  document.querySelectorAll("[data-clothing-occlusion]").forEach((input) => {
    input.onchange = (event) =>
      updateSelectedGarment({
        occlusion: { [event.target.dataset.clothingOcclusion]: event.target.checked },
      });
  });
  $("clothing-preview-mode").onchange = () => renderClothingLab();
  $("clothing-export").onclick = () => {
    const current = selectedGarment();
    if (current) garmentSvgExport(faceDefinition, current.id);
  };
}

function renderPoseLab() {
  const host = $("pose-controls");
  const groups = [
    {
      title: "TORSO",
      fields: [
        { key: "torsoLean", label: "Torso lean", min: -25, max: 25 },
        { key: "ribcageTilt", label: "Ribcage tilt", min: -22, max: 22 },
        { key: "pelvisTilt", label: "Pelvis tilt", min: -22, max: 22 },
      ],
    },
    ...["left", "right"].map((side) => ({
      title: side.toUpperCase() + " JOINTS",
      side,
      fields: [
        { key: "shoulder", label: "Shoulder", min: -150, max: 150 },
        { key: "elbow", label: "Elbow", min: -145, max: 145 },
        { key: "hip", label: "Hip", min: -75, max: 75 },
        { key: "knee", label: "Knee", min: -145, max: 145 },
        { key: "ankle", label: "Ankle", min: -70, max: 70 },
      ],
    })),
  ];
  if (host && host.dataset.initialized !== "true") {
    for (const group of groups) {
      const section = document.createElement("section");
      section.className = "body-control-group";
      const title = document.createElement("h3");
      title.textContent = group.title;
      section.append(title);
      for (const field of group.fields) {
        const label = document.createElement("label");
        label.className = "source-range";
        const name = document.createElement("span");
        name.textContent = field.label;
        const key = (group.side || "torso") + "-" + field.key,
          output = document.createElement("output");
        output.id = "pose-" + key + "-out";
        const input = document.createElement("input");
        input.type = "range";
        input.id = "pose-" + key;
        input.min = field.min;
        input.max = field.max;
        input.step = 1;
        label.append(name, output, input);
        section.append(label);
        input.oninput = () => {
          if (group.side)
            faceDefinition.pose.joints[group.side][field.key] = Number(
              input.value,
            );
          else faceDefinition.pose[field.key] = Number(input.value);
          faceDefinition.pose.preset = "custom";
          $("pose-preset").value = "custom";
          render();
        };
      }
      host.append(section);
    }
    host.dataset.initialized = "true";
  }
  $("pose-preset").value = faceDefinition.pose.preset;
  $("pose-support").value = faceDefinition.pose.supportFoot;
  for (const group of groups)
    for (const field of group.fields) {
      const key = (group.side || "torso") + "-" + field.key,
        value = group.side
          ? faceDefinition.pose.joints[group.side][field.key]
          : faceDefinition.pose[field.key];
      const input = $("pose-" + key),
        output = $("pose-" + key + "-out");
      if (input) input.value = value;
      if (output) output.textContent = Number(value).toFixed(0) + "°";
    }
  const definition = clone(faceDefinition);
  definition.face.view = { ...VIEW_DEFAULTS };
  const socketGuides = $("rig-socket-guides");
  const socketSelect = $("rig-selected-socket");
  const socketVisible = $("rig-selected-visible");
  if (socketGuides) socketGuides.checked = Boolean(faceDefinition.rig.showSockets);
  if (socketSelect) socketSelect.value = selectedRigSocket;
  const preview = $("pose-preview");
  if (preview)
    preview.replaceChildren(
      renderCharacter(definition, {
        poseGuides: $("pose-guides")?.checked,
        socketGuides: Boolean(faceDefinition.rig.showSockets),
        selectedSocket: selectedRigSocket,
      }),
    );
  const metrics = derivePose(
    definition.body,
    definition.pose,
    definition.face.head,
  );
  const sockets = deriveAttachmentSockets(metrics);
  const selectedSocket = sockets[selectedRigSocket] || sockets.headTop;
  if (socketSelect && !sockets[selectedRigSocket]) {
    selectedRigSocket = "headTop";
    socketSelect.value = selectedRigSocket;
  }
  if (socketVisible)
    socketVisible.checked = !faceDefinition.rig.hiddenSockets.includes(selectedRigSocket);
  setText(
    "rig-socket-readout",
    selectedSocket.label +
      " / X " + selectedSocket.x.toFixed(3) +
      " / Y " + selectedSocket.y.toFixed(3),
  );
  setText(
    "pose-com-readout",
    "X " +
      metrics.centerOfMass.x.toFixed(3) +
      " / Y " +
      metrics.centerOfMass.y.toFixed(3),
  );
  const state = metrics.validation.projectedSupport,
    status = $("pose-balance-status");
  if (status) {
    status.textContent =
      state === null
        ? "SUPPORT / UNASSIGNED"
        : state
          ? "PROJECTED SUPPORT / INSIDE"
          : "PROJECTED SUPPORT / OUTSIDE";
    status.dataset.state =
      state === null ? "unassigned" : state ? "pass" : "review";
  }
}
function bindPoseLab() {
  $("pose-preset").onchange = (event) => {
    faceDefinition.pose = createPosePreset(event.target.value);
    render();
  };
  $("pose-support").onchange = (event) => {
    faceDefinition.pose.supportFoot = event.target.value;
    faceDefinition.pose.preset = "custom";
    render();
  };
  $("pose-reset").onclick = () => {
    faceDefinition.pose = createPosePreset("standing");
    render();
  };
  $("pose-guides").onchange = () => renderPoseLab();
  $("rig-socket-guides").onchange = () => {
    faceDefinition.rig.showSockets = $("rig-socket-guides").checked;
    render();
  };
  $("rig-selected-socket").onchange = (event) => {
    selectedRigSocket = Object.hasOwn(ATTACHMENT_SOCKETS, event.target.value)
      ? event.target.value
      : "headTop";
    renderPoseLab();
  };
  $("rig-selected-visible").onchange = () => {
    const hidden = new Set(faceDefinition.rig.hiddenSockets);
    if ($("rig-selected-visible").checked) hidden.delete(selectedRigSocket);
    else hidden.add(selectedRigSocket);
    faceDefinition.rig.hiddenSockets = [...hidden];
    render();
  };
}

function poseReviewStorageKey() {
  return poseReviewStoragePrefix + String(faceDefinition.id || "untitled");
}
function poseReviewDefinitionSignature() {
  return JSON.stringify({
    body: faceDefinition.body,
    face: faceDefinition.face,
  });
}
function defaultPoseReviewRecord() {
  return {
    checks: {
      silhouette: "not-reviewed",
      attachments: "not-reviewed",
      overlap: "not-reviewed",
      gesture: "not-reviewed",
      support: "not-reviewed",
      temporal: "not-reviewed",
    },
    targetApplicationChecked: false,
    artistSignoff: false,
    notes: "",
  };
}
function readPoseReviewRecord() {
  const defaults = defaultPoseReviewRecord();
  try {
    const stored = JSON.parse(
      localStorage.getItem(poseReviewStorageKey()) || "null",
    );
    if (!stored || typeof stored !== "object") return defaults;
    if (stored.definitionSignature !== poseReviewDefinitionSignature())
      return defaults;
    return {
      ...defaults,
      ...stored,
      checks: { ...defaults.checks, ...(stored.checks || {}) },
    };
  } catch {
    return defaults;
  }
}
function savePoseReviewRecord(record) {
  const next = {
    ...record,
    characterId: faceDefinition.id || "untitled",
    definitionSignature: poseReviewDefinitionSignature(),
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(poseReviewStorageKey(), JSON.stringify(next));
  } catch {}
  return next;
}
function poseReviewStatus(record) {
  const values = Object.values(record.checks);
  if (values.includes("fail"))
    return { label: "REVISION REQUIRED", state: "fail" };
  if (values.includes("review"))
    return { label: "REVIEW STILL OPEN", state: "review" };
  if (!values.every((value) => value === "pass"))
    return { label: "VISUAL ACCEPTANCE / NOT REVIEWED", state: "open" };
  if (!record.targetApplicationChecked)
    return { label: "TARGET-APPLICATION INSPECTION REQUIRED", state: "review" };
  if (record.artistSignoff)
    return { label: "ARTIST VISUAL ACCEPTANCE CONFIRMED", state: "accepted" };
  return { label: "READY FOR ARTIST SIGN-OFF", state: "ready" };
}
function renderPoseSequenceReview() {
  const host = $("sequence-frames");
  if (!host) return;
  const sequence =
    POSE_SEQUENCES[activePoseSequence] || POSE_SEQUENCES.reachReturn;
  activePoseSequence = sequence.id;
  activePoseSequenceIndex = Math.max(
    0,
    Math.min(sequence.frames.length - 1, activePoseSequenceIndex),
  );
  const selector = $("sequence-select");
  if (selector) selector.value = activePoseSequence;
  setText(
    "sequence-character-name",
    (faceDefinition.name || "Untitled character").toUpperCase(),
  );
  host.replaceChildren();
  const silhouette = $("sequence-silhouette")?.checked || false;
  const guides = $("sequence-guides")?.checked || false;
  const workspace = $("sequence-workspace");
  workspace?.classList.toggle("is-silhouette", silhouette);
  for (let index = 0; index < sequence.frames.length; index++) {
    const phase = sequence.frames[index];
    const definition = clone(faceDefinition);
    definition.pose = createPoseSequenceFrame(sequence.id, index);
    definition.face.view = { ...VIEW_DEFAULTS };
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "sequence-frame" + (index === activePoseSequenceIndex ? " active" : "");
    button.setAttribute(
      "aria-pressed",
      String(index === activePoseSequenceIndex),
    );
    button.setAttribute(
      "aria-label",
      "Inspect frame " + (index + 1) + ": " + phase.title,
    );
    const preview = document.createElement("div");
    preview.className = "sequence-frame-preview";
    preview.append(renderCharacter(definition, { poseGuides: guides }));
    const title = document.createElement("b");
    title.textContent =
      String(index + 1).padStart(2, "0") + " / " + phase.title.toUpperCase();
    const note = document.createElement("small");
    note.textContent = phase.short;
    button.append(preview, title, note);
    button.onclick = () => {
      activePoseSequenceIndex = index;
      renderPoseSequenceReview();
    };
    host.append(button);
  }
  const phase = sequence.frames[activePoseSequenceIndex];
  const definition = clone(faceDefinition);
  definition.pose = createPoseSequenceFrame(
    sequence.id,
    activePoseSequenceIndex,
  );
  definition.face.view = { ...VIEW_DEFAULTS };
  const posed = derivePose(
    definition.body,
    definition.pose,
    definition.face.head,
  );
  const activePreview = $("sequence-active-preview");
  if (activePreview)
    activePreview.replaceChildren(
      renderCharacter(definition, { poseGuides: guides }),
    );
  setText(
    "sequence-frame-counter",
    String(activePoseSequenceIndex + 1).padStart(2, "0") +
      " / " +
      String(sequence.frames.length).padStart(2, "0"),
  );
  setText("sequence-phase-title", phase.title.toUpperCase());
  setText("sequence-phase-description", phase.description);
  setText(
    "sequence-strip-caption",
    sequence.label.toUpperCase() + " / " + phase.title.toUpperCase(),
  );
  const step = $("sequence-step");
  if (step) {
    step.max = sequence.frames.length - 1;
    step.value = activePoseSequenceIndex;
  }
  setText(
    "sequence-arm-order",
    posed.validation.armsKeepSideOrder ? "LEFT → RIGHT" : "CROSSED",
  );
  setText(
    "sequence-leg-order",
    posed.validation.legsKeepSideOrder ? "LEFT → RIGHT" : "CROSSED",
  );
  setText("sequence-support-state", posed.pose.supportFoot.toUpperCase());
  const record = readPoseReviewRecord();
  document.querySelectorAll("[data-sequence-check]").forEach((input) => {
    input.value = record.checks[input.dataset.sequenceCheck] || "not-reviewed";
  });
  const target = $("sequence-target-application");
  const signoff = $("sequence-artist-signoff");
  const notes = $("sequence-review-notes");
  if (target) target.checked = Boolean(record.targetApplicationChecked);
  const allPass = Object.values(record.checks).every(
    (value) => value === "pass",
  );
  if (signoff) {
    signoff.disabled = !(allPass && record.targetApplicationChecked);
    signoff.checked = Boolean(record.artistSignoff) && !signoff.disabled;
  }
  if (notes && notes.value !== record.notes) notes.value = record.notes || "";
  const status = poseReviewStatus(record),
    statusNode = $("sequence-acceptance-status");
  if (statusNode) {
    statusNode.textContent = status.label;
    statusNode.dataset.state = status.state;
  }
}
function bindPoseSequenceReview() {
  $("sequence-select").onchange = (event) => {
    activePoseSequence = event.target.value;
    activePoseSequenceIndex = 0;
    renderPoseSequenceReview();
  };
  $("sequence-step").oninput = (event) => {
    activePoseSequenceIndex = Number(event.target.value);
    renderPoseSequenceReview();
  };
  $("sequence-silhouette").onchange = () => renderPoseSequenceReview();
  $("sequence-guides").onchange = () => renderPoseSequenceReview();
  document.querySelectorAll("[data-sequence-check]").forEach((input) => {
    input.onchange = () => {
      const record = readPoseReviewRecord();
      record.checks[input.dataset.sequenceCheck] = input.value;
      if (input.value !== "pass") record.artistSignoff = false;
      savePoseReviewRecord(record);
      renderPoseSequenceReview();
    };
  });
  $("sequence-target-application").onchange = (event) => {
    const record = readPoseReviewRecord();
    record.targetApplicationChecked = event.target.checked;
    if (!record.targetApplicationChecked) record.artistSignoff = false;
    savePoseReviewRecord(record);
    renderPoseSequenceReview();
  };
  $("sequence-artist-signoff").onchange = (event) => {
    const record = readPoseReviewRecord();
    record.artistSignoff = event.target.checked;
    savePoseReviewRecord(record);
    renderPoseSequenceReview();
  };
  $("sequence-review-notes").oninput = (event) => {
    const record = readPoseReviewRecord();
    record.notes = event.target.value;
    savePoseReviewRecord(record);
  };
  $("sequence-review-reset").onclick = () => {
    try {
      localStorage.removeItem(poseReviewStorageKey());
    } catch {}
    renderPoseSequenceReview();
  };
  $("sequence-review-print").onclick = () => window.print();
}

function renderReviewLab() {
  const host = $("review-matrix");
  if (!host) return;
  const views = HEAD_VIEWS.map((view) => ({
    label: view.label.toUpperCase(),
    yaw: view.yaw,
  }));
  host.replaceChildren();
  for (const view of views) {
    const definition = clone(faceDefinition);
    definition.face.view = { ...VIEW_DEFAULTS, yaw: view.yaw };
    const card = document.createElement("article");
    card.className = "review-card";
    const header = document.createElement("header");
    const title = document.createElement("b");
    title.textContent = view.label;
    const angle = document.createElement("small");
    angle.textContent = "YAW " + view.yaw + "°";
    header.append(title, angle);
    const preview = document.createElement("div");
    preview.className = "review-preview";
    preview.append(renderFace(definition, { guide: false }));
    const footer = document.createElement("footer");
    footer.textContent =
      view.yaw === 0 ? "CANONICAL FRONT" : "SAME CHARACTER / PROJECTED VIEW";
    card.append(header, preview, footer);
    host.append(card);
  }
  const head = clone(faceDefinition);
  head.face.view = { ...VIEW_DEFAULTS };
  $("review-head-only")?.replaceChildren(
    renderFace(head, { only: "head", guide: false }),
  );
  const assembled = clone(faceDefinition);
  assembled.face.view = { ...VIEW_DEFAULTS };
  $("review-face-only")?.replaceChildren(
    renderFace(assembled, { guide: false }),
  );
  $("review-character-name").textContent =
    faceDefinition.name || "Untitled face";
  const valid = deriveFace(faceDefinition.face).validation;
  const pass =
    valid.layoutOrderValid && valid.faceFitsHead && valid.featuresInsideGuide;
  const status = $("review-geometry-status");
  status.textContent = pass
    ? "CONSTRUCTION CHECK / PASS"
    : "CONSTRUCTION CHECK / REVIEW";
  status.dataset.state = pass ? "pass" : "review";
}

function bindReviewLab() {
  $("review-grayscale").onchange = (event) =>
    $("review-workspace").classList.toggle(
      "is-grayscale",
      event.target.checked,
    );
  $("review-notes-reset").onclick = () =>
    document.querySelectorAll("[data-review-note]").forEach((field) => {
      field.value = "";
    });
  $("review-print").onclick = () => window.print();
}

function bindEyeLab() {
  const controls = {
    "eye-open": ["opening", Number],
    "eye-gaze-x": ["gazeX", Number],
    "eye-pupil-size": ["pupilSize", Number],
  };
  for (const [id, [key, convert]] of Object.entries(controls)) {
    const input = $(id);
    if (!input) continue;
    input.value = faceDefinition.face.eyes[key];
    input.oninput = () => {
      faceDefinition.face.eyes[key] = convert(input.value);
      faceDefinition.face.eyes.expression = "custom";
      render();
    };
  }

  document.querySelectorAll("[data-iris-color]").forEach((button) => {
    button.onclick = () => {
      faceDefinition.face.eyes.irisColor = button.dataset.irisColor;
      render();
    };
  });

  $("eye-track").onclick = () => {
    eyeTrackEnabled = !eyeTrackEnabled;
    eyePointer = null;
    renderEyeLab();
  };
  $("eye-lab-preview").onpointermove = followEyePointer;
  $("eye-lab-preview").onpointerleave = clearEyePointer;
  $("eye-blink").onclick = blinkEye;
  $("eye-auto-blink").onclick = () => {
    if (reducedMotion) return;
    eyeAutoEnabled = !eyeAutoEnabled;
    syncAutoBlink();
    renderEyeLab();
  };
  $("eye-reset").onclick = () => {
    const eye = faceDefinition.face.eyes;
    const neutral = EYE_PRESETS[0];
    Object.assign(eye, {
      opening: neutral.opening,
      gazeX: neutral.x,
      gazeY: neutral.y,
      pupilSize: neutral.pupil,
      tilt: neutral.tilt,
      curve: neutral.curve,
      expression: neutral.id,
      irisColor: EYE_PALETTES[0].color,
    });
    stopEyeActivities();
    render();
  };
  $("eye-export").onclick = () => eyeSvgExport(faceDefinition);
  const openReferences = $("eye-reference-open");
  const closeReferences = $("eye-reference-close");
  const dialog = $("eye-reference-dialog");
  if (openReferences && dialog)
    openReferences.onclick = () => dialog.showModal();
  if (closeReferences && dialog) closeReferences.onclick = () => dialog.close();
  if (openReferences && dialog)
    dialog.addEventListener("close", () => openReferences.focus());
}

function bindMouthLab() {
  const fields = {
    "mouth-geom-width": "width",
    "mouth-geom-opening": "opening",
    "mouth-corner": "cornerRadius",
    "mouth-curve": "curve",
  };
  for (const [id, key] of Object.entries(fields)) {
    const input = $(id);
    if (!input) continue;
    input.value = faceDefinition.face.mouth.editor[key];
    input.oninput = () => changeMouthControl(key, Number(input.value));
  }

  document.querySelectorAll("[data-mouth-bank]").forEach((button) => {
    button.onclick = () => setMouthBank(button.dataset.mouthBank);
  });
  $("mouth-reset").onclick = resetMouthControls;
  $("mouth-play").onclick = toggleMouthLoop;
  $("mouth-export").onclick = () => mouthComponentSvgExport(faceDefinition);
  $("mouth-layer-export").onclick = () => mouthSvgExport(faceDefinition);
  $("mouth-guides").onclick = () => {
    mouthGuides = !mouthGuides;
    const stage = $("mouth-stage");
    stage.classList.toggle("no-guides", !mouthGuides);
    $("mouth-guides").setAttribute("aria-pressed", String(mouthGuides));
    $("mouth-guides").classList.toggle("active", mouthGuides);
  };
}

function bindLayoutLab() {
  for (const field of FACE_LAYOUT_FIELDS) {
    const input = $(
      "layout-" +
        field.key.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase()),
    );
    if (!input) continue;
    input.oninput = () => {
      faceDefinition.face.layout[field.key] = Number(input.value);
      render();
    };
  }
  $("layout-reset").onclick = () => {
    faceDefinition.face.layout = { ...FACE_LAYOUT_DEFAULTS };
    render();
  };
}


function bindHeadPlayground() {
  $("head-playground-guides").onclick = () => {
    headPlaygroundGuides = !headPlaygroundGuides;
    render({ persistState: false });
  };
  $("head-playground-planes").onclick = () => {
    headPlaygroundPlanes = !headPlaygroundPlanes;
    const legend = $("head-playground-plane-legend");
    if (legend) legend.hidden = !headPlaygroundPlanes;
    render({ persistState: false });
  };
  $("head-playground-motion").onclick = () => {
    if (headPlaygroundPlaying) stopHeadPlaygroundMotion();
    else startHeadPlaygroundMotion();
  };
  $("head-playground-reset").onclick = () => {
    if (headPlaygroundPlaying) stopHeadPlaygroundMotion();
    faceDefinition.face.head.width = 1.1;
    faceDefinition.face.head.height = 1.5;
    faceDefinition.face.head.geometry = { ...HEAD_SHAPE_DEFAULTS };
    faceDefinition.face.head.jawStyle = "neutral";
    faceDefinition.face.view = { ...VIEW_DEFAULTS };
    headPlaygroundGuides = true;
    headPlaygroundPlanes = false;
    render();
  };
  $("head-playground-reference-toggle").onclick = () => {
    headPlaygroundReferenceVisible = !headPlaygroundReferenceVisible;
    render({ persistState: false });
  };
}

function bindHeadLab() {
  const width = $("head-width");
  if (width)
    width.oninput = () => {
      faceDefinition.face.head.width = Number(width.value);
      render();
    };

  document.querySelectorAll("[data-head-width-preset]").forEach((button) => {
    button.onclick = () => {
      faceDefinition.face.head.width = Number(button.dataset.headWidthPreset);
      render();
    };
  });

  $("head-reset").onclick = () => {
    faceDefinition.face.head.width = 1.1;
    faceDefinition.face.head.height = 1.5;
    faceDefinition.face.head.jawStyle = "neutral";
    faceDefinition.face.head.geometry = { ...HEAD_SHAPE_DEFAULTS };
    faceDefinition.face.view = { ...VIEW_DEFAULTS };
    syncControls();
    render();
  };
}

function activate(view) {
  if (view === "model") modelViewer?.activate();
  else modelViewer?.deactivate();
  if (activeView === "head-playground" && view !== "head-playground" && headPlaygroundPlaying) stopHeadPlaygroundMotion();
  if (activeView === "mouth" && view !== "mouth") stopMouthLoop();
  if (activeView === "eye" && view !== "eye") stopEyeActivities();
  activeView = view;
  document.querySelectorAll(".view").forEach((section) => {
    section.classList.toggle("active", section.id === "view-" + view);
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  if (view === "library") showLibrary();
  if (view === "review") renderReviewLab();
  if (view === "sequence") renderPoseSequenceReview();
  render({ persistState: false });
  if (view === "reference") referencePlates?.refreshOverlay();
}

function bind() {
  const bindings = {
    name: ["name", String],
    "eye-width": ["face.eyes.width", Number],
    "eye-height": ["face.eyes.height", Number],
    "eye-spacing": ["face.eyes.spacing", Number],
    "eye-lid-weight": ["face.eyes.lidWeight", Number],
    "eye-tilt": ["face.eyes.tilt", Number],
    "eye-presentation": ["face.eyes.presentation", String],
    "brow-style": ["face.brows.style", String],
    "brow-width": ["face.brows.width", Number],
    "brow-thickness": ["face.brows.thickness", Number],
    "brow-curve": ["face.brows.curve", Number],
    "brow-angle": ["face.brows.angle", Number],
    "brow-offset": ["face.brows.offsetY", Number],
    "brow-opacity": ["face.brows.opacity", Number],
    "nose-style": ["face.nose.style", String],
    "nose-scale": ["face.nose.scale", Number],
    "nose-offset": ["face.nose.offsetX", Number],
    "mouth-offset": ["face.mouth.offsetY", Number],
  };
  for (const [id, [path, convert]] of Object.entries(bindings)) {
    const input = $(id);
    if (!input) continue;
    input.addEventListener(
      input.type === "range" || id === "name" ? "input" : "change",
      (event) => {
        setPath(path, convert(event.target.value));
        const output = $(id + "-out");
        if (output) output.textContent = Number(input.value).toFixed(2);
        render();
      },
    );
  }

  $("head-jaw").addEventListener("change", (event) => {
    const style = event.target.value;
    if (!HEAD_JAW_STYLES[style]) return;
    faceDefinition.face.head.jawStyle = style;
    faceDefinition.face.head.geometry = {
      ...faceDefinition.face.head.geometry,
      ...HEAD_JAW_STYLES[style].geometry,
    };
    render();
  });

  const constructHeadWidth = $("head-width-construct");
  if (constructHeadWidth)
    constructHeadWidth.addEventListener("input", (event) => {
      faceDefinition.face.head.width = Number(event.target.value);
      setText(
        "head-width-construct-out",
        Number(event.target.value).toFixed(2) + " u",
      );
      render();
    });

  $("mouth-phoneme").addEventListener("change", (event) => {
    faceDefinition.face.mouth.bank = "phonemes";
    const key = event.target.value;
    const pose =
      MOUTH_PHONEMES.find((item) => item.key === key) ||
      (key === "CGKNRSTYZ"
        ? { id: key, key }
        : MOUTH_PHONEMES[MOUTH_PHONEMES.length - 1]);
    stopMouthLoop();
    setMouthPose(pose, true);
  });

  $("reset").onclick = () => {
    stopMouthLoop();
    cancelMouthMorph();
    stopEyeActivities();
    faceDefinition = freshFace();
    mouthDisplayShape = currentMouthTarget();
    syncControls();
    render();
  };
  $("guide-toggle").onchange = render;
  $("grid-toggle").onchange = () =>
    $("stage").classList.toggle("no-grid", !$("grid-toggle").checked);
  $("clear-guide").onclick = () => {
    $("guide-toggle").checked = !$("guide-toggle").checked;
    render();
  };
  $("center-face").onclick = () => {
    faceDefinition.face.nose.offsetX = 0;
    faceDefinition.face.mouth.offsetY = 0;
    faceDefinition.face.eyes.gazeX = 0;
    faceDefinition.face.eyes.gazeY = 0;
    syncControls();
    render();
  };
  document.querySelectorAll("[data-open-lab]").forEach((button) => {
    button.onclick = () => activate(button.dataset.openLab);
  });
  $("export-single-eye").onclick = () => eyeSvgExport(faceDefinition);
  $("package").onclick = () => {
    const state = currentFaceExportState();
    packageExport(state.definition, state.reference);
  };
  $("svg").onclick = () => {
    const state = currentFaceExportState();
    svgExport(state.definition, state.renderOptions);
  };
  $("png").onclick = () => {
    const state = currentFaceExportState();
    pngExport(state.definition, { renderOptions: state.renderOptions });
  };
  $("sticker-png").onclick = () => {
    const state = currentFaceExportState();
    pngExport(state.definition, {
      transparent: true,
      renderOptions: state.renderOptions,
    });
  };
  $("json").onclick = () => jsonExport(faceDefinition);
  document.querySelectorAll("[data-export-element]").forEach((button) => {
    button.onclick = () => {
      const state = currentFaceExportState();
      elementSvgExport(
        state.definition,
        button.dataset.exportElement,
        state.renderOptions,
      );
    };
  });
  $("save").onclick = saveLibrary;
  $("import").onclick = () => $("file").click();
  $("file").onchange = importFile;
  $("new").onclick = () => {
    stopMouthLoop();
    cancelMouthMorph();
    stopEyeActivities();
    faceDefinition = freshFace();
    mouthDisplayShape = currentMouthTarget();
    syncControls();
    render();
    activate("construct");
  };
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => activate(button.dataset.view));
  });
}

function init() {
  modelViewer = initModelViewer();
  referencePlates = initReferencePlates({
    getFaceDefinition: () => faceDefinition,
    setStatus: (message) => setText("status", message),
    onPreviewChange: () => render({ persistState: false, labs: false }),
  });
  try {
    const saved = JSON.parse(localStorage.getItem(sessionKey));
    if (saved) faceDefinition = normalize(saved);
  } catch {}
  mouthDisplayShape = currentMouthTarget();
  syncControls();
  bind();
  bindHeadLab();
  bindHeadPlayground();
  bindLayoutLab();
  bindEyeLab();
  bindMouthLab();
  bindReviewLab();
  bindBodyLab();
  bindHairLab();
  bindAccessoryLab();
  bindClothingLab();
  bindPoseLab();
  bindPoseSequenceReview();

  document.querySelectorAll(".source-ref-image").forEach((image) => {
    image.addEventListener(
      "error",
      () => {
        const figure = image.closest("figure");
        if (!figure || figure.querySelector(".source-ref-fallback")) return;
        const fallback = document.createElement("span");
        fallback.className = "source-ref-fallback";
        fallback.textContent =
          "Preview unavailable — open the original source asset.";
        image.hidden = true;
        const link = image.closest("a");
        if (link) {
          link.append(fallback);
          link.setAttribute(
            "aria-label",
            "Open original source reference image",
          );
        } else {
          figure.append(fallback);
        }
      },
      { once: true },
    );
  });

  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  motionPreference.addEventListener("change", (event) => {
    reducedMotion = event.matches;
    if (reducedMotion && headPlaygroundPlaying) stopHeadPlaygroundMotion();
    syncAutoBlink();
    if (reducedMotion && mouthMorphFrame) {
      cancelAnimationFrame(mouthMorphFrame);
      mouthMorphFrame = 0;
      mouthDisplayShape = currentMouthTarget();
      render({ persistState: false });
    }
    if (reducedMotion && blinkFrame) {
      cancelAnimationFrame(blinkFrame);
      blinkFrame = 0;
      blinkAmount = 0;
      render({ persistState: false, labs: false });
    }
    if (activeView === "eye") renderEyeLab();
  });
  $("stage").classList.toggle("no-grid", !$("grid-toggle").checked);
  $("mouth-stage").classList.toggle("no-guides", !mouthGuides);
  render();
  showLibrary();
  if (activeView === "model") modelViewer?.activate();
}

init();
