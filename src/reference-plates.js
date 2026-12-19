import { renderFaceElement } from "./renderer.js";
import { traceImageBlob } from "./vector-trace.js";

const DATABASE = "eliLab.referencePlates";
const STORE = "plates";
const CALIBRATION_KEY = "eliLab.referencePlates.calibration.v1";
const MAIN_PREVIEW_KEY = "eliLab.referencePlates.mainPreview.v1";
const MAX_FILE_SIZE = 30 * 1024 * 1024;

const PLATES = [
  { id: "head-front", label: "HEAD / FRONT", hint: "Neutral front render", yaw: 0 },
  { id: "head-left-45", label: "HEAD / LEFT 45°", hint: "Left three-quarter render", yaw: -45 },
  { id: "head-right-45", label: "HEAD / RIGHT 45°", hint: "Right three-quarter render", yaw: 45 },
  { id: "head-left-profile", label: "HEAD / LEFT PROFILE", hint: "Left profile render", yaw: -90 },
  { id: "head-right-profile", label: "HEAD / RIGHT PROFILE", hint: "Right profile render", yaw: 90 },
];

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB is unavailable in this browser."));
      return;
    }
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) {
        database.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local plate storage."));
  });
}

function requestValue(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Local plate storage failed."));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Local plate storage failed."));
    transaction.onabort = () => reject(transaction.error || new Error("Local plate storage was interrupted."));
  });
}

function readCalibration() {
  try {
    const value = JSON.parse(localStorage.getItem(CALIBRATION_KEY) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function initReferencePlates({
  getFaceDefinition,
  setStatus = () => {},
  onPreviewChange = () => {},
}) {
  const $ = (id) => document.getElementById(id);
  const canvas = $("reference-canvas");
  const stage = $("reference-image-stage");
  const image = $("reference-image");
  const overlay = $("reference-overlay");
  const empty = $("reference-empty");
  const roleButtons = Array.from(document.querySelectorAll("[data-reference-role]"));
  const calibration = readCalibration();
  const records = new Map();
  let databasePromise = null;
  let selectedRole = "head-front";
  let mainPreviewRole = localStorage.getItem(MAIN_PREVIEW_KEY) || null;
  let activeUrl = null;
  let resizeObserver = null;

  const currentCalibration = () => {
    const fallback = { opacity: 0.68, scale: 1, x: 0, y: 0 };
    return { ...fallback, ...(calibration[selectedRole] || {}) };
  };

  function saveCalibration() {
    const next = currentCalibration();
    calibration[selectedRole] = next;
    try {
      localStorage.setItem(CALIBRATION_KEY, JSON.stringify(calibration));
    } catch {
      setStatus("ALIGNMENT NOT SAVED");
    }
  }

  function updateTraceControls() {
    const record = records.get(selectedRole);
    const traceButton = $("reference-trace");
    const useButton = $("reference-use-vector");
    const stopButton = $("reference-stop-vector");
    const status = $("reference-trace-status");
    if (traceButton) {
      traceButton.disabled = !record;
      traceButton.textContent = record?.trace ? "↻ RETRACE VECTOR" : "TRACE IMAGE TO VECTOR";
    }
    if (useButton) {
      useButton.disabled = !record?.trace;
      useButton.textContent =
        mainPreviewRole === selectedRole
          ? "VECTOR IS ACTIVE IN FACE ASSEMBLY"
          : "USE VECTOR IN FACE ASSEMBLY";
    }
    if (stopButton) stopButton.disabled = !mainPreviewRole;
    if (status) {
      status.textContent = record?.trace
        ? "VECTOR READY / " + record.trace.contourCount + " CONTOURS"
        : "NO VECTOR TRACE";
    }
  }

  function updateCalibrationUI() {
    const value = currentCalibration();
    const fields = [
      ["reference-overlay-opacity", "opacity", Number],
      ["reference-overlay-scale", "scale", Number],
      ["reference-overlay-x", "x", Number],
      ["reference-overlay-y", "y", Number],
    ];
    for (const [id, key] of fields) {
      const input = $(id);
      if (input) input.value = value[key];
    }
    $("reference-opacity-value").textContent = Math.round(value.opacity * 100) + "%";
    $("reference-scale-value").textContent = Math.round(value.scale * 100) + "%";
    $("reference-x-value").textContent = value.x + "%";
    $("reference-y-value").textContent = value.y + "%";
    const enabled = PLATES.some((plate) => plate.id === selectedRole && Number.isFinite(plate.yaw)) && records.has(selectedRole);
    $("reference-overlay-toggle").disabled = !enabled;
    for (const id of [
      "reference-overlay-opacity",
      "reference-overlay-scale",
      "reference-overlay-x",
      "reference-overlay-y",
    ]) {
      $(id).disabled = !enabled;
    }
    $("reference-overlay-toggle").checked =
      enabled && $("reference-overlay-toggle").dataset.enabled !== "false";
    updateTraceControls();
  }

  function clearOverlay() {
    overlay.replaceChildren();
    overlay.hidden = true;
  }

  function renderOverlay() {
    clearOverlay();
    if (
      !PLATES.some((plate) => plate.id === selectedRole) ||
      !records.has(selectedRole) ||
      !$("reference-overlay-toggle").checked
    ) {
      return;
    }

    const definition = structuredClone(getFaceDefinition());
    const plate = PLATES.find((item) => item.id === selectedRole);
    if (definition.face && plate) {
      definition.face.view = { ...definition.face.view, yaw: plate.yaw, pitch: 0, roll: 0 };
    }
    for (const element of ["brows", "eyes", "nose", "mouth"]) {
      const svg = renderFaceElement(definition, element);
      svg.classList.add("reference-face-layer");
      svg.setAttribute("aria-hidden", "true");
      overlay.append(svg);
    }
    const value = currentCalibration();
    overlay.style.opacity = String(value.opacity);
    overlay.style.transform =
      "translate(" + value.x + "%, " + value.y + "%) scale(" + value.scale + ")";
    overlay.hidden = false;
  }

  function updateImageSize() {
    if (!image.naturalWidth || !image.naturalHeight || !canvas.clientWidth || !canvas.clientHeight) {
      return;
    }
    const scale = Math.min(
      canvas.clientWidth / image.naturalWidth,
      canvas.clientHeight / image.naturalHeight,
    );
    stage.style.width = Math.max(1, image.naturalWidth * scale) + "px";
    stage.style.height = Math.max(1, image.naturalHeight * scale) + "px";
  }

  function revokeActiveUrl() {
    if (activeUrl) URL.revokeObjectURL(activeUrl);
    activeUrl = null;
  }

  function updateRoleButtons() {
    for (const button of roleButtons) {
      const role = button.dataset.referenceRole;
      const record = records.get(role);
      button.classList.toggle("active", role === selectedRole);
      button.classList.toggle("has-plate", Boolean(record));
      button.dataset.hasVector = String(Boolean(record?.trace));
      button.setAttribute("aria-pressed", String(role === selectedRole));
      const state = button.querySelector("[data-plate-state]");
      if (state) state.textContent = record?.trace ? "VECTOR" : record ? "READY" : "EMPTY";
    }
  }

  function selectRole(role) {
    if (!PLATES.some((plate) => plate.id === role)) return;
    selectedRole = role;
    revokeActiveUrl();
    const record = records.get(role);
    $("reference-role-title").textContent = PLATES.find((plate) => plate.id === role).label;
    $("reference-role-hint").textContent = PLATES.find((plate) => plate.id === role).hint;
    $("reference-file-name").textContent = record ? record.name : "NO IMAGE LOADED";
    $("reference-image-info").textContent = record
      ? record.width + " × " + record.height + " PX"
      : "IMAGE DIMENSIONS / NOT SET";
    image.hidden = !record;
    if (record) {
      activeUrl = URL.createObjectURL(record.blob);
      image.src = activeUrl;
      stage.hidden = false;
      empty.hidden = true;
      image.onload = () => {
        updateImageSize();
        renderOverlay();
      };
      image.onerror = () => {
        setStatus("PLATE PREVIEW FAILED");
        empty.hidden = false;
        empty.textContent = "IMAGE PREVIEW FAILED / RE-IMPORT THIS PLATE.";
      };
    } else {
      image.removeAttribute("src");
      stage.hidden = true;
      empty.hidden = false;
      empty.textContent = "NO REFERENCE PLATE / IMPORT AN IMAGE FOR THIS VIEW.";
    }
    $("reference-remove").disabled = !record;
    updateRoleButtons();
    updateCalibrationUI();
    updateTraceControls();
    renderOverlay();
  }

  async function getDatabase() {
    if (!databasePromise) databasePromise = openDatabase();
    return databasePromise;
  }

  async function storeRecord(record) {
    const database = await getDatabase();
    const transaction = database.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(record);
    await transactionDone(transaction);
  }

  async function removeRecord(role) {
    const database = await getDatabase();
    const transaction = database.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).delete(role);
    await transactionDone(transaction);
  }

  async function loadRecords() {
    const database = await getDatabase();
    const transaction = database.transaction(STORE, "readonly");
    const result = await requestValue(transaction.objectStore(STORE).getAll());
    for (const record of result) records.set(record.id, record);
    updateRoleButtons();
    selectRole(selectedRole);
    onPreviewChange();
  }

  function loadImageDimensions(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const probe = new Image();
      probe.onload = () => {
        const dimensions = { width: probe.naturalWidth, height: probe.naturalHeight };
        URL.revokeObjectURL(url);
        resolve(dimensions);
      };
      probe.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("The selected file could not be decoded as an image."));
      };
      probe.src = url;
    });
  }

  async function importImage(file, role = selectedRole, refresh = true) {
    if (!file) return false;
    if (!file.type.startsWith("image/")) {
      setStatus("CHOOSE AN IMAGE FILE");
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      setStatus("IMAGE TOO LARGE / MAX 30 MB");
      return false;
    }
    try {
      const dimensions = await loadImageDimensions(file);
      const record = {
        id: role,
        name: file.name,
        type: file.type,
        width: dimensions.width,
        height: dimensions.height,
        updatedAt: new Date().toISOString(),
        blob: file,
      };
      await storeRecord(record);
      records.set(role, record);
      if (mainPreviewRole === role) {
        mainPreviewRole = null;
        localStorage.removeItem(MAIN_PREVIEW_KEY);
        onPreviewChange();
      }
      if (refresh) {
        updateRoleButtons();
        selectRole(selectedRole);
        setStatus("REFERENCE PLATE SAVED LOCALLY");
      }
      return true;
    } catch (error) {
      setStatus("PLATE IMPORT FAILED");
      $("reference-file-name").title = error?.message || String(error);
      return false;
    }
  }

  function inferReferenceRole(fileName) {
    const name = fileName.toLowerCase().replace(/\\/g, "/").split("/").pop() || "";
    const dot = name.lastIndexOf(".");
    const base = (dot > 0 ? name.slice(0, dot) : name).replace(/[_-]+/g, " ").trim();
    if (/front/.test(base)) return "head-front";
    if (/(left|l) ?45|45 ?(left|l)|l45/.test(base)) return "head-left-45";
    if (/(right|r) ?45|45 ?(right|r)|r45/.test(base)) return "head-right-45";
    if (/left profile|profile left|^left$|^l$|^l profile$/.test(base)) return "head-left-profile";
    if (/right profile|profile right|^right$|^r$|^r profile$/.test(base)) return "head-right-profile";
    return null;
  }

  async function importReferenceSet(files) {
    const imported = [];
    const skipped = [];
    for (const file of files) {
      const role = inferReferenceRole(file.name);
      if (!role) {
        skipped.push(file.name);
        continue;
      }
      if (await importImage(file, role, false)) imported.push(role);
    }
    updateRoleButtons();
    selectRole(selectedRole);
    if (imported.length) {
      setStatus("IMPORTED " + imported.length + " REFERENCE VIEWS" + (skipped.length ? " / " + skipped.length + " UNMATCHED" : ""));
    } else {
      setStatus("NO REFERENCE FILENAMES MATCHED / USE FRONT, L45, R45, L, R");
    }
  }

  function updateOverlayControl(id, key, convert = Number) {
    const input = $(id);
    input.addEventListener("input", () => {
      const value = currentCalibration();
      value[key] = convert(input.value);
      calibration[selectedRole] = value;
      if (key === "opacity") $("reference-opacity-value").textContent = Math.round(value.opacity * 100) + "%";
      if (key === "scale") $("reference-scale-value").textContent = Math.round(value.scale * 100) + "%";
      if (key === "x") $("reference-x-value").textContent = value.x + "%";
      if (key === "y") $("reference-y-value").textContent = value.y + "%";
      renderOverlay();
      saveCalibration();
      if (mainPreviewRole === selectedRole) onPreviewChange();
    });
  }

  for (const button of roleButtons) {
    button.addEventListener("click", () => selectRole(button.dataset.referenceRole));
  }

  $("reference-import").addEventListener("click", () => $("reference-file").click());
  $("reference-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    await importImage(file);
    event.target.value = "";
  });
  $("reference-import-set").addEventListener("click", () => $("reference-files").click());
  $("reference-files").addEventListener("change", async (event) => {
    const files = Array.from(event.target.files || []);
    await importReferenceSet(files);
    event.target.value = "";
  });

  $("reference-trace").addEventListener("click", async () => {
    const record = records.get(selectedRole);
    if (!record) return;
    const button = $("reference-trace");
    button.disabled = true;
    setStatus("TRACING REFERENCE / BUILDING VECTOR");
    try {
      const trace = await traceImageBlob(record.blob);
      const updated = {
        ...record,
        trace,
        tracedAt: new Date().toISOString(),
      };
      await storeRecord(updated);
      records.set(selectedRole, updated);
      updateRoleButtons();
      updateTraceControls();
      setStatus("VECTOR TRACE READY / " + trace.contourCount + " CONTOURS");
    } catch (error) {
      setStatus("VECTOR TRACE FAILED");
      $("reference-trace-status").title = error?.message || String(error);
    } finally {
      button.disabled = !records.has(selectedRole);
    }
  });

  $("reference-use-vector").addEventListener("click", () => {
    const record = records.get(selectedRole);
    if (!record?.trace) return;
    mainPreviewRole = selectedRole;
    try {
      localStorage.setItem(MAIN_PREVIEW_KEY, mainPreviewRole);
    } catch {
      setStatus("VECTOR PREVIEW SET / LOCAL SAVE UNAVAILABLE");
    }
    updateTraceControls();
    onPreviewChange();
    setStatus("VECTOR HEAD IS NOW THE FACE ASSEMBLY PREVIEW");
  });

  $("reference-stop-vector").addEventListener("click", () => {
    mainPreviewRole = null;
    localStorage.removeItem(MAIN_PREVIEW_KEY);
    updateTraceControls();
    onPreviewChange();
    setStatus("PROCEDURAL HEAD PREVIEW RESTORED");
  });

  $("reference-remove").addEventListener("click", async () => {
    if (!records.has(selectedRole)) return;
    try {
      await removeRecord(selectedRole);
      records.delete(selectedRole);
      if (mainPreviewRole === selectedRole) {
        mainPreviewRole = null;
        localStorage.removeItem(MAIN_PREVIEW_KEY);
        onPreviewChange();
      }
      selectRole(selectedRole);
      setStatus("REFERENCE PLATE REMOVED");
    } catch {
      setStatus("COULD NOT REMOVE PLATE");
    }
  });

  $("reference-overlay-toggle").addEventListener("change", (event) => {
    event.target.dataset.enabled = String(event.target.checked);
    renderOverlay();
  });

  updateOverlayControl("reference-overlay-opacity", "opacity");
  updateOverlayControl("reference-overlay-scale", "scale");
  updateOverlayControl("reference-overlay-x", "x");
  updateOverlayControl("reference-overlay-y", "y");

  $("reference-reset-alignment").addEventListener("click", () => {
    calibration[selectedRole] = { opacity: 0.68, scale: 1, x: 0, y: 0 };
    $("reference-overlay-toggle").checked = true;
    $("reference-overlay-toggle").dataset.enabled = "true";
    updateCalibrationUI();
    renderOverlay();
    saveCalibration();
    if (mainPreviewRole === selectedRole) onPreviewChange();
  });

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(updateImageSize);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", updateImageSize);
  }

  loadRecords().catch((error) => {
    setStatus("LOCAL PLATE STORAGE UNAVAILABLE");
    $("reference-empty").textContent =
      "LOCAL IMAGE STORAGE IS UNAVAILABLE IN THIS BROWSER. " + (error?.message || "");
  });

  return {
    refreshOverlay: renderOverlay,
    getFacePreview() {
      const record = mainPreviewRole ? records.get(mainPreviewRole) : null;
      const plate = PLATES.find((item) => item.id === mainPreviewRole);
      if (!record?.trace || !plate) return null;
      const value = { opacity: 0.68, scale: 1, x: 0, y: 0, ...(calibration[mainPreviewRole] || {}) };
      return {
        trace: record.trace,
        yaw: plate.yaw,
        calibration: {
          ...value,
          opacity: 1,
          aspectRatio: record.width / Math.max(1, record.height),
        },
        role: mainPreviewRole,
        label: plate.label,
      };
    },
    destroy() {
      resizeObserver?.disconnect();
      revokeActiveUrl();
    },
  };
}
