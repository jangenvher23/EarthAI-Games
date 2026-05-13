// TR Camera Follow — ported from TriggerRally ChaseCam
// Modes: 0=Chase, 1=Bonnet, 2=Helicopter

let game;
const MODE_CHASE = 0;
const MODE_BONNET = 1;
const MODE_HELICOPTER = 2;
const MODE_COUNT = 3;

// Pre-allocated temp vectors (hot-path rule: never allocate in update)
const _offset = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _currentCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _vehiclePos = new THREE.Vector3();
const _vehicleFwd = new THREE.Vector3();
const _vehicleVel = new THREE.Vector3();
const _tempQuat = new THREE.Quaternion();

let cam = null;
let cameraMode = MODE_CHASE;
let cKeyWasDown = false;
let initialized = false;

this.init = function (_game) {
    game = _game;
  cam = game.camera;
  if (cam) {
    _currentCamPos.copy(cam.position);
  }
  initialized = true;
};

this.update = function (deltaTime) {
  deltaTime = Math.min(deltaTime, 0.1);
  if (!initialized || !cam) {
    cam = game.camera;
    if (!cam) return;
    _currentCamPos.copy(cam.position);
  }
  const target = this.gameObject._internal.three;

  // --- Input: cycle camera mode on C press (debounced via InputManager) ---
  const cDown = !!(game && game.inputManager && game.inputManager.getAction('tr_CycleCam'));
  if (cDown && !cKeyWasDown) {
    cameraMode = (cameraMode + 1) % MODE_COUNT;
  }
  cKeyWasDown = cDown;

  // --- Read vehicle state ---
  _vehiclePos.copy(target.position);
  _tempQuat.copy(target.quaternion);

  // Forward direction from vehicle quaternion (local -Z mapped to world)
  _vehicleFwd.set(0, 0, -1).applyQuaternion(_tempQuat);

  // Velocity from store (set by vehicle physics behavior)
  const speed = this.erth.store.get("tr_speed") || 0;
  _vehicleVel.copy(_vehicleFwd).multiplyScalar(speed);

  // --- Compute look target with velocity look-ahead ---
  _lookTarget.copy(_vehiclePos);
  _lookTarget.addScaledVector(_vehicleVel, this.getAttribute("lookAheadFactor"));

  // --- Mode-specific target camera position ---
  if (cameraMode === MODE_CHASE) {
    // Offset rotated into vehicle local space:
    // +X right, +Y up, +Z behind (Y-up, car faces -Z)
    _offset.set(this.getAttribute("offsetX"), this.getAttribute("offsetY"), this.getAttribute("offsetZ"));
    _offset.applyQuaternion(_tempQuat);
    _targetCamPos.copy(_vehiclePos).add(_offset);

    // PULLTOWARD smoothing
    const pullAmount = Math.min(1, this.getAttribute("pullSpeed") * deltaTime);
    _currentCamPos.lerp(_targetCamPos, pullAmount);

    // Terrain avoidance
    const terrainBehavior = this.erth.store.get("tr_terrainBehavior");
    if (terrainBehavior && terrainBehavior.getHeightAt) {
      const groundY = terrainBehavior.getHeightAt(_currentCamPos.x, _currentCamPos.z);
      const minY = groundY + this.getAttribute("terrainClearance");
      if (_currentCamPos.y < minY) {
        _currentCamPos.y = minY;
      }
    }

    cam.position.copy(_currentCamPos);
    cam.lookAt(_lookTarget);

  } else if (cameraMode === MODE_BONNET) {
    // Bonnet cam: small offset forward and up in vehicle local space
    _offset.set(0, this.getAttribute("bonnetOffsetY"), -this.getAttribute("bonnetOffsetZ"));
    _offset.applyQuaternion(_tempQuat);
    _targetCamPos.copy(_vehiclePos).add(_offset);

    // No smoothing — locked to vehicle
    cam.position.copy(_targetCamPos);

    // Look along vehicle forward direction
    _lookTarget.copy(_targetCamPos).addScaledVector(_vehicleFwd, 10);
    cam.lookAt(_lookTarget);

  } else if (cameraMode === MODE_HELICOPTER) {
    // High above, looking down at the vehicle
    _targetCamPos.set(
      _vehiclePos.x,
      _vehiclePos.y + this.getAttribute("helicopterHeight"),
      _vehiclePos.z + this.getAttribute("helicopterDistance")
    );

    // Mild PULLTOWARD smoothing
    const pullAmount = Math.min(1, this.getAttribute("pullSpeed") * 0.5 * deltaTime);
    _currentCamPos.lerp(_targetCamPos, pullAmount);

    cam.position.copy(_currentCamPos);
    cam.lookAt(_vehiclePos);
  }
};

this.dispose = function () {
  cKeyWasDown = false;
  cam = null;
  initialized = false;
};
