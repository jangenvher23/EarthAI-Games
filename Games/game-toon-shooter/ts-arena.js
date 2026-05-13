// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BASE_ARENA = {
  width: 26,
  depth: 18,
  bounds: { minX: -13, maxX: 13, minZ: -9, maxZ: 9 }
};

const CONFIG = {
  barrel: {
    hp: 30,
    radius: 0.65,
    explosionRadius: 3.6,
    maxDamage: 55
  },
  kick: {
    range: 1.5,
    cooldown: 0.9,
    coverSlideSpeed: 12,
    coverSlideDuration: 0.42,
    coverHitDamage: 20,
    coverHitStun: 0.3,
    barrelRollSpeed: 12,
    barrelRollTime: 2.0
  },
  cover: {
    flashTime: 0.08,
    types: {
      Crate: { hp: 30 },
      CardboardBoxes_2: { hp: 15 },
      CardboardBoxes_3: { hp: 15 },
      Pallet: { hp: 20 },
      Sofa: { hp: 40 }
    }
  },
  player: {
    radius: 0.35
  },
  pickups: {
    crateDropChance: 0.7
  },
  gameModes: {
    duel: { name: "1v1 Duel", playerCount: 2, arenaScale: 1.0, aiCount: 1, lives: 1 },
    deathmatch: { name: "4-Player FFA", playerCount: 4, arenaScale: 1.3, aiCount: 3, lives: 3 }
  }
};

const COLORS = {
  dust: 0xc9a36a,
  dustDark: 0x8b6a3e,
  steel: 0x6f7a86,
  p1: 0x45d16e,
  p2: 0xe84c4c,
  p3: 0x4da3ff,
  p4: 0xf6d64a,
  warning: 0xffc44d,
  tracer: 0xf7f7ff,
  near: 0x4de7ff
};

const ASSET_NAMES = {
  soldier: "TS Soldier Model",
  enemy: "TS Enemy Model",
  pistol: "TS Pistol Model",
  smg: "TS SMG Model",
  shotgun: "TS Shotgun Model",
  grenade: "TS Grenade Model",
  tank: "TS Tank Model",
  barrierLarge: "TS Barrier Large Model",
  sackTrench: "TS Sack Trench Model",
  containerSmall: "TS Container Small Model",
  structure1: "TS Structure 1 Model",
  crate: "TS Crate Model",
  pallet: "TS Pallet Model",
  sofa: "TS Sofa Model",
  boxes2: "TS Cardboard Boxes 2 Model",
  boxes3: "TS Cardboard Boxes 3 Model",
  fenceLong: "TS Fence Long Model",
  barrel: "TS Exploding Barrel Model",
  barrelSpilled: "TS Exploding Barrel Spilled Model",
  trafficCone: "TS Traffic Cone Model",
  debrisPile: "TS Debris Pile Model",
  debrisTires: "TS Debris Tires Model",
  pipes: "TS Pipes Model",
  streetLight: "TS Street Light Model",
  sign: "TS Sign Model",
  trashContainer: "TS Trash Container Model",
  trashContainerOpen: "TS Trash Container Open Model",
  gasCan: "TS Gas Can Model",
  woodPlanks: "TS Wood Planks Model",
  palletBroken: "TS Pallet Broken Model"
};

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
// Module-level variables
// ---------------------------------------------------------------------------

let game;
let erth;
let gameObject;
let state = null;
let editorPreview = null;

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function markRuntimeOnly(obj) {
  if (!obj) return obj;
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  if (obj.traverse) {
    obj.traverse(function(child) {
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
  obj.traverse(function(child) {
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
    color: color,
    transparent: true,
    opacity: opacity == null ? 1 : opacity,
    depthWrite: false
  });
  let line = new THREE.Line(geometry, material);
  markRuntimeOnly(line);
  return line;
}

// ---------------------------------------------------------------------------
// Mode / bounds helpers
// ---------------------------------------------------------------------------

function getModeConfig(modeId) {
  return CONFIG.gameModes[modeId] || CONFIG.gameModes.duel;
}

function currentBounds() {
  let scale = getModeConfig(state.activeGameMode).arenaScale || 1;
  return {
    minX: BASE_ARENA.bounds.minX * scale,
    maxX: BASE_ARENA.bounds.maxX * scale,
    minZ: BASE_ARENA.bounds.minZ * scale,
    maxZ: BASE_ARENA.bounds.maxZ * scale
  };
}

function modePlayerCount() {
  return getModeConfig(state.activeGameMode).playerCount || 2;
}

// ---------------------------------------------------------------------------
// Collision helpers
// ---------------------------------------------------------------------------

function circleIntersectsAABB(pos, radius, box) {
  let clampedX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  let clampedZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  let dx = pos.x - clampedX;
  let dz = pos.z - clampedZ;
  return dx * dx + dz * dz <= radius * radius;
}

function distToAABB(pos, box) {
  let clampedX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  let clampedZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  return Math.hypot(pos.x - clampedX, pos.z - clampedZ);
}

// ---------------------------------------------------------------------------
// Asset loading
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
  if (key === "tank") return ASSET_NAMES.tank;
  if (key === "barrierLarge") return ASSET_NAMES.barrierLarge;
  if (key === "sackTrench") return ASSET_NAMES.sackTrench;
  if (key === "containerSmall") return ASSET_NAMES.containerSmall;
  if (key === "structure1") return ASSET_NAMES.structure1;
  if (key === "crate") return ASSET_NAMES.crate;
  if (key === "pallet") return ASSET_NAMES.pallet;
  if (key === "sofa") return ASSET_NAMES.sofa;
  if (key === "boxes2") return ASSET_NAMES.boxes2;
  if (key === "boxes3") return ASSET_NAMES.boxes3;
  if (key === "fenceLong") return ASSET_NAMES.fenceLong;
  if (key === "barrel") return ASSET_NAMES.barrel;
  if (key === "barrelSpilled") return ASSET_NAMES.barrelSpilled;
  if (key === "trafficCone") return ASSET_NAMES.trafficCone;
  if (key === "debrisPile") return ASSET_NAMES.debrisPile;
  if (key === "debrisTires") return ASSET_NAMES.debrisTires;
  if (key === "pipes") return ASSET_NAMES.pipes;
  if (key === "streetLight") return ASSET_NAMES.streetLight;
  if (key === "sign") return ASSET_NAMES.sign;
  if (key === "trashContainer") return ASSET_NAMES.trashContainer;
  if (key === "trashContainerOpen") return ASSET_NAMES.trashContainerOpen;
  if (key === "gasCan") return ASSET_NAMES.gasCan;
  if (key === "woodPlanks") return ASSET_NAMES.woodPlanks;
  if (key === "palletBroken") return ASSET_NAMES.palletBroken;
  return null;
}

// ---------------------------------------------------------------------------
// Clear helpers
// ---------------------------------------------------------------------------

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

function clearFx() {
  for (let i = 0; i < state.traces.length; i++) disposeObject(state.traces[i]);
  for (let j = 0; j < state.sprites.length; j++) disposeObject(state.sprites[j]);
  for (let k = 0; k < state.particles.length; k++) disposeObject(state.particles[k]);
  state.traces = [];
  state.sprites = [];
  state.particles = [];
}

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
  clearPickups();
  clearGrenades();
  clearFallingCrates();
  clearFx();
  if (state.reticle) {
    disposeObject(state.reticle);
    state.reticle = null;
  }
  state.cover = [];
  state.decor = [];
  state.barrels = [];
  state.sceneReady = false;
}

// ---------------------------------------------------------------------------
// Build arena
// ---------------------------------------------------------------------------

function buildArena() {
  clearRuntimeScene();
  let scale = getModeConfig(state.activeGameMode).arenaScale || 1;
  state.arenaScale = scale;
  let bounds = currentBounds();
  let ground = markRuntimeOnly(new THREE.Mesh(
    new THREE.PlaneGeometry(BASE_ARENA.width * scale, BASE_ARENA.depth * scale),
    new THREE.MeshStandardNodeMaterial({ color: COLORS.dust, roughness: 0.95, metalness: 0.02 })
  ));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = "TS_Ground";
  addRuntimeChild(gameObject._internal.three, ground);

  let borderPoints = [
    new THREE.Vector3(bounds.minX, 0.03, bounds.minZ),
    new THREE.Vector3(bounds.maxX, 0.03, bounds.minZ),
    new THREE.Vector3(bounds.maxX, 0.03, bounds.maxZ),
    new THREE.Vector3(bounds.minX, 0.03, bounds.maxZ),
    new THREE.Vector3(bounds.minX, 0.03, bounds.minZ)
  ];
  let border = createLine(borderPoints, COLORS.dustDark, 1);
  addRuntimeChild(gameObject._internal.three, border);
  state.decor.push({ mesh: border });

  for (let i = 0; i < COVER_PLACEMENTS.length; i++) {
    let item = COVER_PLACEMENTS[i];
    let mesh = createBox(item.size, item.destructible ? COLORS.steel : COLORS.dustDark);
    mesh.position.set(item.pos[0], item.size[1] * 0.5, item.pos[2]);
    mesh.rotation.y = item.rot;
    addRuntimeChild(gameObject._internal.three, mesh);
    let cover = {
      key: item.key,
      sourceKey: item.sourceKey,
      mesh: mesh,
      placeholder: true,
      spawnPos: new THREE.Vector3(item.pos[0], item.size[1] * 0.5, item.pos[2]),
      spawnRotY: item.rot,
      minX: item.pos[0] - item.size[0] * 0.5 + 0.08,
      maxX: item.pos[0] + item.size[0] * 0.5 - 0.08,
      minZ: item.pos[2] - item.size[2] * 0.5 + 0.08,
      maxZ: item.pos[2] + item.size[2] * 0.5 - 0.08,
      minY: 0,
      maxY: item.size[1],
      active: true,
      destructible: item.destructible,
      kickable: item.destructible,
      hp: item.destructible ? (CONFIG.cover.types[item.sourceKey] ? CONFIG.cover.types[item.sourceKey].hp : 20) : null,
      maxHp: item.destructible ? (CONFIG.cover.types[item.sourceKey] ? CONFIG.cover.types[item.sourceKey].hp : 20) : null,
      flashTimer: 0,
      kickState: null
    };
    state.cover.push(cover);
    loadSceneVisual(cover, getModelNameForKey(item.key), null, item.pos, item.rot, item.size[1] * 0.5);
  }

  for (let j = 0; j < DECOR_PLACEMENTS.length; j++) {
    let deco = DECOR_PLACEMENTS[j];
    let meshDeco = createBox(deco.size, COLORS.steel);
    meshDeco.position.set(deco.pos[0], deco.size[1] * 0.5, deco.pos[2]);
    meshDeco.rotation.y = deco.rot;
    addRuntimeChild(gameObject._internal.three, meshDeco);
    let decorEntry = {
      key: deco.key,
      mesh: meshDeco,
      placeholder: true,
      pos: deco.pos,
      rot: deco.rot
    };
    state.decor.push(decorEntry);
    loadSceneVisual(decorEntry, getModelNameForKey(deco.key), null, deco.pos, deco.rot, deco.size[1] * 0.5);
  }

  let fenceSegments = [
    { pos: [0, 0, bounds.minZ - 0.4], rot: 0, size: [BASE_ARENA.width * scale + 0.8, 1.1, 0.18] },
    { pos: [0, 0, bounds.maxZ + 0.4], rot: Math.PI, size: [BASE_ARENA.width * scale + 0.8, 1.1, 0.18] },
    { pos: [bounds.minX - 0.4, 0, 0], rot: Math.PI / 2, size: [BASE_ARENA.depth * scale + 0.8, 1.1, 0.18] },
    { pos: [bounds.maxX + 0.4, 0, 0], rot: -Math.PI / 2, size: [BASE_ARENA.depth * scale + 0.8, 1.1, 0.18] }
  ];
  for (let f = 0; f < fenceSegments.length; f++) {
    let seg = fenceSegments[f];
    let fence = createBox(seg.size, COLORS.steel);
    fence.position.set(seg.pos[0], 0.55, seg.pos[2]);
    fence.rotation.y = seg.rot;
    addRuntimeChild(gameObject._internal.three, fence);
    let fenceEntry = { key: "fenceLong", mesh: fence, placeholder: true, pos: seg.pos, rot: seg.rot };
    state.decor.push(fenceEntry);
    loadSceneVisual(fenceEntry, ASSET_NAMES.fenceLong, null, seg.pos, seg.rot, 0.55);
  }

  for (let b = 0; b < BARREL_POSITIONS.length; b++) {
    let barrelMesh = createCylinder(0.45, 1.2, COLORS.warning);
    barrelMesh.position.copy(BARREL_POSITIONS[b]);
    barrelMesh.position.y = 0.6;
    addRuntimeChild(gameObject._internal.three, barrelMesh);
    let barrelEntry = {
      mesh: barrelMesh,
      position: barrelMesh.position,
      placeholder: true,
      spawnPos: BARREL_POSITIONS[b].clone(),
      hp: CONFIG.barrel.hp,
      alive: true,
      radius: CONFIG.barrel.radius,
      velocity: new THREE.Vector3(),
      isRolling: false,
      rollTimer: 0,
      lastDamagedByTeam: null,
      spilledMesh: null
    };
    state.barrels.push(barrelEntry);
    loadSceneVisual(barrelEntry, ASSET_NAMES.barrel, null, [BARREL_POSITIONS[b].x, 0, BARREL_POSITIONS[b].z], 0, 0.6);
  }

  state.reticle = markRuntimeOnly(new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.24, 28),
    new THREE.MeshBasicNodeMaterial({ color: COLORS.near, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
  ));
  state.reticle.rotation.x = -Math.PI / 2;
  state.reticle.position.set(0, 0.02, 0);
  addRuntimeChild(gameObject._internal.three, state.reticle);

  buildCoverNodes();
  state.sceneReady = true;
}

// ---------------------------------------------------------------------------
// Async visual replacement
// ---------------------------------------------------------------------------

function loadSceneVisual(entry, assetName, targetHeight, pos, rotY, fallbackY) {
  if (!assetName) return;
  state.pendingLoads += 1;
  instantiateModel(assetName).then(function(raw) {
    state.pendingLoads = Math.max(0, state.pendingLoads - 1);
    if (!raw || !entry || !entry.mesh) return;
    if (targetHeight) fitObjectHeight(raw, targetHeight);
    groundObject(raw);
    raw.position.set(pos[0], 0, pos[2]);
    raw.rotation.y = rotY;
    raw.traverse(function(child) {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    if (raw.position.y === 0 && fallbackY != null) {
      let bds = computeBounds(raw);
      if (!bds || Math.abs(bds.min.y) < 0.001) {
        raw.position.y = 0;
      } else if (!bds) {
        raw.position.y = fallbackY;
      }
    }
    if (entry.mesh && entry.mesh.parent) entry.mesh.parent.remove(entry.mesh);
    disposeObject(entry.mesh);
    entry.mesh = raw;
    entry.placeholder = false;
    addRuntimeChild(gameObject._internal.three, raw);
    if (entry.position) entry.position = raw.position;
  }).catch(function() {
    state.pendingLoads = Math.max(0, state.pendingLoads - 1);
  });
}

// ---------------------------------------------------------------------------
// Cover navigation nodes
// ---------------------------------------------------------------------------

function buildCoverNodes() {
  state.nodes = [];
  let bounds = currentBounds();
  let offset = 1.1;
  for (let i = 0; i < state.cover.length; i++) {
    let box = state.cover[i];
    if (box.active === false) continue;
    let cx = (box.minX + box.maxX) * 0.5;
    let cz = (box.minZ + box.maxZ) * 0.5;
    let hx = (box.maxX - box.minX) * 0.5 + offset;
    let hz = (box.maxZ - box.minZ) * 0.5 + offset;
    addNode(cx + hx, cz);
    addNode(cx - hx, cz);
    addNode(cx, cz + hz);
    addNode(cx, cz - hz);
  }
  addNode(-8 * state.arenaScale, 0);
  addNode(8 * state.arenaScale, 0);
  addNode(0, -7 * state.arenaScale);
  addNode(0, 7 * state.arenaScale);

  function addNode(x, z) {
    if (x < bounds.minX + 1 || x > bounds.maxX - 1) return;
    if (z < bounds.minZ + 1 || z > bounds.maxZ - 1) return;
    state.nodes.push(new THREE.Vector3(x, 0, z));
  }
}

// ---------------------------------------------------------------------------
// Reset helpers
// ---------------------------------------------------------------------------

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
      barrel.mesh.visible = true;
      barrel.mesh.position.copy(barrel.spawnPos);
      barrel.mesh.position.y = barrel.mesh.position.y === 0 ? 0.6 : barrel.mesh.position.y;
    }
    if (barrel.spilledMesh) {
      disposeObject(barrel.spilledMesh);
      barrel.spilledMesh = null;
    }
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
      cover.mesh.visible = true;
      cover.mesh.position.copy(cover.spawnPos);
      cover.mesh.rotation.y = cover.spawnRotY;
    }
  }
  buildCoverNodes();
}

// ---------------------------------------------------------------------------
// Rolling barrels update
// ---------------------------------------------------------------------------

function updateRollingBarrels(dt) {
  let bounds = currentBounds();
  for (let i = 0; i < state.barrels.length; i++) {
    let barrel = state.barrels[i];
    if (!barrel.alive || !barrel.isRolling) continue;
    barrel.position.addScaledVector(barrel.velocity, dt);
    barrel.rollTimer -= dt;
    barrel.mesh.rotation.x += Math.hypot(barrel.velocity.x, barrel.velocity.z) * dt * 2.5;
    let out = barrel.position.x < bounds.minX + barrel.radius || barrel.position.x > bounds.maxX - barrel.radius || barrel.position.z < bounds.minZ + barrel.radius || barrel.position.z > bounds.maxZ - barrel.radius;
    if (out || barrel.rollTimer <= 0) {
      explodeBarrel(barrel);
      continue;
    }
    for (let c = 0; c < state.cover.length; c++) {
      let cover = state.cover[c];
      if (cover.active === false) continue;
      if (circleIntersectsAABB(barrel.position, barrel.radius, cover)) {
        explodeBarrel(barrel);
        break;
      }
    }
    for (let e = 0; e < state.entities.length; e++) {
      let entity = state.entities[e];
      if (entity.isDead || entity.eliminated) continue;
      if (barrel.position.distanceTo(entity.position) <= barrel.radius + CONFIG.player.radius) {
        explodeBarrel(barrel);
        break;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Cover states update (kicked cover sliding)
// ---------------------------------------------------------------------------

function updateCoverStates(dt) {
  for (let i = 0; i < state.cover.length; i++) {
    let cover = state.cover[i];
    if (cover.flashTimer > 0) cover.flashTimer -= dt;
    if (cover.active === false || !cover.kickState || !cover.mesh) continue;
    cover.mesh.position.addScaledVector(cover.kickState.velocity, dt);
    let width = cover.maxX - cover.minX;
    let depth = cover.maxZ - cover.minZ;
    cover.minX = cover.mesh.position.x - width * 0.5;
    cover.maxX = cover.mesh.position.x + width * 0.5;
    cover.minZ = cover.mesh.position.z - depth * 0.5;
    cover.maxZ = cover.mesh.position.z + depth * 0.5;
    cover.kickState.timer -= dt;
    let bounds = currentBounds();
    let out = cover.mesh.position.x < bounds.minX || cover.mesh.position.x > bounds.maxX || cover.mesh.position.z < bounds.minZ || cover.mesh.position.z > bounds.maxZ;
    if (out) {
      destroyCover(cover, cover.kickState.sourceTeam);
      continue;
    }
    for (let j = 0; j < state.cover.length; j++) {
      let other = state.cover[j];
      if (other === cover || other.active === false) continue;
      if (!(cover.maxX < other.minX || cover.minX > other.maxX || cover.maxZ < other.minZ || cover.minZ > other.maxZ)) {
        destroyCover(cover, cover.kickState.sourceTeam);
        break;
      }
    }
    for (let b = 0; b < state.barrels.length; b++) {
      let barrel = state.barrels[b];
      if (!barrel.alive) continue;
      if (circleIntersectsAABB(barrel.position, barrel.radius, cover)) {
        barrel.lastDamagedByTeam = cover.kickState.sourceTeam;
        explodeBarrel(barrel);
        destroyCover(cover, cover.kickState.sourceTeam);
        break;
      }
    }
    for (let e = 0; e < state.entities.length; e++) {
      let entity = state.entities[e];
      if (entity.isDead || entity.eliminated) continue;
      if (circleIntersectsAABB(entity.position, 0.55, cover)) {
        if (state.api.applyDamage) state.api.applyDamage(entity, CONFIG.kick.coverHitDamage, cover.kickState.sourceTeam, state.api.getEntityByTeam ? state.api.getEntityByTeam(cover.kickState.sourceTeam) : null, cover.mesh.position, entity.position);
        if (state.api.applyStun) state.api.applyStun(entity, CONFIG.kick.coverHitStun);
        destroyCover(cover, cover.kickState.sourceTeam);
        break;
      }
    }
    if (cover.kickState && cover.kickState.timer <= 0) destroyCover(cover, cover.kickState.sourceTeam);
  }
}

// ---------------------------------------------------------------------------
// Barrel damage / explosion
// ---------------------------------------------------------------------------

function applyBarrelDamage(barrel, amount, sourceTeam) {
  if (!barrel.alive) return;
  if (sourceTeam) barrel.lastDamagedByTeam = sourceTeam;
  barrel.hp -= amount;
  if (barrel.hp <= 0) explodeBarrel(barrel);
}

function explodeBarrel(barrel) {
  if (!barrel.alive) return;
  barrel.alive = false;
  barrel.isRolling = false;
  barrel.rollTimer = 0;
  if (barrel.mesh) barrel.mesh.visible = false;
  if (state.api.spawnExplosion) state.api.spawnExplosion(barrel.position);
  if (state.api.spawnHitEffect) state.api.spawnHitEffect(barrel.position, barrel.lastDamagedByTeam || "p1", 12, 6);
  state.fx.shakeTime = Math.max(state.fx.shakeTime, 0.22);
  state.fx.shakeIntensity = Math.max(state.fx.shakeIntensity, 0.35);
  let sourceTeam = barrel.lastDamagedByTeam || null;
  let attacker = sourceTeam && state.api.getEntityByTeam ? state.api.getEntityByTeam(sourceTeam) : null;
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    let dist = barrel.position.distanceTo(entity.position);
    if (dist > CONFIG.barrel.explosionRadius) continue;
    let falloff = 1 - dist / CONFIG.barrel.explosionRadius;
    let damage = CONFIG.barrel.maxDamage * falloff;
    if (damage > 0) {
      let creditTeam = sourceTeam || (state.api.getFallbackOpponentTeam ? state.api.getFallbackOpponentTeam(entity.team) : "p1");
      if (state.api.applyDamage) state.api.applyDamage(entity, damage, creditTeam, attacker, barrel.position, entity.position);
    }
    let knockDir = entity.position.clone().sub(barrel.position);
    if (knockDir.lengthSq() > 0.001) {
      knockDir.normalize();
      entity.velocity.addScaledVector(knockDir, 10 * falloff);
    }
    if (state.api.applyStun) state.api.applyStun(entity, 0.55 * falloff);
  }
  instantiateModel(ASSET_NAMES.barrelSpilled).then(function(raw) {
    if (!raw) return;
    groundObject(raw);
    raw.position.copy(barrel.position);
    addRuntimeChild(gameObject._internal.three, raw);
    barrel.spilledMesh = raw;
  }).catch(function() {});
}

// ---------------------------------------------------------------------------
// Cover damage / destruction
// ---------------------------------------------------------------------------

function applyCoverDamage(cover, amount, sourceTeam) {
  if (!cover || cover.active === false || !cover.destructible) return;
  cover.hp = Math.max(0, cover.hp - amount);
  cover.flashTimer = CONFIG.cover.flashTime;
  if (cover.hp <= 0) destroyCover(cover, sourceTeam);
}

function destroyCover(cover, sourceTeam) {
  if (!cover || cover.active === false) return;
  cover.active = false;
  cover.kickState = null;
  if (cover.mesh) cover.mesh.visible = false;
  maybeSpawnCoverPickup(cover);
  if (state.api.spawnHitEffect) state.api.spawnHitEffect(cover.mesh ? cover.mesh.position : new THREE.Vector3((cover.minX + cover.maxX) * 0.5, 0.5, (cover.minZ + cover.maxZ) * 0.5), sourceTeam || "p1", 8, 4);
  buildCoverNodes();
}

function maybeSpawnCoverPickup(cover) {
  if (!cover.destructible) return;
  if (Math.random() > CONFIG.pickups.crateDropChance) return;
  if (state.api.spawnWeaponPickup) {
    let position = cover.mesh ? cover.mesh.position.clone() : new THREE.Vector3((cover.minX + cover.maxX) * 0.5, 0, (cover.minZ + cover.maxZ) * 0.5);
    let weaponId = state.api.rollWeaponDrop ? state.api.rollWeaponDrop() : null;
    if (weaponId) state.api.spawnWeaponPickup(position, weaponId);
  }
}

// ---------------------------------------------------------------------------
// Editor preview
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
// Behavior lifecycle
// ---------------------------------------------------------------------------

this.init = function(_game) {
  try {
    game = _game;
    erth = this.erth;
    gameObject = this.gameObject;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("[tsArena] ts_state not found in store — GameManager must init first");
      return;
    }

    state.api.buildArena = buildArena;
    state.api.clearRuntimeScene = clearRuntimeScene;
    state.api.resetBarrels = resetBarrels;
    state.api.resetCover = resetCover;
    state.api.updateRollingBarrels = updateRollingBarrels;
    state.api.updateCoverStates = updateCoverStates;
    state.api.applyBarrelDamage = applyBarrelDamage;
    state.api.explodeBarrel = explodeBarrel;
    state.api.applyCoverDamage = applyCoverDamage;
    state.api.destroyCover = destroyCover;
    state.api.clearPickups = clearPickups;
    state.api.clearGrenades = clearGrenades;
    state.api.clearFallingCrates = clearFallingCrates;
    state.api.clearFx = clearFx;
    state.api.loadSceneVisual = loadSceneVisual;
    state.api.getModelNameForKey = getModelNameForKey;
    state.api.circleIntersectsAABB = circleIntersectsAABB;
    state.api.distToAABB = distToAABB;
    state.api.buildCoverNodes = buildCoverNodes;
  } catch (err) {
    console.error("[tsArena] init error:", err);
  }
};

this.update = function(dt) {
  // Arena has no per-frame work — barrel/cover updates are called by GameManager
};

this.dispose = function() {
  try {
    clearEditorPreview();
    if (state) clearRuntimeScene();
  } catch (err) {
    console.error("[tsArena] dispose error:", err);
  }
};

this.onEditorAdded = function() {
  gameObject = this.gameObject;
  buildEditorPreview();
};

this.onEditorDispose = function() {
  clearEditorPreview();
};
