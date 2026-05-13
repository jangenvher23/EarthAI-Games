// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BASE_ARENA = {
  width: 26,
  depth: 18,
  bounds: { minX: -13, maxX: 13, minZ: -9, maxZ: 9 }
};

const CONFIG = {
  camera: {
    fov: 50,
    near: 0.1,
    far: 200,
    position: new THREE.Vector3(0, 22, 18),
    lookAt: new THREE.Vector3(0, 0, 0)
  },
  movement: {
    accel: 22,
    maxSpeed: 6.2,
    turnSpeed: THREE.MathUtils.degToRad(900),
    dashSpeed: 12.0,
    dashDuration: 0.12,
    dashCooldown: 1.1
  },
  weaponSwitch: {
    duration: 0.08
  },
  weapons: {
    pistol: {
      name: "Pistol", fireRate: 2.1, fireRateAI: 2.0, damage: 16, magSize: 8,
      reserveMax: 32, reserveStart: 24, dropChance: 0.4, reload: 0.9, reloadType: "mag",
      spreadPlayer: THREE.MathUtils.degToRad(0.7), spreadAI: THREE.MathUtils.degToRad(1.8),
      range: 34, auto: false, knockback: 0.45, muzzleSize: 0.28, tracer: 0xffd24d
    },
    smg: {
      name: "SMG", fireRate: 10, fireRateAI: 6.0, damage: 8, magSize: 30,
      reserveMax: 90, reserveStart: 0, dropChance: 0.35, reload: 1.2, reloadType: "mag",
      spreadPlayer: THREE.MathUtils.degToRad(4.0), spreadAI: THREE.MathUtils.degToRad(7.0),
      range: 28, auto: true, knockback: 0.2, muzzleSize: 0.34, tracer: 0xf7f7ff
    },
    shotgun: {
      name: "Shotgun", fireRate: 1.2, fireRateAI: 1.0, damage: 12, pellets: 6, magSize: 4,
      reserveMax: 24, reserveStart: 0, dropChance: 0.25, reload: 0.5, reloadType: "shell",
      spreadPlayer: THREE.MathUtils.degToRad(12), spreadAI: THREE.MathUtils.degToRad(14),
      range: 12, auto: false, knockback: 2.5, muzzleSize: 0.46, tracer: 0xff8a3d
    }
  },
  player: { height: 1.75, radius: 0.35, hurtRadius: 0.42 },
  barrel: { hp: 30, radius: 0.65, explosionRadius: 3.6, maxDamage: 55 },
  grenade: {
    radius: 0.22, throwSpeed: 12.5, throwUp: 8.4, gravity: -18, fuse: 1.05,
    cooldown: 2.4, ammoMax: 2, ammoStart: 2, explosionRadius: 5.2,
    maxDamage: 160, knockback: 26.0, stun: 1.35, wallBounce: 0.55,
    groundBounce: 0.35, drag: 0.06
  },
  kick: {
    range: 1.5, cooldown: 0.9, coverSlideSpeed: 12, coverSlideDuration: 0.42,
    coverHitDamage: 20, coverHitStun: 0.3, barrelRollSpeed: 12, barrelRollTime: 2.0
  },
  cover: {
    flashTime: 0.08,
    types: {
      Crate: { hp: 30 }, CardboardBoxes_2: { hp: 15 }, CardboardBoxes_3: { hp: 15 },
      Pallet: { hp: 20 }, Sofa: { hp: 40 }
    }
  },
  nearMissDrama: { distance: 0.35, cooldown: 3.0, timeScale: 0.3, duration: 0.5, cameraZoom: 1.15 },
  pickups: {
    floatHeight: 0.5, bobAmount: 0.15, bobSpeed: 2.0, rotateSpeed: 1.5,
    collectRadius: 1.2, crateDropChance: 0.7, skyDropInterval: 15, skyDropVariance: 5
  },
  match: { totalTime: 105, roundsToWin: 3 },
  difficulty: {
    presets: {
      easy: { aiHp: 80, aiDamageMul: 0.75, aiFireRateMul: 0.82, aiSpreadMul: 1.8, aiThinkBase: 0.62, aiThinkJitter: 0.45 },
      normal: { aiHp: 100, aiDamageMul: 1.0, aiFireRateMul: 1.0, aiSpreadMul: 1.0, aiThinkBase: 0.35, aiThinkJitter: 0.30 },
      hard: { aiHp: 110, aiDamageMul: 1.05, aiFireRateMul: 1.12, aiSpreadMul: 0.9, aiThinkBase: 0.26, aiThinkJitter: 0.22 }
    }
  },
  gameModes: {
    duel: { name: "1v1 Duel", playerCount: 2, arenaScale: 1.0, aiCount: 1, lives: 1 },
    deathmatch: { name: "4-Player FFA", playerCount: 4, arenaScale: 1.3, aiCount: 3, lives: 3 }
  }
};

const COLORS = {
  dust: 0xc9a36a, dustDark: 0x8b6a3e, steel: 0x6f7a86,
  p1: 0x45d16e, p2: 0xe84c4c, p3: 0x4da3ff, p4: 0xf6d64a,
  warning: 0xffc44d, tracer: 0xf7f7ff, near: 0x4de7ff
};

const ASSET_NAMES = {
  soldier: "TS Soldier Model", enemy: "TS Enemy Model",
  pistol: "TS Pistol Model", smg: "TS SMG Model",
  shotgun: "TS Shotgun Model", grenade: "TS Grenade Model",
  tank: "TS Tank Model", barrierLarge: "TS Barrier Large Model",
  sackTrench: "TS Sack Trench Model", containerSmall: "TS Container Small Model",
  structure1: "TS Structure 1 Model", crate: "TS Crate Model",
  pallet: "TS Pallet Model", sofa: "TS Sofa Model",
  boxes2: "TS Cardboard Boxes 2 Model", boxes3: "TS Cardboard Boxes 3 Model",
  fenceLong: "TS Fence Long Model", barrel: "TS Exploding Barrel Model",
  barrelSpilled: "TS Exploding Barrel Spilled Model",
  trafficCone: "TS Traffic Cone Model", debrisPile: "TS Debris Pile Model",
  debrisTires: "TS Debris Tires Model", pipes: "TS Pipes Model",
  streetLight: "TS Street Light Model", sign: "TS Sign Model",
  trashContainer: "TS Trash Container Model", trashContainerOpen: "TS Trash Container Open Model",
  gasCan: "TS Gas Can Model", woodPlanks: "TS Wood Planks Model",
  palletBroken: "TS Pallet Broken Model"
};

const SPAWN_POINTS = [
  new THREE.Vector3(-9, 0, 0),
  new THREE.Vector3(9, 0, 0),
  new THREE.Vector3(0, 0, -7),
  new THREE.Vector3(0, 0, 7)
];

const COVER_PLACEMENTS = [
  { key: "tank", sourceKey: "Tank", pos: [0, 0, -0.6], rot: Math.PI * 0.6, size: [4.5, 2.5, 3.0], destructible: false },
  { key: "barrierLarge", sourceKey: "Barrier_Large", pos: [-11.2, 0, -4.2], rot: Math.PI / 2, size: [3.6, 1.2, 1.2], destructible: false },
  { key: "barrierLarge", sourceKey: "Barrier_Large", pos: [-11.2, 0, 4.2], rot: Math.PI / 2, size: [3.6, 1.2, 1.2], destructible: false },
  { key: "barrierLarge", sourceKey: "Barrier_Large", pos: [11.2, 0, -4.2], rot: -Math.PI / 2, size: [3.6, 1.2, 1.2], destructible: false },
  { key: "barrierLarge", sourceKey: "Barrier_Large", pos: [11.2, 0, 4.2], rot: -Math.PI / 2, size: [3.6, 1.2, 1.2], destructible: false },
  { key: "sackTrench", sourceKey: "SackTrench", pos: [-7.4, 0, 0.8], rot: 0, size: [2.4, 0.8, 1.2], destructible: false },
  { key: "sackTrench", sourceKey: "SackTrench", pos: [7.4, 0, -0.8], rot: Math.PI, size: [2.4, 0.8, 1.2], destructible: false },
  { key: "containerSmall", sourceKey: "Container_Small", pos: [-10.2, 0, -7.2], rot: 0.1, size: [4.2, 2.0, 2.2], destructible: false },
  { key: "containerSmall", sourceKey: "Container_Small", pos: [10.2, 0, 7.2], rot: -Math.PI + 0.1, size: [4.2, 2.0, 2.2], destructible: false },
  { key: "structure1", sourceKey: "Structure_1", pos: [-10.3, 0, 7.1], rot: 0, size: [2.5, 2.0, 2.5], destructible: false },
  { key: "structure1", sourceKey: "Structure_1", pos: [10.3, 0, -7.1], rot: Math.PI, size: [2.5, 2.0, 2.5], destructible: false },
  { key: "crate", sourceKey: "Crate", pos: [-3.2, 0, 0], rot: 0.2, size: [1.2, 1.2, 1.2], destructible: true },
  { key: "crate", sourceKey: "Crate", pos: [3.2, 0, 0], rot: -0.2, size: [1.2, 1.2, 1.2], destructible: true },
  { key: "crate", sourceKey: "Crate", pos: [0, 0, 5.1], rot: 0.5, size: [1.2, 1.2, 1.2], destructible: true },
  { key: "crate", sourceKey: "Crate", pos: [0, 0, -5.1], rot: -0.4, size: [1.2, 1.2, 1.2], destructible: true },
  { key: "pallet", sourceKey: "Pallet", pos: [-6.2, 0, -1.6], rot: 0.15, size: [1.4, 0.2, 1.4], destructible: true },
  { key: "pallet", sourceKey: "Pallet", pos: [6.2, 0, 1.6], rot: -0.15, size: [1.4, 0.2, 1.4], destructible: true },
  { key: "sofa", sourceKey: "Sofa", pos: [-8.3, 0, 5.9], rot: Math.PI / 4, size: [2.0, 1.0, 1.0], destructible: true },
  { key: "sofa", sourceKey: "Sofa", pos: [8.3, 0, -5.9], rot: -Math.PI / 4, size: [2.0, 1.0, 1.0], destructible: true },
  { key: "boxes2", sourceKey: "CardboardBoxes_2", pos: [-2.2, 0, -6.6], rot: 0.2, size: [1.1, 0.8, 1.1], destructible: true },
  { key: "boxes3", sourceKey: "CardboardBoxes_3", pos: [2.2, 0, 6.6], rot: -0.2, size: [1.1, 0.8, 1.1], destructible: true }
];

const DECOR_PLACEMENTS = [
  { key: "boxes2", pos: [11, 0, -5], rot: -0.4, size: [1.0, 0.7, 1.0] },
  { key: "boxes3", pos: [-2, 0, -7], rot: 0.1, size: [1.0, 0.7, 1.0] },
  { key: "debrisTires", pos: [4, 0, -3], rot: 0, size: [1.1, 0.7, 1.1] },
  { key: "debrisTires", pos: [-4, 0, -5], rot: Math.PI / 3, size: [1.1, 0.7, 1.1] },
  { key: "trafficCone", pos: [-2, 0, -2], rot: 0, size: [0.35, 0.7, 0.35] },
  { key: "trafficCone", pos: [2, 0, 2], rot: 0, size: [0.35, 0.7, 0.35] },
  { key: "trafficCone", pos: [-9, 0, 0], rot: 0.2, size: [0.35, 0.7, 0.35] },
  { key: "trafficCone", pos: [9, 0, 0], rot: -0.1, size: [0.35, 0.7, 0.35] },
  { key: "debrisPile", pos: [-10, 0, 2], rot: 0.5, size: [1.4, 0.8, 1.4] },
  { key: "debrisPile", pos: [10, 0, -2], rot: -0.3, size: [1.4, 0.8, 1.4] },
  { key: "gasCan", pos: [-7, 0, -4], rot: 0.2, size: [0.45, 0.7, 0.45] },
  { key: "gasCan", pos: [7, 0, 4], rot: -0.3, size: [0.45, 0.7, 0.45] },
  { key: "woodPlanks", pos: [-3, 0, 4], rot: 0.6, size: [1.2, 0.15, 1.2] },
  { key: "woodPlanks", pos: [3, 0, -4], rot: -0.5, size: [1.2, 0.15, 1.2] },
  { key: "palletBroken", pos: [9, 0, -4], rot: 0.3, size: [1.2, 0.15, 1.2] },
  { key: "pipes", pos: [-12, 0, 0], rot: Math.PI / 2, size: [1.6, 0.6, 0.6] },
  { key: "pipes", pos: [12, 0, 0], rot: -Math.PI / 2, size: [1.6, 0.6, 0.6] },
  { key: "trashContainer", pos: [-12, 0, -6], rot: 0.1, size: [1.3, 1.4, 1.1] },
  { key: "trashContainerOpen", pos: [12, 0, 6], rot: -0.1, size: [1.3, 1.4, 1.1] },
  { key: "streetLight", pos: [-12, 0, 4], rot: 0, size: [0.6, 3.5, 0.6] },
  { key: "streetLight", pos: [12, 0, -4], rot: Math.PI, size: [0.6, 3.5, 0.6] },
  { key: "sign", pos: [-11, 0, 7], rot: -0.2, size: [0.8, 1.4, 0.4] },
  { key: "sign", pos: [11, 0, -7], rot: 0.3, size: [0.8, 1.4, 0.4] }
];

const BARREL_POSITIONS = [
  new THREE.Vector3(-8.2, 0, -6.5),
  new THREE.Vector3(8.2, 0, 6.5),
  new THREE.Vector3(0, 0, 7.0)
];

// ---------------------------------------------------------------------------
// Module Variables
// ---------------------------------------------------------------------------

let game;
let erth;
let gameObject;
let state = null;
let editorPreview = null;
let inputBound = false;
let inputCanvas = null;
let keyPrev = {};
let playerRoot = null;

let onKeyDownDefault = null;
let onKeyDown = null;
let onKeyUp = null;
let onPointerMove = null;
let onPointerDown = null;
let onPointerUp = null;

// ---------------------------------------------------------------------------
// State Factory
// ---------------------------------------------------------------------------

function makeState() {
  return {
    mode: "menu",
    menuMode: "duel",
    activeGameMode: "duel",
    menuDifficulty: "easy",
    timeLeft: CONFIG.match.totalTime,
    round: 1,
    wins: { p1: 0, p2: 0 },
    roundResults: [],
    suddenDeath: false,
    matchEnded: false,
    showLeaderboard: false,
    sceneReady: false,
    arenaScale: 1,
    entities: [],
    cover: [],
    decor: [],
    barrels: [],
    grenades: [],
    pickups: [],
    fallingCrates: [],
    traces: [],
    sprites: [],
    particles: [],
    mixers: [],
    nodes: [],
    reticle: null,
    bannerText: "",
    bannerTimer: 0,
    skyDropTimer: CONFIG.pickups.skyDropInterval,
    pendingLoads: 0,
    assetRefs: {},
    keys: {},
    pointer: { x: 0, y: 0, down: false, justPressed: false },
    inputFlags: {
      dash: false,
      kick: false,
      reload: false,
      grenade: false,
      weaponSwitch: null
    },
    wantStartMatch: false,
    wantTogglePause: false,
    scaledDt: 0,
    dt: 0,
    fx: {
      shakeTime: 0,
      shakeIntensity: 0,
      fovPulse: 0,
      timeScale: 1,
      timeScaleTimer: 0,
      hitstopTimer: 0,
      dramaticTimer: 0,
      dramaticTeam: null
    },
    cameraState: {
      pos: CONFIG.camera.position.clone(),
      lookAt: CONFIG.camera.lookAt.clone(),
      fov: CONFIG.camera.fov
    },
    api: {}
  };
}

// ---------------------------------------------------------------------------
// Utility Functions
// ---------------------------------------------------------------------------

function markRuntimeOnly(obj) {
  if (!obj) return obj;
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  if (obj.traverse) {
    obj.traverse(function (child) {
      child.userData = child.userData || {};
      child.userData.isRuntimeOnly = true;
    });
  }
  return obj;
}

function disposeMaterial(material) {
  if (!material) return;
  if (Array.isArray(material)) {
    for (let i = 0; i < material.length; i++) disposeMaterial(material[i]);
    return;
  }
  if (material.map && material.map.dispose) material.map.dispose();
  if (material.alphaMap && material.alphaMap.dispose) material.alphaMap.dispose();
  if (material.dispose) material.dispose();
}

function disposeObject(obj) {
  if (!obj) return;
  obj.traverse(function (child) {
    if (!obj.isSprite && child.geometry && child.geometry.dispose) child.geometry.dispose();
    if (child.material) disposeMaterial(child.material);
  });
  if (obj.parent) obj.parent.remove(obj);
}

function unwrapGameObject(maybeGameObject) {
  if (!maybeGameObject) return null;
  if (maybeGameObject._internal && maybeGameObject._internal.three) return maybeGameObject._internal.three;
  if (maybeGameObject.target) return maybeGameObject.target;
  return maybeGameObject;
}

async function addRuntimeChild(parent, obj) {
  markRuntimeOnly(obj);
  if (erth && erth.scene) {
    const parentGO = erth.object.createFromThreeObject(parent);
    const objGO = erth.object.createFromThreeObject(obj);
    await erth.scene.addObject(objGO, parentGO);
    return;
  }
  parent.add(obj);
}

function computeBounds(obj) {
  let box = new THREE.Box3().setFromObject(obj);
  if (box.isEmpty()) return null;
  return box;
}

function groundObject(obj) {
  let box = computeBounds(obj);
  if (!box) return;
  obj.position.y -= box.min.y;
}

function fitObjectHeight(obj, targetHeight) {
  if (!targetHeight) return;
  let box = computeBounds(obj);
  if (!box) return;
  let height = Math.max(0.0001, box.max.y - box.min.y);
  let scale = targetHeight / height;
  obj.scale.multiplyScalar(scale);
}

function createBox(size, color) {
  return markRuntimeOnly(new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    new THREE.MeshStandardNodeMaterial({ color: color, roughness: 0.75, metalness: 0.05 })
  ));
}

function createCylinder(radius, height, color) {
  return markRuntimeOnly(new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 16),
    new THREE.MeshStandardNodeMaterial({ color: color, roughness: 0.6, metalness: 0.1 })
  ));
}

function createCapsule(radius, height, color) {
  return markRuntimeOnly(new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(0.1, height - radius * 2), 6, 12),
    new THREE.MeshStandardNodeMaterial({ color: color, roughness: 0.5, metalness: 0.05 })
  ));
}

function createLine(points, color, opacity) {
  let geometry = new THREE.BufferGeometry().setFromPoints(points);
  let material = new THREE.LineBasicNodeMaterial({
    color: color, transparent: true,
    opacity: opacity == null ? 1 : opacity, depthWrite: false
  });
  let line = new THREE.Line(geometry, material);
  markRuntimeOnly(line);
  return line;
}

function createSprite(color, size) {
  let canvas = document.createElement("canvas"); // @check-ok
  canvas.width = 32; canvas.height = 32;
  let ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(16, 16, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  let texture = new THREE.CanvasTexture(canvas);
  let material = new THREE.SpriteNodeMaterial({ color: color, map: texture, transparent: true, opacity: 0.9 });
  let sprite = new THREE.Sprite(material);
  sprite.scale.set(size, size, size);
  markRuntimeOnly(sprite);
  return sprite;
}

function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

function formatTime(seconds) {
  let total = Math.max(0, Math.floor(seconds));
  let minutes = Math.floor(total / 60);
  let secs = total % 60;
  return String(minutes).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

function getTeamColor(team) {
  if (team === "p1") return COLORS.p1;
  if (team === "p2") return COLORS.p2;
  if (team === "p3") return COLORS.p3;
  if (team === "p4") return COLORS.p4;
  return COLORS.warning;
}

function getModeConfig(modeId) {
  return CONFIG.gameModes[modeId] || CONFIG.gameModes.duel;
}

function getDifficultyPreset() {
  return CONFIG.difficulty.presets[state.menuDifficulty] || CONFIG.difficulty.presets.normal;
}

function currentBounds() {
  let scale = getModeConfig(state.activeGameMode).arenaScale || 1;
  return {
    minX: BASE_ARENA.bounds.minX * scale, maxX: BASE_ARENA.bounds.maxX * scale,
    minZ: BASE_ARENA.bounds.minZ * scale, maxZ: BASE_ARENA.bounds.maxZ * scale
  };
}

function modePlayerCount() {
  return getModeConfig(state.activeGameMode).playerCount || 2;
}

function findSceneObject(name) {
  if (!game || !game.scene) return null;
  return game.scene.getObjectByName(name);
}

// ---------------------------------------------------------------------------
// Model Loading
// ---------------------------------------------------------------------------

async function resolveModelRef(assetName) {
  if (state.assetRefs[assetName]) return state.assetRefs[assetName];
  let ref = await erth.asset.model.findByName(assetName);
  if (ref) {
    state.assetRefs[assetName] = ref;
    await erth.asset.model.preload(ref);
  }
  return ref;
}

async function instantiateModel(assetName) {
  let ref = await resolveModelRef(assetName);
  if (!ref) return null;
  let gameObject = await erth.asset.model.createInstance(ref);
  let raw = unwrapGameObject(gameObject);
  if (!raw) return null;
  markRuntimeOnly(raw);
  return raw;
}

function getModelNameForKey(key) {
  let map = {
    tank: ASSET_NAMES.tank, barrierLarge: ASSET_NAMES.barrierLarge,
    sackTrench: ASSET_NAMES.sackTrench, containerSmall: ASSET_NAMES.containerSmall,
    structure1: ASSET_NAMES.structure1, crate: ASSET_NAMES.crate,
    pallet: ASSET_NAMES.pallet, sofa: ASSET_NAMES.sofa,
    boxes2: ASSET_NAMES.boxes2, boxes3: ASSET_NAMES.boxes3,
    fenceLong: ASSET_NAMES.fenceLong, barrel: ASSET_NAMES.barrel,
    barrelSpilled: ASSET_NAMES.barrelSpilled, trafficCone: ASSET_NAMES.trafficCone,
    debrisPile: ASSET_NAMES.debrisPile, debrisTires: ASSET_NAMES.debrisTires,
    pipes: ASSET_NAMES.pipes, streetLight: ASSET_NAMES.streetLight,
    sign: ASSET_NAMES.sign, trashContainer: ASSET_NAMES.trashContainer,
    trashContainerOpen: ASSET_NAMES.trashContainerOpen, gasCan: ASSET_NAMES.gasCan,
    woodPlanks: ASSET_NAMES.woodPlanks, palletBroken: ASSET_NAMES.palletBroken
  };
  return map[key] || null;
}

function getCharacterAssetName(isPlayer) {
  return isPlayer ? ASSET_NAMES.soldier : ASSET_NAMES.enemy;
}

// ---------------------------------------------------------------------------
// Entity Queries
// ---------------------------------------------------------------------------

function getSpawnPoints(count) {
  return SPAWN_POINTS.slice(0, count).map(function (point) { return point.clone(); });
}

function getPlayer() {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].isPlayer) return state.entities[i];
  }
  return null;
}

function getEntityByTeam(team) {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].team === team) return state.entities[i];
  }
  return null;
}

function getAliveEntities() {
  let result = [];
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (!entity.isDead && !entity.eliminated) result.push(entity);
  }
  return result;
}

// ---------------------------------------------------------------------------
// Weapon Loadout
// ---------------------------------------------------------------------------

function createWeaponLoadout() {
  let states = {};
  let weaponKeys = Object.keys(CONFIG.weapons);
  for (let i = 0; i < weaponKeys.length; i++) {
    let id = weaponKeys[i];
    let weapon = CONFIG.weapons[id];
    let unlocked = id === "pistol";
    states[id] = {
      ammo: unlocked ? weapon.magSize : 0,
      reserve: unlocked ? Math.min(weapon.reserveStart || 0, weapon.reserveMax || 0) : 0,
      reloadTimer: 0,
      unlocked: unlocked
    };
  }
  return {
    id: "pistol",
    pending: null,
    switchTimer: 0,
    states: states
  };
}

function getWeaponConfig(weaponId) {
  return CONFIG.weapons[weaponId] || CONFIG.weapons.pistol;
}

function getWeaponState(entity, weaponId) {
  if (!entity || !entity.weapon || !entity.weapon.states) return null;
  let id = weaponId || entity.weapon.id;
  return entity.weapon.states[id];
}

function canUseWeapon(entity, weaponId) {
  let stateForWeapon = getWeaponState(entity, weaponId);
  return Boolean(stateForWeapon && stateForWeapon.unlocked && (stateForWeapon.ammo > 0 || stateForWeapon.reserve > 0));
}

// ---------------------------------------------------------------------------
// Entity Management
// ---------------------------------------------------------------------------

function ensureEntities() {
  if (state.entities.length > 0) return;

  let roster = [
    { id: "p1", displayName: "Player 1", team: "p1", color: COLORS.p1, isPlayer: true, isAI: false },
    { id: "p2", displayName: "Bot Red", team: "p2", color: COLORS.p2, isPlayer: false, isAI: true },
    { id: "p3", displayName: "Bot Blue", team: "p3", color: COLORS.p3, isPlayer: false, isAI: true },
    { id: "p4", displayName: "Bot Gold", team: "p4", color: COLORS.p4, isPlayer: false, isAI: true }
  ];

  let count = modePlayerCount();
  let spawns = getSpawnPoints(count);
  let modeConf = getModeConfig(state.activeGameMode);

  for (let i = 0; i < count; i++) {
    let info = roster[i];
    let group = null;

    if (info.isPlayer) {
      playerRoot = findSceneObject("Player");
      if (playerRoot) {
        group = playerRoot;
      } else {
        group = markRuntimeOnly(new THREE.Group());
        group.name = "Player";
        addRuntimeChild(game.scene, group);
        playerRoot = group;
      }
    } else {
      group = markRuntimeOnly(new THREE.Group());
      group.name = "AI_" + info.id;
      addRuntimeChild(game.scene, group);
    }

    let spawn = spawns[i] || new THREE.Vector3(0, 0, 0);
    group.position.copy(spawn);

    // Ring indicator below character
    let ringGeo = new THREE.RingGeometry(0.38, 0.48, 24);
    let ringMat = new THREE.MeshBasicNodeMaterial({ color: info.color, transparent: true, opacity: 0.7, depthWrite: false });
    let ring = markRuntimeOnly(new THREE.Mesh(ringGeo, ringMat));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);

    // Muzzle flash sprite
    let muzzle = createSprite(0xffffcc, 0.3);
    muzzle.visible = false; // @check-ok three sprite
    muzzle.position.set(0, 1.1, -0.5);
    group.add(muzzle);

    // Weapon pivot
    let weaponPivot = markRuntimeOnly(new THREE.Group());
    weaponPivot.name = "WeaponPivot_" + info.id;
    weaponPivot.position.set(0.25, 1.0, -0.15);
    group.add(weaponPivot);

    let entity = {
      id: info.id,
      displayName: info.displayName,
      team: info.team,
      color: info.color,
      isPlayer: info.isPlayer,
      isAI: info.isAI,
      group: group,
      position: group.position,
      velocity: new THREE.Vector3(0, 0, 0),
      yaw: 0,
      hp: info.isAI ? getDifficultyPreset().aiHp : 100,
      lives: modeConf.lives || 1,
      weapon: createWeaponLoadout(),
      fireCooldown: 0,
      firedRecentlyTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      kickCooldown: 0,
      stunTimer: 0,
      nearMissCooldown: 0,
      grenadeAmmo: CONFIG.grenade.ammoStart,
      grenadeCooldown: 0,
      stunTilt: 0,
      isDead: false,
      eliminated: false,
      deathHandled: false,
      respawnTimer: 0,
      ring: ring,
      muzzle: muzzle,
      visualRoot: null,
      mixerData: null,
      weaponPivot: weaponPivot,
      weaponVisual: null,
      spawnPoint: spawn.clone(),
      ai: info.isAI ? {
        thinkTimer: 0.8,
        strafeDir: 1,
        targetNode: null,
        burstCount: 0,
        burstCooldown: 0,
        desiredMove: null,
        fireIntent: false
      } : null
    };

    state.entities.push(entity);
    attachEntityVisual(entity);
  }
}

function attachEntityVisual(entity) {
  // Fallback capsule
  let capsule = createCapsule(CONFIG.player.radius, CONFIG.player.height, entity.color);
  capsule.position.y = CONFIG.player.height * 0.5;
  capsule.name = "Fallback_" + entity.id;
  entity.group.add(capsule);
  entity.visualRoot = capsule;

  // Async load real model
  let assetName = getCharacterAssetName(entity.isPlayer);
  instantiateModel(assetName).then(function (model) {
    if (!model) return;
    fitObjectHeight(model, CONFIG.player.height);
    groundObject(model);
    model.traverse(function (child) {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    // Remove fallback capsule
    if (entity.visualRoot && entity.visualRoot.parent) {
      entity.group.remove(entity.visualRoot);
      disposeObject(entity.visualRoot);
    }
    entity.visualRoot = model;
    entity.group.add(model);
    // Setup animations
    entity.mixerData = setupAnimations(model, entity);
    if (entity.mixerData && entity.mixerData.mixer) {
      state.mixers.push(entity.mixerData.mixer);
    }
  }).catch(function (err) {
    console.error("[tsGameManager] Failed to load model for " + entity.id + ":", err);
  });

  syncWeaponVisual(entity);
}

function setupAnimations(model, entity) {
  if ((!model.animations || model.animations.length === 0) && (!model._obj.animations || model._obj.animations.length === 0)) return null;
  let _animations = model.animations;
  if (model.animations.length === 0) _animations = model._obj.animations

  let mixer = new THREE.AnimationMixer(model);
  let actions = {
    idle: findClipAction(mixer, _animations, ["idle", "Idle"]),
    run: findClipAction(mixer, _animations, ["run", "Run", "walk", "Walk"]),
    shoot: findClipAction(mixer, _animations, ["shoot", "Shoot", "fire", "Fire", "attack", "Attack"]),
    reload: findClipAction(mixer, _animations, ["reload", "Reload"]),
    hit: findClipAction(mixer, _animations, ["hit", "Hit", "hurt", "Hurt", "damage", "Damage"]),
    death: findClipAction(mixer, _animations, ["death", "Death", "die", "Die"])
  };

  // Configure one-shot actions
  if (actions.shoot) {
    actions.shoot.setLoop(THREE.LoopOnce, 1);
    actions.shoot.clampWhenFinished = true;
  }
  if (actions.reload) {
    actions.reload.setLoop(THREE.LoopOnce, 1);
    actions.reload.clampWhenFinished = true;
  }
  if (actions.hit) {
    actions.hit.setLoop(THREE.LoopOnce, 1);
    actions.hit.clampWhenFinished = true;
  }
  if (actions.death) {
    actions.death.setLoop(THREE.LoopOnce, 1);
    actions.death.clampWhenFinished = true;
  }

  // Start idle
  if (actions.idle) actions.idle.play();

  return {
    mixer: mixer,
    actions: actions,
    current: "idle"
  };
}

function findClipAction(mixer, clips, names) {
  for (let n = 0; n < names.length; n++) {
    for (let c = 0; c < clips.length; c++) {
      if (clips[c].name.toLowerCase().indexOf(names[n].toLowerCase()) !== -1) {
        return mixer.clipAction(clips[c]);
      }
    }
  }
  return null;
}

function syncWeaponVisual(entity) {
  // Remove existing weapon visual
  if (entity.weaponVisual && entity.weaponVisual.parent) {
    entity.weaponPivot.remove(entity.weaponVisual);
    disposeObject(entity.weaponVisual);
    entity.weaponVisual = null;
  }

  // Create placeholder weapon box
  let weaponId = entity.weapon.id;
  let color = weaponId === "pistol" ? 0x888888 : weaponId === "smg" ? 0x555555 : 0x996633;
  let size = weaponId === "pistol" ? [0.08, 0.12, 0.3] : weaponId === "smg" ? [0.08, 0.14, 0.45] : [0.1, 0.14, 0.5];
  let placeholder = createBox(size, color);
  placeholder.position.set(0, 0, -size[2] * 0.5);
  entity.weaponPivot.add(placeholder);
  entity.weaponVisual = placeholder;

  // Async load weapon model
  let weaponAssetMap = {
    pistol: ASSET_NAMES.pistol,
    smg: ASSET_NAMES.smg,
    shotgun: ASSET_NAMES.shotgun
  };
  let assetName = weaponAssetMap[weaponId];
  if (!assetName) return;

  instantiateModel(assetName).then(function (model) {
    if (!model) return;
    fitObjectHeight(model, size[1] * 2.5);
    groundObject(model);
    model.traverse(function (child) {
      if (child.isMesh) {
        child.castShadow = true;
      }
    });
    // Remove placeholder
    if (entity.weaponVisual && entity.weaponVisual.parent) {
      entity.weaponPivot.remove(entity.weaponVisual);
      disposeObject(entity.weaponVisual);
    }
    entity.weaponVisual = model;
    entity.weaponPivot.add(model);
  }).catch(function (err) {
    console.error("[tsGameManager] Failed to load weapon for " + entity.id + ":", err);
  });
}

function resetEntity(entity, spawn) {
  entity.position.copy(spawn);
  entity.velocity.set(0, 0, 0);
  entity.yaw = 0;
  entity.hp = entity.isAI ? getDifficultyPreset().aiHp : 100;
  entity.weapon = createWeaponLoadout();
  entity.fireCooldown = 0;
  entity.firedRecentlyTimer = 0;
  entity.dashTimer = 0;
  entity.dashCooldown = 0;
  entity.kickCooldown = 0;
  entity.stunTimer = 0;
  entity.nearMissCooldown = 0;
  entity.grenadeAmmo = CONFIG.grenade.ammoStart;
  entity.grenadeCooldown = 0;
  entity.stunTilt = 0;
  entity.isDead = false;
  entity.eliminated = false;
  entity.deathHandled = false;
  entity.respawnTimer = 0;
  entity.group.visible = true;
  entity.group.rotation.set(0, 0, 0);

  // Reset animation to idle
  if (entity.mixerData) {
    let actionKeys = Object.keys(entity.mixerData.actions);
    for (let j = 0; j < actionKeys.length; j++) {
      let action = entity.mixerData.actions[actionKeys[j]];
      if (action) action.stop();
    }
    if (entity.mixerData.actions.idle) {
      entity.mixerData.actions.idle.reset().play();
    }
    entity.mixerData.current = "idle";
  }

  // Reset AI state
  if (entity.ai) {
    entity.ai.thinkTimer = 0.8;
    entity.ai.strafeDir = 1;
    entity.ai.targetNode = null;
    entity.ai.burstCount = 0;
    entity.ai.burstCooldown = 0;
    entity.ai.desiredMove = null;
    entity.ai.fireIntent = false;
  }

  syncWeaponVisual(entity);
}

function resetEntities() {
  let spawns = getSpawnPoints(modePlayerCount());
  for (let i = 0; i < state.entities.length; i++) {
    let spawn = spawns[i] || state.entities[i].spawnPoint || new THREE.Vector3(0, 0, 0);
    state.entities[i].spawnPoint = spawn.clone();
    resetEntity(state.entities[i], spawn);
  }
}

function clearEntities() {
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity.ring) disposeObject(entity.ring);
    if (entity.muzzle) disposeObject(entity.muzzle);
    if (entity.visualRoot) disposeObject(entity.visualRoot);
    if (entity.weaponVisual) disposeObject(entity.weaponVisual);
    if (entity.weaponPivot) disposeObject(entity.weaponPivot);
    // Remove AI groups (not the Player root which belongs to scene)
    if (entity.isAI && entity.group && entity.group.parent) {
      entity.group.parent.remove(entity.group);
    }
  }
  state.entities = [];
  state.mixers = [];
}

// ---------------------------------------------------------------------------
// Arena Building
// ---------------------------------------------------------------------------

function buildArena() {
  clearRuntimeScene();

  let mode = getModeConfig(state.activeGameMode);
  let scale = mode.arenaScale || 1;
  state.arenaScale = scale;

  let scene = game.scene;

  // Ground plane
  let groundGeo = new THREE.PlaneGeometry(BASE_ARENA.width * scale, BASE_ARENA.depth * scale);
  let groundMat = new THREE.MeshStandardNodeMaterial({ color: COLORS.dust, roughness: 0.95, metalness: 0.02 });
  let ground = markRuntimeOnly(new THREE.Mesh(groundGeo, groundMat));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = "TS_Ground";
  addRuntimeChild(scene, ground);

  // Border line
  let bnd = currentBounds();
  let borderPoints = [
    new THREE.Vector3(bnd.minX, 0.05, bnd.minZ),
    new THREE.Vector3(bnd.maxX, 0.05, bnd.minZ),
    new THREE.Vector3(bnd.maxX, 0.05, bnd.maxZ),
    new THREE.Vector3(bnd.minX, 0.05, bnd.maxZ),
    new THREE.Vector3(bnd.minX, 0.05, bnd.minZ)
  ];
  let border = createLine(borderPoints, COLORS.dustDark, 0.5);
  border.name = "TS_Border";
  addRuntimeChild(scene, border);

  // Cover placements
  for (let i = 0; i < COVER_PLACEMENTS.length; i++) {
    let item = COVER_PLACEMENTS[i];
    let pos = new THREE.Vector3(item.pos[0] * scale, item.pos[1], item.pos[2] * scale);
    let mesh = createBox(item.size, item.destructible ? COLORS.steel : COLORS.dustDark);
    mesh.position.copy(pos);
    mesh.position.y = item.size[1] * 0.5;
    mesh.rotation.y = item.rot;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    addRuntimeChild(scene, mesh);

    let halfX = item.size[0] * 0.5;
    let halfZ = item.size[2] * 0.5;
    let coverEntry = {
      key: item.key,
      sourceKey: item.sourceKey,
      mesh: mesh,
      active: true,
      destructible: item.destructible,
      hp: item.destructible ? (CONFIG.cover.types[item.sourceKey] ? CONFIG.cover.types[item.sourceKey].hp : 30) : Infinity,
      maxHp: item.destructible ? (CONFIG.cover.types[item.sourceKey] ? CONFIG.cover.types[item.sourceKey].hp : 30) : Infinity,
      spawnPos: pos.clone(),
      spawnRotY: item.rot,
      kickState: null,
      minX: pos.x - halfX,
      maxX: pos.x + halfX,
      minZ: pos.z - halfZ,
      maxZ: pos.z + halfZ,
      size: item.size
    };
    state.cover.push(coverEntry);

    // Load real model
    let assetName = getModelNameForKey(item.key);
    if (assetName) {
      loadSceneVisual(coverEntry, assetName, item.size[1], pos, item.rot, item.size[1] * 0.5);
    }
  }

  // Decor placements
  for (let d = 0; d < DECOR_PLACEMENTS.length; d++) {
    let ditem = DECOR_PLACEMENTS[d];
    let dpos = new THREE.Vector3(ditem.pos[0] * scale, ditem.pos[1], ditem.pos[2] * scale);
    let dmesh = createBox(ditem.size, COLORS.dustDark);
    dmesh.position.copy(dpos);
    dmesh.position.y = ditem.size[1] * 0.5;
    dmesh.rotation.y = ditem.rot;
    dmesh.castShadow = true;
    addRuntimeChild(scene, dmesh);

    let decorEntry = { key: ditem.key, mesh: dmesh };
    state.decor.push(decorEntry);

    let dassetName = getModelNameForKey(ditem.key);
    if (dassetName) {
      loadSceneVisual(decorEntry, dassetName, ditem.size[1], dpos, ditem.rot, ditem.size[1] * 0.5);
    }
  }

  // Fence segments around arena border
  let fenceSpacing = 4.0;
  let fenceHeight = 2.0;
  let fenceThick = 0.15;
  for (let fx = bnd.minX; fx <= bnd.maxX; fx += fenceSpacing) {
    // Near Z border
    let fNear = createBox([fenceSpacing, fenceHeight, fenceThick], COLORS.dustDark);
    fNear.position.set(fx + fenceSpacing * 0.5, fenceHeight * 0.5, bnd.minZ);
    addRuntimeChild(scene, fNear);
    // Far Z border
    let fFar = createBox([fenceSpacing, fenceHeight, fenceThick], COLORS.dustDark);
    fFar.position.set(fx + fenceSpacing * 0.5, fenceHeight * 0.5, bnd.maxZ);
    addRuntimeChild(scene, fFar);
  }
  for (let fz = bnd.minZ; fz <= bnd.maxZ; fz += fenceSpacing) {
    // Left X border
    let fLeft = createBox([fenceThick, fenceHeight, fenceSpacing], COLORS.dustDark);
    fLeft.position.set(bnd.minX, fenceHeight * 0.5, fz + fenceSpacing * 0.5);
    addRuntimeChild(scene, fLeft);
    // Right X border
    let fRight = createBox([fenceThick, fenceHeight, fenceSpacing], COLORS.dustDark);
    fRight.position.set(bnd.maxX, fenceHeight * 0.5, fz + fenceSpacing * 0.5);
    addRuntimeChild(scene, fRight);
  }

  // Barrels
  for (let b = 0; b < BARREL_POSITIONS.length; b++) {
    let bpos = BARREL_POSITIONS[b].clone();
    bpos.multiplyScalar(scale);
    let bmesh = createCylinder(0.45, 1.2, COLORS.warning);
    bmesh.position.copy(bpos);
    bmesh.position.y = 0.6;
    bmesh.castShadow = true;
    addRuntimeChild(scene, bmesh);

    let barrelEntry = {
      mesh: bmesh,
      spilledMesh: null,
      position: bmesh.position,
      spawnPos: bpos.clone(),
      hp: CONFIG.barrel.hp,
      alive: true,
      isRolling: false,
      rollTimer: 0,
      velocity: new THREE.Vector3(0, 0, 0),
      lastDamagedByTeam: null
    };
    barrelEntry.spawnPos.y = 0.6;
    state.barrels.push(barrelEntry);

    // Load barrel model
    loadSceneVisual(barrelEntry, ASSET_NAMES.barrel, 1.2, bpos, 0, 0.6);
  }

  // Reticle
  let reticleGeo = new THREE.RingGeometry(0.15, 0.2, 24);
  let reticleMat = new THREE.MeshBasicNodeMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false });
  let reticle = markRuntimeOnly(new THREE.Mesh(reticleGeo, reticleMat));
  reticle.rotation.x = -Math.PI / 2;
  reticle.position.y = 0.05;
  addRuntimeChild(scene, reticle);
  state.reticle = reticle;

  // Nav nodes
  buildCoverNodes();

  state.sceneReady = true;
  console.log("[tsGameManager] Arena built — cover:" + state.cover.length + " decor:" + state.decor.length + " barrels:" + state.barrels.length);
}

function loadSceneVisual(entry, assetName, targetHeight, pos, rotY, fallbackY) {
  state.pendingLoads++;
  instantiateModel(assetName).then(function (model) {
    state.pendingLoads--;
    if (!model) return;
    fitObjectHeight(model, targetHeight);
    groundObject(model);
    model.position.copy(pos);
    if (fallbackY != null) model.position.y = 0;
    groundObject(model);
    model.rotation.y = rotY || 0;
    model.traverse(function (child) {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    markRuntimeOnly(model);

    // Replace placeholder
    let oldMesh = entry.mesh;
    if (oldMesh && oldMesh.parent) {
      let parent = oldMesh.parent;
      parent.remove(oldMesh);
      disposeObject(oldMesh);
      parent.add(model);
    } else {
      addRuntimeChild(game.scene, model);
    }

    entry.mesh = model;
  }).catch(function (err) {
    state.pendingLoads--;
    console.error("[tsGameManager] loadSceneVisual failed for " + assetName + ":", err);
  });
}

function buildCoverNodes() {
  state.nodes = [];
  let offset = 1.8;

  for (let i = 0; i < state.cover.length; i++) {
    let cover = state.cover[i];
    if (!cover.active) continue;
    let cx = (cover.minX + cover.maxX) * 0.5;
    let cz = (cover.minZ + cover.maxZ) * 0.5;
    let hx = (cover.maxX - cover.minX) * 0.5 + offset;
    let hz = (cover.maxZ - cover.minZ) * 0.5 + offset;

    // Four corners around the cover
    state.nodes.push(new THREE.Vector3(cx - hx, 0, cz - hz));
    state.nodes.push(new THREE.Vector3(cx + hx, 0, cz - hz));
    state.nodes.push(new THREE.Vector3(cx - hx, 0, cz + hz));
    state.nodes.push(new THREE.Vector3(cx + hx, 0, cz + hz));
  }

  // Arena waypoints
  let bnd = currentBounds();
  let pad = 2.0;
  state.nodes.push(new THREE.Vector3(bnd.minX + pad, 0, 0));
  state.nodes.push(new THREE.Vector3(bnd.maxX - pad, 0, 0));
  state.nodes.push(new THREE.Vector3(0, 0, bnd.minZ + pad));
  state.nodes.push(new THREE.Vector3(0, 0, bnd.maxZ - pad));
  state.nodes.push(new THREE.Vector3(0, 0, 0));
}

// ---------------------------------------------------------------------------
// Cleanup
// ---------------------------------------------------------------------------

function clearRuntimeScene() {
  for (let i = 0; i < state.cover.length; i++) {
    if (state.cover[i].mesh) disposeObject(state.cover[i].mesh);
  }
  for (let j = 0; j < state.decor.length; j++) {
    if (state.decor[j].mesh) disposeObject(state.decor[j].mesh);
  }
  for (let k = 0; k < state.barrels.length; k++) {
    if (state.barrels[k].mesh) disposeObject(state.barrels[k].mesh);
    if (state.barrels[k].spilledMesh) disposeObject(state.barrels[k].spilledMesh);
  }
  clearPickups(); clearGrenades(); clearFallingCrates(); clearFx();
  if (state.reticle) { disposeObject(state.reticle); state.reticle = null; }
  state.cover = []; state.decor = []; state.barrels = []; state.sceneReady = false;
}

function clearFx() {
  for (let i = 0; i < state.traces.length; i++) disposeObject(state.traces[i]);
  for (let j = 0; j < state.sprites.length; j++) disposeObject(state.sprites[j]);
  for (let k = 0; k < state.particles.length; k++) disposeObject(state.particles[k]);
  state.traces = []; state.sprites = []; state.particles = [];
}

function clearPickups() {
  for (let i = 0; i < state.pickups.length; i++) {
    if (state.pickups[i].mesh) disposeObject(state.pickups[i].mesh);
  }
  state.pickups = [];
}

function clearGrenades() {
  for (let i = 0; i < state.grenades.length; i++) {
    if (state.grenades[i].mesh) disposeObject(state.grenades[i].mesh);
  }
  state.grenades = [];
}

function clearFallingCrates() {
  for (let i = 0; i < state.fallingCrates.length; i++) {
    if (state.fallingCrates[i].mesh) disposeObject(state.fallingCrates[i].mesh);
  }
  state.fallingCrates = [];
}

// ---------------------------------------------------------------------------
// Match Flow
// ---------------------------------------------------------------------------

function startMatch() {
  state.activeGameMode = state.menuMode;
  state.timeLeft = CONFIG.match.totalTime;
  state.round = 1;
  state.wins = { p1: 0, p2: 0 };
  state.roundResults = [];
  state.suddenDeath = false;
  state.matchEnded = false;
  state.skyDropTimer = CONFIG.pickups.skyDropInterval;
  buildArena();
  ensureEntities();
  resetEntities();
  resetBarrels();
  resetCover();
  clearPickups(); clearGrenades(); clearFallingCrates(); clearFx();
  state.api.setMode("playing");
  state.api.showBanner(state.activeGameMode === "deathmatch" ? "FREE FOR ALL \u00b7 FIGHT!" : "ROUND 1 \u00b7 FIGHT!", 1.1);
}

function togglePause() {
  if (state.mode !== "playing" && state.mode !== "paused") return;
  if (state.mode === "playing") state.api.setMode("paused");
  else state.api.setMode("playing");
}

function resetBarrels() {
  for (let i = 0; i < state.barrels.length; i++) {
    let barrel = state.barrels[i];
    barrel.hp = CONFIG.barrel.hp;
    barrel.alive = true;
    barrel.isRolling = false;
    barrel.rollTimer = 0;
    barrel.velocity.set(0, 0, 0);
    barrel.lastDamagedByTeam = null;
    if (barrel.mesh) {
      barrel.mesh.visible = true; // @check-ok three mesh
      barrel.mesh.position.copy(barrel.spawnPos);
      if (barrel.mesh.position.y === 0) barrel.mesh.position.y = 0.6;
    }
    if (barrel.spilledMesh) { disposeObject(barrel.spilledMesh); barrel.spilledMesh = null; }
  }
}

function resetCover() {
  for (let i = 0; i < state.cover.length; i++) {
    let cover = state.cover[i];
    if (!cover.destructible) continue;
    cover.active = true;
    cover.hp = cover.maxHp;
    cover.kickState = null;
    if (cover.mesh) {
      cover.mesh.visible = true; // @check-ok three mesh
      cover.mesh.position.copy(cover.spawnPos);
      cover.mesh.rotation.y = cover.spawnRotY;
    }
  }
  buildCoverNodes();
}

function endRound(winTeam) {
  state.roundResults.push(winTeam);
  state.wins[winTeam] = (state.wins[winTeam] || 0) + 1;
  if (state.wins[winTeam] >= CONFIG.match.roundsToWin) {
    endMatch();
    return;
  }
  state.round += 1;
  resetEntities();
  resetBarrels();
  resetCover();
  clearPickups(); clearGrenades(); clearFallingCrates(); clearFx();
  state.api.showBanner("ROUND " + state.round + " \u00b7 FIGHT!", 1.1);
}

function endMatch() {
  state.matchEnded = true;
  state.api.setMode("matchOver");
  if (state.activeGameMode === "deathmatch") {
    let sorted = state.entities.slice().sort(function (a, b) {
      let ld = (b.lives || 0) - (a.lives || 0);
      if (ld !== 0) return ld;
      return (b.hp || 0) - (a.hp || 0);
    });
    state.api.showBanner((sorted[0] ? sorted[0].displayName : "???") + " WINS!", 2);
  } else {
    let p1w = state.wins.p1 || 0;
    state.api.showBanner(p1w >= CONFIG.match.roundsToWin ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!", 2);
  }
}

function handleDeaths() {
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (!entity.isDead || entity.deathHandled) continue;
    entity.deathHandled = true;
    entity.group.visible = false; // @check-ok three group
    if (state.activeGameMode === "deathmatch") {
      entity.lives = Math.max(0, (entity.lives || 0) - 1);
      if (entity.lives <= 0) entity.eliminated = true;
      else entity.respawnTimer = 3.0;
    }
  }
}

function checkMatchEnd() {
  if (state.matchEnded) return;
  let alive = getAliveEntities();
  if (state.activeGameMode === "duel") {
    if (alive.length <= 1 && state.entities.length >= 2) {
      let winner = alive.length === 1 ? alive[0].team : "p1";
      endRound(winner);
    }
  } else {
    let nonElim = [];
    for (let i = 0; i < state.entities.length; i++) {
      if (!state.entities[i].eliminated) nonElim.push(state.entities[i]);
    }
    if (nonElim.length <= 1 && state.entities.length >= 2) {
      endMatch();
    }
  }
}

// ---------------------------------------------------------------------------
// Input Binding
// ---------------------------------------------------------------------------

function bindInput() {
  if (inputBound) return;
  inputBound = true;

  onKeyDown = function (event) {
    state.keys[event.code] = true;

    if (state.mode === "menu" || state.mode === "matchOver") {
      if (event.code === "Digit1") { state.menuMode = "duel"; if (state.api.updateModeButtons) state.api.updateModeButtons(); }
      if (event.code === "Digit2") { state.menuMode = "deathmatch"; if (state.api.updateModeButtons) state.api.updateModeButtons(); }
      if (event.code === "KeyQ") { state.menuDifficulty = "easy"; if (state.api.updateModeButtons) state.api.updateModeButtons(); }
      if (event.code === "KeyW") { state.menuDifficulty = "normal"; if (state.api.updateModeButtons) state.api.updateModeButtons(); }
      if (event.code === "KeyE") { state.menuDifficulty = "hard"; if (state.api.updateModeButtons) state.api.updateModeButtons(); }
      if (event.code === "Enter") state.wantStartMatch = true;
      return;
    }

    if (event.code === "Escape" || event.code === "KeyP") {
      state.wantTogglePause = true;
      return;
    }

    if (event.code === "Tab") {
      event.preventDefault();
      state.showLeaderboard = true;
      return;
    }

    if (state.mode === "playing") {
      let player = getPlayer();
      if (event.code === "Space" && player && state.api.tryDash) state.api.tryDash(player);
      if (event.code === "KeyR" && player && state.api.startReload) state.api.startReload(player);
      if (event.code === "Digit1" && player && state.api.requestWeaponSwitch) state.api.requestWeaponSwitch(player, "pistol");
      if (event.code === "Digit2" && player && state.api.requestWeaponSwitch) state.api.requestWeaponSwitch(player, "smg");
      if (event.code === "Digit3" && player && state.api.requestWeaponSwitch) state.api.requestWeaponSwitch(player, "shotgun");
      if ((event.code === "KeyE" || event.code === "KeyF") && player && state.api.tryKick) state.api.tryKick(player);
      if (event.code === "KeyG" && !event.repeat && player && state.api.tryThrowGrenade) state.api.tryThrowGrenade(player);
    }
  };

  onKeyUp = function (event) {
    state.keys[event.code] = false;
    if (event.code === "Tab") {
      state.showLeaderboard = false;
    }
  };

  onPointerMove = function (event) {
    state.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    state.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  };

  onPointerDown = function (event) {
    if (event.button === 0) {
      state.pointer.down = true;
      state.pointer.justPressed = true;
    }
  };

  onPointerUp = function (event) {
    if (event.button === 0) {
      state.pointer.down = false;
    }
  };

  onKeyDownDefault = function (event) {
    if (event.code === "Tab") event.preventDefault();
  }

  inputCanvas = (game.renderer && game.renderer.domElement) || null;
  if (inputCanvas) {
    inputCanvas.addEventListener("pointermove", onPointerMove); // @check-ok
    inputCanvas.addEventListener("pointerdown", onPointerDown); // @check-ok complex input
    inputCanvas.addEventListener("pointerup", onPointerUp); // @check-ok complex input
    inputCanvas.addEventListener("pointerleave", onPointerUp);
    
  }
  window.addEventListener("keydown", onKeyDownDefault);

  const im = game.inputManager;
  for (let i = 0; i < TS_KEYS.length; i++) {
    const code = TS_KEYS[i];
    im.bindings.bindKey(code, true).toAction("ts_" + code);
  }

  keyPrev = {};
}

const TS_KEYS = ["Tab", "Escape", "KeyP", "Digit1", "Digit2", "Digit3", "KeyQ", "KeyW", "KeyA", "KeyS", "KeyD", "KeyE", "KeyR", "KeyF", "KeyG", "Space", "Enter"];
function pollTsKeys() {
  if (!game || !game.inputManager || !onKeyDown) return;
  const im = game.inputManager;
  for (let i = 0; i < TS_KEYS.length; i++) {
    const code = TS_KEYS[i];
    const cur = !!im.getAction("ts_" + code);
    const prev = !!keyPrev[code];
    if (cur && !prev) onKeyDown({ code: code, repeat: false, preventDefault: function () { } });
    if (!cur && prev && onKeyUp) onKeyUp({ code: code });
    keyPrev[code] = cur;
  }
}

function unbindInput() {
  if (!inputBound) return;
  inputBound = false;
  if (inputCanvas) {
    if (onPointerMove) inputCanvas.removeEventListener("pointermove", onPointerMove);
    if (onPointerDown) inputCanvas.removeEventListener("pointerdown", onPointerDown); // @check-ok complex input
    if (onPointerUp) inputCanvas.removeEventListener("pointerup", onPointerUp); // @check-ok complex input
    if (onPointerUp) inputCanvas.removeEventListener("pointerleave", onPointerUp);
  }
  if (onKeyDownDefault) window.addEventListener("keydown", onKeyDownDefault);

  inputCanvas = null;
  onKeyDownDefault = null;
  onKeyDown = null;
  onKeyUp = null;
  onPointerMove = null;
  onPointerDown = null;
  onPointerUp = null;
  keyPrev = {};
}

// ---------------------------------------------------------------------------
// Game Loop
// ---------------------------------------------------------------------------

function updateGame(dt) {
  let scaledDt = state.fx.hitstopTimer > 0 ? 0 : dt * state.fx.timeScale;
  state.scaledDt = scaledDt;
  updateTimer(scaledDt);
  // Weapon subsystem updates (sky drops, pickups, grenades)
  if (state.api.updateSkyDrops) state.api.updateSkyDrops(scaledDt);
  if (state.api.updateFallingCrates) state.api.updateFallingCrates(scaledDt);
  if (state.api.updatePickups) state.api.updatePickups(scaledDt);
  // Arena subsystem updates (barrels, cover)
  if (state.api.updateRollingBarrels) state.api.updateRollingBarrels(scaledDt);
  if (state.api.updateCoverStates) state.api.updateCoverStates(scaledDt);
  if (state.api.updateGrenades) state.api.updateGrenades(scaledDt);
  // Per-entity updates (AI/Player movement, stun, muzzle flash)
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity.eliminated) continue;
    if (entity.isAI) {
      if (state.api.updateAI) state.api.updateAI(entity, scaledDt);
    } else {
      if (state.api.updatePlayer) state.api.updatePlayer(entity, scaledDt);
    }
    updateStunVisual(entity, dt);
    if (state.api.updateMuzzleFlash) state.api.updateMuzzleFlash(entity, scaledDt);
  }
  resolveAllCollisions();
  handleDeaths();
  updateRespawns(scaledDt);
  checkMatchEnd();
}

function updateTimer(dt) {
  if (state.mode !== "playing") return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    if (state.activeGameMode === "duel") {
      let p1 = getEntityByTeam("p1");
      let p2 = getEntityByTeam("p2");
      let winner = (p1 && p2) ? (p1.hp >= p2.hp ? "p1" : "p2") : "p1";
      endRound(winner);
    } else {
      endMatch();
    }
  }
}

function tickEntityCooldowns(entity, dt) {
  if (entity.fireCooldown > 0) entity.fireCooldown -= dt;
  if (entity.firedRecentlyTimer > 0) entity.firedRecentlyTimer -= dt;
  if (entity.dashCooldown > 0) entity.dashCooldown -= dt;
  if (entity.kickCooldown > 0) entity.kickCooldown -= dt;
  if (entity.nearMissCooldown > 0) entity.nearMissCooldown -= dt;
  if (entity.grenadeCooldown > 0) entity.grenadeCooldown -= dt;
  if (entity.stunTimer > 0) entity.stunTimer -= dt;
}

function updateStunVisual(entity, dt) {
  if (entity.stunTimer > 0) {
    entity.stunTilt = Math.sin(Date.now() * 0.02) * 0.15;
    entity.group.rotation.z = entity.stunTilt;
  } else if (entity.stunTilt !== 0) {
    entity.stunTilt = moveToward(entity.stunTilt, 0, dt * 8);
    entity.group.rotation.z = entity.stunTilt;
  }
}

function updateRespawns(dt) {
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (!entity.isDead || entity.eliminated) continue;
    if (entity.respawnTimer <= 0) continue;
    entity.respawnTimer -= dt;
    if (entity.respawnTimer <= 0) {
      entity.isDead = false;
      entity.deathHandled = false;
      entity.hp = entity.isAI ? getDifficultyPreset().aiHp : 100;
      entity.group.visible = true; // @check-ok three group
      let spawn = chooseRespawnPoint(entity);
      entity.position.copy(spawn);
      entity.velocity.set(0, 0, 0);
      entity.stunTimer = 0;
      entity.stunTilt = 0;
      entity.group.rotation.set(0, 0, 0);
      entity.weapon = createWeaponLoadout();
      syncWeaponVisual(entity);
      if (entity.mixerData) {
        let actionKeys = Object.keys(entity.mixerData.actions);
        for (let j = 0; j < actionKeys.length; j++) {
          let action = entity.mixerData.actions[actionKeys[j]];
          if (action) action.stop();
        }
        if (entity.mixerData.actions.idle) entity.mixerData.actions.idle.reset().play();
        entity.mixerData.current = "idle";
      }
    }
  }
}

function chooseRespawnPoint(entity) {
  let spawns = getSpawnPoints(modePlayerCount());
  let best = entity.spawnPoint || spawns[0];
  let bestDist = 0;
  for (let i = 0; i < spawns.length; i++) {
    let minDist = Infinity;
    for (let j = 0; j < state.entities.length; j++) {
      let other = state.entities[j];
      if (other === entity || other.isDead) continue;
      let d = spawns[i].distanceTo(other.position);
      if (d < minDist) minDist = d;
    }
    if (minDist > bestDist) {
      bestDist = minDist;
      best = spawns[i];
    }
  }
  return best.clone();
}

// ---------------------------------------------------------------------------
// Collision Resolution
// ---------------------------------------------------------------------------

function resolveAllCollisions() {
  let bounds = currentBounds();
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity.isDead || entity.eliminated) continue;
    for (let c = 0; c < state.cover.length; c++) {
      if (!state.cover[c].active) continue;
      resolveCircleAABB(entity.position, CONFIG.player.radius, state.cover[c]);
    }
    for (let b = 0; b < state.barrels.length; b++) {
      if (!state.barrels[b].alive) continue;
      resolveCircleCircle(entity.position, CONFIG.player.radius, state.barrels[b].position, CONFIG.barrel.radius);
    }
    for (let j = i + 1; j < state.entities.length; j++) {
      let other = state.entities[j];
      if (other.isDead || other.eliminated) continue;
      resolveCircleCircle(entity.position, CONFIG.player.radius, other.position, CONFIG.player.radius);
    }
    entity.position.x = THREE.MathUtils.clamp(entity.position.x, bounds.minX + CONFIG.player.radius, bounds.maxX - CONFIG.player.radius);
    entity.position.z = THREE.MathUtils.clamp(entity.position.z, bounds.minZ + CONFIG.player.radius, bounds.maxZ - CONFIG.player.radius);
  }
}

function resolveCircleAABB(pos, radius, box) {
  let clampedX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  let clampedZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  let dx = pos.x - clampedX;
  let dz = pos.z - clampedZ;
  let distSq = dx * dx + dz * dz;
  if (distSq < radius * radius && distSq > 0.0001) {
    let dist = Math.sqrt(distSq);
    let overlap = radius - dist;
    pos.x += (dx / dist) * overlap;
    pos.z += (dz / dist) * overlap;
  } else if (distSq < 0.0001) {
    pos.x += radius;
  }
}

function resolveCircleCircle(posA, radA, posB, radB) {
  let dx = posA.x - posB.x;
  let dz = posA.z - posB.z;
  let distSq = dx * dx + dz * dz;
  let minDist = radA + radB;
  if (distSq < minDist * minDist && distSq > 0.0001) {
    let dist = Math.sqrt(distSq);
    let overlap = minDist - dist;
    let nx = dx / dist;
    let nz = dz / dist;
    posA.x += nx * overlap * 0.5;
    posA.z += nz * overlap * 0.5;
    posB.x -= nx * overlap * 0.5;
    posB.z -= nz * overlap * 0.5;
  }
}

// ---------------------------------------------------------------------------
// Editor Preview
// ---------------------------------------------------------------------------

const buildEditorPreview = () => {
  clearEditorPreview();
  let group = markRuntimeOnly(new THREE.Group());
  group.name = "TS_Preview";
  let mode = getModeConfig("duel");
  let scale = mode.arenaScale || 1;
  let ground = markRuntimeOnly(new THREE.Mesh(
    new THREE.PlaneGeometry(BASE_ARENA.width * scale, BASE_ARENA.depth * scale),
    new THREE.MeshStandardNodeMaterial({ color: COLORS.dust, roughness: 0.95, metalness: 0.02 })
  ));
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);
  for (let i = 0; i < COVER_PLACEMENTS.length; i++) {
    let item = COVER_PLACEMENTS[i];
    let mesh = createBox(item.size, item.destructible ? COLORS.steel : COLORS.dustDark);
    mesh.position.set(item.pos[0], item.size[1] * 0.5, item.pos[2]);
    mesh.rotation.y = item.rot;
    group.add(mesh);
  }
  for (let j = 0; j < BARREL_POSITIONS.length; j++) {
    let barrel = createCylinder(0.45, 1.2, COLORS.warning);
    barrel.position.copy(BARREL_POSITIONS[j]);
    barrel.position.y = 0.6;
    group.add(barrel);
  }
  let previewPlayer = createCapsule(0.35, 1.75, COLORS.p1);
  previewPlayer.position.set(0, 0.875, 0);
  group.add(previewPlayer);
  editorPreview = group;
  this.gameObject._internal.three.add(group);
}

function clearEditorPreview() {
  if (!editorPreview) return;
  disposeObject(editorPreview);
  editorPreview = null;
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

this.onEditorAdded = function () {
  gameObject = this.gameObject;
  buildEditorPreview();
};
this.onEditorAttributesUpdated = function () {
  buildEditorPreview();
};
this.onEditorDispose = function () {
  clearEditorPreview();
};

this.init = function (_game) {
  try {
    game = _game;
    erth = this.erth;
    gameObject = this.gameObject;
    state = makeState();
    erth.store.set("ts_state", state);
    console.log("[tsGameManager] State published to erth.store");
    // Register GameManager API for other behaviors
    state.api.startMatch = startMatch;
    state.api.togglePause = togglePause;
    state.api.endRound = endRound;
    state.api.endMatch = endMatch;
    state.api.currentBounds = currentBounds;
    state.api.getEntityByTeam = getEntityByTeam;
    state.api.getPlayer = getPlayer;
    state.api.getAliveEntities = getAliveEntities;
    state.api.modePlayerCount = modePlayerCount;
    state.api.getDifficultyPreset = getDifficultyPreset;
    state.api.resetEntity = resetEntity;
    state.api.buildCoverNodes = buildCoverNodes;
    state.api.clearPickups = clearPickups;
    state.api.clearGrenades = clearGrenades;
    state.api.clearFallingCrates = clearFallingCrates;
    state.api.clearFx = clearFx;
    state.api.resolveCircleAABB = resolveCircleAABB;
    state.api.resolveCircleCircle = resolveCircleCircle;
    state.api.getFallbackOpponentTeam = function (team) { return team === "p1" ? "p2" : "p1"; };
    state.api.tickEntityCooldowns = tickEntityCooldowns;
    state.api.syncWeaponVisual = syncWeaponVisual;
    bindInput();
    buildArena();
    ensureEntities();
    console.log("[tsGameManager] Init complete — mode: menu, entities:", state.entities.length);
  } catch (err) {
    console.error("[tsGameManager] init error:", err);
  }
};

this.onStart = function () {
  state.api.setMode("menu");
}

this.update = function (deltaTime) {
  try {
    if (!state) return;
    pollTsKeys();
    let dt = Math.min(deltaTime, 0.05);
    state.dt = dt;
    // FX timers (banner, timeScale, hitstop) — always run
    if (state.api.updateFxTimers) {
      state.api.updateFxTimers(dt);
    } else {
      if (state.bannerTimer > 0) {
        state.bannerTimer -= dt;
        if (state.bannerTimer <= 0) state.api.clearBanner();
      }
    }
    // Check requests from other behaviors
    if (state.wantStartMatch) {
      state.wantStartMatch = false;
      startMatch();
    }
    if (state.wantTogglePause) {
      state.wantTogglePause = false;
      togglePause();
    }
    if (state.mode === "playing") updateGame(dt);
    // Animation mixers — always run for smooth transitions
    if (state.api.updateMixers) {
      let scaledDt = state.fx.hitstopTimer > 0 ? 0 : dt * state.fx.timeScale;
      state.api.updateMixers(scaledDt);
    }
    state.pointer.justPressed = false;
  } catch (err) {
    console.error("[tsGameManager] update error:", err);
  }
};

this.dispose = function () {
  try {
    unbindInput();
    clearEditorPreview();
    clearEntities();
    clearRuntimeScene();
  } catch (err) {
    console.error("[tsGameManager] dispose error:", err);
  }
};
