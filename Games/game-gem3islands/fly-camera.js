let g;

let target;
const UP = new THREE.Vector3(0, 1, 0);
const FORWARD = new THREE.Vector3(0, 0, -1);
const RIGHT = new THREE.Vector3(1, 0, 0);
const INITIAL_LOOK_TARGET = new THREE.Vector3(0, 10, 0);
const MIN_PITCH = -Math.PI * 0.495;
const MAX_PITCH = Math.PI * 0.495;

let game;
let camera = null;
let canvas = null;
let overlay = null;
let overlayTitle = null;
let overlayBlurb = null;
let overlayHintBody = null;
let overlayPanel = null;
let overlayReady = false;
let pointerLocked = false;
let yaw = 0;
let pitch = 0;
let currentFov = 75;

let pointerLockChangeHandler = null;
let canvasClickHandler = null;
let overlayClickHandler = null;
let wheelHandler = null;

let viewAccumDx = 0;
let viewAccumDy = 0;
let pointerMoveHandler = null;

let behaviorSelf = null;

// HUD styling
const HOTKEY_UI_SCALE = 0.62;
const PANEL_WIDTH_MULT = 1.3;
const PANEL_HEIGHT_MULT = 1.15;
const SCRIM_RGBA = "rgba(0, 0, 0, 0.88)";
const MODAL_PANEL_OPACITY = 0.98;
const MODAL_PANEL_BG_RGBA = "rgba(2, 2, 3, " + MODAL_PANEL_OPACITY + ")";
const HK = {
  panelR: 12,
  header: 0x9ca3af,
  label: 0xffffff,
  keyCapBg: 0x2f3540,
  keyCapBgOpacity: 0.88,
  keyBorder: 0xd1d5db,
  divider: 0x4b5563,
  panelBorder: 0x3f3f46,
};

const moveVector = new THREE.Vector3();
const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, "YXZ");

function clamp(value, minValue, maxValue) {
  return Math.max(minValue, Math.min(maxValue, value));
}

function getMovementSpeed() {
  let value = behaviorSelf.getAttribute("movementSpeed");
  return value === undefined || value === null ? 30 : value;
}

function getLookSensitivity() {
  let value = behaviorSelf.getAttribute("lookSensitivity");
  return value === undefined || value === null ? 0.0025 : value;
}

function getMinFov() {
  let value = behaviorSelf.getAttribute("minFov");
  return value === undefined || value === null ? 30 : value;
}

function getMaxFov() {
  let value = behaviorSelf.getAttribute("maxFov");
  return value === undefined || value === null ? 110 : value;
}

function consumeViewDelta() {
  const out = { dx: viewAccumDx, dy: viewAccumDy };
  viewAccumDx = 0;
  viewAccumDy = 0;
  return out;
}

function syncOverlayVisibility() {
  if (!overlay) return;
  overlay.setProperties({ visibility: pointerLocked ? "hidden" : "visible" });
}

function requestPointerLock() {
  if (!canvas || !canvas.requestPointerLock) return;
  canvas.requestPointerLock();
}

function hkSc(n) {
  return Math.max(1, Math.round(Number(n) * HOTKEY_UI_SCALE));
}

function hkScW(n) {
  return Math.max(1, Math.round(Number(n) * HOTKEY_UI_SCALE * PANEL_WIDTH_MULT));
}

function hkScH(n) {
  return Math.max(1, Math.round(Number(n) * HOTKEY_UI_SCALE * PANEL_HEIGHT_MULT));
}

function keyCapOptsForLabel(label) {
  const wide =
    label === "␣" ||
    label === "Tab" ||
    label === "Esc" ||
    label === "RMB" ||
    label === "WASD" ||
    label === "Shift" ||
    label === "Mouse" ||
    label === "Wheel";
  return {
    minWidth: wide ? (label === "␣" ? hkScW(44) : label === "WASD" ? hkScW(52) : hkScW(36)) : hkScW(30),
    height: hkScH(26),
    paddingLeft: hkScW(7),
    paddingRight: hkScW(7),
  };
}

function addHotkeyRow(parent, keyLabel, description) {
  const o = keyCapOptsForLabel(keyLabel);
  const rowOk = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    gap: hkSc(10),
    width: "100%",
    pointerEvents: "none",
  });

  const cap = new UIKit.Container({
    minWidth: o.minWidth,
    height: o.height,
    paddingLeft: o.paddingLeft,
    paddingRight: o.paddingRight,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: hkScH(5),
    borderWidth: 1,
    borderColor: HK.keyBorder,
    backgroundColor: HK.keyCapBg,
    backgroundOpacity: HK.keyCapBgOpacity,
    pointerEvents: "none",
  });
  const keyFont = Math.max(8, keyLabel.length > 2 ? hkScH(11) : hkScH(12));
  cap.add(
    new UIKit.Text({
      text: keyLabel,
      fontSize: keyFont,
      fontWeight: "bold",
      color: "white",
      pointerEvents: "none",
    }),
  );

  const labelWrap = new UIKit.Container({
    flexDirection: "row",
    flexGrow: 1,
    alignItems: "center",
    pointerEvents: "none",
  });
  labelWrap.add(
    new UIKit.Text({
      text: description,
      fontSize: Math.max(8, hkScH(13)),
      color: HK.label,
      pointerEvents: "none",
    }),
  );

  rowOk.add(cap);
  rowOk.add(labelWrap);
  parent.add(rowOk);
}

function hotkeySectionDivider(parent) {
  parent.add(
    new UIKit.Container({
      width: "100%",
      height: 1,
      marginTop: hkScH(2),
      marginBottom: hkScH(2),
      backgroundColor: HK.divider,
      backgroundOpacity: 1,
      pointerEvents: "none",
    }),
  );
}

function createOverlay() {
  if (overlay) return;

  overlayClickHandler = function() {
    requestPointerLock();
  };

  overlay = new UIKit.Fullscreen(game.renderer || game.app?.renderer || game.uiCamera, {
    width: "100%",
    height: "100%",
    positionType: "absolute",
    visibility: "visible",
    backgroundColor: SCRIM_RGBA,
    onClick: overlayClickHandler,
    cursor: "pointer",
  });

  overlayPanel = new UIKit.Container({
    positionType: "absolute",
    left: "50%",
    top: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    flexDirection: "column",
    alignItems: "stretch",
    width: Math.max(Math.round(200 * PANEL_WIDTH_MULT), hkScW(280)),
    gap: hkScH(10),
    padding: hkScW(14),
    paddingTop: hkScH(18),
    paddingBottom: hkScH(18),
    borderRadius: hkScH(HK.panelR),
    backgroundColor: MODAL_PANEL_BG_RGBA,
    opacity: 1,
    borderWidth: 1,
    borderColor: HK.panelBorder,
    visibility: "visible",
    onClick: overlayClickHandler,
    cursor: "pointer",
  });

  overlayTitle = new UIKit.Text({
    text: "Explore the islands",
    color: HK.label,
    fontSize: Math.max(10, hkScH(22)),
    fontWeight: "bold",
    textAlign: "center",
    width: "100%",
    pointerEvents: "none",
    visibility: "visible",
  });
  overlayBlurb = new UIKit.Text({
    text: "Click anywhere to capture the cursor",
    color: HK.header,
    fontSize: Math.max(8, hkScH(12)),
    textAlign: "center",
    width: "100%",
    pointerEvents: "none",
    visibility: "visible",
  });

  overlayHintBody = new UIKit.Container({
    flexDirection: "column",
    gap: hkScH(9),
    width: "100%",
    pointerEvents: "none",
  });
  addHotkeyRow(overlayHintBody, "WASD", "Move forward, back, and strafe");
  addHotkeyRow(overlayHintBody, "␣", "Rise");
  addHotkeyRow(overlayHintBody, "Shift", "Descend");
  hotkeySectionDivider(overlayHintBody);
  addHotkeyRow(overlayHintBody, "Mouse", "Look around");
  addHotkeyRow(overlayHintBody, "Wheel", "Field of view (zoom)");

  overlayPanel.add(overlayTitle, overlayBlurb, overlayHintBody);
  overlay.add(overlayPanel);

  if (!overlayReady && game && game.uiCamera) {
    game.uiCamera.add(overlay);
    overlayReady = true;
  }
  UIKitPointerEvents.initialize(game);
  UIKitPointerEvents.registerRoot(overlay);
  syncOverlayVisibility();
}

function destroyOverlay() {
  if (!overlay) return;
  overlayClickHandler = null;
  if (overlay.parent) overlay.parent.remove(overlay);
  overlay.dispose();
  UIKitPointerEvents.deinitialize();
  overlay = null;
  overlayPanel = null;
  overlayTitle = null;
  overlayBlurb = null;
  overlayHintBody = null;
  overlayReady = false;
}

function syncPlayerToCamera() {
  if (!camera) return;
  target.position.copy(camera.position);
  target.rotation.set(0, yaw, 0);
}

this.init = function(_game) {
  behaviorSelf = this;
  const gameObject = this.gameObject;
  game = _game;
  target = gameObject._internal.three;
  g = game;
  camera = game ? game.camera : null;
  canvas = game && game.renderer ? game.renderer.domElement : null;

  if (!camera) return;

  viewAccumDx = 0;
  viewAccumDy = 0;
  if (canvas && !pointerMoveHandler) {
    pointerMoveHandler = function(e) {
      if (typeof document === "undefined" || document.pointerLockElement !== canvas) return;
      viewAccumDx += e.movementX || 0;
      viewAccumDy += e.movementY || 0;
    };
    canvas.addEventListener("pointermove", pointerMoveHandler, { passive: true });
  }

  currentFov = camera.fov || 75;
  camera.position.copy(this.gameObject.position);
  camera.lookAt(INITIAL_LOOK_TARGET);
  euler.setFromQuaternion(camera.quaternion, "YXZ");
  yaw = euler.y;
  pitch = euler.x;
  syncPlayerToCamera();

  createOverlay();

  // Pointer-lock state polled per-frame in update() via document.pointerLockElement.
  wheelHandler = function(e) {
    if (!camera || !canvas) return;
    e.preventDefault();
    let dy = e.deltaY || 0;
    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= 320;
    const minF = getMinFov();
    const maxF = getMaxFov();
    const nextFov = clamp(camera.fov + dy * 0.06, minF, maxF);
    if (nextFov !== camera.fov) {
      camera.fov = nextFov;
      currentFov = nextFov;
      camera.updateProjectionMatrix();
    }
  };
  if (canvas) {
    canvas.addEventListener("wheel", wheelHandler, { passive: false }); // @check-ok wheel needs preventDefault
  }

  canvasClickHandler = function() {
    if (!pointerLocked) requestPointerLock();
  };
  if (canvas) {
    canvas.addEventListener("click", canvasClickHandler); // @check-ok
  }
};

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  UIKitPointerEvents.update(deltaTime);
  if (!game || !camera || !game.inputManager) return;

  // Poll pointer lock state (no listener)
  const nowLocked = (typeof document !== "undefined") && document.pointerLockElement === canvas;
  if (nowLocked !== pointerLocked) {
    pointerLocked = nowLocked;
    syncOverlayVisibility();
    if (!pointerLocked) {
      viewAccumDx = 0;
      viewAccumDy = 0;
    }
  }

  if (pointerLocked) {
    const { dx, dy } = consumeViewDelta();
    const lookSensitivity = getLookSensitivity();
    yaw -= dx * lookSensitivity;
    pitch -= dy * lookSensitivity;
    pitch = clamp(pitch, MIN_PITCH, MAX_PITCH);

    euler.set(pitch, yaw, 0, "YXZ");
    camera.quaternion.setFromEuler(euler);

    forwardVector.copy(FORWARD).applyQuaternion(camera.quaternion);
    forwardVector.y = 0;
    if (forwardVector.lengthSq() > 0) forwardVector.normalize();

    rightVector.copy(RIGHT).applyQuaternion(camera.quaternion);
    rightVector.y = 0;
    if (rightVector.lengthSq() > 0) rightVector.normalize();

    moveVector.set(0, 0, 0);
    moveVector.addScaledVector(forwardVector, game.inputManager.getMotion("forward") || 0);
    moveVector.addScaledVector(rightVector, game.inputManager.getMotion("lateral") || 0);
    if (game.inputManager.getAction("jump")) moveVector.y += 1;
    if (game.inputManager.getAction("run")) moveVector.y -= 1;

    if (moveVector.lengthSq() > 0) {
      moveVector.normalize().multiplyScalar(getMovementSpeed() * dt);
      camera.position.add(moveVector);
    }
  }

  syncPlayerToCamera();

  if (camera.fov !== currentFov) {
    currentFov = camera.fov;
    camera.updateProjectionMatrix();
  }
};

this.onStop = function() {
  if (canvas && canvasClickHandler) {
    canvas.removeEventListener("click", canvasClickHandler);
    canvasClickHandler = null;
  }
  if (canvas && pointerMoveHandler) {
    canvas.removeEventListener("pointermove", pointerMoveHandler);
    pointerMoveHandler = null;
  }
  if (canvas && wheelHandler) {
    canvas.removeEventListener("wheel", wheelHandler);
    wheelHandler = null;
  }
  viewAccumDx = 0;
  viewAccumDy = 0;
  if (pointerLocked && document.exitPointerLock) {
    document.exitPointerLock();
  }
  destroyOverlay();
  pointerLocked = false;
  behaviorSelf = null;
  game = null;
  camera = null;
  canvas = null;
};
