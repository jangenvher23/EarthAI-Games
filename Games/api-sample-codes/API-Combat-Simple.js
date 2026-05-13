// Simple API calls — no debug panel. Use this when you only need the combat/entity WS calls.
// Requires: Stem-Login, backend connection, sendWsMessage on game.player.userData or globalThis.

var gameRef;
var defaultGameId = "combat-test-1";
//change gameID from Stem-Login/Stem-WebSocketClient

function getSendWs() {
  if (gameRef && gameRef.player && gameRef.player.userData && gameRef.player.userData.sendWsMessage) return gameRef.player.userData.sendWsMessage;
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}

function getGameId() {
  return defaultGameId;
}

function send(action, data, callback) {
  var sendWs = getSendWs();
  if (!sendWs) {
    if (callback) callback({ success: false, message: "sendWsMessage not available" });
    return;
  }
  var payload = Object.assign({ gameId: getGameId() }, data || {});
  sendWs(action, payload, callback || function () {});
}

// -----------------------------------------------------------------------------
// Weapon definitions
// -----------------------------------------------------------------------------

function listWeaponDefinitions(callback) {
  send("api:combat:listWeaponDefinitions", {}, callback);
}

function getWeaponDefinition(weaponDefId, callback) {
  send("api:combat:getWeaponDefinition", { weaponDefId: weaponDefId || "ak_001" }, callback);
}

function createWeaponDefinition(payload, callback) {
  var p = Object.assign({
    weaponDefId: "ak_001",
    name: "AK-47",
    weaponType: "hitscan",
    baseDamage: 25,
    damageType: "physical",
    fireRate: 10,
    range: 100,
    ammoType: "rifle_ammo",
    magazineSize: 30,
    maxAmmo: 120,
    reloadTimeMs: 2000,
    spreadAngle: 0,
    burstCount: 1,
    projectileSpeed: 0,
    explosionRadius: 0,
  }, payload || {});
  if (p.weaponType === "melee") {
    p.ammoType = "none";
    p.magazineSize = 0;
    p.maxAmmo = 0;
    p.reloadTimeMs = 0;
    p.fireRate = 1;
    p.range = 2;
  } else if (p.weaponType === "projectile") {
    p.projectileSpeed = p.projectileSpeed || 50;
  }
  send("api:combat:createWeaponDefinition", p, callback);
}

// -----------------------------------------------------------------------------
// Loadout
// -----------------------------------------------------------------------------

function pickupWeapon(weaponDefId, slotIndex, callback) {
  send("api:combat:pickupWeapon", {
    weaponDefId: weaponDefId || "ak_001",
    slotIndex: slotIndex != null ? slotIndex : 0,
  }, callback);
}

function getLoadout(callback) {
  send("api:combat:getLoadout", {}, callback);
}

// -----------------------------------------------------------------------------
// Entity definition
// -----------------------------------------------------------------------------

function createEntityDefinition(payload, callback) {
  var p = Object.assign({
    entityDefId: "target_cube_100hp",
    type: "enemy",
    name: "Target Cube",
    baseStats: { hpMax: 100, atk: 0, def: 0, speed: 0 },
    version: 1,
  }, payload || {});
  send("api:entity:createDefinition", p, callback);
}

// -----------------------------------------------------------------------------
// Entity spawn / despawn / list
// -----------------------------------------------------------------------------

function spawnEntity(payload, callback) {
  var userId = (typeof globalThis !== "undefined" && globalThis.sessionUser && globalThis.sessionUser._id) ? globalThis.sessionUser._id : "";
  var p = Object.assign({
    entityDefId: "target_cube_100hp",
    zoneId: "combat_zone_1",
    ownerType: "player",
    ownerId: userId,
    position: { x: 0, y: 0, z: 0 },
  }, payload || {});
  send("api:entity:spawn", p, callback);
}

function despawnEntity(entityId, callback) {
  if (!entityId) {
    if (callback) callback({ success: false, message: "entityId required" });
    return;
  }
  send("api:entity:despawn", { entityId: entityId }, callback);
}

function listEntitiesInZone(zoneId, callback) {
  send("api:entity:getByZone", { zoneId: zoneId || "combat_zone_1" }, callback);
}

// -----------------------------------------------------------------------------
// Fire (apply damage)
// -----------------------------------------------------------------------------

function fire(weaponId, targetEntityId, callback) {
  if (!weaponId || !targetEntityId) {
    if (callback) callback({ success: false, message: "weaponId and targetEntityId required" });
    return;
  }
  send("api:combat:fire", {
    weaponId: weaponId,
    hitType: "hitscan",
    targetId: targetEntityId,
    targetType: "entity",
    attackerPosition: { x: 0, y: 0, z: 0 },
    hitPosition: { x: 0, y: 0, z: 0 },
  }, callback);
}

// -----------------------------------------------------------------------------
// Attach game ref and expose API on global
// -----------------------------------------------------------------------------

this.init = function (_game) {
  gameRef = _game;
  defaultGameId = "combat-test-1";
};

this.onAdded = function () {
  if (typeof globalThis !== "undefined") {
    globalThis.SimpleApiCalls = {
      send: send,
      listWeaponDefinitions: listWeaponDefinitions,
      getWeaponDefinition: getWeaponDefinition,
      createWeaponDefinition: createWeaponDefinition,
      pickupWeapon: pickupWeapon,
      getLoadout: getLoadout,
      createEntityDefinition: createEntityDefinition,
      spawnEntity: spawnEntity,
      despawnEntity: despawnEntity,
      listEntitiesInZone: listEntitiesInZone,
      fire: fire,
      setGameId: function (id) { defaultGameId = id || defaultGameId; },
    };
  }
};

this.onRemoved = function () {
  if (typeof globalThis !== "undefined" && globalThis.SimpleApiCalls) delete globalThis.SimpleApiCalls;
};
