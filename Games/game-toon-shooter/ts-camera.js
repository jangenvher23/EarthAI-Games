// ── Config ──────────────────────────────────────────────────
const CAM = {
  fov: 50,
  near: 0.1,
  far: 200,
  position: new THREE.Vector3(0, 22, 18),
  lookAt: new THREE.Vector3(0, 0, 0)
};

const NEAR_MISS_CAMERA_ZOOM = 1.15;

// ── Helpers ─────────────────────────────────────────────────
function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

function getAliveEntities(state) {
  let result = [];
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (!entity.isDead && !entity.eliminated) result.push(entity);
  }
  return result;
}

function getPlayer(state) {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].isPlayer) return state.entities[i];
  }
  return null;
}

function getEntityByTeam(state, team) {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].team === team) return state.entities[i];
  }
  return null;
}

// ── State ───────────────────────────────────────────────────
let game;
let erth;
let state = null;

// ── Lifecycle ───────────────────────────────────────────────
this.init = function (_game) {
  try {
    game = _game;
    erth = this.erth;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("[tsCamera] ts_state not found in store — was GameManager initialized first?");
      return;
    }

    // Set initial camera pose so the first frame is correct
    let camera = game.camera;
    if (camera) {
      camera.position.copy(CAM.position);
      camera.lookAt(CAM.lookAt);
      camera.fov = CAM.fov;
      camera.near = CAM.near;
      camera.far = CAM.far;
      camera.updateProjectionMatrix();
    }
  } catch (err) {
    console.error("[tsCamera] init error:", err);
  }
};

this.update = function (dt) {
  try {
    if (!state) {
      state = erth.store.get("ts_state");
      if (!state) return;
    }
    updateCamera(dt);
  } catch (err) {
    console.error("[tsCamera] update error:", err);
  }
};

// ── Camera Update ───────────────────────────────────────────
function updateCamera(dt) {
  if (!game || !game.camera || state.mode === "menu") {
    if (game && game.camera) {
      game.camera.position.copy(CAM.position);
      game.camera.lookAt(CAM.lookAt);
    }
    return;
  }

  let alive = getAliveEntities(state);
  let center = CAM.lookAt.clone();
  if (alive.length) {
    center.set(0, 0, 0);
    for (let i = 0; i < alive.length; i++) center.add(alive[i].position);
    center.multiplyScalar(1 / alive.length);
  }

  let targetPos = CAM.position.clone();
  let targetLookAt = center.clone();
  let targetFov = CAM.fov;

  // Slight parallax shift toward center of action
  targetPos.x += center.x * 0.12;
  targetPos.z += center.z * 0.08;

  // Combat intensity — widen FOV + raise camera when multiple entities firing
  let firingCount = 0;
  for (let j = 0; j < alive.length; j++) {
    if (alive[j].firedRecentlyTimer > 0) firingCount += 1;
  }
  if (firingCount >= 2) {
    targetFov += 5;
    targetPos.y += 2;
  }

  // Low-health tension — tighten FOV slightly
  let player = getPlayer(state);
  if (player && player.hp <= 35) {
    targetFov -= 2;
  }

  // Near-miss dramatic zoom
  if (state.fx.dramaticTimer > 0 && state.fx.dramaticTeam) {
    let dodger = getEntityByTeam(state, state.fx.dramaticTeam);
    if (dodger) {
      targetFov = CAM.fov / NEAR_MISS_CAMERA_ZOOM;
      targetLookAt = dodger.position.clone();
      targetPos.x += (dodger.position.x - center.x) * 0.8;
      targetPos.z += (dodger.position.z - center.z) * 0.6;
    }
    state.fx.dramaticTimer -= dt;
    if (state.fx.dramaticTimer <= 0) state.fx.dramaticTeam = null;
  }

  // Smooth exponential interpolation
  let lerpK = 1 - Math.exp(-dt * 3);
  state.cameraState.pos.lerp(targetPos, lerpK);
  state.cameraState.lookAt.lerp(targetLookAt, lerpK);
  state.cameraState.fov = THREE.MathUtils.lerp(state.cameraState.fov, targetFov, lerpK);

  // Screenshake
  let shake = state.fx.shakeTime > 0 ? state.fx.shakeIntensity : 0;
  if (state.fx.shakeTime > 0) state.fx.shakeTime -= dt;
  let shakeOffset = new THREE.Vector3(
    (Math.random() - 0.5) * shake,
    (Math.random() - 0.5) * shake,
    (Math.random() - 0.5) * shake
  );

  // FOV pulse decay
  state.fx.fovPulse = moveToward(state.fx.fovPulse, 0, dt * 5);

  // Apply to camera
  let camera = game.camera;
  camera.fov = state.cameraState.fov + state.fx.fovPulse * 2;
  camera.near = CAM.near;
  camera.far = CAM.far;
  camera.updateProjectionMatrix();
  camera.position.copy(state.cameraState.pos).add(shakeOffset);
  camera.lookAt(state.cameraState.lookAt);
}
