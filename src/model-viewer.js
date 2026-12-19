import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const byId = (id) => document.getElementById(id);

function formatTime(value) {
  const seconds = Math.max(0, Number(value) || 0);
  const minutes = Math.floor(seconds / 60);
  return minutes + ":" + (seconds % 60).toFixed(1).padStart(4, "0");
}

function inspectModel(root, clips) {
  const meshes = [];
  const skins = new Set();
  const bones = new Set();
  let morphTargets = 0;
  let nodes = 0;

  root.traverse((object) => {
    nodes += 1;
    if (object.isMesh) meshes.push(object);
    if (object.isSkinnedMesh && object.skeleton) {
      skins.add(object.skeleton);
      object.skeleton.bones.forEach((bone) => bones.add(bone));
    }
    const positions = object.geometry?.morphAttributes?.position;
    if (positions) morphTargets = Math.max(morphTargets, positions.length);
  });

  return {
    nodes,
    meshes: meshes.length,
    skins: skins.size,
    joints: bones.size,
    morphTargets,
    animations: clips.length,
  };
}

export function initModelViewer() {
  const viewport = byId("model-viewport");
  const fileInput = byId("model-file");
  if (!viewport || !fileInput) return { activate() {}, deactivate() {} };

  const status = byId("model-status");
  const fileName = byId("model-file-name");
  const animationSelect = byId("model-animation");
  const playButton = byId("model-play");
  const loopInput = byId("model-loop");
  const scrubber = byId("model-scrub");
  const timeReadout = byId("model-time");
  const skeletonInput = byId("model-skeleton");
  const statistics = byId("model-statistics");
  const placeholder = byId("model-placeholder");

  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let clock = null;
  let mixer = null;
  let activeAction = null;
  let clips = [];
  let modelRoot = null;
  let skeletonHelper = null;
  let framingDistance = 4;
  let active = false;
  let scrubbing = false;
  let lastRenderError = "";

  function setStatus(message, isError = false) {
    if (status) {
      status.textContent = message;
      status.dataset.state = isError ? "error" : "ready";
    }
  }

  function ensureRenderer() {
    if (renderer) return true;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setClearColor(0xefeee9, 1);
      viewport.prepend(renderer.domElement);
      renderer.domElement.setAttribute("aria-label", "Interactive 3D character viewport");

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xefeee9);
      camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
      clock = new THREE.Clock();

      scene.add(new THREE.HemisphereLight(0xf5f1ed, 0x746d67, 2.0));
      const key = new THREE.DirectionalLight(0xffffff, 2.6);
      key.position.set(4, 7, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xe1e6ff, 1.05);
      fill.position.set(-5, 2, -3);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0xffe1d1, 1.25);
      rim.position.set(0, 5, -6);
      scene.add(rim);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.enablePan = true;
      controls.minDistance = 0.05;
      controls.maxDistance = 1000;
      controls.target.set(0, 0, 0);

      const resize = () => {
        if (!renderer || !camera) return;
        const width = Math.max(1, viewport.clientWidth);
        const height = Math.max(1, viewport.clientHeight);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      if ("ResizeObserver" in window) {
        new ResizeObserver(resize).observe(viewport);
      } else {
        window.addEventListener("resize", resize);
      }
      resize();
      return true;
    } catch (error) {
      setStatus("WEBGL INITIALIZATION FAILED — " + (error?.message || error), true);
      return false;
    }
  }

  function updateTimeReadout() {
    if (!activeAction || !scrubber) {
      if (timeReadout) timeReadout.textContent = "0:00.0 / 0:00.0";
      return;
    }
    const duration = activeAction.getClip().duration;
    const current = Math.min(activeAction.time, duration);
    if (!scrubbing) scrubber.value = String(current);
    if (timeReadout) {
      timeReadout.textContent = formatTime(current) + " / " + formatTime(duration);
    }
  }

  function setPlaying(playing) {
    if (!activeAction) return;
    if (playing && activeAction.time >= activeAction.getClip().duration) {
      activeAction.reset();
      mixer.update(0);
    }
    activeAction.paused = !playing;
    if (playButton) playButton.textContent = playing ? "PAUSE" : "PLAY";
    if (playButton) playButton.setAttribute("aria-pressed", String(playing));
  }

  function applyLoopMode() {
    if (!activeAction) return;
    activeAction.setLoop(
      loopInput?.checked ? THREE.LoopRepeat : THREE.LoopOnce,
      loopInput?.checked ? Infinity : 1,
    );
    activeAction.clampWhenFinished = !loopInput?.checked;
  }

  function selectAnimation(index) {
    if (!mixer || !clips[index]) return;
    mixer.stopAllAction();
    activeAction = mixer.clipAction(clips[index]);
    activeAction.reset();
    applyLoopMode();
    activeAction.play();
    activeAction.paused = true;
    if (playButton) {
      playButton.disabled = false;
      playButton.textContent = "PLAY";
      playButton.setAttribute("aria-pressed", "false");
    }
    if (scrubber) {
      scrubber.disabled = false;
      scrubber.min = "0";
      scrubber.max = String(clips[index].duration);
      scrubber.step = "0.001";
      scrubber.value = "0";
    }
    mixer.update(0);
    updateTimeReadout();
  }

  function setCamera(direction) {
    if (!camera || !controls) return;
    const distance = framingDistance;
    if (direction === "left") camera.position.set(-distance, 0, 0);
    else if (direction === "right") camera.position.set(distance, 0, 0);
    else if (direction === "back") camera.position.set(0, 0, -distance);
    else camera.position.set(0, 0, distance);
    camera.lookAt(controls.target);
    controls.update();
  }

  function frameModel(root) {
    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(root);
    if (bounds.isEmpty()) throw new Error("The GLB contains no visible geometry.");
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const span = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(span) || span <= 0) {
      throw new Error("The GLB has invalid or zero-sized geometry.");
    }

    // Centre the imported model as a viewer transform; source vertex data is untouched.
    root.position.sub(center);
    root.updateMatrixWorld(true);
    framingDistance = (span / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.65;
    framingDistance = Math.max(framingDistance, span * 1.15, 0.1);
    camera.near = Math.max(span / 10000, 0.001);
    camera.far = Math.max(span * 100, 100);
    camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0);
    controls.minDistance = Math.max(span * 0.04, 0.01);
    controls.maxDistance = Math.max(span * 30, 10);
    setCamera("front");
  }

  function clearCurrentModel() {
    if (modelRoot && scene) scene.remove(modelRoot);
    if (skeletonHelper && scene) scene.remove(skeletonHelper);
    modelRoot = null;
    skeletonHelper = null;
    mixer = null;
    activeAction = null;
    clips = [];
    if (statistics) statistics.textContent = "NO MODEL DATA";
    if (animationSelect) {
      animationSelect.replaceChildren(new Option("NO ANIMATIONS", ""));
      animationSelect.disabled = true;
    }
    if (playButton) {
      playButton.disabled = true;
      playButton.textContent = "PLAY";
    }
    if (scrubber) {
      scrubber.disabled = true;
      scrubber.value = "0";
    }
    updateTimeReadout();
  }

  async function loadFile(file) {
    if (!file) return;
    if (!/\.glb$/i.test(file.name)) {
      setStatus("PLEASE SELECT A BINARY .GLB FILE.", true);
      return;
    }
    if (!ensureRenderer()) return;

    setStatus("READING " + file.name + " …");
    if (fileName) fileName.textContent = file.name;
    if (placeholder) placeholder.hidden = true;
    clearCurrentModel();

    try {
      const data = await file.arrayBuffer();
      const loader = new GLTFLoader();
      const gltf = await new Promise((resolve, reject) => {
        loader.parse(data, "", resolve, reject);
      });
      modelRoot = gltf.scene || gltf.scenes?.[0];
      if (!modelRoot) throw new Error("No scene was found in this GLB.");

      clips = Array.isArray(gltf.animations) ? gltf.animations : [];
      scene.add(modelRoot);
      frameModel(modelRoot);

      skeletonHelper = new THREE.SkeletonHelper(modelRoot);
      skeletonHelper.visible = Boolean(skeletonInput?.checked);
      skeletonHelper.material.depthTest = true;
      scene.add(skeletonHelper);

      mixer = clips.length ? new THREE.AnimationMixer(modelRoot) : null;
      if (animationSelect) {
        animationSelect.replaceChildren();
        if (clips.length) {
          clips.forEach((clip, index) => {
            const option = new Option(clip.name || "Animation " + (index + 1), String(index));
            animationSelect.add(option);
          });
          animationSelect.disabled = false;
          selectAnimation(0);
        } else {
          animationSelect.add(new Option("NO ANIMATIONS", ""));
          animationSelect.disabled = true;
        }
      }

      const stats = inspectModel(modelRoot, clips);
      if (statistics) {
        statistics.textContent =
          "NODES " + stats.nodes +
          "  /  MESHES " + stats.meshes +
          "  /  SKINS " + stats.skins +
          "  /  JOINTS " + stats.joints +
          "  /  MORPHS " + stats.morphTargets +
          "  /  CLIPS " + stats.animations;
      }
      setStatus("MODEL LOADED — " + stats.meshes + " MESHES / " + stats.joints + " JOINTS");
      if (placeholder) placeholder.hidden = true;
      if (playButton) playButton.disabled = !clips.length;
    } catch (error) {
      clearCurrentModel();
      if (placeholder) placeholder.hidden = false;
      const message = error?.message || String(error);
      setStatus("GLB IMPORT FAILED — " + message, true);
      lastRenderError = message;
    }
  }

  function renderFrame() {
    if (!renderer || !active) return;
    try {
      const delta = Math.min(clock.getDelta(), 0.1);
      if (mixer) mixer.update(delta);
      controls?.update();
      renderer.render(scene, camera);
      updateTimeReadout();
    } catch (error) {
      const message = error?.message || String(error);
      if (message !== lastRenderError) {
        lastRenderError = message;
        setStatus("VIEWPORT ERROR — " + message, true);
      }
    }
  }

  fileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    loadFile(file);
    event.target.value = "";
  });

  viewport.addEventListener("dragover", (event) => {
    event.preventDefault();
    viewport.classList.add("drag-over");
  });
  viewport.addEventListener("dragleave", (event) => {
    if (!viewport.contains(event.relatedTarget)) viewport.classList.remove("drag-over");
  });
  viewport.addEventListener("drop", (event) => {
    event.preventDefault();
    viewport.classList.remove("drag-over");
    loadFile(event.dataTransfer?.files?.[0]);
  });

  animationSelect?.addEventListener("change", () => {
    const index = Number(animationSelect.value);
    if (Number.isInteger(index)) selectAnimation(index);
  });
  playButton?.addEventListener("click", () => {
    if (!activeAction) return;
    setPlaying(activeAction.paused);
  });
  loopInput?.addEventListener("change", applyLoopMode);
  scrubber?.addEventListener("pointerdown", () => { scrubbing = true; });
  scrubber?.addEventListener("pointerup", () => { scrubbing = false; });
  scrubber?.addEventListener("input", () => {
    if (!mixer || !activeAction) return;
    // Temporarily unpause while seeking: a paused AnimationAction has an
    // effective time scale of zero, so mixer.setTime() cannot advance it.
    activeAction.paused = false;
    mixer.setTime(Number(scrubber.value));
    activeAction.paused = true;
    if (playButton) {
      playButton.textContent = "PLAY";
      playButton.setAttribute("aria-pressed", "false");
    }
    updateTimeReadout();
  });
  skeletonInput?.addEventListener("change", () => {
    if (skeletonHelper) skeletonHelper.visible = skeletonInput.checked;
  });
  document.querySelectorAll("[data-model-camera]").forEach((button) => {
    button.addEventListener("click", () => {
      setCamera(button.dataset.modelCamera);
      document.querySelectorAll("[data-model-camera]").forEach((item) => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    });
  });
  byId("model-reset-camera")?.addEventListener("click", () => {
    setCamera("front");
    document.querySelectorAll("[data-model-camera]").forEach((item) => {
      const selected = item.dataset.modelCamera === "front";
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
  });

  return {
    loadFile,
    activate() {
      active = true;
      if (ensureRenderer()) {
        clock?.start();
        renderer.setAnimationLoop(renderFrame);
        renderFrame();
      }
    },
    deactivate() {
      active = false;
      renderer?.setAnimationLoop(null);
    },
  };
}
