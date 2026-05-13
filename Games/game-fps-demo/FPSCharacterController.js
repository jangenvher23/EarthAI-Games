let game;
let player;
let camera;
let physics;
let inputManager;

let object;
const playerInfo = {
  jumpHeight: 2,
  maxSlope: 90,
  walkSpeed: 50,
  runSpeed: 125,
  airControlMultiplier: 0.5,
};

const EVENT = {
  START_GAME: "game_state:start_game",
  END_GAME: "game:end_game",
};

const sfx = {
  footsteps: [],
  onLand: undefined,
}

let forwardMotion;
let lateralMotion;
let motionState = undefined;

let elapsedTime = 0;
const fixedDeltaTime = 1 / 50;
const movement = new THREE.Vector3();

const forward = new THREE.Vector3();
const lateral = new THREE.Vector3();
const velocity = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

let isPause = false;
this.init = function (_game) {
  game = _game;
  player = game.player;
  camera = game.camera;
  physics = game.physics;
  inputManager = game.inputManager;

  const a = this.attributes;
  // Player Info
  playerInfo.jumpHeight = a.movement.jumpHeight ?? 2;
  playerInfo.maxSlope = a.movement.maxSlope ?? 90;
  //playerInfo.gravity = a.movement.gravity;
  playerInfo.walkSpeed = a.movement.walkSpeed ?? 50;
  playerInfo.runSpeed = a.movement.runSpeed ?? 125;
  playerInfo.airControlMultiplier = a.movement.airControlMultiplier ?? 0.5;
};

this.onStart = async function () {
  object = this.target;
  console.error(`${this.target.name}.FPS Character Controller.${this.id}`);

  for (const sfxFootstep of this.attributes.sfx.footsteps) {
    const shootSfxUrl = await getSFX(sfxFootstep);
    const sfxStep = await loadSound(shootSfxUrl, false, 0.35, false);
    sfxStep.setDetune(0.85);
    sfx.footsteps.push(sfxStep);
  }

  const onLandSfxUrl = await getSFX(this.attributes.sfx.onLand);
  sfx.onLand = await loadSound(onLandSfxUrl, false, 0.5, false);
  sfx.onLand.setDetune(0.75);

  forwardMotion = inputManager.motions.get("forward");
  lateralMotion = inputManager.motions.get("lateral");
  addPlayerObjectToPhysics();
  subscribeEventListeners();
  isPause = true;
};

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENT.START_GAME, onStartGame);
  EventBus.instance.subscribe(EVENT.END_GAME, onEndGame);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(EVENT.START_GAME, onStartGame);
  EventBus.instance.unsubscribe(EVENT.END_GAME, onEndGame);
}

function onStartGame(event, data) {
  isPause = false;
}

function onEndGame(event, data) {
  isPause = true;
}

async function addPlayerObjectToPhysics() {
  const options = {
    jumpHeight: playerInfo.jumpHeight,
    maxSlope: playerInfo.maxSlope,
  }

  await physics.addPlayerObject(player.uuid, true, options);
  await physics.ping();
  motionState = () => object.userData.motionState;
  //physics.setPlayerGravity({x: 0, y: -20, z: 0});
}

this.update = function (deltaTime) {
  if (isPause) return;
  elapsedTime += deltaTime;

  if (elapsedTime <= fixedDeltaTime) return;
  elapsedTime = 0;

  computeVelocity(fixedDeltaTime);
  movePlayer();
};

this.onStop = function () {
  removeEventListeners();
};

this.dispose = function () {
  removeEventListeners();
};

let hasMoved = false;
let sfxCooldown = 500;
let isOnAir = false;
let justLanded = false;
function computeVelocity(dt) {
  if (!object.userData.motionState) return;

  forward.setScalar(0);
  lateral.setScalar(0);

  if (camera.matrixWorld) {
    forward.setFromMatrixColumn(camera.matrixWorld, 0);
    forward.crossVectors(camera.up, forward).normalize();

    lateral.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
  }

  const isRunning = inputManager.actions.get("run");
  const moveSpeed = isRunning ? playerInfo.runSpeed : playerInfo.walkSpeed;
  const airControlMultiplier = motionState().onGround ? 1 : playerInfo.airControlMultiplier;
  const adjustedMoveSpeed = moveSpeed * airControlMultiplier;
  const speedDelta = adjustedMoveSpeed * dt;

  hasMoved = (forwardMotion.value > 0 || lateralMotion.value > 0) && motionState().onGround;
  sfxCooldown = isRunning ? 250 : 500;

  justLanded = isOnAir && !isOnAir !== motionState().onGround;

  isOnAir = !motionState().onGround;

  if (justLanded) {
    sfx.onLand.stop();
    sfx.onLand.play();
  }

  forward.multiplyScalar(forwardMotion.value * speedDelta);
  lateral.multiplyScalar(lateralMotion.value * speedDelta);

  velocity.setScalar(0);
  velocity.add(forward).add(lateral);
  velocity.addScaledVector(velocity, 0.05);
  velocity.multiplyScalar(dt);
  velocity.y = 0;
}

function tryJump() {
  if (!object.userData.motionState || !motionState().onGround) return;
  const isJumpPressed = inputManager.actions.get("jump");
  return isJumpPressed;
}

let footstepIdx = 0;
let footstepTimeout = undefined;
function movePlayer() {
  const doJump = tryJump();

  playFootstepSFX(doJump);

  physics.movePlayerObject(player.uuid, velocity, doJump);
}

function playFootstepSFX(isJump) {
  if (!footstepTimeout) {
    footstepTimeout = setTimeout(() => {

      if (hasMoved && !isJump) {
        sfx.footsteps[footstepIdx].stop();
        sfx.footsteps[footstepIdx].play();
        footstepIdx = footstepIdx % 2;
      }

      clearTimeout(footstepTimeout);
      footstepTimeout = undefined;
    }, sfxCooldown);
  }
}