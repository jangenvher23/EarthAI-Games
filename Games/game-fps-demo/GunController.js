let game;
let player;
let camera;
let inputManager;
let animationController;

let object;
let fpsHands;
let playerActions;

const guns = [];
const registeredEvents = [];

const eventInfo = {
  onFireSendEventName: 'onFire', // Sender
  onReloadSendEventName: 'onReload',
  onSwitchWeaponSendEventName: 'onSwitchWeapon',
  onStartGame: "game_state:start_game",
  onEndGame: 'game:end_game',
}

const gunAnimations = {
  idle: "Idle",
  shoot: "Shoot",
  reload: "Reload",
}

const sfx = {
  shoot: undefined,
  noAmmo: undefined,
}

const vfx = {
  muzzleFlash: {
    main: undefined,
    particleSystem: undefined,
    light: undefined,
  },
}

let currentAction = 'idle';
let currentGunIndex = 0;

let batchedRenderer = undefined;
this.init = function (_game) {
  game = _game;
  player = game.player;
  camera = game.camera;
  inputManager = game.inputManager;
  animationController = game.animationController;

  const a = this.attributes;
  const fpsHandsUUID = a.fpsHands;
  fpsHands = game.scene.getObjectByProperty("uuid", fpsHandsUUID);
  gunAnimations.idle = a.gunAnimations.idle ?? "Idle";
  gunAnimations.shoot = a.gunAnimations.shoot ?? "Shoot";
  gunAnimations.reload = a.gunAnimations.reload ?? "Reload";

  eventInfo.onFireSendEventName = a.eventInfo.onFireSendEventName;
  eventInfo.onReloadSendEventName = a.eventInfo.onReloadSendEventName;

  for (const gunInfo of a.gunInfo) {
    const info = {
      name: gunInfo.name,
      bulletType: gunInfo.bulletType,
      currentMagAmmo: gunInfo.maxMagAmmo,
      currentReserveAmmo: gunInfo.maxReserveAmmo,
      maxMagAmmo: gunInfo.maxMagAmmo,
      maxReserveAmmo: gunInfo.maxReserveAmmo,
      isInfiniteReserve: gunInfo.isInfiniteReserve,
      recoilPattern: [],
      isRecoilRandom: gunInfo.isRecoilRandom,
      patternResetTime: gunInfo.patternResetTime,
      recoilRecovery: gunInfo.recoilRecovery,
      recoilDamping: gunInfo.recoilDamping,
    };

    for (const recoil of gunInfo.recoilPattern) {
      const pattern = {
        x: recoil.x,
        y: recoil.y,
      };
      info.recoilPattern.push(pattern);
    }

    guns.push(info);
  }

  batchedRenderer = game.scene.getObjectByProperty('type', "BatchedRenderer");
}

let isPause = false;
this.onStart = async function () {
  object = this.target;
  console.error(`${this.target.name}.Gun Controller.${this.id}`);

  sfx.shoot = await assignSfx(this.attributes.sfx.shoot, false, 1, false);
  sfx.noAmmo = await assignSfx(this.attributes.sfx.noAmmo, false, 0.25, false);

  isPause = true;

  playerActions = inputManager.actions;

  if (this.attributes.vfx.muzzleFlash) {
    const _vfx = game.scene.getObjectByProperty('uuid', this.attributes.vfx.muzzleFlash);
    const _particleSystem = _vfx.children.find(v => "system" in v);
    batchedRenderer.addSystem(_particleSystem.system);
    _particleSystem.system.stop();
    vfx.muzzleFlash.main = _vfx;
    vfx.muzzleFlash.particleSystem = _particleSystem;
    vfx.muzzleFlash.light = game.scene.getObjectByProperty('name', 'Muzzle Light');
  }

  setEventListerners();
}

async function assignSfx(source, loop = false, volume = 1, autoplay = false) {
  if (!source) return;
  const sfxUrl = await getSFX(source);
  if (!sfxUrl) return;
  return await loadSound(sfxUrl, loop, volume, autoplay);
}

function onStartGame() {
  switchWeapon(0);
  playAnimation(fpsHands, gunAnimations.idle, 1, false);

  isPause = false;
}

function onEndGame() {
  resetGun();
  isPause = true;
}

function resetGun() {
  for (const gun of guns) {
    gun.currentMagAmmo = gun.maxMagAmmo;

    if (gun.isInfiniteReserve) continue;
    gun.currentReserveAmmo = gun.maxReserveAmmo;
  }
}

this.update = function (deltaTime) {
  if (isPause) return;
  resetRecoilIndex();
  gunActions(deltaTime);
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

function gunActions(dt) {
  if (playerActions.get("primary") || isShootPressed) shoot(fpsHands);
  else {
    if (playerActions.get("reload")) reload(fpsHands);
    else if (playerActions.get("weapon1")) switchWeapon(0);
    else if (playerActions.get("weapon2")) switchWeapon(1);

    // If user didn't press shoot, and previous action was shoot,
    // Assign currentAction to Idle
    if (currentAction === 'shooting') currentAction = 'idle';
  }

  shootCooldown(0.15, dt);
  reloading();
}

function switchWeapon(num) {
  currentGunIndex = THREE.MathUtils.clamp(num, 0, guns.length - 1);
  const info = guns[currentGunIndex];

  const eventData = {
    type: eventInfo.onSwitchWeaponSendEventName,
    index: currentGunIndex,
    name: info.name,
    bulletType: info.bulletType,
    currentMagAmmo: info.currentMagAmmo < 0 ? 0 : info.currentMagAmmo,
    maxMagAmmo: info.maxMagAmmo,
    currentReserveAmmo: info.currentReserveAmmo,
    maxReserveAmmo: info.maxReserveAmmo,
    isInfiniteReserve: info.isInfiniteReserve,
  }

  object.dispatchEvent(eventData);

  if (currentAction === 'reloading') {
    resetToIdle(fpsHands);
  }
}

let shootElapsed = 0;
let recoilIndex = 0;
let lastShotTime = 0;
let muzzleLightTimeout = undefined;
function shoot(obj) {
  if (globalThis.hoverUi) return;

  const gun = guns[currentGunIndex];

  if (gun.currentMagAmmo <= 0) {
    if (currentAction !== 'shooting' || gun.currentMagAmmo === 0) {
      sfx.noAmmo.play();
      playAnimation(obj, gunAnimations.shoot, 2, true, true);
      gun.currentMagAmmo = -1;
    }

    currentAction = 'shooting';
    return;
  }

  if (shootElapsed > 0) return;

  gun.currentMagAmmo = THREE.MathUtils.clamp(gun.currentMagAmmo - 1, 0, gun.maxMagAmmo);

  playAnimation(obj, gunAnimations.shoot, 1, true, true);

  sfx.shoot.stop();
  sfx.shoot.play();

  if (vfx.muzzleFlash.main) {
    vfx.muzzleFlash.particleSystem.system.stop();
    vfx.muzzleFlash.particleSystem.system.restart();
    vfx.muzzleFlash.light.intensity = 1;
    vfx.muzzleFlash.light.decay = THREE.MathUtils.randFloat(1, 3);

    muzzleLightTimeout = setTimeout(() => {
      vfx.muzzleFlash.light.intensity = 0;
      vfx.muzzleFlash.light.decay = 0;
    }, 100);
  }

  currentAction = 'shooting';
  shootElapsed = 0.01;
  lastShotTime = performance.now() / 1000;

  const recoil = getRecoilCoordinates(gun);
  camera.applyRecoil(recoil.x, recoil.y, gun.recoilRecovery, gun.recoilDamping);

  object.dispatchEvent({
    type: eventInfo.onFireSendEventName,
    bulletType: gun.bulletType,
    currentMagAmmo: gun.currentMagAmmo,
  });
}

function getRecoilCoordinates(gun) {
  let _rX, _rY; // recoilX and Y
  if (gun.isRecoilRandom) {
    _rX = THREE.MathUtils.randFloat(-0.5, 0.5);
    _rY = THREE.MathUtils.randFloat(-0.5, 0.5);
    return { x: _rX, y: _rY };
  }

  if (gun.recoilPattern.length <= 0) return { x: 0, y: 0 };

  _rX = gun.recoilPattern[recoilIndex].x;
  _rY = gun.recoilPattern[recoilIndex].y;
  recoilIndex = THREE.MathUtils.clamp(recoilIndex + 1, 0, gun.recoilPattern.length - 1);

  return {
    x: Number.isNaN(_rX) ? 0 : _rX,
    y: Number.isNaN(_rY) ? 0 : _rY,
  };
}

function resetRecoilIndex() {
  if (recoilIndex <= 0) return;

  const now = performance.now() / 1000;
  if (now - lastShotTime > guns[currentGunIndex].patternResetTime) recoilIndex = 0;
}

function shootCooldown(interval, dt) {
  if (guns[currentGunIndex].currentMagAmmo <= 0) return;

  if (shootElapsed === 0) {
    if (currentAction === 'shooting' && isAnimationPaused(fpsHands)) resetToIdle(fpsHands);
    return;
  }

  shootElapsed += dt;

  if (shootElapsed < interval) return;
  shootElapsed = 0;
}

let isReloading = false;
function reload(obj) {
  const gun = guns[currentGunIndex];
  if (!gun.isInfiniteReserve && gun.currentReserveAmmo <= 0) return;
  playAnimation(obj, gunAnimations.reload, 1, true, false);
  currentAction = 'reloading';
}

function reloading() {
  if (currentAction !== 'reloading' || !isAnimationPaused(fpsHands)) return;
  const gun = guns[currentGunIndex];
  if (!gun.isInfiniteReserve) {
    const ammoToFill = gun.maxMagAmmo - gun.currentMagAmmo;
    const reserveToReduce = gun.currentReserveAmmo - ammoToFill;
    gun.currentReserveAmmo = reserveToReduce <= 0 ? 0 : reserveToReduce;
  }

  gun.currentMagAmmo = gun.maxMagAmmo;

  object.dispatchEvent({
    type: eventInfo.onReloadSendEventName,
    currentMagAmmo: gun.currentMagAmmo,
    currentReserveAmmo: gun.currentReserveAmmo,
    isInfiniteReserve: gun.isInfiniteReserve,
  });
  resetToIdle(fpsHands);
}

function playAnimation(obj, animation, speed, playOnce = true, reset = false) {
  if (!obj) {
    console.warn("[Play Animation] No object found:", obj);
    return;
  }

  if (animation === obj.userData.animation?.action?._clip.name) {
    if (!reset) return;
    obj.userData.animation?.action?.reset();
    obj.userData.animation?.action?.play();
  } else {
    animationController.playAnimation(obj, animation, speed, playOnce);
  }

}

function isAnimationPaused(obj) {
  if (!obj || !obj.userData.animation || !obj.userData.animation.action) return true;
  return obj.userData.animation.action.paused;
}

function resetToIdle(obj) {
  playAnimation(obj, gunAnimations.idle, 1, false);
  currentAction = 'idle';
}

let isShootPressed = false;
function onShootPress(event, data) {
  isShootPressed = true;
}

function onShootRelease(event, data) {
  isShootPressed = false;
}

function onReloadPress(event, data) {
  //reload(fpsHands);
}

function onReloadRelease(event, data) {
  reload(fpsHands);
}

function onProjectileGunPress(event, data) {
  switchWeapon(0);
}

function onHitscanGunPress(event, data) {
  switchWeapon(1);
}

function setEventListerners() {
  inputManager.actions.set('weapon1', false);
  inputManager.bindings.bindKey("Digit1", true).toAction('weapon1');
  inputManager.actions.set('weapon2', false);
  inputManager.bindings.bindKey("Digit2", true).toAction('weapon2');

  registeredEvents.push(EventBus.instance.subscribe(eventInfo.onStartGame, onStartGame));
  registeredEvents.push(EventBus.instance.subscribe(eventInfo.onEndGame, onEndGame));
  registeredEvents.push(EventBus.instance.subscribe("onShootPress", onShootPress));
  registeredEvents.push(EventBus.instance.subscribe("onShootRelease", onShootRelease));
  //registeredEvents.push(EventBus.instance.subscribe("onReloadPress", onReloadPress));
  registeredEvents.push(EventBus.instance.subscribe("onReloadRelease", onReloadRelease));
  registeredEvents.push(EventBus.instance.subscribe("onProjectileGunPress", onProjectileGunPress));
  registeredEvents.push(EventBus.instance.subscribe("onHitscanGunPress", onHitscanGunPress));
}

function removeEventListeners() {
  for(const _event of registeredEvents) {
    EventBus.instance.unsubscribe(_event);
  }
}