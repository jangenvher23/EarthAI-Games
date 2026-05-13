let game;
let erth;
let gameObject;
let onKeyDown = null;
let onKeyUp = null;
let onPointerDown = null;
let onPointerUp = null;
let onPointerMove = null;
let state = null;
let inputBound = false;
let inputCanvas = null;
let keyPrev = {};
let raycaster = new THREE.Raycaster();
let groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const CONFIG = {
  movement: {
    accel: 22,
    maxSpeed: 6.2,
    turnSpeed: THREE.MathUtils.degToRad(900),
    dashSpeed: 12.0,
    dashDuration: 0.12,
    dashCooldown: 1.1
  },
  player: {
    height: 1.75,
    radius: 0.35,
    hurtRadius: 0.42
  },
  weapons: {
    pistol: {
      name: "Pistol",
      fireRate: 2.1,
      fireRateAI: 2.0,
      damage: 16,
      magSize: 8,
      reserveMax: 32,
      reserveStart: 24,
      dropChance: 0.4,
      reload: 0.9,
      reloadType: "mag",
      spreadPlayer: THREE.MathUtils.degToRad(0.7),
      spreadAI: THREE.MathUtils.degToRad(1.8),
      range: 34,
      auto: false,
      knockback: 0.45,
      muzzleSize: 0.28,
      tracer: 0xffd24d
    },
    smg: {
      name: "SMG",
      fireRate: 10,
      fireRateAI: 6.0,
      damage: 8,
      magSize: 30,
      reserveMax: 90,
      reserveStart: 0,
      dropChance: 0.35,
      reload: 1.2,
      reloadType: "mag",
      spreadPlayer: THREE.MathUtils.degToRad(4.0),
      spreadAI: THREE.MathUtils.degToRad(7.0),
      range: 28,
      auto: true,
      knockback: 0.2,
      muzzleSize: 0.34,
      tracer: 0xf7f7ff
    },
    shotgun: {
      name: "Shotgun",
      fireRate: 1.2,
      fireRateAI: 1.0,
      damage: 12,
      pellets: 6,
      magSize: 4,
      reserveMax: 24,
      reserveStart: 0,
      dropChance: 0.25,
      reload: 0.5,
      reloadType: "shell",
      spreadPlayer: THREE.MathUtils.degToRad(12),
      spreadAI: THREE.MathUtils.degToRad(14),
      range: 12,
      auto: false,
      knockback: 2.5,
      muzzleSize: 0.46,
      tracer: 0xff8a3d
    }
  }
};

function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

function rotateToward(current, target, maxDelta) {
  let diff = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI;
  if (Math.abs(diff) <= maxDelta) return target;
  return current + Math.sign(diff) * maxDelta;
}

function getPlayer() {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].isPlayer) return state.entities[i];
  }
  return null;
}

function getWeaponConfig(weaponId) {
  return CONFIG.weapons[weaponId];
}

function getWeaponState(entity, weaponId) {
  let id = weaponId || entity.weapon.id;
  return entity.weapon.states[id];
}

function resolveCircleAABB(pos, radius, box) {
  let clampedX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  let clampedZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  let dx = pos.x - clampedX;
  let dz = pos.z - clampedZ;
  let distSq = dx * dx + dz * dz;
  if (distSq < radius * radius) {
    let dist = Math.sqrt(distSq) || 0.0001;
    let push = radius - dist;
    pos.x += (dx / dist) * push;
    pos.z += (dz / dist) * push;
  }
}

function resolveCircleCircle(pos, radius, center, otherRadius) {
  let dx = pos.x - center.x;
  let dz = pos.z - center.z;
  let distSq = dx * dx + dz * dz;
  let minDist = radius + otherRadius;
  if (distSq < minDist * minDist) {
    let dist = Math.sqrt(distSq) || 0.0001;
    let push = minDist - dist;
    pos.x += (dx / dist) * push;
    pos.z += (dz / dist) * push;
  }
}

function resolveCollisions(pos, radius) {
  let bounds = state.api.currentBounds();
  for (let i = 0; i < state.cover.length; i++) {
    let box = state.cover[i];
    if (box.active === false || box.kickState) continue;
    resolveCircleAABB(pos, radius, box);
  }
  for (let j = 0; j < state.barrels.length; j++) {
    let barrel = state.barrels[j];
    if (barrel.alive && !barrel.isRolling) resolveCircleCircle(pos, radius, barrel.position, barrel.radius);
  }
  pos.x = THREE.MathUtils.clamp(pos.x, bounds.minX + radius, bounds.maxX - radius);
  pos.z = THREE.MathUtils.clamp(pos.z, bounds.minZ + radius, bounds.maxZ - radius);
}

function getAimPoint() {
  raycaster.setFromCamera({ x: state.pointer.x, y: state.pointer.y }, game.camera);
  let point = new THREE.Vector3();
  let hit = raycaster.ray.intersectPlane(groundPlane, point);
  if (!hit) return null;
  let bounds = state.api.currentBounds();
  point.x = THREE.MathUtils.clamp(point.x, bounds.minX, bounds.maxX);
  point.z = THREE.MathUtils.clamp(point.z, bounds.minZ, bounds.maxZ);
  return point;
}

function getAimDirection(entity, targetPos) {
  let aimPoint = targetPos || getAimPoint();
  let dir = aimPoint ? aimPoint.clone().sub(entity.position) : new THREE.Vector3(0, 0, 1);
  dir.y = 0;
  if (dir.lengthSq() < 0.001) dir.z = 1;
  return dir.normalize();
}

function getMoveInput() {
  let camera = game.camera;
  if (!camera) return new THREE.Vector3();
  let forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
  forward.normalize();
  let left = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, -1, 0)).normalize();
  let dir = new THREE.Vector3();
  if (state.keys.KeyW || state.keys.ArrowUp) dir.add(forward);
  if (state.keys.KeyS || state.keys.ArrowDown) dir.sub(forward);
  if (state.keys.KeyA || state.keys.ArrowLeft) dir.add(left);
  if (state.keys.KeyD || state.keys.ArrowRight) dir.sub(left);
  if (dir.lengthSq() > 0.001) dir.normalize();
  return dir;
}

function applyMovement(entity, moveDir, dt) {
  if (entity.dashTimer > 0) {
    entity.dashTimer -= dt;
    if (entity.dashTimer <= 0) entity.velocity.multiplyScalar(0.2);
  } else {
    if (moveDir.lengthSq() > 0) {
      let desired = moveDir.clone().normalize().multiplyScalar(CONFIG.movement.maxSpeed);
      entity.velocity.x = moveToward(entity.velocity.x, desired.x, CONFIG.movement.accel * dt);
      entity.velocity.z = moveToward(entity.velocity.z, desired.z, CONFIG.movement.accel * dt);
    } else {
      entity.velocity.x = moveToward(entity.velocity.x, 0, CONFIG.movement.accel * dt * 1.2);
      entity.velocity.z = moveToward(entity.velocity.z, 0, CONFIG.movement.accel * dt * 1.2);
    }
  }
  let nextPos = entity.position.clone().addScaledVector(entity.velocity, dt);
  resolveCollisions(nextPos, CONFIG.player.radius);
  entity.position.copy(nextPos);
  let speed = Math.hypot(entity.velocity.x, entity.velocity.z);
  let weaponState = getWeaponState(entity);
  let wantsReload = weaponState && weaponState.reloadTimer > 0 && entity.mixerData && entity.mixerData.actions.reload;
  state.api.updateAnimationState(entity, wantsReload ? "reload" : speed > 0.5 ? "run" : "idle");
}

function updateAim(entity, targetPos, dt) {
  let aimPoint = targetPos || getAimPoint();
  if (!aimPoint) return;
  let dir = aimPoint.clone().sub(entity.position);
  dir.y = 0;
  if (dir.lengthSq() < 0.001) return;
  dir.normalize();
  let targetYaw = Math.atan2(dir.x, dir.z);
  entity.yaw = rotateToward(entity.yaw, targetYaw, CONFIG.movement.turnSpeed * dt);
  entity.group.rotation.y = entity.yaw;
  if (entity.isPlayer && state.reticle) {
    state.reticle.position.set(aimPoint.x, 0.02, aimPoint.z);
  }
}

function tryDash(entity) {
  if (entity.dashCooldown > 0 || entity.dashTimer > 0) return;
  let dir = getDashDirection(entity);
  entity.velocity.copy(dir).multiplyScalar(CONFIG.movement.dashSpeed);
  entity.dashTimer = CONFIG.movement.dashDuration;
  entity.dashCooldown = CONFIG.movement.dashCooldown;
  state.fx.fovPulse = Math.max(state.fx.fovPulse, 1);
}

function getDashDirection(entity) {
  let moveDir = entity.isAI ? (entity.ai && entity.ai.desiredMove ? entity.ai.desiredMove.clone() : new THREE.Vector3()) : getMoveInput();
  if (moveDir.lengthSq() > 0.01) return moveDir.normalize();
  return getAimDirection(entity, entity.isAI && getPlayer() ? getPlayer().position : null);
}

function updatePointer(event) {
  let rect = game.renderer.domElement.getBoundingClientRect();
  state.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  state.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function updatePlayer(entity, dt) {
  if (!entity || entity.isDead || entity.eliminated) return;
  state.api.updateWeaponSwitch(entity, dt);
  state.api.updateReload(entity, dt);
  if (entity.stunTimer > 0) {
    entity.stunTimer -= dt;
    let nextPos = entity.position.clone().addScaledVector(entity.velocity, dt);
    resolveCollisions(nextPos, CONFIG.player.radius);
    entity.position.copy(nextPos);
    entity.velocity.multiplyScalar(Math.max(0, 1 - dt * 2.2));
  } else {
    let moveDir = getMoveInput();
    applyMovement(entity, moveDir, dt);
    updateAim(entity, null, dt);
    let weapon = getWeaponConfig(entity.weapon.id);
    let shouldFire = weapon.auto ? state.pointer.down : state.pointer.justPressed;
    if (shouldFire) state.api.attemptFire(entity, getAimDirection(entity), false);
  }
  state.api.tickEntityCooldowns(entity, dt);
}

function bindInput() {
  if (inputBound) return;
  inputBound = true;
  onKeyDown = function(event) {
    state.keys[event.code] = true;
    if (event.code === "Tab") {
      event.preventDefault();
      state.showLeaderboard = true;
    }
    if (event.code === "Escape" || event.code === "KeyP") {
      state.api.togglePause();
    }
    if (state.mode === "menu") {
      if (event.code === "Digit1") {
        state.menuMode = "duel";
        state.api.updateModeButtons();
      }
      if (event.code === "Digit2") {
        state.menuMode = "deathmatch";
        state.api.updateModeButtons();
      }
      if (event.code === "KeyQ") {
        state.menuDifficulty = "easy";
        state.api.updateModeButtons();
      }
      if (event.code === "KeyW") {
        state.menuDifficulty = "normal";
        state.api.updateModeButtons();
      }
      if (event.code === "KeyE") {
        state.menuDifficulty = "hard";
        state.api.updateModeButtons();
      }
    }
    if (event.code === "Enter") {
      if (state.mode === "menu" || state.mode === "matchOver") state.api.startMatch();
    }
    if (state.mode === "playing") {
      let player = getPlayer();
      if (event.code === "Space" && player) tryDash(player);
      if (event.code === "KeyR" && player) state.api.startReload(player);
      if (event.code === "Digit1" && player) state.api.requestWeaponSwitch(player, "pistol");
      if (event.code === "Digit2" && player) state.api.requestWeaponSwitch(player, "smg");
      if (event.code === "Digit3" && player) state.api.requestWeaponSwitch(player, "shotgun");
      if ((event.code === "KeyE" || event.code === "KeyF") && player) state.api.tryKick(player);
      if (event.code === "KeyG" && !event.repeat && player) state.api.tryThrowGrenade(player);
    }
  };
  onKeyUp = function(event) {
    state.keys[event.code] = false;
    if (event.code === "Tab") state.showLeaderboard = false;
  };
  onPointerDown = function(event) {
    state.pointer.down = true;
    state.pointer.justPressed = true;
    updatePointer(event);
  };
  onPointerUp = function() {
    state.pointer.down = false;
  };
  onPointerMove = function(event) {
    updatePointer(event);
  };
  inputCanvas = (game.renderer && game.renderer.domElement) || null;
  if (inputCanvas) {
    inputCanvas.addEventListener("pointerdown", onPointerDown); // @check-ok complex input
    inputCanvas.addEventListener("pointerup", onPointerUp); // @check-ok complex input
    inputCanvas.addEventListener("pointerleave", onPointerUp);
    inputCanvas.addEventListener("pointermove", onPointerMove);
  }
  keyPrev = {};
}

const TS_KEYS = ["Tab","Escape","KeyP","Digit1","Digit2","Digit3","KeyQ","KeyW","KeyE","KeyR","KeyF","KeyG","Space","Enter"];
function pollTsKeys() {
  if (!game || !game.inputManager || !onKeyDown) return;
  const im = game.inputManager;
  for (let i = 0; i < TS_KEYS.length; i++) {
    const code = TS_KEYS[i];
    const cur = !!im.getAction("ts_" + code);
    const prev = !!keyPrev[code];
    if (cur && !prev) onKeyDown({ code: code, repeat: false, preventDefault: function() {} });
    if (!cur && prev && onKeyUp) onKeyUp({ code: code });
    keyPrev[code] = cur;
  }
}

function unbindInput() {
  if (!inputBound) return;
  inputBound = false;
  if (inputCanvas) {
    if (onPointerDown) inputCanvas.removeEventListener("pointerdown", onPointerDown); // @check-ok complex input
    if (onPointerUp) inputCanvas.removeEventListener("pointerup", onPointerUp); // @check-ok complex input
    if (onPointerUp) inputCanvas.removeEventListener("pointerleave", onPointerUp);
    if (onPointerMove) inputCanvas.removeEventListener("pointermove", onPointerMove);
  }
  inputCanvas = null;
  keyPrev = {};
}

this.init = function(_game) {
  try {
    game = _game;
    erth = this.erth;
    gameObject = this.gameObject;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("[tsPlayer] ts_state not found in store");
      return;
    }
    state.api.updatePlayer = updatePlayer;
    state.api.getAimPoint = getAimPoint;
    state.api.getAimDirection = getAimDirection;
    state.api.getMoveInput = getMoveInput;
    state.api.applyMovement = applyMovement;
    state.api.updateAim = updateAim;
    state.api.tryDash = tryDash;
    state.api.getDashDirection = getDashDirection;
    state.api.resolveCollisions = resolveCollisions;
    // Input binding is handled by GameManager — no double binding
  } catch (err) {
    console.error("[tsPlayer] init error:", err);
  }
};

this.update = function(deltaTime) {
  //pollTsKeys();
};

this.dispose = function() {
  // Input unbinding is handled by GameManager
};
