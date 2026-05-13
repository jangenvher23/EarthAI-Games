// Killzone Player Controller (rebuilt)
// Third-person locomotion with physics velocity drive, jump/gravity, and animation fallback.

let game;
let erth;
let im;
let player = null;
let physicsBody = null;
let canvas = null;
let pointerLocked = false;

let moveForward = 0;
let moveRight = 0;
let velocityY = 0;
let groundedFrames = 0;
let isGrounded = false;
let spawnPos = new THREE.Vector3();
let prevY = 0;

let rawKeys = Object.create(null);
let onKeyDown = null;
let onKeyUp = null;
let onClick = null;

let animMixer = null;
let animActions = {};
let activeAnim = "";
let fallbackVisual = null;
let fallbackY = 0;
let fallbackRoll = 0;
let fallbackTime = 0;

let _forward = new THREE.Vector3();
let _right = new THREE.Vector3();
let _move = new THREE.Vector3();
let _zero = { x: 0, y: 0, z: 0 };

function numAttr(ctx, key, fallback) {
  let v = ctx.getAttribute(key);
  return (typeof v === "number" && Number.isFinite(v)) ? v : fallback;
}

function collectClips(root) {
  let out = [];
  if (!root) return out;
  if (Array.isArray(root.animations) && root.animations.length) out = out.concat(root.animations);
  root.traverse(function(obj) {
    if (Array.isArray(obj.animations) && obj.animations.length) out = out.concat(obj.animations);
  });
  return out;
}

function setupAnimations(root) {
  animMixer = null;
  animActions = {};
  activeAnim = "";
  if (!root || !THREE.AnimationMixer) return;
  let clips = collectClips(root);
  if (!clips.length) return;
  animMixer = new THREE.AnimationMixer(root);
  for (let i = 0; i < clips.length; i++) {
    let clip = clips[i];
    let name = (clip.name || "").toLowerCase();
    let key = "";
    if (name.includes("idle")) key = "idle";
    else if (name.includes("run") || name.includes("walk") || name.includes("jog") || name.includes("strafe")) key = "move";
    else if (name.includes("jump")) key = "jump";
    else if (name.includes("fall") || name.includes("fly")) key = "fly";
    else if (name.includes("death") || name.includes("die")) key = "dead";
    if (!key || animActions[key]) continue;
    let action = animMixer.clipAction(clip);
    action.enabled = true;
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.clampWhenFinished = false;
    animActions[key] = action;
  }
  if (!animActions.idle && animActions.move) animActions.idle = animActions.move;
}

function playAnim(name, fade) {
  if (!animMixer || !animActions[name]) return;
  if (activeAnim === name) return;
  let d = fade || 0.12;
  if (activeAnim && animActions[activeAnim]) animActions[activeAnim].fadeOut(d);
  animActions[name].reset().fadeIn(d).play();
  activeAnim = name;
}

function readInput(imRef) {
  let fwd = 0;
  let lat = 0;
  let jump = false;
  let sprint = false;

  if (imRef && imRef.getMotion) {
    fwd = imRef.getMotion("forward") || 0;
    lat = imRef.getMotion("lateral") || 0;
  }
  if (Math.abs(fwd) < 0.01) fwd = (rawKeys["KeyW"] ? 1 : 0) - (rawKeys["KeyS"] ? 1 : 0);
  if (Math.abs(lat) < 0.01) lat = (rawKeys["KeyD"] ? 1 : 0) - (rawKeys["KeyA"] ? 1 : 0);

  if (imRef && imRef.getAction) {
    jump = !!(imRef.getAction("jump") || imRef.getAction("kz_Jump"));
    sprint = !!(imRef.getAction("run") || imRef.getAction("sprint") || imRef.getAction("kz_Sprint"));
  }
  jump = jump || !!rawKeys["Space"];
  sprint = sprint || !!rawKeys["ShiftLeft"] || !!rawKeys["ShiftRight"];

  return { fwd: fwd, lat: -lat, jump: jump, sprint: sprint };
}

function applyMovement(dt, ctx) {
  let input = readInput(im);
  let camYaw = erth.store.get("kz_cameraYaw");
  if (typeof camYaw !== "number") camYaw = player.rotation.y || 0;

  _forward.set(Math.sin(camYaw), 0, Math.cos(camYaw));
  _right.set(Math.cos(camYaw), 0, -Math.sin(camYaw));
  _move.set(0, 0, 0);
  _move.addScaledVector(_forward, input.fwd);
  _move.addScaledVector(_right, input.lat);

  let isMoving = _move.lengthSq() > 0.0001;
  if (isMoving) _move.normalize();

  let moveSpeed = numAttr(ctx, "movementSpeed", 5.4);
  if (input.sprint && isMoving) moveSpeed *= numAttr(ctx, "sprintMultiplier", 1.5);

  let jetpackActive = !!erth.store.get("kz_jetpackActive");
  let storeVelY = erth.store.get("kz_velocityY");
  if (typeof storeVelY === "number") velocityY = storeVelY;

  if (input.jump && isGrounded && !jetpackActive) {
    velocityY = numAttr(ctx, "jumpForce", 6.8);
    isGrounded = false;
    groundedFrames = 0;
  }

  if (!isGrounded && !jetpackActive) {
    velocityY -= numAttr(ctx, "gravity", 17) * dt;
  }

  let velX = _move.x * moveSpeed;
  let velZ = _move.z * moveSpeed;

  if (game && game.physics && player) {
    game.physics.setLinearVelocity(player.uuid, { x: velX, y: velocityY, z: velZ });
  }
  if (physicsBody && physicsBody.setLinearVelocity) {
    physicsBody.setLinearVelocity(velX, velocityY, velZ);
  }

  if (!(game && game.physics && player)) {
    ctx.gameObject.position.x += velX * dt;
    ctx.gameObject.position.z += velZ * dt;
    ctx.gameObject.position.y += velocityY * dt;
  }

  let isAiming = !!erth.store.get("kz_isAiming");
  if (isMoving || isAiming) {
    let targetYaw = camYaw;
    let currentYaw = ctx.gameObject.rotation.y;
    let delta = targetYaw - currentYaw;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    ctx.gameObject.rotation.y = currentYaw + delta * Math.min(1, dt * 10);
  }

  moveForward = _move.z;
  moveRight = _move.x;
  erth.store.set("kz_moveX", moveRight);
  erth.store.set("kz_moveZ", moveForward);
  erth.store.set("kz_isMoving", isMoving);
  erth.store.set("kz_isSprinting", !!(input.sprint && isMoving));
  erth.store.set("kz_playerY", ctx.gameObject.rotation.y);
  erth.store.set("kz_velocityY", velocityY);

  if (animMixer) {
    let a = "idle";
    if (!isGrounded && velocityY > 0.2) a = animActions.jump ? "jump" : "move";
    else if (!isGrounded && velocityY <= 0.2) a = animActions.fly ? "fly" : (isMoving ? "move" : "idle");
    else if (isMoving) a = "move";
    playAnim(a, 0.14);
    animMixer.update(dt);
  } else if (fallbackVisual) {
    if (isMoving) {
      fallbackTime += dt * (input.sprint ? 11 : 8);
      fallbackVisual.position.y = fallbackY + Math.sin(fallbackTime) * 0.03;
      fallbackVisual.rotation.z = fallbackRoll + Math.sin(fallbackTime * 0.5) * 0.05;
    } else {
      fallbackVisual.position.y += (fallbackY - fallbackVisual.position.y) * Math.min(1, dt * 8);
      fallbackVisual.rotation.z += (fallbackRoll - fallbackVisual.rotation.z) * Math.min(1, dt * 8);
    }
  }
}

this.init = function(_game) {
  game = _game;
  erth = this.erth;
  im = game.inputManager;
  player = this.gameObject._internal ? this.gameObject._internal.three : null;
  spawnPos.copy(this.gameObject.position);
  prevY = this.gameObject.position.y || 0;

  if (player) {
    player.userData = player.userData || {};
    player.userData.kz_isPlayer = true;
    if (!player.userData.tag) player.userData.tag = "Player";
  }
  try {
    physicsBody = this.gameObject.physics ? this.gameObject.physics.getBody() : null;
  } catch (_e) {
    physicsBody = null;
  }

  setupAnimations(player);
  if (player && player.children && player.children.length) {
    fallbackVisual = player.children[0];
    fallbackY = fallbackVisual.position.y;
    fallbackRoll = fallbackVisual.rotation.z;
  }

  erth.store.set("kz_moveX", 0);
  erth.store.set("kz_moveZ", 0);
  erth.store.set("kz_isMoving", false);
  erth.store.set("kz_isSprinting", false);
  erth.store.set("kz_playerY", this.gameObject.rotation.y || 0);
  erth.store.set("kz_velocityY", 0);

  canvas = (game.renderer && game.renderer.domElement) || null;
  if (canvas) {
    onClick = function() {
      if (typeof document === "undefined") return;
      if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        canvas.requestPointerLock();
      }
    };
    canvas.addEventListener("click", onClick);
  }
  if (typeof document !== "undefined") {
    onKeyDown = function(e) { rawKeys[e.code] = true; };
    onKeyUp = function(e) { rawKeys[e.code] = false; };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
  }
};

this.onEvent = function(msg, _data) {
  if (msg !== "respawn" && msg !== "kz_respawn") return;
  this.gameObject.position.copy(spawnPos);
  this.gameObject.position.y += numAttr(this, "respawnHeight", 1.0);
  this.gameObject.rotation.y = 0;
  velocityY = 0;
  isGrounded = false;
  groundedFrames = 0;
  erth.store.set("kz_velocityY", 0);
  if (game && game.physics && player) game.physics.setLinearVelocity(player.uuid, _zero);
  if (physicsBody && physicsBody.setLinearVelocity) physicsBody.setLinearVelocity(0, 0, 0);
  if (physicsBody && physicsBody.setPosition) {
    physicsBody.setPosition(this.gameObject.position.x, this.gameObject.position.y, this.gameObject.position.z);
  }
};

this.update = function(deltaTime) {
  let dt = Math.min(0.1, deltaTime);
  if (dt <= 0) return;
  if (erth.store.get("kz_dead")) {
    erth.store.set("kz_moveX", 0);
    erth.store.set("kz_moveZ", 0);
    erth.store.set("kz_isMoving", false);
    erth.store.set("kz_isSprinting", false);
    if (game && game.physics && player) game.physics.setLinearVelocity(player.uuid, _zero);
    return;
  }

  pointerLocked = (typeof document !== "undefined") && document.pointerLockElement === canvas;

  let yNow = this.gameObject.position.y || 0;
  let yDelta = Math.abs(yNow - prevY);
  prevY = yNow;
  let jetpackActive = !!erth.store.get("kz_jetpackActive");
  if (!jetpackActive && yDelta < numAttr(this, "groundCheckDistance", 0.08) && velocityY <= 0) {
    groundedFrames++;
    if (groundedFrames >= 2) {
      isGrounded = true;
      velocityY = 0;
      erth.store.set("kz_velocityY", 0);
    }
  } else {
    groundedFrames = 0;
    isGrounded = false;
  }

  applyMovement(dt, this);

  if (this.gameObject.position.y < -60) {
    this.onEvent("respawn", {});
  }
};

this.onReset = function() {
  this.onEvent("respawn", {});
};

this.onStop = function() {
  if (game && game.physics && player) game.physics.setLinearVelocity(player.uuid, _zero);
};

this.dispose = function() {
  if (canvas && onClick) canvas.removeEventListener("click", onClick);
  if (typeof document !== "undefined") {
    if (onKeyDown) document.removeEventListener("keydown", onKeyDown);
    if (onKeyUp) document.removeEventListener("keyup", onKeyUp);
  }
  if (animMixer) animMixer.stopAllAction();
  animMixer = null;
  animActions = {};
  activeAnim = "";
  fallbackVisual = null;
  rawKeys = Object.create(null);
  onKeyDown = null;
  onKeyUp = null;
  onClick = null;
  canvas = null;
  player = null;
  physicsBody = null;
};
