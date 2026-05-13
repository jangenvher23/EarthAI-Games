let game;
let inputManager;
let animationController;

let object;
let isMobile = false;
const EVENT = {
  START_GAME: "game_state:start_game",
  END_GAME: "game:end_game",
};

const fpsCameraInfo = {
  position: { x: 0, y: 1, z: 0 },
  rotation: { x: 0, y: -Math.PI, z: 0 },
}

const fpsHandsInfo = {
  position: { x: 0, y: -0.2, z: -0.5 },
  rotation: { x: 0, y: Math.PI / 2, z: 0 },
  scale: { x: 0.08, y: 0.08, z: 0.08 },
}

let fpsCamera = undefined;
let fpsHands = undefined;
let mouseSensitivity = 1;

let motionX = undefined;
let motionY = undefined;

const ASSUMED_DPI = 800;
const pixelsPerCm = ASSUMED_DPI / 2.54;

let isPause = false;
this.init = function (_game) {
  game = _game;
  inputManager = game.inputManager;
  animationController = game.animationController;

  const a = this.attributes;
  const fpsHandsUUID = a.fpsHands;
  mouseSensitivity = pixelsPerCm / (a.mouseSensitivity ?? 1);

  // Camera Position
  fpsCameraInfo.position.x = a.cameraPosition.x ?? 0;
  fpsCameraInfo.position.y = a.cameraPosition.y ?? 1;
  fpsCameraInfo.position.z = a.cameraPosition.z ?? 0;

  // Camera Rotation
  fpsCameraInfo.rotation.x = a.cameraRotation.x ?? 0;
  fpsCameraInfo.rotation.y = a.cameraRotation.y ?? -Math.PI;
  fpsCameraInfo.rotation.z = a.cameraRotation.z ?? 0;

  // Hands Position
  fpsHandsInfo.position.x = a.handsPosition.x ?? 0;
  fpsHandsInfo.position.y = a.handsPosition.y ?? -0.2;
  fpsHandsInfo.position.z = a.handsPosition.z ?? -0.5;

  // Hands Rotation
  fpsHandsInfo.rotation.x = a.handsRotation.x ?? 0;
  fpsHandsInfo.rotation.y = a.handsRotation.y ?? Math.PI / 2;
  fpsHandsInfo.rotation.z = a.handsRotation.z ?? 0;

  // Hands Scale
  fpsHandsInfo.scale.x = a.handsScale.x ?? 1;
  fpsHandsInfo.scale.y = a.handsScale.y ?? 1;
  fpsHandsInfo.scale.z = a.handsScale.z ?? 1;

  fpsHands = game.scene.getObjectByProperty("uuid", fpsHandsUUID);
};

this.onStart = function () {
  console.error(`${this.target.name}.FPS Camera.${this.id}`);
  object = this.target;
  game.player = object;
  game.camera.applyRecoil = () => { };
  isPause = true;

  isMobile = getDevice() === "mobile";
  if (this.attributes.startOnAwake) {
    startGame();
  } else {
    EventBus.instance.subscribe(EVENT.START_GAME, startGame);
  }
};

let cameraInitialized = false;
function startGame() {
  isPause = false;
  if (cameraInitialized) return;

  object.rotation.set(0, 0, 0);

  setupFpsCamera(game.camera, fpsCameraInfo.position, fpsCameraInfo.rotation, 70, 0.01, 1000);
  setupUiCamera(fpsCameraInfo.position, fpsCameraInfo.rotation, 70, 0.01, 1000);
  object.add(fpsCamera);
  object.add(game.uiCamera);

  setupFpsHands(fpsHandsInfo.position, fpsHandsInfo.rotation, fpsHandsInfo.scale);
  fpsCamera.add(fpsHands);

  setupEventListeners();

  if (!isMobile) {
    motionX = inputManager.motions.get("view_x");
    motionY = inputManager.motions.get("view_y");
  } else {
    motionX = { delta: 0 };
    motionY = { delta: 0 };
  }

  fpsCamera.applyRecoil = applyRecoil;
  cameraInitialized = true;
}

function onEndGame(event, data) {
  isPause = true;
}

function setupFpsCamera(camera, position, rotation, fov = 70, near = 0.1, far = 1000) {
  fpsCamera = camera;
  fpsCamera.fov = fov;
  fpsCamera.near = near;
  fpsCamera.far = far;
  fpsCamera.position.set(position.x, position.y, position.z);
  fpsCamera.rotation.set(rotation.x, rotation.y, rotation.z);
  fpsCamera.rotation.order = "YXZ";
  requestPointerLock();
}

function setupUiCamera(position, rotation, fov = 70, near = 0.1, far = 1000) {
  game.uiCamera.fov = fov;
  game.uiCamera.near = near;
  game.uiCamera.far = far;
  game.uiCamera.position.set(position.x, position.y, position.z);
  game.uiCamera.rotation.set(rotation.x, rotation.y, rotation.z);
  game.uiCamera.rotation.order = "YXZ";
}

function setupFpsHands(position, rotation, scale) {
  fpsHands.position.set(position.x, position.y, position.z);
  fpsHands.rotation.set(rotation.x, rotation.y, rotation.z);
  fpsHands.scale.set(scale.x, scale.y, scale.z);
}

let baseYaw = 0;
let basePitch = 0;
let recoilYaw = 0;
let recoilPitch = 0;
this.update = function (deltaTime) {
  if (isPause) return;
  if (!cameraInitialized) return;

  updateMouse();
  updateRecoil(deltaTime);

  fpsCamera.rotation.y = baseYaw + recoilYaw;
  fpsCamera.rotation.x = basePitch + recoilPitch;
  //syncCameraTransform(fpsCamera, game.uiCamera);

  motionX.delta = 0;
  motionY.delta = 0;
}

function syncCameraTransform(source, target) {
  source.updateMatrixWorld();

  target.position.setFromMatrixPosition(source.matrixWorld);
  target.quaternion.setFromRotationMatrix(source.matrixWorld);
}

function updateMouse() {
  if (!isMobile && document.pointerLockElement !== document.body) return;

  baseYaw -= motionX.delta / mouseSensitivity;
  basePitch -= motionY.delta / mouseSensitivity;

  basePitch = THREE.MathUtils.clamp(basePitch, -1.48352, 1.48352);
}

this.onStop = function () {
  removeEventListeners();
};

this.dispose = function () {
  removeEventListeners();
};

let recoilRecovery = 15;
let recoilDamping = 2;
const currentRecoil = { x: 0, y: 0 };
function applyRecoil(x, y, recovery = 15, damping = 2) {
  currentRecoil.x += x;
  currentRecoil.y += y;
  recoilRecovery = recovery;
  recoilDamping = 2 * Math.sqrt(damping);;
}

function updateRecoil(dt) {
  dt = Math.min(dt, 0.033); // Max 30 fps

  const dX = -recoilRecovery * recoilYaw - recoilDamping * currentRecoil.x;
  const dY = -recoilRecovery * recoilPitch - recoilDamping * currentRecoil.y;

  currentRecoil.x += dX * dt;
  currentRecoil.y += dY * dt;

  recoilYaw += currentRecoil.x * dt;
  recoilPitch += currentRecoil.y * dt;
}

let isDragging = false;
let prevX = 0;
let prevY = 0;
function onPointerDown(event) {
  // right side only (optional)
  if (event.clientX < window.innerWidth * 0.5) return;

  isDragging = true;
  prevX = event.clientX;
  prevY = event.clientY;
}

function onPointerMove(event) {
  if (!isDragging) return;
  if (event.clientX < window.innerWidth * 0.5) return;

  // mobile / no pointer lock
  motionX.delta = (event.clientX - prevX) * 4;
  motionY.delta = (event.clientY - prevY) * 4;

  prevX = event.clientX;
  prevY = event.clientY;
}

function onPointerUp(event) {
  isDragging = false;
}

function setupEventListeners() {
  if (!isMobile) document.body.addEventListener("click", requestPointerLock);
  else {
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }
  EventBus.instance.subscribe(EVENT.END_GAME, onEndGame);
}

function removeEventListeners() {
  if (!isMobile) document.body.removeEventListener("click", requestPointerLock);
  else {
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }
  EventBus.instance.unsubscribe(EVENT.START_GAME, startGame);
  EventBus.instance.unsubscribe(EVENT.END_GAME, onEndGame);
}

function requestPointerLock() {
  if (document.pointerLockElement === document.body) return;
  if (globalThis.hoverUi) return;

  document.body.requestPointerLock?.();
}

function getDevice() {
  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i
      .test(navigator.userAgent);
  }

  function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  const type = (isMobileDevice() || isTouchDevice()) ? "mobile" : "desktop";
  return type;
}