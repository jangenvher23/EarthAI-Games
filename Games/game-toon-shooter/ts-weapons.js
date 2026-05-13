// ── CONFIG (weapons subset) ──────────────────────────────────────────
const CONFIG = {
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
  },
  weaponSwitch: {
    duration: 0.08
  },
  player: {
    height: 1.75,
    radius: 0.35,
    hurtRadius: 0.42
  },
  grenade: {
    radius: 0.22,
    throwSpeed: 12.5,
    throwUp: 8.4,
    gravity: -18,
    fuse: 1.05,
    cooldown: 2.4,
    ammoMax: 2,
    ammoStart: 2,
    explosionRadius: 5.2,
    maxDamage: 160,
    knockback: 26.0,
    stun: 1.35,
    wallBounce: 0.55,
    groundBounce: 0.35,
    drag: 0.06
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
  barrel: {
    hp: 30,
    radius: 0.65,
    explosionRadius: 3.6,
    maxDamage: 55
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
  nearMissDrama: {
    distance: 0.35,
    cooldown: 3.0,
    timeScale: 0.3,
    duration: 0.5,
    cameraZoom: 1.15
  },
  pickups: {
    floatHeight: 0.5,
    bobAmount: 0.15,
    bobSpeed: 2.0,
    rotateSpeed: 1.5,
    collectRadius: 1.2,
    crateDropChance: 0.7,
    skyDropInterval: 15,
    skyDropVariance: 5
  },
  match: {
    totalTime: 105,
    roundsToWin: 3
  },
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

const BASE_ARENA = {
  width: 26,
  depth: 18,
  bounds: { minX: -13, maxX: 13, minZ: -9, maxZ: 9 }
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
  pistol: "TS Pistol Model",
  smg: "TS SMG Model",
  shotgun: "TS Shotgun Model",
  grenade: "TS Grenade Model",
  crate: "TS Crate Model",
  soldier: "TS Soldier Model",
  enemy: "TS Enemy Model"
};

// ── Module-level variables ───────────────────────────────────────────
let game;
let erth;
let gameObject;
let state = null;
let raycaster = new THREE.Raycaster();
let groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// ── Utility functions ────────────────────────────────────────────────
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

function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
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

// ── Weapon loadout helpers ───────────────────────────────────────────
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
  return CONFIG.weapons[weaponId];
}

function getWeaponState(entity, weaponId) {
  let id = weaponId || entity.weapon.id;
  return entity.weapon.states[id];
}

function canUseWeapon(entity, weaponId) {
  let stateForWeapon = getWeaponState(entity, weaponId);
  return Boolean(stateForWeapon && stateForWeapon.unlocked && (stateForWeapon.ammo > 0 || stateForWeapon.reserve > 0));
}

// ── Query helpers ────────────────────────────────────────────────────
function getModeConfig(modeId) {
  return CONFIG.gameModes[modeId] || CONFIG.gameModes.duel;
}

function getDifficultyPreset() {
  return CONFIG.difficulty.presets[state.menuDifficulty] || CONFIG.difficulty.presets.normal;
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

function getFallbackOpponentTeam(team) {
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity.team !== team && !entity.eliminated) return entity.team;
  }
  return team === "p1" ? "p2" : "p1";
}

function getTeamColor(team) {
  if (team === "p1") return COLORS.p1;
  if (team === "p2") return COLORS.p2;
  if (team === "p3") return COLORS.p3;
  if (team === "p4") return COLORS.p4;
  return COLORS.warning;
}

// ── Aim helpers ──────────────────────────────────────────────────────
function getAimPoint() {
  if (!game || !game.camera) return null;
  raycaster.setFromCamera({ x: state.pointer.x, y: state.pointer.y }, game.camera);
  let point = new THREE.Vector3();
  let hit = raycaster.ray.intersectPlane(groundPlane, point);
  if (!hit) return null;
  let bounds = currentBounds();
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

// ── Asset loading ────────────────────────────────────────────────────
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

// ── Collision math ───────────────────────────────────────────────────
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

function distToAABB(pos, box) {
  let clampedX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  let clampedZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  return Math.hypot(pos.x - clampedX, pos.z - clampedZ);
}

function circleIntersectsAABB(pos, radius, box) {
  let clampedX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  let clampedZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  let dx = pos.x - clampedX;
  let dz = pos.z - clampedZ;
  return dx * dx + dz * dz <= radius * radius;
}

function segmentAABB(p0, p1, box) {
  let tmin = 0;
  let tmax = 1;
  let dx = p1.x - p0.x;
  let dz = p1.z - p0.z;
  if (!updateSlab(p0.x, dx, box.minX, box.maxX)) return null;
  if (!updateSlab(p0.z, dz, box.minZ, box.maxZ)) return null;
  function updateSlab(p, d, min, max) {
    if (Math.abs(d) < 1e-8) {
      return p >= min && p <= max;
    }
    let inv = 1 / d;
    let t1 = (min - p) * inv;
    let t2 = (max - p) * inv;
    if (t1 > t2) {
      let tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    return tmin <= tmax;
  }
  if (tmin < 0 || tmin > 1) return null;
  return tmin;
}

function segmentCircle(p0, p1, center, radius) {
  let dx = p1.x - p0.x;
  let dz = p1.z - p0.z;
  let fx = p0.x - center.x;
  let fz = p0.z - center.z;
  let a = dx * dx + dz * dz;
  let b = 2 * (fx * dx + fz * dz);
  let c = fx * fx + fz * fz - radius * radius;
  let discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return null;
  let sqrtD = Math.sqrt(discriminant);
  let t = (-b - sqrtD) / (2 * a);
  if (t >= 0 && t <= 1) return t;
  return null;
}

function distancePointToSegmentXZ(point, segStart, segEnd) {
  let px = point.x;
  let pz = point.z;
  let sx = segStart.x;
  let sz = segStart.z;
  let dx = segEnd.x - sx;
  let dz = segEnd.z - sz;
  let lenSq = dx * dx + dz * dz;
  if (lenSq === 0) return Math.hypot(px - sx, pz - sz);
  let t = ((px - sx) * dx + (pz - sz) * dz) / lenSq;
  t = THREE.MathUtils.clamp(t, 0, 1);
  let cx = sx + t * dx;
  let cz = sz + t * dz;
  return Math.hypot(px - cx, pz - cz);
}

function hasLineOfSight(a, b) {
  for (let i = 0; i < state.cover.length; i++) {
    let box = state.cover[i];
    if (box.active === false) continue;
    if (segmentAABB(a, b, box) != null) return false;
  }
  for (let j = 0; j < state.barrels.length; j++) {
    let barrel = state.barrels[j];
    if (!barrel.alive) continue;
    if (segmentCircle(a, b, barrel.position, barrel.radius) != null) return false;
  }
  return true;
}

function findCoverHit(start, end) {
  let result = null;
  for (let i = 0; i < state.cover.length; i++) {
    let cover = state.cover[i];
    if (cover.active === false) continue;
    let t = segmentAABB(start, end, cover);
    if (t != null && (!result || t < result.t)) result = { cover: cover, t: t };
  }
  return result;
}

function findClosestPlayerHit(start, end, attacker) {
  let result = null;
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity === attacker || entity.isDead || entity.eliminated) continue;
    let t = segmentCircle(start, end, entity.position, CONFIG.player.hurtRadius);
    if (t != null && (!result || t < result.t)) result = { entity: entity, t: t };
  }
  return result;
}

function findClosestMiss(start, end, attacker) {
  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity === attacker || entity.isDead || entity.eliminated) continue;
    let dist = distancePointToSegmentXZ(entity.position, start, end);
    if (dist < bestDist) {
      bestDist = dist;
      best = { entity: entity, dist: dist };
    }
  }
  return best;
}

function findBarrelHit(start, end) {
  let result = null;
  for (let i = 0; i < state.barrels.length; i++) {
    let barrel = state.barrels[i];
    if (!barrel.alive) continue;
    let t = segmentCircle(start, end, barrel.position, barrel.radius);
    if (t != null && (!result || t < result.t)) result = { barrel: barrel, t: t };
  }
  return result;
}

// ── Weapon switch ────────────────────────────────────────────────────
function requestWeaponSwitch(entity, weaponId) {
  if (!entity || entity.isDead) return;
  if (!CONFIG.weapons[weaponId]) return;
  if (entity.weapon.switchTimer > 0) return;
  if (entity.weapon.id === weaponId) return;
  let nextState = getWeaponState(entity, weaponId);
  if (!nextState || !nextState.unlocked) return;
  if (nextState.ammo <= 0 && nextState.reserve <= 0) return;
  entity.weapon.pending = weaponId;
  entity.weapon.switchTimer = CONFIG.weaponSwitch.duration;
  entity.fireCooldown = Math.max(entity.fireCooldown, 0.05);
  state.fx.fovPulse = Math.max(state.fx.fovPulse, 0.3);
}

function updateWeaponSwitch(entity, dt) {
  if (entity.weapon.switchTimer <= 0) return;
  entity.weapon.switchTimer -= dt;
  if (entity.weapon.switchTimer <= 0 && entity.weapon.pending) {
    entity.weapon.id = entity.weapon.pending;
    entity.weapon.pending = null;
    syncWeaponVisual(entity);
  }
}

// ── Sync weapon visual (model swap) ──────────────────────────────────
function syncWeaponVisual(entity) {
  if (!entity.weaponPivot) return;
  if (entity.weaponVisual) {
    disposeObject(entity.weaponVisual);
    entity.weaponVisual = null;
  }
  let activeId = entity.weapon.switchTimer > 0 && entity.weapon.pending ? entity.weapon.pending : entity.weapon.id;
  let placeholder = createBox([0.18, 0.14, 0.6], 0x2a2a2a);
  placeholder.position.set(0, 0, 0);
  placeholder.rotation.y = Math.PI / 2;
  entity.weaponPivot.add(placeholder);
  entity.weaponVisual = placeholder;
  let assetName = activeId === "pistol" ? ASSET_NAMES.pistol : activeId === "smg" ? ASSET_NAMES.smg : ASSET_NAMES.shotgun;
  instantiateModel(assetName).then(function (raw) {
    if (!raw || !entity.weaponPivot) return;
    if (entity.weaponVisual && entity.weaponVisual.parent === entity.weaponPivot) entity.weaponPivot.remove(entity.weaponVisual);
    disposeObject(entity.weaponVisual);
    fitObjectHeight(raw, 0.55);
    groundObject(raw);
    raw.rotation.y = Math.PI / 2;
    raw.position.set(0, 0, 0);
    entity.weaponPivot.add(raw);
    entity.weaponVisual = raw;
  }).catch(function () { });
}

// ── Reload ───────────────────────────────────────────────────────────
function startReload(entity) {
  if (!entity || entity.isDead) return;
  if (entity.stunTimer > 0) return;
  if (entity.weapon.switchTimer > 0) return;
  let weapon = getWeaponConfig(entity.weapon.id);
  let stateForWeapon = getWeaponState(entity);
  if (stateForWeapon.reloadTimer > 0) return;
  if (stateForWeapon.ammo >= weapon.magSize) return;
  if (stateForWeapon.reserve <= 0) return;
  stateForWeapon.reloadTimer = weapon.reload;
  if (state.api.updateAnimationState) state.api.updateAnimationState(entity, "reload");
}

function updateReload(entity, dt) {
  let weapon = getWeaponConfig(entity.weapon.id);
  let stateForWeapon = getWeaponState(entity);
  if (stateForWeapon.reloadTimer <= 0) return;
  stateForWeapon.reloadTimer -= dt;
  if (stateForWeapon.reloadTimer > 0) return;
  if (weapon.reloadType === "shell") {
    if (stateForWeapon.reserve <= 0) {
      stateForWeapon.reloadTimer = 0;
      return;
    }
    stateForWeapon.ammo = Math.min(weapon.magSize, stateForWeapon.ammo + 1);
    stateForWeapon.reserve = Math.max(0, stateForWeapon.reserve - 1);
    if (stateForWeapon.ammo < weapon.magSize && stateForWeapon.reserve > 0) {
      stateForWeapon.reloadTimer = weapon.reload;
    } else {
      stateForWeapon.reloadTimer = 0;
    }
  } else {
    let needed = weapon.magSize - stateForWeapon.ammo;
    let take = Math.min(needed, stateForWeapon.reserve);
    stateForWeapon.ammo += take;
    stateForWeapon.reserve = Math.max(0, stateForWeapon.reserve - take);
    stateForWeapon.reloadTimer = 0;
  }
}

// ── Fire (hitscan) ───────────────────────────────────────────────────
function attemptFire(attacker, dir, isAI) {
  if (!attacker || attacker.isDead) return;
  if (attacker.weapon.switchTimer > 0) return;
  let weapon = getWeaponConfig(attacker.weapon.id);
  let weaponState = getWeaponState(attacker);
  if (attacker.fireCooldown > 0 || weaponState.reloadTimer > 0) return;
  if (weaponState.ammo <= 0) return;
  let aiTuning = isAI ? getDifficultyPreset() : null;
  let forwardBase = dir.clone().normalize();
  let rightBase = new THREE.Vector3(-forwardBase.z, 0, forwardBase.x);
  let origin = attacker.position.clone();
  origin.y = 1.05;
  origin.addScaledVector(forwardBase, 0.9);
  origin.addScaledVector(rightBase, 0.25);
  let pellets = weapon.pellets || 1;
  let didHit = false;
  let closestMissDist = Infinity;
  let closestMissEnd = null;
  let closestMissTarget = null;
  let knockApplied = false;
  for (let i = 0; i < pellets; i++) {
    let spreadBase = isAI ? weapon.spreadAI : weapon.spreadPlayer;
    let spread = spreadBase * (isAI ? (aiTuning.aiSpreadMul || 1) : 1);
    let angle = (Math.random() - 0.5) * spread;
    let cos = Math.cos(angle);
    let sin = Math.sin(angle);
    let dir2 = new THREE.Vector3(
      forwardBase.x * cos - forwardBase.z * sin,
      0,
      forwardBase.x * sin + forwardBase.z * cos
    );
    let end = origin.clone().addScaledVector(dir2, weapon.range);
    let coverHit = findCoverHit(origin, end);
    let targetHit = findClosestPlayerHit(origin, end, attacker);
    let barrelHit = findBarrelHit(origin, end);
    let hitType = null;
    let hitTarget = null;
    let hitT = null;
    if (coverHit) {
      hitType = "cover";
      hitTarget = coverHit.cover;
      hitT = coverHit.t;
    }
    if (targetHit && (hitT == null || targetHit.t < hitT)) {
      hitType = "player";
      hitTarget = targetHit.entity;
      hitT = targetHit.t;
    }
    if (barrelHit && (hitT == null || barrelHit.t < hitT)) {
      hitType = "barrel";
      hitTarget = barrelHit.barrel;
      hitT = barrelHit.t;
    }
    let endT = hitT == null ? 1 : hitT;
    let shotEnd = origin.clone().lerp(end, endT);
    if (state.api.spawnTracer) state.api.spawnTracer(origin, shotEnd, pellets > 1 ? 0xfff1cc : weapon.tracer, pellets > 1 ? 0.09 : 0.06, pellets > 1 ? 0.92 : 0.8);
    if (hitType === "player") {
      didHit = true;
      let damage = weapon.damage * (isAI ? (aiTuning.aiDamageMul || 1) : 1);
      applyDamage(hitTarget, damage, attacker.team, attacker, origin, shotEnd);
      if (!knockApplied) {
        applyKnockback(hitTarget, attacker.position, weapon.knockback);
        knockApplied = true;
      }
    } else if (hitType === "barrel") {
      didHit = true;
      if (state.api.applyBarrelDamage) state.api.applyBarrelDamage(hitTarget, weapon.damage, attacker.team);
    } else if (hitType === "cover") {
      didHit = true;
      applyCoverDamage(hitTarget, weapon.damage, attacker.team);
    } else {
      let miss = findClosestMiss(origin, shotEnd, attacker);
      if (miss && miss.dist < closestMissDist) {
        closestMissDist = miss.dist;
        closestMissEnd = shotEnd.clone();
        closestMissTarget = miss.entity;
      }
    }
  }
  if (state.api.triggerMuzzle) state.api.triggerMuzzle(attacker, forwardBase, weapon);
  if (state.api.triggerShootAnimation) state.api.triggerShootAnimation(attacker);
  weaponState.ammo -= 1;
  attacker.fireCooldown = 1.0 / (isAI ? (weapon.fireRateAI * (aiTuning ? aiTuning.aiFireRateMul || 1 : 1)) : weapon.fireRate);
  attacker.firedRecentlyTimer = 0.5;
  if (didHit) {
    state.fx.hitstopTimer = Math.max(state.fx.hitstopTimer, 0.03);
    state.fx.shakeTime = Math.max(state.fx.shakeTime, 0.08);
    state.fx.shakeIntensity = Math.max(state.fx.shakeIntensity, 0.12);
  }
  if (!didHit && closestMissTarget && closestMissEnd) {
    if (state.api.checkNearMiss) state.api.checkNearMiss(origin, closestMissEnd, closestMissTarget);
  }
}

// ── Near miss ────────────────────────────────────────────────────────
function checkNearMiss(start, end, target) {
  if (target.nearMissCooldown > 0) return;
  let dist = distancePointToSegmentXZ(target.position, start, end);
  if (dist <= CONFIG.nearMissDrama.distance) {
    setTimeScale(CONFIG.nearMissDrama.timeScale, CONFIG.nearMissDrama.duration);
    state.fx.fovPulse = Math.max(state.fx.fovPulse, 1);
    target.dashCooldown = 0;
    target.nearMissCooldown = CONFIG.nearMissDrama.cooldown;
    if (state.api.showBanner) state.api.showBanner("CLOSE!", 0.35);
    if (state.api.spawnTracer) state.api.spawnTracer(start, end, COLORS.near, CONFIG.nearMissDrama.duration, 0.75);
  }
}

function setTimeScale(scale, duration) {
  state.fx.timeScale = scale;
  state.fx.timeScaleTimer = duration;
}

// ── Damage / death ───────────────────────────────────────────────────
function applyDamage(target, amount, sourceTeam, attacker, shotStart, shotEnd) {
  if (!target || target.isDead) return;
  target.hp = state.suddenDeath ? 0 : Math.max(0, target.hp - amount);
  state.fx.hitstopTimer = Math.max(state.fx.hitstopTimer, 0.05);
  state.fx.shakeTime = Math.max(state.fx.shakeTime, 0.12);
  state.fx.shakeIntensity = Math.max(state.fx.shakeIntensity, 0.18);
  if (state.api.spawnHitEffect) state.api.spawnHitEffect(target.position, target.team, target.hp <= 0 ? 10 : 5, target.hp <= 0 ? 6 : 3);
  if (target.hp <= 0) {
    handleEntityDeath(target, sourceTeam, attacker, shotStart, shotEnd);
  }
}

function handleEntityDeath(target, sourceTeam, attacker, shotStart, shotEnd) {
  target.isDead = true;
  if (state.api.playDeathAnimation) state.api.playDeathAnimation(target);
  state.fx.shakeTime = 0.3;
  state.fx.shakeIntensity = 0.55;
  if (state.activeGameMode === "deathmatch") {
    handleDeathmatchDeath(target, sourceTeam);
  } else {
    if (state.api.endRound) state.api.endRound(sourceTeam, false);
  }
}

function handleDeathmatchDeath(target, sourceTeam) {
  target.lives = Math.max(0, (target.lives || 0) - 1);
  if (target.lives <= 0) {
    target.eliminated = true;
  } else {
    target.respawnTimer = 1.2;
  }
  let survivors = [];
  for (let i = 0; i < state.entities.length; i++) {
    if (!state.entities[i].eliminated) survivors.push(state.entities[i]);
  }
  if (survivors.length <= 1) {
    if (state.api.endMatch) state.api.endMatch(survivors[0] ? survivors[0].team : sourceTeam);
  }
}

// ── Knockback / stun ─────────────────────────────────────────────────
function applyKnockback(target, attackerPos, strength) {
  if (!target || target.isDead || !strength) return;
  let dir = target.position.clone().sub(attackerPos);
  dir.y = 0;
  if (dir.lengthSq() < 0.001) return;
  dir.normalize();
  target.velocity.addScaledVector(dir, strength * 3.0);
}

function applyStun(entity, duration) {
  if (!entity || entity.isDead) return;
  entity.stunTimer = Math.max(entity.stunTimer, duration);
  if (entity.mixerData && entity.mixerData.actions.hit) {
    if (state.api.updateAnimationState) state.api.updateAnimationState(entity, "hit");
  }
}

function updateStunVisual(entity, dt) {
  if (!entity || !entity.group) return;
  let hasHitClip = Boolean(entity.mixerData && entity.mixerData.actions.hit);
  if (hasHitClip) {
    entity.group.rotation.x = moveToward(entity.group.rotation.x, 0, dt * 8);
    return;
  }
  let targetTilt = entity.stunTimer > 0 ? -0.6 : 0;
  entity.stunTilt = moveToward(entity.stunTilt || 0, targetTilt, dt * 5.5);
  entity.group.rotation.x = entity.stunTilt;
}

// ── Cover damage ─────────────────────────────────────────────────────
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
  if (state.api.spawnHitEffect) {
    state.api.spawnHitEffect(
      cover.mesh ? cover.mesh.position : new THREE.Vector3((cover.minX + cover.maxX) * 0.5, 0.5, (cover.minZ + cover.maxZ) * 0.5),
      sourceTeam || "p1",
      8,
      4
    );
  }
  if (state.api.buildCoverNodes) state.api.buildCoverNodes();
}

function maybeSpawnCoverPickup(cover) {
  if (!cover.destructible) return;
  if (Math.random() > CONFIG.pickups.crateDropChance) return;
  let weaponId = rollWeaponDrop();
  if (!weaponId) return;
  let position = cover.mesh ? cover.mesh.position.clone() : new THREE.Vector3((cover.minX + cover.maxX) * 0.5, 0, (cover.minZ + cover.maxZ) * 0.5);
  spawnWeaponPickup(position, weaponId);
}

// ── Weapon drops ─────────────────────────────────────────────────────
function rollWeaponDrop() {
  let entries = Object.entries(CONFIG.weapons);
  let total = 0;
  for (let i = 0; i < entries.length; i++) total += entries[i][1].dropChance || 0;
  if (total <= 0) return null;
  let roll = Math.random() * total;
  for (let j = 0; j < entries.length; j++) {
    roll -= entries[j][1].dropChance || 0;
    if (roll <= 0) return entries[j][0];
  }
  return entries[0][0];
}

// ── Pickups ──────────────────────────────────────────────────────────
function spawnWeaponPickup(position, weaponId) {
  let color = weaponId === "pistol" ? 0xffd24d : weaponId === "smg" ? 0x7ac8ff : 0xff8a3d;
  let group = markRuntimeOnly(new THREE.Group());
  let ring = markRuntimeOnly(new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.08, 18),
    new THREE.MeshStandardNodeMaterial({ color: color, roughness: 0.4, metalness: 0.1 })
  ));
  ring.position.y = 0.04;
  group.add(ring);
  let body = markRuntimeOnly(new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.25, 0.8),
    new THREE.MeshStandardNodeMaterial({ color: 0x333333, roughness: 0.5, metalness: 0.2 })
  ));
  body.position.y = 0.4;
  group.add(body);
  group.position.copy(position);
  addRuntimeChild(target, group);
  let pickup = {
    weaponId: weaponId,
    mesh: group,
    basePos: position.clone(),
    bobTimer: Math.random() * Math.PI * 2
  };
  state.pickups.push(pickup);
}

function updatePickups(dt) {
  let next = [];
  for (let i = 0; i < state.pickups.length; i++) {
    let pickup = state.pickups[i];
    pickup.bobTimer += dt * CONFIG.pickups.bobSpeed;
    pickup.mesh.position.y = pickup.basePos.y + CONFIG.pickups.floatHeight + Math.sin(pickup.bobTimer) * CONFIG.pickups.bobAmount;
    pickup.mesh.rotation.y += CONFIG.pickups.rotateSpeed * dt;
    let collected = false;
    for (let j = 0; j < state.entities.length; j++) {
      let entity = state.entities[j];
      if (entity.isDead || entity.eliminated) continue;
      if (entity.position.distanceTo(pickup.mesh.position) <= CONFIG.pickups.collectRadius) {
        collectPickup(entity, pickup);
        collected = true;
        break;
      }
    }
    if (collected) {
      disposeObject(pickup.mesh);
    } else {
      next.push(pickup);
    }
  }
  state.pickups = next;
}

function collectPickup(entity, pickup) {
  let weapon = getWeaponConfig(pickup.weaponId);
  let pickupState = getWeaponState(entity, pickup.weaponId);
  if (!weapon || !pickupState) return;
  let wasLocked = !pickupState.unlocked;
  pickupState.unlocked = true;
  if (wasLocked) pickupState.ammo = weapon.magSize;
  let addAmount = Math.ceil(weapon.reserveMax * 0.4);
  pickupState.reserve = Math.min(weapon.reserveMax, pickupState.reserve + addAmount);
  if (entity.weapon.id === pickup.weaponId && pickupState.ammo < weapon.magSize && pickupState.reloadTimer <= 0) {
    startReload(entity);
  }
  if (state.api.showBanner) state.api.showBanner(weapon.name.toUpperCase() + " +" + String(addAmount), 0.35);
}

// ── Falling crates / sky drops ───────────────────────────────────────
function spawnFallingCrate(position) {
  let mesh = createBox([1.2, 1.2, 1.2], COLORS.dustDark);
  mesh.position.set(position.x, 12, position.z);
  addRuntimeChild(target, mesh);
  state.fallingCrates.push({
    mesh: mesh,
    weaponId: rollWeaponDrop(),
    velocity: new THREE.Vector3(0, -4, 0)
  });
}

function updateFallingCrates(dt) {
  let gravity = -18;
  let next = [];
  for (let i = 0; i < state.fallingCrates.length; i++) {
    let crate = state.fallingCrates[i];
    crate.velocity.y += gravity * dt;
    crate.mesh.position.addScaledVector(crate.velocity, dt);
    if (crate.mesh.position.y <= 0.6) {
      crate.mesh.position.y = 0.6;
      if (crate.weaponId) spawnWeaponPickup(crate.mesh.position.clone(), crate.weaponId);
      state.fx.shakeTime = Math.max(state.fx.shakeTime, 0.22);
      state.fx.shakeIntensity = Math.max(state.fx.shakeIntensity, 0.35);
      disposeObject(crate.mesh);
    } else {
      next.push(crate);
    }
  }
  state.fallingCrates = next;
}

function updateSkyDrops(dt) {
  state.skyDropTimer -= dt;
  if (state.skyDropTimer > 0) return;
  let bounds = currentBounds();
  let margin = 2.5;
  let x = THREE.MathUtils.randFloat(bounds.minX + margin, bounds.maxX - margin);
  let z = THREE.MathUtils.randFloat(bounds.minZ + margin, bounds.maxZ - margin);
  spawnFallingCrate(new THREE.Vector3(x, 0, z));
  state.skyDropTimer = CONFIG.pickups.skyDropInterval + (Math.random() * 2 - 1) * CONFIG.pickups.skyDropVariance;
}

// ── Grenades ─────────────────────────────────────────────────────────
function tryThrowGrenade(entity) {
  if (!entity || entity.isDead || entity.eliminated) return;
  if (entity.stunTimer > 0 || entity.weapon.switchTimer > 0) return;
  if ((entity.grenadeAmmo || 0) <= 0 || (entity.grenadeCooldown || 0) > 0) return;
  let aimPoint = entity.isAI ? (state.api.getAITarget ? (state.api.getAITarget(entity) ? state.api.getAITarget(entity).position : null) : null) : getAimPoint();
  let dir = getAimDirection(entity, aimPoint);
  let forward = dir.clone().normalize();
  let right = new THREE.Vector3(-forward.z, 0, forward.x);
  let origin = entity.position.clone();
  origin.y = 1.22;
  origin.addScaledVector(forward, 0.55);
  origin.addScaledVector(right, 0.18);
  let velocity = forward.multiplyScalar(CONFIG.grenade.throwSpeed);
  if (aimPoint) {
    let dx = aimPoint.x - entity.position.x;
    let dz = aimPoint.z - entity.position.z;
    let dist = Math.hypot(dx, dz);
    velocity.y = CONFIG.grenade.throwUp + THREE.MathUtils.clamp(dist * 0.16, 0, 2.8);
  } else {
    velocity.y = CONFIG.grenade.throwUp;
  }
  velocity.x += entity.velocity.x * 0.35;
  velocity.z += entity.velocity.z * 0.35;
  spawnGrenade(origin, velocity, entity.team);
  entity.grenadeAmmo = Math.max(0, entity.grenadeAmmo - 1);
  entity.grenadeCooldown = CONFIG.grenade.cooldown;
}

function spawnGrenade(position, velocity, sourceTeam) {
  let mesh = createCylinder(0.14, 0.28, COLORS.warning);
  mesh.position.copy(position);
  addRuntimeChild(target, mesh);
  state.grenades.push({
    mesh: mesh,
    position: mesh.position,
    velocity: velocity.clone(),
    radius: CONFIG.grenade.radius,
    fuse: CONFIG.grenade.fuse,
    sourceTeam: sourceTeam
  });
}

function updateGrenades(dt) {
  let next = [];
  let bounds = currentBounds();
  for (let i = 0; i < state.grenades.length; i++) {
    let grenade = state.grenades[i];
    grenade.fuse -= dt;
    if (grenade.fuse <= 0) {
      explodeGrenade(grenade);
      continue;
    }
    grenade.velocity.y += CONFIG.grenade.gravity * dt;
    let drag = Math.max(0, 1 - CONFIG.grenade.drag * dt);
    grenade.velocity.x *= drag;
    grenade.velocity.z *= drag;
    grenade.position.addScaledVector(grenade.velocity, dt);
    if (grenade.position.x < bounds.minX + grenade.radius) {
      grenade.position.x = bounds.minX + grenade.radius;
      grenade.velocity.x = Math.abs(grenade.velocity.x) * CONFIG.grenade.wallBounce;
    } else if (grenade.position.x > bounds.maxX - grenade.radius) {
      grenade.position.x = bounds.maxX - grenade.radius;
      grenade.velocity.x = -Math.abs(grenade.velocity.x) * CONFIG.grenade.wallBounce;
    }
    if (grenade.position.z < bounds.minZ + grenade.radius) {
      grenade.position.z = bounds.minZ + grenade.radius;
      grenade.velocity.z = Math.abs(grenade.velocity.z) * CONFIG.grenade.wallBounce;
    } else if (grenade.position.z > bounds.maxZ - grenade.radius) {
      grenade.position.z = bounds.maxZ - grenade.radius;
      grenade.velocity.z = -Math.abs(grenade.velocity.z) * CONFIG.grenade.wallBounce;
    }
    if (grenade.position.y < 0.12) {
      grenade.position.y = 0.12;
      if (grenade.velocity.y < -0.8) {
        grenade.velocity.y = -grenade.velocity.y * CONFIG.grenade.groundBounce;
        grenade.velocity.x *= 0.78;
        grenade.velocity.z *= 0.78;
      } else {
        grenade.velocity.y = 0;
      }
    }
    for (let c = 0; c < state.cover.length; c++) {
      let cover = state.cover[c];
      if (cover.active === false) continue;
      if (!circleIntersectsAABB(grenade.position, grenade.radius, cover)) continue;
      let clampedX = THREE.MathUtils.clamp(grenade.position.x, cover.minX, cover.maxX);
      let clampedZ = THREE.MathUtils.clamp(grenade.position.z, cover.minZ, cover.maxZ);
      let nx = grenade.position.x - clampedX;
      let nz = grenade.position.z - clampedZ;
      let lenSq = nx * nx + nz * nz;
      if (lenSq < 1e-6) {
        nx = 1;
        nz = 0;
      } else {
        let inv = 1 / Math.sqrt(lenSq);
        nx *= inv;
        nz *= inv;
      }
      grenade.position.x = clampedX + nx * (grenade.radius + 0.01);
      grenade.position.z = clampedZ + nz * (grenade.radius + 0.01);
      let dot = grenade.velocity.x * nx + grenade.velocity.z * nz;
      grenade.velocity.x = (grenade.velocity.x - 2 * dot * nx) * 0.62;
      grenade.velocity.z = (grenade.velocity.z - 2 * dot * nz) * 0.62;
      break;
    }
    for (let b = 0; b < state.barrels.length; b++) {
      let barrel = state.barrels[b];
      if (!barrel.alive) continue;
      let distBarrel = barrel.position.distanceTo(grenade.position);
      if (distBarrel < barrel.radius + grenade.radius) {
        let bx = grenade.position.x - barrel.position.x;
        let bz = grenade.position.z - barrel.position.z;
        let bl = Math.sqrt(bx * bx + bz * bz) || 0.001;
        bx /= bl;
        bz /= bl;
        grenade.position.x = barrel.position.x + bx * (barrel.radius + grenade.radius + 0.01);
        grenade.position.z = barrel.position.z + bz * (barrel.radius + grenade.radius + 0.01);
        let bdot = grenade.velocity.x * bx + grenade.velocity.z * bz;
        grenade.velocity.x = (grenade.velocity.x - 2 * bdot * bx) * 0.55;
        grenade.velocity.z = (grenade.velocity.z - 2 * bdot * bz) * 0.55;
        break;
      }
    }
    if (grenade.mesh) grenade.mesh.position.copy(grenade.position);
    next.push(grenade);
  }
  state.grenades = next;
}

function explodeGrenade(grenade) {
  let pos = grenade.position.clone();
  if (state.api.spawnExplosion) state.api.spawnExplosion(pos);
  if (state.api.spawnHitEffect) state.api.spawnHitEffect(pos, grenade.sourceTeam || "p1", 16, 7);
  state.fx.hitstopTimer = Math.max(state.fx.hitstopTimer, 0.085);
  setTimeScale(0.62, 0.16);
  state.fx.fovPulse = Math.max(state.fx.fovPulse, 1.25);
  state.fx.shakeTime = Math.max(state.fx.shakeTime, 0.42);
  state.fx.shakeIntensity = Math.max(state.fx.shakeIntensity, 0.85);
  let sourceTeam = grenade.sourceTeam || null;
  let attacker = sourceTeam ? getEntityByTeam(sourceTeam) : null;
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity.isDead || entity.eliminated) continue;
    let dx = entity.position.x - pos.x;
    let dz = entity.position.z - pos.z;
    let dist = Math.hypot(dx, dz);
    if (dist > CONFIG.grenade.explosionRadius) continue;
    let falloff = 1 - dist / CONFIG.grenade.explosionRadius;
    if (!hasLineOfSight(pos, entity.position)) falloff *= 0.7;
    if (falloff <= 0) continue;
    let creditTeam = sourceTeam && entity.team !== sourceTeam ? sourceTeam : getFallbackOpponentTeam(entity.team);
    let creditedAttacker = sourceTeam && entity.team !== sourceTeam ? attacker : null;
    let dmg = CONFIG.grenade.maxDamage * falloff;
    if (dmg > 0.5) applyDamage(entity, dmg, creditTeam, creditedAttacker, pos, entity.position);
    let dir = new THREE.Vector3(dx, 0, dz);
    if (dir.lengthSq() > 1e-6) dir.normalize();
    entity.velocity.addScaledVector(dir, CONFIG.grenade.knockback * falloff * (0.65 + 0.6 * falloff));
    applyStun(entity, CONFIG.grenade.stun * falloff);
  }
  for (let j = 0; j < state.barrels.length; j++) {
    let barrel = state.barrels[j];
    if (!barrel.alive) continue;
    let distBarrel = barrel.position.distanceTo(pos);
    if (distBarrel > CONFIG.grenade.explosionRadius) continue;
    let falloffBarrel = 1 - distBarrel / CONFIG.grenade.explosionRadius;
    if (state.api.applyBarrelDamage) state.api.applyBarrelDamage(barrel, CONFIG.barrel.hp * 1.2 * falloffBarrel, sourceTeam);
  }
  for (let k = 0; k < state.cover.length; k++) {
    let cover = state.cover[k];
    if (cover.active === false || !cover.destructible) continue;
    let center = cover.mesh ? cover.mesh.position : null;
    if (!center) continue;
    let distCover = center.distanceTo(pos);
    if (distCover > CONFIG.grenade.explosionRadius) continue;
    let falloffCover = 1 - distCover / CONFIG.grenade.explosionRadius;
    applyCoverDamage(cover, CONFIG.grenade.maxDamage * 0.45 * falloffCover, sourceTeam);
  }
  if (grenade.mesh) disposeObject(grenade.mesh);
}

// ── Kick mechanic ────────────────────────────────────────────────────
function getNearbyKickable(entity) {
  for (let i = 0; i < state.barrels.length; i++) {
    let barrel = state.barrels[i];
    if (!barrel.alive || barrel.isRolling) continue;
    if (barrel.position.distanceTo(entity.position) < CONFIG.kick.range) {
      return { type: "barrel", object: barrel };
    }
  }
  for (let j = 0; j < state.cover.length; j++) {
    let cover = state.cover[j];
    if (cover.active === false || !cover.kickable || !cover.destructible || !cover.mesh || cover.mesh.visible === false) continue;
    if (distToAABB(entity.position, cover) < CONFIG.kick.range) {
      return { type: "cover", object: cover };
    }
  }
  return null;
}

function tryKick(entity) {
  if (!entity || entity.isDead || entity.stunTimer > 0 || entity.kickCooldown > 0 || entity.weapon.switchTimer > 0) return;
  let kickable = getNearbyKickable(entity);
  if (!kickable) return;
  let dir = getAimDirection(entity, entity.isAI && getPlayer() ? getPlayer().position : null);
  if (kickable.type === "barrel") kickBarrel(kickable.object, dir, entity.team);
  else kickCover(kickable.object, dir, entity.team);
  entity.kickCooldown = CONFIG.kick.cooldown;
  state.fx.fovPulse = Math.max(state.fx.fovPulse, 0.65);
}

function kickBarrel(barrel, direction, sourceTeam) {
  if (!barrel.alive) return;
  barrel.isRolling = true;
  barrel.velocity.copy(direction).multiplyScalar(CONFIG.kick.barrelRollSpeed);
  barrel.rollTimer = CONFIG.kick.barrelRollTime;
  barrel.lastDamagedByTeam = sourceTeam;
}

function kickCover(cover, direction, sourceTeam) {
  if (!cover || cover.active === false || !cover.destructible || cover.kickState) return;
  cover.kickState = {
    velocity: direction.clone().multiplyScalar(CONFIG.kick.coverSlideSpeed),
    timer: CONFIG.kick.coverSlideDuration,
    sourceTeam: sourceTeam
  };
  cover.flashTimer = 0.06;
}

// ── Clear helpers ────────────────────────────────────────────────────
function clearPickups() {
  for (let i = 0; i < state.pickups.length; i++) {
    disposeObject(state.pickups[i].mesh);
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
    disposeObject(state.fallingCrates[i].mesh);
  }
  state.fallingCrates = [];
}

// ── Behavior lifecycle ───────────────────────────────────────────────
this.init = function (_game) {
  try {
    game = _game;
    erth = this.erth;
    gameObject = this.gameObject;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("[tsWeapons] ts_state not found in store — GameManager must run first.");
      return;
    }

    // Register all weapon APIs on state.api
    state.api.createWeaponLoadout = createWeaponLoadout;
    state.api.getWeaponConfig = getWeaponConfig;
    state.api.getWeaponState = getWeaponState;
    state.api.canUseWeapon = canUseWeapon;

    state.api.requestWeaponSwitch = requestWeaponSwitch;
    state.api.updateWeaponSwitch = updateWeaponSwitch;
    state.api.syncWeaponVisual = syncWeaponVisual;

    state.api.startReload = startReload;
    state.api.updateReload = updateReload;

    state.api.attemptFire = attemptFire;
    state.api.checkNearMiss = checkNearMiss;

    state.api.applyDamage = applyDamage;
    state.api.handleEntityDeath = handleEntityDeath;
    state.api.handleDeathmatchDeath = handleDeathmatchDeath;
    state.api.applyKnockback = applyKnockback;
    state.api.applyStun = applyStun;
    state.api.updateStunVisual = updateStunVisual;

    state.api.applyCoverDamage = applyCoverDamage;
    state.api.destroyCover = destroyCover;
    state.api.maybeSpawnCoverPickup = maybeSpawnCoverPickup;
    state.api.rollWeaponDrop = rollWeaponDrop;

    state.api.spawnWeaponPickup = spawnWeaponPickup;
    state.api.updatePickups = updatePickups;
    state.api.collectPickup = collectPickup;
    state.api.clearPickups = clearPickups;

    state.api.spawnFallingCrate = spawnFallingCrate;
    state.api.updateFallingCrates = updateFallingCrates;
    state.api.updateSkyDrops = updateSkyDrops;
    state.api.clearFallingCrates = clearFallingCrates;

    state.api.tryThrowGrenade = tryThrowGrenade;
    state.api.updateGrenades = updateGrenades;
    state.api.clearGrenades = clearGrenades;

    state.api.tryKick = tryKick;
    state.api.getNearbyKickable = getNearbyKickable;

    // Collision math (shared with AI and other behaviors)
    state.api.resolveCircleAABB = resolveCircleAABB;
    state.api.resolveCircleCircle = resolveCircleCircle;
    state.api.circleIntersectsAABB = circleIntersectsAABB;
    state.api.segmentAABB = segmentAABB;
    state.api.segmentCircle = segmentCircle;
    state.api.distToAABB = distToAABB;
    state.api.distancePointToSegmentXZ = distancePointToSegmentXZ;
    if (!state.api.hasLineOfSight) state.api.hasLineOfSight = hasLineOfSight;
    state.api.findCoverHit = findCoverHit;
    state.api.findClosestPlayerHit = findClosestPlayerHit;
    state.api.findClosestMiss = findClosestMiss;
    state.api.findBarrelHit = findBarrelHit;

    console.log("[tsWeapons] Initialized — registered " + Object.keys(state.api).length + " API functions total.");
  } catch (err) {
    console.error("[tsWeapons] init error:", err);
  }
};

this.update = function (dt) {
  // No per-frame work — all update functions are called via state.api by the game manager
};

this.onEditorAdded = function () { };
this.onEditorDispose = function () { };

this.dispose = function () {
  state = null;
};
