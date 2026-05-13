let game = undefined;
let inputManager = undefined;

let isoCamera = undefined;
const raycaster = new THREE.Raycaster();
this.init = function (_game) {
  game = _game;
  inputManager = _game.inputManager;

  if (!game.mouseRayTarget) game.mouseRayTarget = [];
  const defaultMouseTarget = game.scene.getObjectByProperty("uuid", this.attributes.defaultMouseTarget);
  game.mouseRayTarget.push(defaultMouseTarget);

  raycaster.layers.set(0);
  game.cameraEvents = {
    isPanning: false,
    onHud: false,
    indicator: undefined,
    raycaster: raycaster,
  }
}

this.onStart = function () {
  console.error("ISO Camera", this.id);

  game.player = this.target;
  game.cameraControl.pause();
  const cameraPosition = new THREE.Vector3(0, 40, 0);
  const cameraRotation = new THREE.Vector3(-Math.PI / 3, THREE.MathUtils.degToRad(-45), 0);
  setupIsoCamera(game.camera, cameraPosition, cameraRotation);

  EventBus.instance.subscribe('game:start', onGameStart);
}

let isPaused = true;
function onGameStart(event, data) {
  isPaused = false;

  document.addEventListener("wheel", onMouseWheel, false);
  document.addEventListener("mousedown", onMouseDown, false);
  document.addEventListener("mouseup", onMouseUp, false);
  document.addEventListener("mousemove", onMouseMove, false);
  document.addEventListener("keydown", onKeyDown, false);
  document.addEventListener("keyup", onKeyUp, false);
}

let frame = 0;
let updateMouseTarget = false;
this.update = function (deltaTime) {
  if (isPaused) return;

  frame++;
  if (frame < 30) return;
  updateMouseTarget = true;
  frame = 0;
}

function setupIsoCamera(camera, position, rotation, fov = 70, near = 0.1, far = 1000) {
  /**** Convert to Ortho ****
    const aspect = window.innerWidth / window.innerHeight;
    const halfHeight = 40 * Math.tan(THREE.MathUtils.degToRad(fov) / 2);
    const halfWidth = halfHeight * aspect;
    const orthoCamera = new THREE.OrthographicCamera(
      -halfWidth,
      halfWidth,
      halfHeight,
      -halfHeight,
      0.1,
      2000
    );
    camera = orthoCamera; 
  *****************************/

  isoCamera = camera;
  // isoCamera.fov = fov;
  // isoCamera.near = near;
  // isoCamera.far = far;
  isoCamera.position.set(position.x, position.y, position.z);
  isoCamera.rotation.set(rotation.x, rotation.y, rotation.z);
  isoCamera.rotation.order = "YXZ";

  // game.uiCamera.fov = fov;
  // game.uiCamera.near = near;
  // game.uiCamera.far = far;
  // game.uiCamera.position.set(position.x, position.y, position.z);
  // game.uiCamera.rotation.set(rotation.x, rotation.y, rotation.z);
  // game.uiCamera.rotation.order = "YXZ";
}

const coords = new THREE.Vector2();
const zoomSpeed = 10;
const panSpeed = 0.05;
const maxZoomOut = 150;
const cameraTargetPosition = new THREE.Vector3(0, 40, 0);
function onMouseWheel(event) {
  const cX = (event.clientX / window.innerWidth) * 2 - 1;
  const cY = -(event.clientY / window.innerHeight) * 2 + 1;

  let delta = event.deltaY;
  if (event.deltaMode === 0) delta *= 0.01;
  else if (event.deltaMode === 1) delta *= 0.3;
  else if (event.deltaMode === 2) delta *= 1.0;

  if (Math.abs(delta) < 0.02) {
    delta = Math.sign(delta) * 0.02;
  }

  delta = Math.sign(delta) * Math.min(Math.abs(delta), 1);

  zoom({ x: cX, y: cY }, delta);
}

function zoom(_coords, _deltaY) {
  try {
    coords.set(_coords.x, _coords.y);
    raycaster.setFromCamera(coords, isoCamera);
    const hits = raycaster.intersectObjects(game.mouseRayTarget, true);
    const zoomAmount = zoomSpeed * 0.01;

    if (_deltaY < 0) zoomIn(hits, zoomAmount);
    else zoomOut(hits, zoomAmount);

  } catch (error) {
    console.error("ZOOM ERROR:", error);
  }
};

function zoomIn(hits, zoomAmount) {
  if (isoCamera.position.y < 2) return;
  if (hits.length === 0) return;

  cameraTargetPosition.copy(hits[0].point);
  isoCamera.position.lerp(cameraTargetPosition, zoomAmount);
}

function zoomOut(hits, zoomAmount) {
  if (isoCamera.position.y > maxZoomOut) return;

  cameraTargetPosition.set(0, 0, 0);
  if (hits.length === 0) {
    cameraTargetPosition.set(0, maxZoomOut, 0);
  } else {
    cameraTargetPosition.copy(isoCamera.position).sub(hits[0].point).normalize();
    cameraTargetPosition.y = maxZoomOut;
  }

  isoCamera.position.lerp(cameraTargetPosition, zoomAmount);
}

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
function pan(event) {
  if (!isMiddleMouseHeld) return;
  if (event.movementX === 0 && event.movementY === 0) return;

  const dpr = window.devicePixelRatio || 1;
  const mX = -event.movementX * panSpeed / dpr;
  const mY = event.movementY * panSpeed / dpr;

  moveCamera(mX, mY);
  //console.error("Camera Panning");
}

function moveCamera(movementX, movementY) {
  game.cameraEvents.isPanning = true;
  isoCamera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();

  right.crossVectors(forward, isoCamera.up).normalize();
  cameraTargetPosition.set(0, 0, 0);
  cameraTargetPosition.addScaledVector(forward, movementY).addScaledVector(right, movementX);
  isoCamera.position.add(cameraTargetPosition);
}

let isMiddleMouseHeld;
function onMouseDown(event) {
  if (event.button !== 1) return;
  isMiddleMouseHeld = true;
  inputManager.movementX = 0;
  inputManager.movementY = 0;

  //console.error("Middle Mouse Clicked");
}

function onMouseUp(event) {
  if (event.button !== 1) return;
  isMiddleMouseHeld = false;
  inputManager.movementX = 0;
  inputManager.movementY = 0;

  game.cameraEvents.isPanning = false;
  //console.error("Middle Mouse Released");
}

function onKeyDown(event) {
  switch (event.code) {
    case 'KeyW':
    case 'ArrowUp':
      moveCamera(0, 1.5);
      break;
    case 'KeyA':
    case 'ArrowLeft':
      moveCamera(-1.5, 0);
      break;
    case 'KeyS':
    case 'ArrowDown':
      moveCamera(0, -1.5);
      break;
    case 'KeyD':
    case 'ArrowRight':
      moveCamera(1.5, 0);
      break;
  }
}

function onKeyUp(event) {
  game.cameraEvents.isPanning = false;
}

function onMouseMove(event) {
  pan(event);
  onMoveSelect(event);
}

const mousePos = new THREE.Vector2();
const previousCoords = new THREE.Vector2();
const currentCoords = new THREE.Vector2();
function onMoveSelect(event) {
  if (!updateMouseTarget) return;

  const cX = (event.clientX / window.innerWidth) * 2 - 1;
  const cY = -(event.clientY / window.innerHeight) * 2 + 1;
  mousePos.set(cX, cY);
  raycaster.setFromCamera(mousePos, game.camera);
  const hits = raycaster.intersectObjects(game.mouseRayTarget, true);

  updateMouseTarget = true;

  if (hits.length < 1) return;
  if (hits[0].object.name !== 'Iso Grid') return;
  const point = hits[0].point;

  if (!game.cameraEvents.indicator) return;
  const pX = ((game.cameraEvents.indicator.width / 2) - 0.5) + Math.round(point.x);
  const pY = game.cameraEvents.indicator.y;
  const pZ = ((game.cameraEvents.indicator.height / 2) - 0.5) + Math.round(point.z);

  currentCoords.set(pX, pZ);

  if (!previousCoords.equals(currentCoords)) {
    //game.cameraEvents.indicator.obj.position.set(pX, pY, pZ);
    EventBus.instance.send('coords:update', { coords: currentCoords });
    //console.error("[Coords] Update!");
  }

  previousCoords.copy(currentCoords);
  //console.error("Hit:", hits[0].object.name, "Array:", hits);
}