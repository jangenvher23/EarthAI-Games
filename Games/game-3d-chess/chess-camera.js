/* Orbit camera for chess board — matches source OrbitControls behavior */

// Spherical coordinates
let game;
let azimuth = 0;
let polar = 0;
let distance = 0;

// Target values for smooth interpolation
let targetAzimuth = 0;
let targetPolar = 0;
let targetDistance = 0;

// Drag state
let isDragging = false;
let lastPointerX = 0;
let lastPointerY = 0;

// Pre-allocated vectors
let camPos = new THREE.Vector3();
let lookTarget = new THREE.Vector3(0, 0, 0);

// Event handlers
let onPointerDownFn = null;
let onPointerMoveFn = null;
let onPointerUpFn = null;
let onWheelFn = null;
let canvas = null;

function updateCameraPosition(camera, smooth) {
  let lerp = smooth;
  azimuth += (targetAzimuth - azimuth) * lerp;
  polar += (targetPolar - polar) * lerp;
  distance += (targetDistance - distance) * lerp;

  let sinP = Math.sin(polar);
  let cosP = Math.cos(polar);
  let sinA = Math.sin(azimuth);
  let cosA = Math.cos(azimuth);

  camPos.set(
    distance * sinP * cosA + lookTarget.x,
    distance * cosP + lookTarget.y,
    distance * sinP * sinA + lookTarget.z
  );

  camera.position.copy(camPos);
  camera.lookAt(lookTarget);
}

this.init = function (_game) {
  game = _game;
  azimuth = this.getAttribute("initialAzimuthAngle");
  polar = this.getAttribute("initialPolarAngle");
  distance = this.getAttribute("initialDistance");
  targetAzimuth = azimuth;
  targetPolar = polar;
  targetDistance = distance;
  lookTarget.y = this.getAttribute("lookAtY");

  // Set FOV
  if (game.camera && game.camera.fov !== undefined) {
    game.camera.fov = this.getAttribute("fov");
    game.camera.updateProjectionMatrix();
  }

  // Set initial position immediately (no smoothing)
  if (game.camera) {
    updateCameraPosition(game.camera, 1.0);
  }

  // Input setup — use the engine renderer's canvas only (no DOM lookup).
  canvas = (game.renderer && game.renderer.domElement) || null;
  if (!canvas) return;

  const pointerDown = [];
  onPointerDownFn = (e) => {
    // Only orbit with left mouse button or single touch
    if (e.button !== undefined && e.button !== 0) return;
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    pointerDown.push(e);
  };

  let prevDiff = 0;
  onPointerMoveFn = (e) => {
    if (!isDragging) return;

    if (pointerDown.length === 1) {
      let dx = e.clientX - lastPointerX;
      let dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      targetAzimuth -= dx * this.getAttribute("rotateSpeed") * -1; // reverse x-axis
      targetPolar -= dy * this.getAttribute("rotateSpeed");

      // Clamp polar angle
      targetPolar = Math.max(this.getAttribute("minPolarAngle"), Math.min(this.getAttribute("maxPolarAngle"), targetPolar));

    } else if (pointerDown.length === 2) { // Pinch
      const index = pointerDown.findIndex(
        (cachedEv) => cachedEv.pointerId === e.pointerId,
      );
      pointerDown[index] = e;

      const curDiff = Math.hypot(
        pointerDown[0].clientX - pointerDown[1].clientX,
        pointerDown[0].clientY - pointerDown[1].clientY,
      );

      if (prevDiff > 0) {
        if (curDiff > prevDiff) {
          targetDistance += -curDiff * this.getAttribute("zoomSpeed") * 0.01;
          targetDistance = Math.max(this.getAttribute("minDistance"), Math.min(this.getAttribute("maxDistance"), targetDistance));
        }
        if (curDiff < prevDiff) {
          targetDistance += curDiff * this.getAttribute("zoomSpeed") * 0.01;
          targetDistance = Math.max(this.getAttribute("minDistance"), Math.min(this.getAttribute("maxDistance"), targetDistance));
        }
      }

      // Cache the distance for the next move event
      prevDiff = curDiff;
    }
  };

  onPointerUpFn = (e) => {
    isDragging = false;

    if (pointerDown.length === 0) return;
    const index = pointerDown.findIndex(
      (cachedEv) => cachedEv.pointerId === e.pointerId,
    );
    pointerDown.splice(index, 1);

    if (pointerDown.length < 2) {
      prevDiff = -1;
    }
  };

  onWheelFn = (e) => {
    e.preventDefault();
    targetDistance += e.deltaY * this.getAttribute("zoomSpeed") * 0.01;
    targetDistance = Math.max(this.getAttribute("minDistance"), Math.min(this.getAttribute("maxDistance"), targetDistance));
  };

  canvas.addEventListener("pointerdown", onPointerDownFn) // @check-ok
  canvas.addEventListener("pointermove", onPointerMoveFn); // @check-ok
  canvas.addEventListener("pointerup", onPointerUpFn) // @check-ok
  canvas.addEventListener("pointerleave", onPointerUpFn); // @check-ok
  canvas.addEventListener("wheel", onWheelFn, { passive: false }); // @check-ok
};

this.update = function (deltaTime) {
  if (!game || !game.camera) return;
  updateCameraPosition(game.camera, this.getAttribute("smoothing"));
};

this.dispose = function () {
  if (canvas) {
    if (onPointerDownFn) canvas.removeEventListener("pointerdown", onPointerDownFn) // @check-ok complex input
    if (onPointerMoveFn) canvas.removeEventListener("pointermove", onPointerMoveFn);
    if (onPointerUpFn) {
      canvas.removeEventListener("pointerup", onPointerUpFn) // @check-ok complex input
      canvas.removeEventListener("pointerleave", onPointerUpFn);
    }
    if (onWheelFn) canvas.removeEventListener("wheel", onWheelFn);
  }
  onPointerDownFn = null;
  onPointerMoveFn = null;
  onPointerUpFn = null;
  onWheelFn = null;
  canvas = null;
};

this.onEvent = function (msg, data) {
  if (msg === "resetCamera") {
    azimuth = -Math.PI;
    polar = Math.PI / 3;
    distance = 14;
    targetAzimuth = azimuth;
    targetPolar = polar;
    targetDistance = distance;
  }
};