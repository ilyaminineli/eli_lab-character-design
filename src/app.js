import { DEFAULT, clone, normalize, deriveFace, SPEC } from "./geometry.js";
import { renderFace, renderFaceElement } from "./renderer.js";
import { jsonExport, svgExport, pngExport, packageExport, elementSvgExport } from "./export.js";

let faceDefinition = clone();
const $ = id => document.getElementById(id);
const libraryKey = "eliLab.faceElements.library.v1";
const sessionKey = "eliLab.faceElements.current.v1";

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
    $("status").textContent = "SAVED LOCALLY";
  } catch {
    $("status").textContent = "LOCAL STORAGE UNAVAILABLE";
  }
}

function setText(id, value) {
  $(id).textContent = value;
}

function renderElementThumbnail(element) {
  const svg = renderFaceElement(faceDefinition, element);
  const zoom = {
    eyes: "-0.66 0.48 1.32 0.56",
    nose: "-0.34 0.66 0.68 0.72",
    mouth: "-0.52 0.91 1.04 0.66"
  };
  svg.setAttribute("viewBox", zoom[element]);
  return svg;
}

function render() {
  const metrics = deriveFace(faceDefinition.face);
  $("face-preview").replaceChildren(renderFace(faceDefinition, { guide: $("guide-toggle").checked }));
  for (const element of ["eyes", "nose", "mouth"]) {
    $("element-" + element).replaceChildren(renderElementThumbnail(element));
  }

  const values = {
    "eye-width-out": faceDefinition.face.eyes.width,
    "eye-height-out": faceDefinition.face.eyes.height,
    "eye-spacing-out": faceDefinition.face.eyes.spacing,
    "iris-scale-out": faceDefinition.face.eyes.irisScale,
    "gaze-out": faceDefinition.face.eyes.gaze,
    "nose-scale-out": faceDefinition.face.nose.scale,
    "nose-offset-out": faceDefinition.face.nose.offsetX,
    "mouth-width-out": faceDefinition.face.mouth.width,
    "mouth-opening-out": faceDefinition.face.mouth.opening,
    "mouth-offset-out": faceDefinition.face.mouth.offsetY
  };
  Object.entries(values).forEach(([id, value]) => setText(id, Number(value).toFixed(2)));
  setText("eye-summary", faceDefinition.face.eyes.style.toUpperCase() + " / " + faceDefinition.face.eyes.lid.toUpperCase() + " LID");
  setText("nose-summary", faceDefinition.face.nose.style.toUpperCase() + " / " + Number(faceDefinition.face.nose.scale).toFixed(2) + " SCALE");
  setText("mouth-summary", faceDefinition.face.mouth.phoneme + " / " + metrics.mouth.mode.toUpperCase());
  $("eye-validation").textContent = metrics.validation.eyesSymmetric && metrics.validation.featuresInsideGuide && metrics.validation.mouthInsideGuide ? "PASS" : "CHECK";
  $("eye-validation").classList.toggle("pass", metrics.validation.eyesSymmetric && metrics.validation.featuresInsideGuide && metrics.validation.mouthInsideGuide);
  persist();
}

const bindings = {
  name: ["name", String],
  "eye-style": ["face.eyes.style", String],
  "eye-lid": ["face.eyes.lid", String],
  "eye-iris": ["face.eyes.iris", String],
  "eye-width": ["face.eyes.width", Number],
  "eye-height": ["face.eyes.height", Number],
  "eye-spacing": ["face.eyes.spacing", Number],
  "iris-scale": ["face.eyes.irisScale", Number],
  gaze: ["face.eyes.gaze", Number],
  "nose-style": ["face.nose.style", String],
  "nose-scale": ["face.nose.scale", Number],
  "nose-offset": ["face.nose.offsetX", Number],
  "mouth-phoneme": ["face.mouth.phoneme", String],
  "mouth-width": ["face.mouth.width", Number],
  "mouth-opening": ["face.mouth.opening", Number],
  "mouth-offset": ["face.mouth.offsetY", Number]
};

function setPath(path, value) {
  const keys = path.split(".");
  let target = faceDefinition;
  for (const key of keys.slice(0, -1)) target = target[key];
  target[keys[keys.length - 1]] = value;
}

function syncControls() {
  for (const [id, [path]] of Object.entries(bindings)) {
    const value = path.split(".").reduce((object, key) => object[key], faceDefinition);
    $(id).value = value;
  }
}

function readLibrary() {
  try { return JSON.parse(localStorage.getItem(libraryKey) || "[]"); }
  catch { return []; }
}

function saveLibrary() {
  const list = readLibrary();
  const index = list.findIndex(item => item.id === faceDefinition.id);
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
    empty.textContent = "NO SAVED FACES YET / USE “SAVE FACE TO LIBRARY” IN THE CONSTRUCTOR.";
    host.append(empty);
    return;
  }
  list.forEach(item => {
    const card = document.createElement("article");
    card.className = "card";
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    thumb.append(renderFace(normalize(item), { guide: true }));
    const title = document.createElement("h3");
    title.textContent = item.name || "Untitled face";
    const date = document.createElement("p");
    date.textContent = "UPDATED " + new Date(item.updatedAt || item.createdAt).toLocaleDateString();
    const open = document.createElement("button");
    open.textContent = "OPEN";
    open.onclick = () => {
      faceDefinition = normalize(item);
      syncControls();
      render();
      activate("construct");
    };
    const remove = document.createElement("button");
    remove.textContent = "DELETE";
    remove.onclick = () => {
      localStorage.setItem(libraryKey, JSON.stringify(readLibrary().filter(entry => entry.id !== item.id)));
      showLibrary();
    };
    card.append(thumb, title, date, open, remove);
    host.append(card);
  });
}

function activate(view) {
  document.querySelectorAll(".view").forEach(section => section.classList.remove("active"));
  $("view-" + view).classList.add("active");
  document.querySelectorAll("[data-view]").forEach(button => button.classList.toggle("active", button.dataset.view === view));
  if (view === "library") showLibrary();
}

function importFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      faceDefinition = normalize(JSON.parse(reader.result));
      syncControls();
      render();
      activate("construct");
    } catch (error) {
      alert("Face import failed: " + error.message);
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function bind() {
  for (const [id, [path, convert]] of Object.entries(bindings)) {
    const input = $(id);
    input.addEventListener(input.type === "range" || id === "name" ? "input" : "change", event => {
      setPath(path, convert(event.target.value));
      render();
    });
  }

  $("reset").onclick = () => {
    faceDefinition = freshFace();
    syncControls();
    render();
  };
  $("guide-toggle").onchange = render;
  $("grid-toggle").onchange = () => $("stage").classList.toggle("no-grid", !$("grid-toggle").checked);
  $("clear-guide").onclick = () => {
    $("guide-toggle").checked = !$("guide-toggle").checked;
    render();
  };
  $("center-face").onclick = () => {
    faceDefinition.face.nose.offsetX = 0;
    faceDefinition.face.mouth.offsetY = 0;
    faceDefinition.face.eyes.gaze = 0;
    syncControls();
    render();
  };

  $("package").onclick = () => packageExport(faceDefinition);
  $("svg").onclick = () => svgExport(faceDefinition);
  $("png").onclick = () => pngExport(faceDefinition);
  $("json").onclick = () => jsonExport(faceDefinition);
  document.querySelectorAll("[data-export-element]").forEach(button => {
    button.addEventListener("click", () => elementSvgExport(faceDefinition, button.dataset.exportElement));
  });

  $("save").onclick = saveLibrary;
  $("import").onclick = () => $("file").click();
  $("file").onchange = importFile;
  $("new").onclick = () => {
    faceDefinition = freshFace();
    syncControls();
    render();
    activate("construct");
  };
  document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => activate(button.dataset.view));
  });
}

function init() {
  try {
    const saved = JSON.parse(localStorage.getItem(sessionKey));
    if (saved) faceDefinition = normalize(saved);
  } catch { /* Start from the canonical face defaults. */ }
  syncControls();
  bind();
  $("stage").classList.toggle("no-grid", !$("grid-toggle").checked);
  render();
  showLibrary();
}

init();
