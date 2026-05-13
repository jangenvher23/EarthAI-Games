// Solar System — Controller Behavior
// Creates runtime visual elements and manages simulation state
// Keyboard: Space=pause, 1-5=speed, O=toggle orbits, I=toggle info, Esc=close info

let g;

const PLANET_DATA = [
  { name: "Mercury", orbitRadius: 4, color: 0xb5b5b5, info: "Diameter: 4,879 km | Dist: 57.9 million km | Temp: -180°C to 430°C | Moons: 0 | Day: 58.6 days | Year: 88 days | Mercury is the smallest planet in the solar system and the closest to the Sun." },
  { name: "Venus", orbitRadius: 5.5, color: 0xe8cda0, info: "Diameter: 12,104 km | Dist: 108.2 million km | Temp: 462°C (average) | Moons: 0 | Day: 243 days | Year: 225 days | Venus rotates in the opposite direction to most planets, and a single day on Venus is longer than its year." },
  { name: "Earth", orbitRadius: 7, color: 0x4488ff, info: "Diameter: 12,742 km | Dist: 149.6 million km | Temp: 15°C (average) | Moons: 1 | Day: 24 hours | Year: 365.25 days | Earth is the only planet known to have liquid water on its surface." },
  { name: "Mars", orbitRadius: 8.5, color: 0xc1440e, info: "Diameter: 6,779 km | Dist: 227.9 million km | Temp: -65°C (average) | Moons: 2 | Day: 24.6 hours | Year: 687 days | Mars is home to Olympus Mons, the tallest volcano in the solar system — three times the height of Mount Everest." },
  { name: "Jupiter", orbitRadius: 11, color: 0xc88b3a, info: "Diameter: 139,820 km | Dist: 778.5 million km | Temp: -110°C (average) | Moons: 95 | Day: 9.9 hours | Year: 11.86 years | Jupiter's Great Red Spot is a storm larger than Earth that has been raging for over 350 years." },
  { name: "Saturn", orbitRadius: 14, color: 0xe8d191, info: "Diameter: 116,460 km | Dist: 1,434 million km | Temp: -140°C (average) | Moons: 146 | Day: 10.7 hours | Year: 29.46 years | Saturn is less dense than water — if you could find a bathtub big enough, it would float." },
  { name: "Uranus", orbitRadius: 17, color: 0x73d5e8, info: "Diameter: 50,724 km | Dist: 2,871 million km | Temp: -195°C (average) | Moons: 28 | Day: 17.2 hours | Year: 84 years | Uranus is tilted nearly 90 degrees on its side, so it essentially rolls around the Sun like a ball." },
  { name: "Neptune", orbitRadius: 20, color: 0x3f54ba, info: "Diameter: 49,528 km | Dist: 4,495 million km | Temp: -200°C (average) | Moons: 16 | Day: 16.1 hours | Year: 164.8 years | Neptune has the strongest winds in the solar system, reaching speeds of up to 2,100 km/h." }
];

let game;
let store = null;
let starPoints = null;
let starGeom = null;
let starMat = null;
let orbitLines = [];
let showOrbits = true;
let onKeyDown = null;
let onKeyUp = null;
let keyState = Object.create(null);

// UIKit HUD
let uiRoot = null;
let speedText = null;
let pauseText = null;
let infoText = null;
let compareText = null;
let helpText = null;
let selectedPlanet = null;
let comparePlanet = null;
let compareMode = false;
let raycaster = null;
let pointerNdc = null;
let pointerDown = null;
let pointerUp = null;
let pointerDownX = 0;
let pointerDownY = 0;
const PLANET_NAMES = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Moon"];
let planetCandidates = [];
let ambientLightSnapshots = [];
let focusPausedBefore = false;
let focusPauseLock = false;
let rendererSnapshot = null;

function configureRendererForSolarLook(renderer) {
  if (!renderer || rendererSnapshot) return;
  rendererSnapshot = {
    outputColorSpace: renderer.outputColorSpace,
    outputEncoding: renderer.outputEncoding,
    toneMapping: renderer.toneMapping,
    toneMappingExposure: renderer.toneMappingExposure,
    physicallyCorrectLights: renderer.physicallyCorrectLights
  };

  if (THREE.SRGBColorSpace !== undefined) renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  if (THREE.ACESFilmicToneMapping !== undefined) renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  if (renderer.physicallyCorrectLights !== undefined) renderer.physicallyCorrectLights = true;
}

function restoreRendererLook(renderer) {
  if (!renderer || !rendererSnapshot) return;
  if (rendererSnapshot.outputColorSpace !== undefined) renderer.outputColorSpace = rendererSnapshot.outputColorSpace;
  if (rendererSnapshot.outputEncoding !== undefined) renderer.outputEncoding = rendererSnapshot.outputEncoding;
  if (rendererSnapshot.toneMapping !== undefined) renderer.toneMapping = rendererSnapshot.toneMapping;
  if (rendererSnapshot.toneMappingExposure !== undefined) renderer.toneMappingExposure = rendererSnapshot.toneMappingExposure;
  if (rendererSnapshot.physicallyCorrectLights !== undefined) renderer.physicallyCorrectLights = rendererSnapshot.physicallyCorrectLights;
  rendererSnapshot = null;
}

function tuneLightingForNightSide(hostScene) {
  ambientLightSnapshots = [];
  if (!hostScene || !hostScene.traverse) return;
  hostScene.traverse(function(obj) {
    if (!obj || !obj.isLight) return;
    ambientLightSnapshots.push({ light: obj, intensity: obj.intensity });

    // Keep realistic contrast without crushing planet color detail.
    if (obj.isAmbientLight) {
      obj.intensity = Math.min(obj.intensity, 0.024);
    } else if (obj.isHemisphereLight) {
      obj.intensity = Math.min(obj.intensity, 0.026);
    } else if (obj.isDirectionalLight) {
      obj.intensity = Math.min(obj.intensity, 0.11);
    } else if (obj.isPointLight) {
      // Strengthen sun; dim all other fill point lights.
      const parentName = (obj.parent && obj.parent.name) ? obj.parent.name : "";
      if (parentName === "Sun") obj.intensity = Math.max(obj.intensity, 2.35);
      else obj.intensity = Math.min(obj.intensity, 0.08);
    }
  });
}

function restoreLighting() {
  for (let i = 0; i < ambientLightSnapshots.length; i++) {
    let item = ambientLightSnapshots[i];
    if (item && item.light) item.light.intensity = item.intensity;
  }
  ambientLightSnapshots = [];
}

function tunePlanetMaterial(obj) {
  if (!obj || !obj.material) return;
  let mat = obj.material;
  if (mat.map) {
    if ("colorSpace" in mat.map && THREE.SRGBColorSpace) mat.map.colorSpace = THREE.SRGBColorSpace;
    if ("encoding" in mat.map && THREE.sRGBEncoding) mat.map.encoding = THREE.sRGBEncoding;
    mat.map.needsUpdate = true;
  }
  if (mat.roughness !== undefined) mat.roughness = 0.92;
  if (mat.metalness !== undefined) mat.metalness = 0.0;
  if (mat.shininess !== undefined) mat.shininess = 0;
  if (mat.specular && mat.specular.setHex) mat.specular.setHex(0x000000);
  if (mat.emissive && mat.emissive.setHex) mat.emissive.setHex(0x000000);
  if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0;
  if (mat.envMapIntensity !== undefined) mat.envMapIntensity = 0.06;
  mat.needsUpdate = true;
}

function disposeVisuals() {
  for (let i = 0; i < orbitLines.length; i++) {
    let ol = orbitLines[i];
    if (ol.line.parent) ol.line.parent.remove(ol.line);
    ol.geom.dispose();
    ol.mat.dispose();
  }
  orbitLines = [];

  if (starPoints && starPoints.parent) starPoints.parent.remove(starPoints);
  if (starGeom) starGeom.dispose();
  if (starMat) starMat.dispose();
  starPoints = null;
  starGeom = null;
  starMat = null;
}

function getPlanetInfo(name) {
  for (let i = 0; i < PLANET_DATA.length; i++) {
    if (PLANET_DATA[i].name === name) return PLANET_DATA[i];
  }
  if (name === "Moon") {
    return {
      name: "Moon",
      info: "Diameter: 3,474 km | Dist: 384,400 km from Earth | Temp: -173 to 127C | Moons: 0 | Day: 29.5d | Year: 27.3d | Earth's only natural satellite"
    };
  }
  return null;
}

function updateInfoUi() {
  // Dedicated panel behavior handles selected planet info UI.
  if (infoText) infoText.setProperties({ content: "", visibility: "hidden" });
  if (compareText) compareText.setProperties({ content: "", visibility: "hidden" });
}

function clearSelectionAndFocus() {
  selectedPlanet = null;
  comparePlanet = null;
  compareMode = false;
  if (store) {
    store.set("solarSelectedPlanet", "");
    store.set("solarSelectedPlanetInfo", "");
    store.set("solarFocusTarget", "");
    store.set("solarResetView", true);
    if (focusPauseLock) {
      store.set("solarPaused", focusPausedBefore);
    }
    store.set("solarClearSelection", false);
  }
  focusPauseLock = false;
  focusPausedBefore = false;
  updateInfoUi();
}

function selectPlanet(name) {
  if (!name) return;
  if (!selectedPlanet || !compareMode) {
    selectedPlanet = name;
    comparePlanet = null;
  } else if (name === selectedPlanet) {
    comparePlanet = null;
  } else {
    comparePlanet = name;
  }
  const info = getPlanetInfo(name);
  if (store) {
    if (!focusPauseLock) {
      focusPausedBefore = !!store.get("solarPaused");
      focusPauseLock = true;
    }
    store.set("solarSelectedPlanet", name);
    store.set("solarSelectedPlanetInfo", info ? info.info : "");
    store.set("solarFocusTarget", name);
    store.set("solarPaused", true); // freeze planetary motion while focused
  }
  updateInfoUi();
}

function handlePlanetClick(clientX, clientY) {
  if (!raycaster || !pointerNdc || !game || !game.camera || !game.renderer) return;
  let rect = game.renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  pointerNdc.set(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -(((clientY - rect.top) / rect.height) * 2 - 1)
  );
  raycaster.setFromCamera(pointerNdc, game.camera);
  let targets = [];
  for (let i = 0; i < planetCandidates.length; i++) {
    if (planetCandidates[i]) targets.push(planetCandidates[i]);
  }
  if (targets.length === 0) return;

  let hits = raycaster.intersectObjects(targets, true);
  for (let i = 0; i < hits.length; i++) {
    let obj = hits[i].object;
    while (obj && PLANET_NAMES.indexOf(obj.name) === -1) obj = obj.parent;
    if (obj && PLANET_NAMES.indexOf(obj.name) !== -1) {
      selectPlanet(obj.name);
      return;
    }
  }
}

function refreshPlanetCandidates() {
  planetCandidates = [];
  if (!game || !game.scene || !game.scene.getObjectByName) return;
  for (let i = 0; i < PLANET_NAMES.length; i++) {
    let obj = game.scene.getObjectByName(PLANET_NAMES[i]);
    if (obj) {
      obj.traverse(function(child) {
        if (child && child.isMesh) tunePlanetMaterial(child);
      });
      planetCandidates.push(obj);
    }
  }
}

this.init = function(_game) {
  game = _game;
  g = game;
  store = this.erth ? this.erth.store : null;
  raycaster = new THREE.Raycaster();
  pointerNdc = new THREE.Vector2();
  refreshPlanetCandidates();

  // Initialize simulation state
  this.erth.store.set("solarSpeed", 1);
  this.erth.store.set("solarPaused", false);
  this.erth.store.set("solarFocusTarget", "");
  this.erth.store.set("solarResetView", false);
  this.erth.store.set("solarClearSelection", false);
  this.erth.store.set("solarMobilePauseTap", false);
  this.erth.store.set("solarMobileSpeedTap", false);
  this.erth.store.set("solarMobileOrbitTap", false);

  configureRendererForSolarLook(game.renderer);
  createStarField(game.scene);
  createOrbitRings(game.scene);
  tuneLightingForNightSide(game.scene);
  createHUD();

  const canvas = game.renderer && game.renderer.domElement;
  if (canvas) {
    pointerDown = function(e) {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };
    pointerUp = function(e) {
      let dx = e.clientX - pointerDownX;
      let dy = e.clientY - pointerDownY;
      if ((dx * dx + dy * dy) <= 36) handlePlanetClick(e.clientX, e.clientY);
    };
    canvas.addEventListener("pointerdown", pointerDown); // @check-ok pointer picking
    canvas.addEventListener("pointerup", pointerUp); // @check-ok pointer picking
  }

  // Fallback keyboard handling for plain JS behavior runtime.
  onKeyDown = function(e) {
    keyState[e.code] = true;
    if (e.code === "Space" || e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3" || e.code === "Digit4" || e.code === "Digit5" || e.code === "KeyO") {
      e.preventDefault();
    }
  };
  onKeyUp = function(e) {
    keyState[e.code] = false;
  };
  window.addEventListener("keydown", onKeyDown); // @check-ok gameplay hotkeys fallback
  window.addEventListener("keyup", onKeyUp); // @check-ok gameplay hotkeys fallback
};

function createStarField(hostScene) {
  // Source: <Stars radius={300} depth={60} count={5000} factor={4} fade speed={0.5} />
  let count = 5000;
  let positions = new Float32Array(count * 3);
  let sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    let r = 200 + Math.random() * 100;
    let t = Math.random() * Math.PI * 2;
    let p = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(p) * Math.cos(t);
    positions[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
    positions[i * 3 + 2] = r * Math.cos(p);
    sizes[i] = 0.2 + Math.random() * 0.6;
  }
  starGeom = new THREE.BufferGeometry();
  starGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  starMat = new THREE.PointsNodeMaterial({
    color: 0xffffff,
    size: 0.4,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85
  });
  starPoints = new THREE.Points(starGeom, starMat);
  starPoints.userData.isRuntimeOnly = true;
  hostScene.add(starPoints);
}

function createOrbitRings(hostScene) {
  for (let i = 0; i < PLANET_DATA.length; i++) {
    let pd = PLANET_DATA[i];
    let segments = 128;
    let pts = [];
    for (let j = 0; j <= segments; j++) {
      let a = (j / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * pd.orbitRadius, 0, Math.sin(a) * pd.orbitRadius));
    }
    let geom = new THREE.BufferGeometry().setFromPoints(pts);
    let mat = new THREE.LineBasicNodeMaterial({
      color: pd.color,
      transparent: true,
      opacity: 0.3
    });
    let line = new THREE.Line(geom, mat);
    line.userData.isRuntimeOnly = true;
    hostScene.add(line);
    orbitLines.push({ line: line, geom: geom, mat: mat });
  }
}

function createHUD() {
  let renderer = game.renderer;
  if (!renderer || !UIKit || !UIKit.Fullscreen) return;

  uiRoot = new UIKit.Fullscreen(renderer, {
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "stretch",
    padding: 0.02, visibility: "visible"
  });
  uiRoot.userData.isRuntimeOnly = true;
  // UIKit.Fullscreen must be parented to game.uiCamera
  if (game.uiCamera) {
    game.uiCamera.add(uiRoot);
  }
  UIKitPointerEvents.initialize(game);
  UIKitPointerEvents.registerRoot(uiRoot);

  // Top-left: title
  let topRow = new UIKit.Container({
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 0.01, visibility: "visible"
  });

  let titleText = new UIKit.Text({
    content: "Solar System",
    fontSize: 0.035,
    fontColor: new THREE.Color(1, 1, 1), visibility: "visible"
  });
  topRow.add(titleText);

  // Top-right: help hint
  helpText = new UIKit.Text({
    content: "Space:Pause  1-5:Speed  O:Orbits",
    fontSize: 0.018,
    fontColor: new THREE.Color(0.6, 0.6, 0.6), visibility: "visible"
  });
  topRow.add(helpText);
  uiRoot.add(topRow);

  // Middle: planet info (hidden by default)
  infoText = new UIKit.Text({
    content: "",
    fontSize: 0.02,
    fontColor: new THREE.Color(0.9, 0.9, 0.9), visibility: "visible"
  });
  infoText.setProperties({ visibility: 'hidden' });
  uiRoot.add(infoText);

  compareText = new UIKit.Text({
    content: "",
    fontSize: 0.017,
    fontColor: new THREE.Color(0.75, 0.82, 0.95), visibility: "visible"
  });
  compareText.setProperties({ visibility: 'hidden' });
  uiRoot.add(compareText);

  // Bottom: speed/pause indicator
  let bottomRow = new UIKit.Container({
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 0.01,
    gap: 0.02, visibility: "visible"
  });

  speedText = new UIKit.Text({
    content: "Speed: 1.0x",
    fontSize: 0.022,
    fontColor: new THREE.Color(0.7, 0.85, 1.0), visibility: "visible"
  });
  bottomRow.add(speedText);

  pauseText = new UIKit.Text({
    content: "",
    fontSize: 0.022,
    fontColor: new THREE.Color(1.0, 0.6, 0.3), visibility: "visible"
  });
  bottomRow.add(pauseText);
  uiRoot.add(bottomRow);
}

// Keyboard: handled via InputManager (edge-detected in update) — no window.addEventListener needed.
// Bindings declared in behavior config.inputs below.
let _prev_pause = false;
let _prev_toggleOrbits = false;
let _prev_speed = [false, false, false, false, false, false]; // idx 1-5
function pollKeyboard() {
  if (!game) return;
  const im = game.inputManager;

  const curPause = !!((im && im.getAction && im.getAction("solarPause")) || keyState.Space);
  if (curPause && !_prev_pause) {
    game.__solarPaused = !game.__solarPaused;
  }
  _prev_pause = curPause;

  const curOrb = !!((im && im.getAction && im.getAction("solarToggleOrbits")) || keyState.KeyO);
  if (curOrb && !_prev_toggleOrbits) {
    showOrbits = !showOrbits;
    for (let i = 0; i < orbitLines.length; i++) {
      orbitLines[i].line.visible = showOrbits;
    }
  }
  _prev_toggleOrbits = curOrb;

  const keyCodes = [null, "Digit1", "Digit2", "Digit3", "Digit4", "Digit5"];
  for (let i = 1; i <= 5; i++) {
    const cur = !!((im && im.getAction && im.getAction("solarSpeed" + i)) || keyState[keyCodes[i]]);
    if (cur && !_prev_speed[i]) {
      game.__solarSpeedKey = i;
    }
    _prev_speed[i] = cur;
  }
}

function applyMobileHotkeyTaps() {
  if (!store || !game) return;

  const pauseTap = !!store.get("solarMobilePauseTap");
  if (pauseTap) {
    game.__solarPaused = !game.__solarPaused;
    store.set("solarMobilePauseTap", false);
  }

  const orbitTap = !!store.get("solarMobileOrbitTap");
  if (orbitTap) {
    showOrbits = !showOrbits;
    for (let i = 0; i < orbitLines.length; i++) {
      orbitLines[i].line.visible = showOrbits;
    }
    store.set("solarMobileOrbitTap", false);
  }

  const speedTap = !!store.get("solarMobileSpeedTap");
  if (speedTap) {
    this.erth.store.set("solarSpeed", 1);
    game.__solarSpeedKey = undefined;
    store.set("solarMobileSpeedTap", false);
  }
}

this.onEditorAdded = function(editor) {
  let hostScene = editor.scene;
  createStarField(hostScene);
  createOrbitRings(hostScene);
};

this.onEditorUpdate = function() {
  if (starPoints) {
    starPoints.rotation.y += 0.016 * 0.002;
  }
};

this.onEditorDispose = function() {
  disposeVisuals();
};

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  if (planetCandidates.length === 0) refreshPlanetCandidates();
  if (store && store.get("solarClearSelection")) {
    clearSelectionAndFocus();
  }
  pollKeyboard();
  applyMobileHotkeyTaps.call(this);

  // Sync keyboard state to erth.store
  if (game.__solarPaused !== undefined) {
    this.erth.store.set("solarPaused", game.__solarPaused);
  }
  if (game.__solarSpeedKey !== undefined) {
    this.erth.store.set("solarSpeed", game.__solarSpeedKey);
    game.__solarSpeedKey = undefined;
  }

  // Update HUD text
  let speed = this.erth.store.get("solarSpeed") || 1;
  let paused = this.erth.store.get("solarPaused") || false;

  if (speedText) {
    speedText.setProperties({ content: "Speed: " + speed.toFixed(1) + "x" });
  }
  if (pauseText) {
    pauseText.setProperties({ content: paused ? "PAUSED" : "" });
  }

  // Slow star rotation for subtle animation
  if (starPoints) {
    starPoints.rotation.y += deltaTime * 0.002;
  }

  // Update UIKit pointer events
  if (uiRoot) {
    UIKitPointerEvents.update(deltaTime);
  }
};

this.dispose = function() {
  disposeVisuals();
  restoreLighting();
  restoreRendererLook(game ? game.renderer : null);
  starPoints = null;
  starGeom = null;
  starMat = null;

  // Dispose UIKit
  if (uiRoot) {
    UIKitPointerEvents.unregisterRoot(uiRoot);
    UIKitPointerEvents.deinitialize();
    if (uiRoot.parent) uiRoot.parent.remove(uiRoot);
    uiRoot = null;
  }
  if (onKeyDown) window.removeEventListener("keydown", onKeyDown);
  if (onKeyUp) window.removeEventListener("keyup", onKeyUp);
  onKeyDown = null;
  onKeyUp = null;
  keyState = Object.create(null);
  planetCandidates = [];
  speedText = null;
  pauseText = null;
  infoText = null;
  helpText = null;
  store = null;
  game = null;
};
