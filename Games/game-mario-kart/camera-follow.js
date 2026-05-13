// Camera Follow — racing chase camera with smooth interpolation
// Source: mario-kart-js camera group at local offset [0, 2, 5], lookAt [0, -2, -9]
// Attached to the player kart object; controls DefaultCamera each frame

// Pre-allocate all Vector3s at module scope (never allocate in update)
let game;
let player;
const _desiredPos = new THREE.Vector3();
const _lookAtTarget = new THREE.Vector3();
const _smoothLookAt = new THREE.Vector3();
const _offset = new THREE.Vector3();
const _forward = new THREE.Vector3();

this.init = function(_game) {
    game = _game;
  player = this.gameObject._internal.three;
  this._initialized = false;
  this._camera = null;
};

this.onStart = function() {
  // Find the default camera in the scene
  this._camera = game.scene.getObjectByName("DefaultCamera");
  if (!this._camera) {
    this._camera = game.camera;
  }
  // Initialize smooth lookAt to current player position
  if (this._camera && player) {
    _smoothLookAt.copy(player.position);
  }
};

this.update = function(deltaTime) {
  const camera = this._camera;
  if (!camera || !player) return;

  // Clamp dt for stability (avoid huge jumps on tab-switch)
  const dt = Math.min(deltaTime, 0.05);

  // Read time trial mode from store
  const isTimeTrial = this.erth.store.get("mkjs_isTimeTrial") || false;
  const currentLerpSpeed = isTimeTrial
    ? this.getAttribute("timeTrialLerpSpeed")
    : this.getAttribute("lerpSpeed");

  // Read config
  const followDist = this.getAttribute("followDistance");
  const heightOff = this.getAttribute("heightOffset");
  const lookDist = this.getAttribute("lookAtDistance");
  const lookHeight = this.getAttribute("lookAtHeight");
  const speedScale = this.getAttribute("speedDistanceScale");

  // Optionally increase follow distance based on speed
  const speed = this.erth.store.get("mkjs_speed") || 0;
  const dynamicFollowDist = followDist + Math.abs(speed) * speedScale;

  // Compute the offset direction behind the player
  // Player's forward is -Z in local space; camera should be behind (+Z local)
  const rotY = player.rotation.y;
  const sinY = Math.sin(rotY);
  const cosY = Math.cos(rotY);

  // Desired camera position: behind player by followDistance, above by heightOffset
  // Local offset (0, heightOffset, followDistance) transformed by player Y rotation
  _offset.set(
    sinY * dynamicFollowDist,
    heightOff,
    cosY * dynamicFollowDist
  );
  _desiredPos.copy(player.position).add(_offset);

  // LookAt target: ahead of player in forward direction
  _forward.set(
    -sinY * lookDist,
    lookHeight,
    -cosY * lookDist
  );
  _lookAtTarget.copy(player.position).add(_forward);

  // On first frame, snap camera to desired position (no interpolation)
  if (!this._initialized) {
    camera.position.copy(_desiredPos);
    _smoothLookAt.copy(_lookAtTarget);
    camera.lookAt(_smoothLookAt);
    this._initialized = true;
    return;
  }

  // Frame-rate independent exponential lerp
  const t = 1 - Math.exp(-currentLerpSpeed * dt);

  // Lerp camera position toward desired position
  camera.position.lerp(_desiredPos, t);

  // Smooth lookAt using lerp to avoid snappy rotation
  _smoothLookAt.lerp(_lookAtTarget, t);
  camera.lookAt(_smoothLookAt);
};

this.onEvent = function(msg, data) {
  if (msg === "reset") {
    // Re-snap camera on next frame after reset
    this._initialized = false;
  }
};

this.dispose = function() {
  this._camera = null;
  this.game = null;
};
