let game;
let erth;
let state = null;

const BASE_ARENA = {
  width: 26,
  depth: 18,
  bounds: { minX: -13, maxX: 13, minZ: -9, maxZ: 9 }
};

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
    radius: 0.35
  },
  weaponSwitch: {
    duration: 0.08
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
  },
  grenade: {
    ammoStart: 2,
    cooldown: 2.4
  },
  kick: {
    range: 1.5,
    cooldown: 0.9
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

const SPAWN_POINTS = [
  new THREE.Vector3(-9, 0, 0),
  new THREE.Vector3(9, 0, 0),
  new THREE.Vector3(0, 0, -7),
  new THREE.Vector3(0, 0, 7)
];

function getPlayer() {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].isPlayer) return state.entities[i];
  }
  return null;
}

function getEnemy() {
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].team === "p2") return state.entities[i];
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

function getSpawnPoints(count) {
  return SPAWN_POINTS.slice(0, count).map(function(point) {
    return point.clone();
  });
}

function modePlayerCount() {
  return getModeConfig(state.activeGameMode).playerCount || 2;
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
    minX: BASE_ARENA.bounds.minX * scale,
    maxX: BASE_ARENA.bounds.maxX * scale,
    minZ: BASE_ARENA.bounds.minZ * scale,
    maxZ: BASE_ARENA.bounds.maxZ * scale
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

function rotateToward(current, target, maxDelta) {
  let diff = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI;
  if (Math.abs(diff) <= maxDelta) return target;
  return current + Math.sign(diff) * maxDelta;
}

function segmentAABB(p0, p1, box) {
  let tmin = 0;
  let tmax = 1;
  let dx = p1.x - p0.x;
  let dz = p1.z - p0.z;
  if (!updateSlab(p0.x, dx, box.minX, box.maxX)) return null;
  if (!updateSlab(p0.z, dz, box.minZ, box.maxZ)) return null;
  function updateSlab(p, d, min, max) {
    if (Math.abs(d) < 1e-6) return p >= min && p <= max;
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
  let sqrt = Math.sqrt(discriminant);
  let t1 = (-b - sqrt) / (2 * a);
  let t2 = (-b + sqrt) / (2 * a);
  if (t1 >= 0 && t1 <= 1) return t1;
  if (t2 >= 0 && t2 <= 1) return t2;
  return null;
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

function getAITarget(aiEntity) {
  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity === aiEntity || entity.isDead || entity.eliminated) continue;
    let dist = entity.position.distanceTo(aiEntity.position);
    if (dist < bestDist) {
      best = entity;
      bestDist = dist;
    }
  }
  return best;
}

function moveToCover(enemy, player, retreat) {
  let bestNode = null;
  let bestScore = Infinity;
  for (let i = 0; i < state.nodes.length; i++) {
    let node = state.nodes[i];
    let distance = node.distanceTo(player.position);
    let visible = hasLineOfSight(node, player.position);
    let score = Math.abs(distance - 10);
    if (retreat && visible) score += 6;
    if (!retreat && !visible) score += 4;
    if (distance < 5) score += 5;
    if (score < bestScore) {
      bestScore = score;
      bestNode = node;
    }
  }
  enemy.ai.targetNode = bestNode || enemy.position.clone();
  let dir = bestNode ? bestNode.clone().sub(enemy.position) : new THREE.Vector3();
  dir.y = 0;
  if (dir.lengthSq() > 0.1) dir.normalize();
  return dir;
}

function decideAI(enemy, player) {
  let toPlayer = player.position.clone().sub(enemy.position);
  let dist = Math.hypot(toPlayer.x, toPlayer.z);
  let hasLoS = hasLineOfSight(enemy.position, player.position);
  let preference = dist < 9 ? ["shotgun", "smg", "pistol"] : dist > 22 ? ["pistol", "smg", "shotgun"] : ["smg", "pistol", "shotgun"];
  let desiredWeapon = enemy.weapon.id;
  for (let i = 0; i < preference.length; i++) {
    if (canUseWeapon(enemy, preference[i])) {
      desiredWeapon = preference[i];
      break;
    }
  }
  if (desiredWeapon !== enemy.weapon.id && enemy.weapon.switchTimer <= 0) state.api.requestWeaponSwitch(enemy, desiredWeapon);
  if (enemy.kickCooldown <= 0 && dist < 2.2 && Math.random() < 0.06) state.api.tryKick(enemy);
  let activeWeapon = getWeaponConfig(enemy.weapon.id);
  enemy.ai.fireIntent = hasLoS && dist < activeWeapon.range;
  if (enemy.hp <= 35) {
    enemy.ai.desiredMove = moveToCover(enemy, player, true);
    if (hasLoS && enemy.dashCooldown <= 0) state.api.tryDash(enemy);
    return;
  }
  if (hasLoS && dist >= 8 && dist <= 14) {
    let strafe = new THREE.Vector3(-toPlayer.z, 0, toPlayer.x).normalize();
    enemy.ai.strafeDir *= Math.random() < 0.12 ? -1 : 1;
    enemy.ai.desiredMove = strafe.multiplyScalar(enemy.ai.strafeDir);
  } else {
    enemy.ai.desiredMove = moveToCover(enemy, player, false);
  }
  if (!hasLoS && dist < 6 && enemy.dashCooldown <= 0) state.api.tryDash(enemy);
}

function getAimDirection(entity, targetPos) {
  let dir = targetPos ? targetPos.clone().sub(entity.position) : new THREE.Vector3(0, 0, 1);
  dir.y = 0;
  if (dir.lengthSq() < 0.001) dir.z = 1;
  return dir.normalize();
}

function updateAI(entity, dt) {
  if (!entity || !entity.ai || entity.isDead || entity.eliminated) return;
  let player = getAITarget(entity);
  if (!player) return;
  state.api.updateWeaponSwitch(entity, dt);
  state.api.updateReload(entity, dt);
  if (entity.stunTimer > 0) {
    entity.stunTimer -= dt;
    let nextPos = entity.position.clone().addScaledVector(entity.velocity, dt);
    state.api.resolveCollisions(nextPos, CONFIG.player.radius);
    entity.position.copy(nextPos);
    entity.velocity.multiplyScalar(Math.max(0, 1 - dt * 2.2));
  }
  entity.ai.thinkTimer -= dt;
  if (entity.ai.thinkTimer <= 0) {
    let preset = getDifficultyPreset();
    entity.ai.thinkTimer = preset.aiThinkBase + (Math.random() - 0.5) * preset.aiThinkJitter;
    decideAI(entity, player);
  }
  if (entity.ai.burstCooldown > 0) entity.ai.burstCooldown -= dt;
  if (entity.stunTimer <= 0) {
    let desired = entity.ai.desiredMove || new THREE.Vector3();
    state.api.applyMovement(entity, desired, dt);
    state.api.updateAim(entity, player.position, dt);
    let weapon = getWeaponConfig(entity.weapon.id);
    let weaponState = getWeaponState(entity);
    if (weaponState.ammo <= 0 && weaponState.reloadTimer <= 0) state.api.startReload(entity);
    let canFire = entity.weapon.switchTimer <= 0 && weaponState.reloadTimer <= 0;
    if (entity.ai.fireIntent && canFire && entity.fireCooldown <= 0) {
      if (entity.weapon.id === "smg") {
        if (entity.ai.burstCooldown <= 0) {
          state.api.attemptFire(entity, getAimDirection(entity, player.position), true);
          entity.ai.burstCount += 1;
          if (entity.ai.burstCount >= 3 + Math.floor(Math.random() * 3)) {
            entity.ai.burstCooldown = 0.4 + Math.random() * 0.3;
            entity.ai.burstCount = 0;
          }
        }
      } else {
        state.api.attemptFire(entity, getAimDirection(entity, player.position), true);
      }
    }
  }
  tickEntityCooldowns(entity, dt);
}

function tickEntityCooldowns(entity, dt) {
  if (entity.fireCooldown > 0) entity.fireCooldown -= dt;
  if (entity.dashCooldown > 0) entity.dashCooldown -= dt;
  if (entity.kickCooldown > 0) entity.kickCooldown -= dt;
  if (entity.nearMissCooldown > 0) entity.nearMissCooldown -= dt;
  if (entity.grenadeCooldown > 0) entity.grenadeCooldown -= dt;
  if (entity.firedRecentlyTimer > 0) entity.firedRecentlyTimer -= dt;
}

function updateRespawns(dt) {
  if (state.activeGameMode !== "deathmatch" || state.matchEnded) return;
  for (let i = 0; i < state.entities.length; i++) {
    let entity = state.entities[i];
    if (entity.eliminated || !entity.isDead || !entity.respawnTimer || entity.respawnTimer <= 0) continue;
    entity.respawnTimer -= dt;
    if (entity.respawnTimer <= 0) state.api.resetEntity(entity, chooseRespawnPoint(entity));
  }
}

function chooseRespawnPoint(entity) {
  let points = getSpawnPoints(modePlayerCount());
  let best = points[0] || new THREE.Vector3();
  let bestScore = -Infinity;
  for (let i = 0; i < points.length; i++) {
    let point = points[i];
    let minDist = Infinity;
    for (let j = 0; j < state.entities.length; j++) {
      let other = state.entities[j];
      if (other === entity || other.eliminated || other.isDead) continue;
      let dist = point.distanceTo(other.position);
      if (dist < minDist) minDist = dist;
    }
    let score = minDist === Infinity ? 0 : minDist;
    if (score > bestScore) {
      bestScore = score;
      best = point;
    }
  }
  return best.clone();
}

function updateTimer(dt) {
  if (state.suddenDeath || state.matchEnded) return;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft > 0) return;
  if (state.activeGameMode === "deathmatch") {
    let contenders = [];
    for (let i = 0; i < state.entities.length; i++) {
      if (!state.entities[i].eliminated) contenders.push(state.entities[i]);
    }
    if (contenders.length <= 1) {
      state.api.endMatch(contenders[0] ? contenders[0].team : null);
      return;
    }
    let maxLives = -Infinity;
    for (let j = 0; j < contenders.length; j++) maxLives = Math.max(maxLives, contenders[j].lives || 0);
    let leaders = [];
    for (let k = 0; k < contenders.length; k++) {
      if ((contenders[k].lives || 0) === maxLives) leaders.push(contenders[k]);
    }
    if (leaders.length === 1) {
      state.api.endMatch(leaders[0].team);
    } else {
      state.suddenDeath = true;
      state.api.showBanner("SUDDEN DEATH", 1.2);
    }
  } else {
    let p1 = getPlayer();
    let p2 = getEnemy();
    if (p1 && p2 && p1.hp === p2.hp) {
      state.suddenDeath = true;
      state.api.showBanner("SUDDEN DEATH", 1.2);
    } else if (p1 && p2) {
      state.api.endRound(p1.hp > p2.hp ? "p1" : "p2", true);
    }
  }
}

this.init = function(_game) {
  try {
    game = _game;
    erth = this.erth;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("[tsAI] ts_state not found in store");
      return;
    }
    state.api.updateAI = updateAI;
    state.api.getAITarget = getAITarget;
    state.api.tickEntityCooldowns = tickEntityCooldowns;
    state.api.updateRespawns = updateRespawns;
    state.api.updateTimer = updateTimer;
    state.api.chooseRespawnPoint = chooseRespawnPoint;
    state.api.hasLineOfSight = hasLineOfSight;
  } catch (err) {
    console.error("[tsAI] init error:", err);
  }
};

this.update = function(deltaTime) {
};

this.dispose = function() {
};
