let game;
let orbitAngle = 0;
let currentPos = null;
let shakeTime = 0;
const _scratchLookAt = new THREE.Vector3();
const _scratchOffset = new THREE.Vector3();

this.init = function(_game) {
  game = _game;

  const { defaultHeight, defaultDistance } = this.attributes;

  // Set initial spectator position
  game.camera.position.set(0, defaultHeight, defaultDistance);
  game.camera.lookAt(0, 0, 0);

  currentPos = game.camera.position.clone();

  // Initialize camera mode
  this.erth.store.set('wai_cameraMode', 'spectate');
};

this.update = function(dt) {
  const _dtCapped = Math.min(dt, 0.1);
  const mode = this.erth.store.get('wai_cameraMode') || 'spectate';
  const {
    defaultHeight,
    defaultDistance,
    orbitSpeed,
    followSpeed,
    followOffset,
    followDistance,
    shakeIntensity
  } = this.attributes;

  let targetPos = currentPos.clone();
  let lookAtTarget = _scratchLookAt.set(0, 0, 0);

  if (mode === 'spectate') {
    // Orbit around arena center
    orbitAngle += orbitSpeed * dt;
    targetPos.x = Math.sin(orbitAngle) * defaultDistance;
    targetPos.y = defaultHeight;
    targetPos.z = Math.cos(orbitAngle) * defaultDistance;
    lookAtTarget.set(0, 0, 0);

  } else if (mode === 'follow') {
    const followTarget = this.erth.store.get('wai_followTarget');

    if (followTarget && followTarget.position) {
      const charPos = followTarget.position;
      const charRot = followTarget.rotation;

      // Position behind and above character (reuse scratch)
      const offset = _scratchOffset.set(0, followOffset, followDistance);
      offset.applyQuaternion(charRot);

      targetPos.copy(charPos).add(offset);
      lookAtTarget.copy(charPos);
      lookAtTarget.y += 2; // Look slightly above character
    }
  }

  // Smooth lerp to target position
  currentPos.lerp(targetPos, followSpeed * dt);

  // Apply camera shake if active
  const shake = this.erth.store.get('wai_cameraShake');
  if (shake) {
    shakeTime += dt * 15;
    const shakeX = Math.sin(shakeTime) * shakeIntensity * shake;
    const shakeY = Math.cos(shakeTime * 1.3) * shakeIntensity * shake;

    game.camera.position.copy(currentPos);
    game.camera.position.x += shakeX;
    game.camera.position.y += shakeY;

    // Decay shake
    const newShake = shake - dt * 3;
    if (newShake <= 0) {
      this.erth.store.set('wai_cameraShake', 0);
    } else {
      this.erth.store.set('wai_cameraShake', newShake);
    }
  } else {
    game.camera.position.copy(currentPos);
    shakeTime = 0;
  }

  // Always look at target
  game.camera.lookAt(lookAtTarget);
};

this.dispose = function() {
  // Clean up store keys
  this.erth.store.set('wai_cameraMode', null);
  this.erth.store.set('wai_followTarget', null);
  this.erth.store.set('wai_cameraShake', null);
};
