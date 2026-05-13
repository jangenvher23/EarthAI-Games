let scene;
let camera;
let object;
let physics;
let cameraControl;
let canvas;
let player;
let pointerEventManager;
let game;

let activeTouches = 0;
let rotateButton = 2;

let fieldId;

// Position Offsets
const offsetVector = new THREE.Vector3();
let xOffset = 0;
let yOffset = 0;
let zOffset = 0;
let currYOffset = 0;

const TOUCH_FIX_STYLE_ID = 'touch-action-none-style';

function ensureTouchActionNoneCSS() {
  if (document.getElementById(TOUCH_FIX_STYLE_ID)) return;
  const s = document.createElement('style');
  s.id = TOUCH_FIX_STYLE_ID;
  s.textContent = `
        canvas { touch-action: none !important; }
        #touch-controls-root, .touch-controls { touch-action: none !important; }
    `;
  document.head.appendChild(s);
}

function installNonPassiveCanvasListeners() {
  if (!globalThis.isMobile || !canvas) return;
  canvas.removeEventListener("touchstart", preventDefault);
  canvas.removeEventListener("touchmove", preventDefault);
  canvas.addEventListener("touchstart", preventDefault, { passive: false });
  canvas.addEventListener("touchmove", preventDefault, { passive: false });
}

function refreshTouchControlsSoon(delay = 150) {
  try { EventBus.instance.send("touchControls:disable"); } catch { }
  setTimeout(() => {
    try { EventBus.instance.send("touchControls:enable"); } catch { }
    try { window.dispatchEvent(new Event("resize")); } catch { }
  }, delay);
}

// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  camera = _game.camera;
  physics = _game.physics;
  cameraControl = _game.cameraControl;
  player = _game.player;
  pointerEventManager = _game.pointerEventManager;
};

const initRotation = new THREE.Euler();
const initPosition = new THREE.Vector3();
const initCameraValues = { theta: 0, phi: 0 };

// Called when the behavior is added to the target
this.onAdded = function () {
  object = player;
  cameraControl?.pause();

  canvas = document.querySelector("canvas");

  ensureTouchActionNoneCSS();
  installNonPassiveCanvasListeners();

  setupListeners();

  if (globalThis.isMobile) {
    rotateButton = 1;
  } else {
    rotateButton = 2;
  }

  object.traverse(o => {
    o.userData.disableCameraCollision = true;
  });

  initCameraValues.theta = cameraControl.spherical.theta;
  initCameraValues.phi = cameraControl.spherical.phi;
  initRotation.copy(object.rotation);

  // cameraControl.zoomFactor = 0.7;
  // cameraControl.targetZoomFactor = 0.8;

  if (globalThis.isMobile) {
    refreshTouchControlsSoon(250);
  }
};

function setupListeners() {
  EventBus.instance.subscribe("login.success", setupCamera);
  EventBus.instance.subscribe("login.finished", onLoginFinishedEvent);
  EventBus.instance.subscribe("camera.modify-offsets", onCameraModifyOffsetsEvent);

  pointerEventManager.unregisterHandler("camera-override");

  const cameraHandler = {
    onPointerDown: onPointerDown,
    onPointerMove: onPointerMove,
    onPointerUp: onPointerUp,
    filter: (event) => !!globalThis.hoverUi
  };

  const priority = 999;
  pointerEventManager.registerHandler("camera-override", cameraHandler, null, priority);

  pointerEventManager.addHandlerFilter("touch-controls-joystick", (event) => {
    return !!globalThis.hoverUi;
  });

  //document.addEventListener("wheel", onMouseWheel);

  object.addEventListener("camera.rotate-to-farm", setCameraRotationToFarm);
  object.addEventListener("camera.rotate-to-buysell", setCameraRotationToBuySellShop);
  object.addEventListener("camera.rotate-to-tool", setCameraRotationToToolShop);

  if (globalThis.isMobile) {
    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        installNonPassiveCanvasListeners();
        refreshTouchControlsSoon(150);
      }, 150);
    });
  }
}

this.onRemoved = function () {
  removeListeners();
};

function removeListeners() {
  EventBus.instance.unsubscribe("login.finished", onLoginFinishedEvent);
  EventBus.instance.unsubscribe("login.success", setupCamera);
  EventBus.instance.unsubscribe("camera.modify-offsets", onCameraModifyOffsetsEvent);

  pointerEventManager.unregisterHandler("camera-override");

  //document.removeEventListener("wheel", onMouseWheel);

  canvas?.removeEventListener("touchstart", preventDefault);
  canvas?.removeEventListener("touchmove", preventDefault);

  object.removeEventListener("camera.rotate-to-farm", setCameraRotationToFarm);
  object.removeEventListener("camera.rotate-to-buysell", setCameraRotationToBuySellShop);
  object.removeEventListener("camera.rotate-to-tool", setCameraRotationToToolShop);
}

this.update = function (deltaTime) {
  updateCameraPosition(deltaTime);
};

function preventDefault(event) {
  if (event.cancelable) {
    event.preventDefault();
  }
}

//#region Events
function onLoginFinishedEvent(event, data) {
  if (globalThis.isMobile) {
    installNonPassiveCanvasListeners();
    refreshTouchControlsSoon(200);
  }
}

function onCameraModifyOffsetsEvent(event, data) {
  try {
    const { reset = false, x, y, z } = data;

    if (reset) {
      xOffset = 0;
      yOffset = 0;
      zOffset = 0;
      offsetVector.set(0, 0, 0);
      return;
    }

    // Set camera Y offset
    xOffset = x;
    yOffset = y;
    zOffset = z;
    offsetVector.set(xOffset ?? 0, 0, zOffset ?? 0);

    // Always reset to ideal camera position/zoom first
    cameraControl.spherical.radius = 7;
    cameraControl.spherical.phi = 1.454796326794896;
    cameraControl.spherical.theta = 0;
    cameraControl.zoomFactor = 0.880;
    cameraControl.targetZoomFactor = 0.90;

    if (cameraControl.targetPosition) {
      cameraControl.targetPosition.set(18.08898, 1.41899, -44.99179);
    }

    //Added to auto face the camera view in-front of the player
    if (player && cameraControl && cameraControl.spherical) {
      let playerYaw = 0;

      if (player.getWorldQuaternion && typeof player.getWorldQuaternion === 'function') {
        const q = new THREE.Quaternion();
        player.getWorldQuaternion(q);
        const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
        playerYaw = Math.atan2(forward.x, forward.z);
      } else if (player.rotation && typeof player.rotation.y === 'number') {
        playerYaw = player.rotation.y;
      }

      //Calculating the desired camera theta (face player's front view...)
      let desiredTheta = Math.PI / 2 - playerYaw;
      const currentTheta = cameraControl.spherical.theta;
      const shortestDelta = Math.atan2(
        Math.sin(desiredTheta - currentTheta),
        Math.cos(desiredTheta - currentTheta)
      );
      desiredTheta = currentTheta + shortestDelta;
      theta = desiredTheta;
      phi = cameraControl.spherical.phi;

      if (cameraControl.targetPosition && player.position) {
        cameraControl.targetPosition.copy(player.position);
        cameraControl.targetPosition.x += x;
      }
    }
  } catch (err) {
    console.error("Error facing player front view", err);
  }
}


//#endregion

let controlRadius = 0.2;
let smoothedControlRadius = 0.2;
function updateCameraPosition(Ut) {

  cameraControl.spherical.theta += (theta - cameraControl.spherical.theta) * cameraControl.angleLerpFactor;
  cameraControl.spherical.phi += (phi - cameraControl.spherical.phi) * cameraControl.angleLerpFactor;
  cameraControl.calculateTargetPosition();
  const newTargetPosition = cameraControl.targetPosition.add(offsetVector);
  newTargetPosition.x = (isFinite(newTargetPosition.x)) ? newTargetPosition.x : 0;
  newTargetPosition.y = (isFinite(newTargetPosition.y)) ? newTargetPosition.y : 0;
  newTargetPosition.z = (isFinite(newTargetPosition.z)) ? newTargetPosition.z : 0;

  currYOffset = THREE.MathUtils.damp(currYOffset, yOffset, 10, Ut);

  if (Math.abs(currYOffset - yOffset) < 0.0001)
    currYOffset = yOffset;

  newTargetPosition.y += currYOffset;
  cameraControl.zoomFactor = THREE.MathUtils.damp(
    cameraControl.zoomFactor,
    cameraControl.targetZoomFactor,
    cameraControl.zoomDampLambda,
    Ut
  );

  controlRadius = getControlRadius(cameraControl);

  smoothedControlRadius = THREE.MathUtils.damp(smoothedControlRadius, controlRadius, 5, Ut);

  const x = smoothedControlRadius * Math.sin(cameraControl.spherical.phi) * Math.cos(cameraControl.spherical.theta) + newTargetPosition.x;
  const y = smoothedControlRadius * Math.cos(cameraControl.spherical.phi) + newTargetPosition.y;
  const z = smoothedControlRadius * Math.sin(cameraControl.spherical.phi) * Math.sin(cameraControl.spherical.theta) + newTargetPosition.z;

  cameraControl.camera.position.set(x, y, z);
  cameraControl.camera.lookAt(newTargetPosition);

  const hesitationFactor = 0.1;
  cameraControl.camera.position.x += (x - cameraControl.camera.position.x) * hesitationFactor;
  cameraControl.camera.position.y += (y - cameraControl.camera.position.y) * hesitationFactor;
  cameraControl.camera.position.z += (z - cameraControl.camera.position.z) * hesitationFactor;
  cameraControl.camera.lookAt(newTargetPosition);
}

const targetObjects = [];
const intersectResult = [];
const rayDirection = new THREE.Vector3();
function getControlRadius(cameraControl) {

  const desiredDistance = THREE.MathUtils.lerp(cameraControl.nearLimit, cameraControl.farLimit, 1.0 - cameraControl.zoomFactor);

  if (!cameraControl.preventMeshPenetration)
    return THREE.MathUtils.clamp(desiredDistance, cameraControl.nearLimit, cameraControl.farLimit);

  rayDirection.set(0,0,0);
  cameraControl.camera.getWorldDirection(rayDirection);
  rayDirection.negate();

  cameraControl.raycaster.far = desiredDistance;
  cameraControl.raycaster.set(cameraControl.targetPosition, rayDirection);
  cameraControl.raycaster.camera = cameraControl.camera;

  if (targetObjects.length <= 0) {
    scene.traverse((o) => {
      if (!(o.isSprite) && !(o.uuid === cameraControl.character.uuid) && !(o.isSkinnedMesh) && o.userData?.disableCameraCollision !== !0) {
        targetObjects.push(o);
      }
    });
  }

  intersectResult.length = 0;
  cameraControl.raycaster.intersectObjects(targetObjects, false, intersectResult);

  const obstacleDistance = intersectResult[0] ? intersectResult[0].distance : cameraControl.farLimit;
  const maxDistanceByAngle = Math.min(cameraControl.farLimit, cameraControl.characterHeadHeight / Math.cos(Math.PI - Math.max(cameraControl.spherical.phi, Math.PI / 2))) - 4;
  const maxAllowedDistance = Math.min(cameraControl.farLimit, maxDistanceByAngle);
  const clippingOffset = 1;
  const adjustedObstacleDistance = obstacleDistance > 0 ? Math.max(0.001, obstacleDistance - clippingOffset) : obstacleDistance;
  
  let distance = Math.min(desiredDistance, adjustedObstacleDistance, maxAllowedDistance);

  let lerpSpeed = cameraControl.distanceLerpSpeed;
  if (distance < cameraControl.targetDistance) lerpSpeed = 1;

  distance = THREE.MathUtils.lerp(cameraControl.targetDistance, distance, lerpSpeed);
  cameraControl.targetDistance = distance;
  return distance;
}

const movement = new THREE.Vector2();
let theta = 0;
let phi = 0;

function onPointerMove(event) {
  const reconnecthModal = document.querySelector('#system-modal');
  const reconnecthModalActive = reconnecthModal && reconnecthModal.style.display === 'flex';

  if (reconnecthModalActive || !isPointerDown || event.buttons !== rotateButton) {
    return false;
  }

  movement.x = event.movementX * 0.006;
  movement.y = event.movementY * 0.004;

  theta += movement.x;
  phi -= movement.y;
  phi = THREE.MathUtils.clamp(phi, 0.05, 2.11);

  return false; // Don't capture the event
}

let isPointerDown = false;
function onPointerDown(event) {
  if (event.buttons === rotateButton && !globalThis.hoverUi) {
    isPointerDown = true;
  }
  return false; // Don't capture the event
}

function onPointerUp(event) {
  isPointerDown = false;

  // Set flag to prevent accidental item use after camera movement
  if (globalThis.isMobile && event.pointerType === 'touch') {
    globalThis.blockUseItemOnTouch = true;
    globalThis._blockUseItemUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 200;
    setTimeout(() => {
      globalThis.blockUseItemOnTouch = false;
    }, 250);
  }

  return false;
}
function onMouseWheel(event) {
  if (globalThis.hoverUi) return;
  cameraControl.zoom(event.deltaY / cameraControl.zoomSensitivity);
}

function setupCamera(event, data) {
  if (!fieldId) fieldId = Number(localStorage.getItem('fieldId'));
  setCameraRotationToFarm(event, data);
}

function setCameraRotationToFarm(event, data) {
  // Get current fieldId from mp slot or local
  let currentFieldId;
  if (game && game.multiplayerState) {
    const slot = game.multiplayerState.getSlot();
    currentFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : Number(localStorage.getItem('fieldId'));
  } else {
    currentFieldId = Number(localStorage.getItem('fieldId'));
  }

  // Fallback to stored.
  if (!currentFieldId) {
    currentFieldId = fieldId;
  }

  const sphericalTheta = (currentFieldId % 2 !== 0) ? Math.PI : 0;
  cameraControl.spherical.set(7, Math.PI / 2, sphericalTheta);
  theta = cameraControl.spherical.theta;
  phi = cameraControl.spherical.phi;
}

function setCameraRotationToBuySellShop(event, data) {
  cameraControl.spherical.set(2.23606797749979, (Math.PI / 2) - 0.3, Math.PI / 2);
  theta = cameraControl.spherical.theta;
  phi = cameraControl.spherical.phi;
}

function setCameraRotationToToolShop(event, data) {
  cameraControl.spherical.set(2.23606797749979, (Math.PI / 2) - 0.3, -Math.PI / 2);
  theta = cameraControl.spherical.theta;
  phi = cameraControl.spherical.phi;
}

/*
08/28/25
Fixed iOS joystick issues by forcing touch events to be non-passive and applying touch-action:none so Safari/Chrome on iOS doesn't block touches.
Added automatic joystick refresh on game start, login, and orientation changes so it works even if loading starts in portrait.
08/29/25

Added changes to fix issue of accidental planting/dropping pets on mobile while moving, rotating cam and harvesting.
Changes also applied to UseItem.js for blocking unintentional inputs
*/