// Killzone Third-Person Camera Controller (rebuilt)
// Stable pointer-lock orbit camera with aim zoom; writes yaw/pitch to store for movement/gun systems.

let game;
let erth;
let player = null;

let yaw = 0;
let pitch = 0;
let isAiming = false;
let initialized = false;
let baseFov = 60;

let distance = 9.8;
let height = 3.2;
let lookAhead = 2.4;
let smoothSpeed = 10;
let aimDistance = 7.9;
let aimFov = 48;

const PITCH_MIN = -28 * (Math.PI / 180);
const PITCH_MAX = 35 * (Math.PI / 180);
const SENS = 0.0016;

let viewDX = 0;
let viewDY = 0;
let canvas = null;
let onPointerMove = null;
let onMouseDown = null;
let onMouseUp = null;
let onContextMenu = null;

let _targetPos = new THREE.Vector3();
let _desiredCamPos = new THREE.Vector3();
let _lookAt = new THREE.Vector3();
let _camToTarget = new THREE.Vector3();

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function numAttr(ctx, key, fallback) {
  let v = ctx.getAttribute(key);
  return (typeof v === "number" && Number.isFinite(v)) ? v : fallback;
}

function updateMouseLook() {
  if (typeof document === "undefined" || !canvas) {
    viewDX = 0;
    viewDY = 0;
    return;
  }
  if (document.pointerLockElement !== canvas) {
    viewDX = 0;
    viewDY = 0;
    return;
  }
  yaw -= viewDX * SENS;
  pitch -= viewDY * SENS;
  pitch = clamp(pitch, PITCH_MIN, PITCH_MAX);
  viewDX = 0;
  viewDY = 0;
}

this.init = function(_game) {
  game = _game;
  erth = this.erth;
  player = this.gameObject._internal ? this.gameObject._internal.three : null;

  distance = Math.max(8.8, numAttr(this, "distance", 9.8));
  height = Math.max(3.0, numAttr(this, "height", 3.2));
  lookAhead = Math.max(2.2, numAttr(this, "lookAhead", 2.4));
  smoothSpeed = Math.max(5, numAttr(this, "smoothSpeed", 10));
  aimDistance = Math.max(6.6, distance * 0.8);
  aimFov = Math.max(44, numAttr(this, "aimFov", 48));

  canvas = (game.renderer && game.renderer.domElement) || null;
  if (!canvas) {
    console.error("[KZ Camera] Missing renderer canvas.");
    return;
  }

  onPointerMove = function(e) {
    if (typeof document === "undefined" || document.pointerLockElement !== canvas) return;
    viewDX += e.movementX || 0;
    viewDY += e.movementY || 0;
  };
  onMouseDown = function(e) {
    if (e.button === 2) isAiming = true;
  };
  onMouseUp = function(e) {
    if (e.button === 2) isAiming = false;
  };
  onContextMenu = function(e) { e.preventDefault(); };

  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("mousedown", onMouseDown);
  canvas.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("contextmenu", onContextMenu);
};

this.onStart = function() {
  if (!player || !game || !game.camera) return;
  yaw = player.rotation.y || 0;
  pitch = 0;
  baseFov = game.camera.fov || 60;
  initialized = false;
  erth.store.set("kz_cameraYaw", yaw);
  erth.store.set("kz_cameraPitchX", pitch);
  erth.store.set("kz_isAiming", false);
};

this.update = function(deltaTime) {
  if (!game || !game.camera || !player) return;
  let dt = Math.min(0.1, deltaTime);
  if (dt <= 0) return;

  updateMouseLook();

  let camera = game.camera;
  if (baseFov <= 0) baseFov = camera.fov || 60;

  let d = isAiming ? aimDistance : distance;
  let fovTarget = isAiming ? aimFov : baseFov;

  _targetPos.copy(player.position);
  _targetPos.y += height;

  let cosP = Math.cos(pitch);
  _desiredCamPos.set(
    _targetPos.x - Math.sin(yaw) * cosP * d,
    _targetPos.y + Math.sin(pitch) * d,
    _targetPos.z - Math.cos(yaw) * cosP * d
  );

  let alpha = 1 - Math.exp(-smoothSpeed * dt);
  if (!initialized) {
    camera.position.copy(_desiredCamPos);
    initialized = true;
  } else {
    camera.position.lerp(_desiredCamPos, alpha);
  }

  let forwardX = Math.sin(yaw);
  let forwardZ = Math.cos(yaw);
  _lookAt.set(
    player.position.x + forwardX * lookAhead,
    player.position.y + height * 0.85,
    player.position.z + forwardZ * lookAhead
  );
  camera.lookAt(_lookAt);

  camera.fov += (fovTarget - camera.fov) * Math.min(1, dt * 9);
  camera.updateProjectionMatrix();

  _camToTarget.copy(camera.position).sub(_targetPos);
  if (_camToTarget.length() < 1.8) {
    _camToTarget.normalize().multiplyScalar(1.8);
    camera.position.copy(_targetPos).add(_camToTarget);
  }

  erth.store.set("kz_cameraYaw", yaw);
  erth.store.set("kz_cameraPitchX", pitch);
  erth.store.set("kz_isAiming", isAiming);
};

this.onAttributeChanged = function(key, newValue, _oldValue) {
  if (key === "distance") distance = Math.max(8.8, Number(newValue) || distance);
  if (key === "height") height = Math.max(3.0, Number(newValue) || height);
  if (key === "lookAhead") lookAhead = Math.max(2.2, Number(newValue) || lookAhead);
  if (key === "smoothSpeed") smoothSpeed = Math.max(5, Number(newValue) || smoothSpeed);
  if (key === "aimFov") aimFov = Math.max(44, Number(newValue) || aimFov);
};

this.onStop = function() {
  initialized = false;
};

this.dispose = function() {
  if (canvas && onPointerMove) canvas.removeEventListener("pointermove", onPointerMove);
  if (canvas && onMouseDown) canvas.removeEventListener("mousedown", onMouseDown);
  if (canvas && onMouseUp) canvas.removeEventListener("mouseup", onMouseUp);
  if (canvas && onContextMenu) canvas.removeEventListener("contextmenu", onContextMenu);
  onPointerMove = null;
  onMouseDown = null;
  onMouseUp = null;
  onContextMenu = null;
  canvas = null;
  player = null;
  initialized = false;
  isAiming = false;
};
