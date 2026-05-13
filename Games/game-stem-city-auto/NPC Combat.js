const script = this;

const EVENTS = {
  ADD_WEAPON: 'weapon:pickup',
  EQUIP: 'weapon:equip',

  START_CHASE: 'npc:chase_target',
  FOOT_PATROL: 'brain_state:foot_patrol',
  COMBAT: 'brain_state:combat',

  HEALTH_CHANGED: 'health:changed',

  WEAPON_FIRED: 'weapon:fired',
}

const COMBAT_STATE = {
  NONE: 'NONE',
  CHASE: 'CHASE',
  ATTACK: 'ATTACK',
  RETREAT: 'RETREAT',
}

const registeredEvents = [];

let gameManager = null;
let currentState = null;

let attackCooldown = 0;
let hasAttacked = false;
let isReloading = false;

let combatStat = {
  id: 'unarmed',
  attackDamage: 1,
  attackSpeed: 1,
  attackRange: 3,
  magAmmo: -1,
  maxMagAmmo: -1,
  reserveAmmo: -1,
  maxReserveAmmo: -1,
  reloadTime: -1,
}

let currChaseDistance = 25;
let chaseDistance = {
  near: 25,
  mid: 50,
  far: 75
}

let combatAction = () => { };
// 0 - normal, will move on its own
// 1 - will chase if very close, attack once, won't attack again if the target didn't attack back
// 2 - will chase until very far, and attack until low health
// 3 - will chase until line out of sight after some time, but will chase last target detected. Doesn't retreat, 
let temper = 0;
let defaultTemper = 0; // NPC will start in this temper value once they go in combat

let combatantType = 'civilian';
let faction = 'none';

const weaponMap = new Map();

const myPosWorld = new THREE.Vector3();
const myQuatWorld = new THREE.Quaternion();
const otherPosWorld = new THREE.Vector3();

const retreatDistance = 25;
const awayDirection = new THREE.Vector3();
const retreatPosition = new THREE.Vector3();

const origin = new THREE.Vector3();
const rayDirection = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const _bodyBBox = new THREE.Box3();
const _bodyBBoxSize = new THREE.Vector3();

const navigationRaycaster = new THREE.Raycaster();
const navigationDirection = new THREE.Vector3();
const navigationDetour = [];

const weaponList = [];
let currentWeaponIndex = 0;
let onPlayerAddedListener = undefined;

// NOTE: will contain the player template that is set to visible = false in MP
// since, their script is the one we need to send events to when dealing damage
// Adjust this once that issue is fixed
let playerTemplate = undefined;

// *** Debugging ***
let arrow = undefined;
let sphere = undefined;
let nodeSphere = undefined;
const arrows = [];
// *****************

script.init = function (game) {
  gameManager = game;

  console.warn('[NPC Combat] initialized for', script.target?.name);

  chaseDistance = { ...script.attributes.chaseDistance };

  if (script.attributes.showDebugHelpers) {
    arrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 3, 0x00ff00, 0.6, 0.3);
    gameManager.sceneHelpers.add(arrow);

    for (let i = 0; i < 2; i++) {
      const a = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 10, '#fd6beaff', 0.6, 0.3);
      arrows.push(a);
      gameManager.sceneHelpers.add(a);
    }

    const geometry = new THREE.SphereGeometry(0.2, 32, 16);
    const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    sphere = new THREE.Mesh(geometry, material);
    gameManager.scene.add(sphere);

    const nodeMaterial = new THREE.MeshBasicMaterial({ color: '#ff00ff' });
    nodeSphere = new THREE.Mesh(geometry, nodeMaterial);
  }

  transitionToState(COMBAT_STATE.NONE);
  createNavigationMap();
};

script.onStart = function () {
  for (const obj of gameManager.scene.children) {
    if (obj.userData.variable !== "Player") continue;
    if (obj.visible) continue;
    playerTemplate = obj;
    break;
  }

  setupUnarmed();
  setupWeapons();

  setListeners();
  combatantType = script.attributes.combatantType;
  faction = (script.attributes.faction).toLowerCase();

  script.target.userData.combatInfo = {
    combatantType,
    faction,
    target: undefined,
  }
}

function onLoginSuccess() {
  if (!gameManager.multiplayerState || gameManager.multiplayerState.isHost()) return;
  const data = gameManager.multiplayerState.getBehaviorData(script.target, script.id, "host:updateState");
  if (!data) return;
  mainTarget = data.mainTargetUuid ? gameManager.scene.getObjectByProperty("uuid", data.mainTargetUuid) : undefined;
  currentState = data.state;
  temper = data.temper;

  transitionToState(currentState);
}

function onPlayerAdded() {
  // Host sends data to sync
  if (!gameManager.multiplayerState.isHost()) return;
  sendStateToMultiplayerClients();
}

script.onStateUpdated = function (key, value) {
  if (!gameManager.multiplayerState.isHost() && key === "host:updateState") {
    const data = JSON.parse(value);
    if (!data) return;
    mainTarget = data.mainTargetUuid ? gameManager.scene.getObjectByProperty("uuid", data.mainTargetUuid) : undefined;
    currentState = data.state;
    temper = data.temper;

    transitionToState(currentState);
  }
}

script.update = function (deltaTime) {
  combatAction(deltaTime);
  processAttackCooldown(deltaTime);
  processCooldown(deltaTime);

  if (!script.attributes.showDebugHelpers) return;
  drawArrowHelper(origin, rayDirection, isHit, len);
}

script.onEvent = function (msg, data) {
  if (msg === EVENTS.START_CHASE) {
    const _temper = defaultTemper > 1 ? defaultTemper : 1;
    script.chase(data.attacker, _temper);
    return;
  }

  if (msg === EVENTS.HEALTH_CHANGED) {
    const healthPercentage = data.current / data.max;
    if (healthPercentage <= 0.25) {
      script.retreat(mainTarget);
      return;
    }
  }

  if (msg === EVENTS.ADD_WEAPON) {
    addWeaponToList(data.weaponStat, data.equip ?? false);
    return;
  }

  if (msg === EVENTS.EQUIP) {
    changeWeapon(data.weaponId);
    return;
  }
};

script.chase = function (target, targetTemper) {
  if (!target) {
    console.warn('[NpcBrain] No target to chase');
  }

  const _target = target.userData.variable === "Player" && !target.visible
    ? gameManager.player
    : target;

  mainTarget = _target;

  if (temper < targetTemper) {
    temper = targetTemper;
  } else {
    increaseTemper();
  }

  currChaseDistance = getChaseDistance(temper);

  transitionToState(COMBAT_STATE.CHASE);
}

script.fightTarget = function (target) {
  if (!target) {
    console.warn('[NpcBrain] No target to attack');
  }

  const _target = target.userData.variable === "Player" && !target.visible
    ? gameManager.player
    : target;

  mainTarget = _target;
  transitionToState(COMBAT_STATE.ATTACK);
}

script.retreat = function (retreatFrom) {
  if (temper === 3) return;

  if (!retreatFrom) {
    console.warn('[NpcBrain] No target to retreat from');
  }

  const _retreatFrom = retreatFrom.userData.variable === "Player" && !retreatFrom.visible
    ? gameManager.player
    : retreatFrom;

  mainTarget = _retreatFrom;

  transitionToState(COMBAT_STATE.RETREAT);
  recalculateRetreatPosition();
}

function updateChase(deltaTime) {
  if (isCooldown) return;

  if (!mainTarget || !mainTarget.parent || temper === 0) {
    if (!mainTarget) console.warn('[NpcCombat] No target to chase');
    returnToPatrol();
    return;
  }

  script.target.getWorldPosition(myPosWorld);
  mainTarget.getWorldPosition(otherPosWorld);
  const dist = myPosWorld.distanceToSquared(otherPosWorld);

  if (dist < combatStat.attackRange * combatStat.attackRange) {
    transitionToState(COMBAT_STATE.ATTACK);
    return;
  } else if (dist > currChaseDistance * currChaseDistance && temper < 3) {
    returnToPatrol();
    return;
  }

  const hasTargetPos = checkTargetPosition();
  if (!hasTargetPos) return;

  goToTarget(targetPos);
}

let isHit = false;
let len = 3;
function updateAttack(deltaTime) {
  isHit = false;
  len = combatStat.attackRange;

  if (!mainTarget || !mainTarget.parent) {
    returnToPatrol();
    return;
  }

  script.target.getWorldPosition(myPosWorld);
  mainTarget.getWorldPosition(otherPosWorld);
  const dist = myPosWorld.distanceToSquared(otherPosWorld);

  if (dist >= combatStat.attackRange * combatStat.attackRange) {
    transitionToState(COMBAT_STATE.CHASE);
    return;
  }

  if (hasAttacked) return;

  script.target.updateMatrixWorld(true);
  script.target.getWorldQuaternion(myQuatWorld);
  rayDirection.set(0, 0, 1).applyQuaternion(myQuatWorld);
  rayDirection.y = 0;
  rayDirection.normalize();

  _bodyBBox.setFromObject(script.target);
  _bodyBBox.getCenter(origin);
  _bodyBBox.getSize(_bodyBBoxSize);

  raycaster.set(origin, rayDirection);
  raycaster.far = combatStat.attackRange;

  const raycastTargets = gameManager.scene.children.filter(
    child => !child.isCamera && !(child.type && (child.type.includes('Camera') || child.type.includes('Sprite')))
  );
  const intersects = raycaster.intersectObjects(raycastTargets, true);

  let hit = undefined;
  let hitObject = undefined;
  for (const intersect of intersects) {
    const hitStemObject = findStemObjectFromHit(intersect.object);
    if (hitStemObject.uuid === script.target.uuid) continue;
    hit = intersect;
    hitObject = hitStemObject;
    break;
  }

  if (!hit || !hitObject) {
    commandMoveToPoint('run', otherPosWorld);
    return;
  }

  isHit = hit.distance <= combatStat.attackRange;
  len = isHit ? hit.distance : combatStat.attackRange;

  if (!hitObject.userData.combatInfo?.combatantType && hitObject.userData.variable !== "Player") {
    commandMoveToPoint('run', otherPosWorld);
    return;
  }

  // Since the player template's script is the one running (the one used to clone players in MP)
  // If the hit player is this player,
  // We will redirect the event "health:damage" to the player template instead of the actual player body
  if (hitObject.uuid === gameManager.player.uuid) {
    hitObject = playerTemplate;
  }

  stopMovement();
  // green = clear path, red = obstacle detected
  gameManager.behaviorManager.sendEventToObjectBehaviors(
    hitObject,
    // 'object:hit',
    'health:damage',
    {
      damage: combatStat.attackDamage,
      knockbackForce: 1,
      point: hit.point,
      normal: hit.normal,
      attacker: script.target
    }
  );

  EventBus.instance.send(EVENTS.WEAPON_FIRED, { attacker: script.target, weapon: combatStat.id });

  if (combatStat.magAmmo > 0) combatStat.magAmmo--;
  if (combatStat.magAmmo === 0 && combatStat.reserveAmmo === 0) {
    //switch weapon
    currentWeaponIndex = THREE.MathUtils.clamp(currentWeaponIndex - 1, 0, weaponList.length - 1);
    changeWeapon(weaponList[currentWeaponIndex]);
  } else if (combatStat.magAmmo === 0) {
    if (combatStat.reserveAmmo >= combatStat.maxMagAmmo) {
      combatStat.reserveAmmo -= combatStat.maxMagAmmo;
      combatStat.magAmmo = combatStat.maxMagAmmo;
    } else {
      combatStat.magAmmo = combatStat.reserveAmmo;
      combatStat.reserveAmmo = 0;
    }
    isReloading = true;
  }

  hasAttacked = true;
}

const forward = new THREE.Vector3();

const refreshFrameThreshold = 15;
let refreshFrameElapsed = 0;
function updateRetreat(deltaTime) {
  if (isCooldown) return;

  refreshFrameElapsed++;
  if (refreshFrameElapsed < refreshFrameThreshold) return;
  refreshFrameElapsed = 0;

  script.target.getWorldPosition(myPosWorld);
  script.target.getWorldDirection(forward);
  mainTarget.getWorldPosition(otherPosWorld);
  awayDirection.setScalar(0);
  awayDirection.subVectors(otherPosWorld, myPosWorld);

  const dot = forward.dot(awayDirection);
  const dist = myPosWorld.distanceToSquared(otherPosWorld);

  if (dot > 0 && dist < chaseDistance.mid * chaseDistance.mid) {
    recalculateRetreatPosition(deltaTime);
    return;
  }

  if (dist > chaseDistance.far * chaseDistance.far) {
    returnToPatrol();
    return;
  }

  const distFromRetreatPosition = myPosWorld.distanceToSquared(retreatPosition);
  if (distFromRetreatPosition < chaseDistance.near) {
    recalculateRetreatPosition(deltaTime);
    return;
  }
}

function setupUnarmed() {
  const unarmedInfo = {
    ...script.attributes.meleeCombatStat,
    magAmmo: -1,
    maxMagAmmo: -1,
    reserveAmmo: -1,
    maxReserveAmmo: -1,
    reloadTime: -1,
  };
  Object.defineProperty(unarmedInfo, 'magAmmo', { writable: false });
  Object.defineProperty(unarmedInfo, 'maxMagAmmo', { writable: false });
  Object.defineProperty(unarmedInfo, 'reserveAmmo', { writable: false });
  Object.defineProperty(unarmedInfo, 'maxReserveAmmo', { writable: false });
  Object.defineProperty(unarmedInfo, 'reloadTime', { writable: false });
  weaponMap.set('unarmed', unarmedInfo);
  changeWeapon('unarmed');
  weaponList.push('unarmed');
  currentWeaponIndex = 0;
}

function setupWeapons() {
  const defaultWeapons = script.attributes.defaultWeapons;
  if (defaultWeapons && defaultWeapons.length > 0) {
    for (const weapon of script.attributes.defaultWeapons) {
      const weaponStat = { ...weapon, maxMagAmmo: weapon.magAmmo, maxReserveAmmo: weapon.reserveAmmo };
      addWeaponToList(weaponStat, weaponStat.isDefault);
    }
  }
}

function addWeaponToList(weaponStat, equip = false) {
  // --- Weapon Stat ---
  // id: 'weaponName',
  // attackDamage: 1,
  // attackSpeed: 1,
  // attackRange: 3,
  // magAmmo: -1,
  // maxMagAmmo: -1,
  // reserveAmmo: -1,
  // maxReserveAmmo: -1,
  // reloadTime: -1,
  // -------------------

  Object.defineProperty(weaponStat, 'maxMagAmmo', { writable: false });
  Object.defineProperty(weaponStat, 'maxReserveAmmo', { writable: false });
  weaponMap.set(weaponStat.id, weaponStat);

  weaponList.push(weaponStat.id);
  if (equip) {
    changeWeapon(weaponStat.id);
    currentWeaponIndex = weaponList.length - 1;
  }
}

function transitionToState(newState) {
  if (currentState === newState) return;
  const prevState = currentState;
  currentState = newState;

  console.warn('[NpcCombat] state transition:', prevState, '->', newState);
  navigationDetour.length = 0;

  switch (newState) {
    case COMBAT_STATE.CHASE:
      combatAction = updateChase;
      break;
    case COMBAT_STATE.ATTACK:
      combatAction = updateAttack;
      break;
    case COMBAT_STATE.RETREAT:
      combatAction = updateRetreat;
      break;
    default:
      combatAction = () => { };
      mainTarget = null;
      temper = 0;
      break;
  }

  sendStateToMultiplayerClients();
}

function sendStateToMultiplayerClients() {
  if (!gameManager.multiplayerState || !gameManager.multiplayerState.isHost()) return;

  const data = {
    playerUuid: gameManager.player.uuid,
    mainTargetUuid: mainTarget ? mainTarget.uuid : undefined,
    state: currentState,
    temper: temper,
  }

  gameManager.multiplayerState.setBehaviorData(script.target, script.id, "host:updateState", JSON.stringify(data));
}

function navigateTarget(deltaTime) {
  script.target.getWorldQuaternion(myQuatWorld);
  origin.copy(myPosWorld);
  origin.y = 1;

  rayDirection
    .copy(otherPosWorld)
    .sub(origin);

  rayDirection.y = 0;
  rayDirection.normalize();

  raycaster.set(origin, rayDirection);
  raycaster.far = 3;

  const raycastTargets = gameManager.scene.children.filter(
    child => !child.isCamera && !(child.type && (child.type.includes('Camera') || child.type.includes('Sprite')))
  );
  const intersects = raycaster.intersectObjects(raycastTargets, true);
  const hit = getIntersect(intersects);

  tryDetour(deltaTime, hit);
}

let detourCooldown = 0;
const normal = new THREE.Vector3();
const tangent = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);
function tryDetour(deltaTime, hit) {
  if (!hit || findStemObjectFromHit(hit.object).uuid === mainTarget.uuid) {
    navigationDetour.length = 0;
    return;
  }

  if (navigationDetour.length > 0 && detourCooldown > 0) {
    detourCooldown -= deltaTime;
    return;
  }

  normal
    .copy(hit.face.normal)
    .transformDirection(hit.object.matrixWorld)
    .normalize();

  tangent
    .setScalar(0)
    .crossVectors(normal, up)
    .normalize();

  const tryNegate = detourCooldown < 0;
  if (tangent.dot(rayDirection) < 0 || tryNegate) {
    tangent.negate();
  }

  const _targetPos = new THREE.Vector3();
  _targetPos.copy(myPosWorld).addScaledVector(tangent, THREE.MathUtils.randInt(15, 30));
  _targetPos.y = 1;

  navigationDetour.unshift(_targetPos);
}

function getIntersect(intersects) {
  if (intersects.length <= 0) return { hit: undefined, hitObject: undefined };
  let hit = undefined;
  let hitObject = undefined;

  for (const _hit of intersects) {
    const _tempHitObject = findStemObjectFromHit(_hit.object);
    if (_tempHitObject.uuid !== script.target.uuid) {
      hit = _hit;
      hitObject = _tempHitObject;
      break;
    } else {
      hit = undefined;
    }
  }

  return { hit, hitObject };
}

function goToTarget(defaultTargetPosition) {
  commandMoveToPoint('run', defaultTargetPosition);
}

function changeWeapon(weaponId) {
  const prevWeapon = combatStat.id;
  combatStat = { ...weaponMap.get(weaponId) };

  console.warn(`[NpcCombat] Changing weapon from ${prevWeapon} to ${combatStat.name}`);
}

function recalculateRetreatPosition(deltaTime,) {
  console.warn('[NpcCombat] Recalculate Retreat Position');
  awayDirection.setScalar(0);
  retreatPosition.setScalar(0);

  awayDirection.subVectors(myPosWorld, otherPosWorld).normalize();
  retreatPosition.copy(myPosWorld).addScaledVector(awayDirection, retreatDistance);

  goToTarget(retreatPosition);
  //sphere.position.copy(retreatPosition);
}

function processAttackCooldown(deltaTime) {
  if (!hasAttacked && !isReloading) return;

  attackCooldown += deltaTime;

  if (isReloading) {
    if (attackCooldown >= combatStat.reloadTime) {
      attackCooldown = 0;
      hasAttacked = false;
      isReloading = false;
    }
    return;
  }

  // if hasAttacked only
  if (attackCooldown >= 1 / combatStat.attackSpeed) {
    attackCooldown = 0;
    hasAttacked = false;
    isReloading = false;
  }
}

function drawArrowHelper(_origin, _direction, _isHit, _length) {
  script.target.getWorldQuaternion(myQuatWorld);
  rayDirection.set(0, 0, 1).applyQuaternion(myQuatWorld);
  rayDirection.y = 0;
  rayDirection.normalize();

  _bodyBBox.setFromObject(script.target);
  _bodyBBox.getCenter(origin);

  arrow.setColor(_isHit && mainTarget ? '#ff2424' : '#d0ff00');
  arrow.setLength(_length, Math.min(0.6, _length * 0.1), Math.min(0.3, _length * 0.06));
  arrow.position.copy(origin);
  arrow.setDirection(rayDirection);
}

function stopMovement() {
  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    'npc:idle',
    null,
  );
}

function returnToPatrol() {
  console.warn('[NpcCombat] Transitioning to Patrol Mode...');
  transitionToState(COMBAT_STATE.NONE);
  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    EVENTS.FOOT_PATROL,
  );
}

function commandMoveToPoint(state, position) {
  if (!position) return;
  let moveEvent = '';

  if (state === 'walk') {
    moveEvent = 'npc:walk_to_point';
  }
  else if (state === 'run') {
    moveEvent = 'npc:run_to_point';
  }

  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    moveEvent,
    { position },
  );
}

function getChaseDistance(_temper) {
  switch (_temper) {
    case 1:
      return chaseDistance.near;
    case 2:
      return chaseDistance.mid;
    case 3:
      return chaseDistance.far;
    case 0:
    default:
      return 0;
  }
}

function findStemObjectFromHit(child) {
  let result = null;

  if (!child) {
    return result;
  }

  // Traverse up the hierarchy to find the stem object that has isStemObject = true in userData
  let current = child;
  while (current) {
    if (current.userData && current.userData.isStemObject) {
      result = current;
      break;
    }
    current = current.parent;
  }

  return result;
}

function onFightStartedNearby(event, data) {
  // data:
  // attacker
  // weapon
  if (data.attacker.uuid === script.target.uuid) return;

  const weapon = data.weapon;
  if (!weapon || weapon === 'unarmed') return;

  switch (combatantType) {
    case 'guard':
      guardOnFightStarted(data);
      break;
    case 'hostile':
      hostileOnFightStarted(data);
      break;
    case 'civilian':
    default:
      civilianOnFightStarted(data);
      break;
  }
}

function civilianOnFightStarted(data) {
  if (currentState !== 'NONE') return;

  const attacker = data.attacker;

  script.target.getWorldPosition(myPosWorld);
  const dist = myPosWorld.distanceToSquared(attacker.position);
  if (dist > chaseDistance.mid * chaseDistance.mid) return;

  script.retreat(attacker);
}

function guardOnFightStarted(data) {
  if (temper >= 3 && currentState !== 'NONE') return; // Keep chasing the same target

  const attacker = data.attacker;
  if (!attacker.userData.combatInfo || (faction !== "none" && attacker.userData.combatInfo.faction === faction)) return;

  script.target.getWorldPosition(myPosWorld);
  const dist = myPosWorld.distanceToSquared(attacker.position);
  if (dist > chaseDistance.mid * chaseDistance.mid) return;

  const _temper = defaultTemper > 1 ? defaultTemper : 1;
  script.chase(attacker, _temper);

  // Switch brain state to Combat
  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    EVENTS.COMBAT,
    {},
  );
}

function hostileOnFightStarted(data) {
  if (currentState !== 'NONE') return;

  // Attack anyone in sight if fight is nearby
  myPosWorld.setScalar(0);
  script.target.getWorldPosition(myPosWorld);
  const dist = myPosWorld.distanceToSquared(data.attacker.position);
  if (dist > chaseDistance.mid * chaseDistance.mid) return;

  const npcs = gameManager.scene.getObjectByName("NPCs");
  const targets = [...npcs.children, ...gameManager.scene.children].filter(u => ((u.userData.combatInfo || u.userData.variable === "Player") && u.uuid !== script.target.uuid));
  const chaseDistance2 = chaseDistance.mid * chaseDistance.mid;

  let nearestTarget = undefined;
  let nearestTargetDistance = Number.MAX_SAFE_INTEGER;
  for (const obj of targets) {
    if (!obj.userData.combatInfo || (faction !== "none" && obj.userData.combatInfo.faction === faction)) continue;
    obj.getWorldPosition(otherPosWorld);
    const dist2 = myPosWorld.distanceToSquared(otherPosWorld);
    if (dist2 < nearestTargetDistance && dist2 < chaseDistance2) {
      nearestTarget = obj;
      nearestTargetDistance = dist2;
    }
  }

  const _temper = defaultTemper > 1 ? defaultTemper : 1;
  script.chase(nearestTarget, _temper);

  // Switch brain state to Combat
  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    EVENTS.COMBAT,
    {},
  );
}

const temperIncreaseChance = [0.4, 0.25, 0.15];
const temperDecreaseChance = [0.6, 0.35, 0.25];
function increaseTemper() {
  if (temper >= 3) return;

  const changeIndex = THREE.MathUtils.clamp(temper - 1, 0, 3);
  const chance = temperIncreaseChance[changeIndex];
  const rand = THREE.MathUtils.randFloat(0, 1);

  if (rand > chance) return;
  temper = THREE.MathUtils.clamp(temper + 1, 0, 3);

  console.warn(`[NpcCombat] ${script.target.name} changed temper from ${temper - 1} --> ${temper}`);
}

function decreaseTemper() {
  if (temper <= 0) return;

  const changeIndex = THREE.MathUtils.clamp(temper - 1, 0, 3);
  const chance = temperDecreaseChance[changeIndex];
  const rand = THREE.MathUtils.randFloat(0, 1);

  if (rand > chance) return;
  temper = THREE.MathUtils.clamp(temper - 1, 0, 3);

  console.warn(`[NpcCombat] ${script.target.name} changed temper from ${temper + 1} --> ${temper}`);
}

function setListeners() {
  onPlayerAddedListener = gameManager.multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
  registeredEvents.push(EventBus.instance.subscribe("game.loginSuccess", onLoginSuccess));
  registeredEvents.push(EventBus.instance.subscribe(EVENTS.WEAPON_FIRED, onFightStartedNearby));
}

function removeListeners() {
  for (const event of registeredEvents) {
    EventBus.instance.unsubscribe(event);
  }
}

script.dispose = function () {
  removeListeners();
}

script.onStop = function () {
  removeListeners();
}

//#region PATH FINDING
let navigationMap = undefined;
let mainTarget = undefined;

let paths = [];
let currentPathIndex = 0;

const targetPos = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

let hasPath = false;
let forcedDirection = "none";
let navigationDistance = 10;
let prevHitUuid = '';

let currentNodeTargetId = '';

let isCooldown = false;
let rescanCooldown = 0;
const RESCANTIMER = 2;

function createNavigationMap() {
  const key = "navigationMap";
  if (script.erth.store.has()) {
    navigationMap = script.erth.store.get(key);
  } else {
    const _nMap = new Map();
    script.erth.store.set(key, _nMap);
    navigationMap = script.erth.store.get(key);
  }
}

function processCooldown(deltaTime) {
  if (!isCooldown) return;

  rescanCooldown -= deltaTime;
  if (rescanCooldown <= 0) {
    rescanCooldown = 0;
    isCooldown = false;

    navigationDistance = 10;
    forcedDirection = "none";
    currentNodeTargetId = '';

    script.target.getWorldPosition(myPosWorld);
    hasPath = calculatePath(myPosWorld, otherPosWorld);
  }
}

function checkTargetPosition() {
  script.target.getWorldPosition(myPosWorld);

  if (hasReachedMainTarget()) {
    enableCooldown();
    return false;
  }

  if (hasReachedNodeTarget()) {
    if (hasPath) {
      console.warn("[NPC Combat] Has Path, using existing nodes");
      const nextNodeTarget = getNextNode();

      if (!nextNodeTarget) {
        hasPath = calculatePath(myPosWorld, otherPosWorld);
        return false;
      }

      targetPos.copy(nextNodeTarget);
    } else {
      console.warn("[NPC Combat] Has No Path, using Raycast to navigate target");
      const hits = getRaycastHit(myPosWorld, otherPosWorld, 5, arrow);
      const { hit, hitObject } = getIntersect(hits);
      if (hit && mainTarget && hitObject.uuid === mainTarget.uuid) {
        enableCooldown();
        return false;
      }

      targetPos.copy(getMovePositionFromHit(hit));
    }
  }

  if (!targetPos.x || !targetPos.y || !targetPos.z) {
    console.error("[NPC Combat] Target Pos is undefined");
    enableCooldown();
    return false;
  }

  return true;
}

function enableCooldown() {
  rescanCooldown = RESCANTIMER;
  isCooldown = true;

  const moveVelocity = forwardDir.multiplyScalar(0);
  gameManager.physics.setLinearVelocity(script.target.uuid, moveVelocity);
}

function hasReachedMainTarget() {
  const distSq = myPosWorld.distanceToSquared(otherPosWorld);
  if (distSq < 5 * 5) return true;
  return false;
}

function hasReachedNodeTarget() {
  if (currentNodeTargetId === '') return true;

  // if (paths.length <= 0) {
  //   const nodeSet = navigationMap.get(currentNodeTargetId);
  //   const node = nodeSet.values().next().value;
  //   scratchVector3.copy(node.position);
  // } else {
  //   scratchVector3.copy(paths[currentPathIndex]);
  // }

  scratchVector3.copy(targetPos);

  const distSq = myPosWorld.distanceToSquared(scratchVector3);
  if (distSq < 2.5 * 2.5) return true;
  return false;
}

function calculatePath(startPos, toTarget) {
  const startNode = createNode(startPos);
  const goalNode = createNode(toTarget);
  paths = aStar(startNode, goalNode);
  currentPathIndex = -1;

  if (paths.length > 0) {
    console.warn("[NPC Combat] Paths:", paths, "Goal Node is at:", goalNode.position);
  }

  return paths.length > 0;
}

function isPathClear() {
  let clearPath = false;
  // check if path is clear via raycast
  return clearPath;
}

function getNextNode() {
  currentPathIndex++;

  const nextNode = paths[currentPathIndex];

  if (!nextNode) {
    currentNodeTargetId = '';
    return undefined;
  }

  currentNodeTargetId = nextNode.key;
  console.warn("[NPC Combat] Next node:", nextNode);
  return nextNode.position;
}

function getMovePositionFromHit(hit) {
  if (!!hit) {
    const _tangent = getTangents(hit);
    const closestNode = processTangents(hit, _tangent);
    currentNodeTargetId = closestNode.id;

    if (!closestNode.position) {
      const nodeSet = navigationMap.get(currentNodeTargetId);
      closestNode.position = nodeSet.values().next().value;
    }

    return closestNode.position;
  } else {
    currentNodeTargetId = '';
    return otherPosWorld;
  }
}

function getRaycastHit(ownerWorldPos, targetWorldPos, length, arrowHelper) {
  origin.copy(ownerWorldPos);
  origin.y = 1;

  rayDirection
    .copy(targetWorldPos)
    .sub(origin)
    .normalize();

  raycaster.set(origin, rayDirection);
  raycaster.far = length;

  if (script.attributes.showDebugHelpers) {
    arrowHelper.position.copy(origin);
    arrowHelper.setDirection(rayDirection);
    arrowHelper.setLength(length);
  }

  const raycastTargets = gameManager.scene.children.filter(
    child => !child.isCamera && !(child.type && (child.type.includes('Camera') || child.type.includes('Sprite')))
      && child.uuid !== mainTarget.uuid && child.uuid !== script.target.uuid
  );
  const intersects = raycaster.intersectObjects(raycastTargets, true);
  return intersects;
}

function onIntersect(owner, intersects) {
  if (intersects.length <= 0) return undefined;
  let hit = intersects[0];
  if (intersects[0].object.uuid === owner.uuid) {
    hit = intersects[1];
  }

  return hit;
}

function getTangents(hit) {
  try {
    normal
      .copy(hit.face.normal)
      .transformDirection(hit.object.matrixWorld)
      .normalize();

    const _tangent = new THREE.Vector3()
      .crossVectors(normal, UP)
      .normalize();

    // if (negate) {
    //   tangent.negate();
    // }

    return _tangent;
  } catch (e) {
    console.error("[NPC Combat] Get Tangents Error:", e);
  }
}

function processTangents(hit, tangent) {
  const { nDistance, fDirection } = processCurrentHit(hit.object.uuid, prevHitUuid, navigationDistance, forcedDirection);
  navigationDistance = nDistance;
  forcedDirection = fDirection;
  prevHitUuid = hit.object.uuid;

  const distanceArray = getDirectionArray(forcedDirection, navigationDistance);
  const nodeResults = [];
  const closestNode = { id: '', distance: Number.MAX_SAFE_INTEGER, position: undefined };

  let possibleForcedDirection = "";
  for (let i = 0; i < distanceArray.length; i++) {
    const dist = distanceArray[i];

    targetPos.copy(myPosWorld).addScaledVector(tangent, dist);
    const tHit = getRaycastHit(myPosWorld, targetPos, navigationDistance, arrows[i]);
    targetPos.copy(getNodePointFromHit(tHit, targetPos));

    const _node = createNode(targetPos);

    const distData = checkDistanceResult(i, closestNode, _node.key, targetPos);
    closestNode.id = distData.closestId;
    closestNode.distance = distData.closestDistance;
    closestNode.position = distData.closestPosition ?? closestNode.position;
    possibleForcedDirection = distData.closestDirection;
    nodeResults.push({ distance: distData.distanceResult, nodeId: _node.key });
  }

  if (forcedDirection === "none") {
    // IF the other results distance is greater than 20,
    // Then force direction to the closest distance's direction
    const otherDistance = possibleForcedDirection === "left" ? nodeResults[1].distance : nodeResults[0].distance;
    if (otherDistance > 20 * 20) {
      console.warn(`[NPC Combat] Changed Forced Direction from ${forcedDirection} --> ${possibleForcedDirection}. Other node distance from target was: ${otherDistance}`);
      forcedDirection = possibleForcedDirection;
    }
  }


  return closestNode;
}

const scratchVector3 = new THREE.Vector3();
function processCurrentHit(hitUuid, compareHitUuid, navDist, forceDir) {
  let nDistance = navDist;
  let fDirection = forceDir;
  if (hitUuid === compareHitUuid) {
    nDistance += 3.5;
  } else {
    nDistance = 10;
    fDirection = "none";
  }

  return { nDistance, fDirection };
}

function getDirectionArray(forcedDirection, distance) {
  switch (forcedDirection) {
    default:
    case "none":
      return [distance, -distance]
    case "left":
      return [distance];
    case "right":
      return [-distance];
  }
}

function getNodePointFromHit(hits, maxPos) {
  scratchVector3.copy(maxPos);

  if (hits.length <= 0) return scratchVector3;
  const { hit, hitObject } = getIntersect(hits);
  if (!hit) return scratchVector3;

  scratchVector3.lerpVectors(hit.point, myPosWorld, 0.2);
  scratchVector3.y = 1;

  return scratchVector3;
}

function createNode(nodePosition) {
  const existing = getClosestNode(nodePosition);

  if (existing && existing.position.distanceToSquared(nodePosition) < 4 * 4) {
    return existing;
  }

  const node = new Node(nodePosition);

  if (script.attributes.showDebugHelpers) {
    const clonedSphere = nodeSphere.clone();
    gameManager.scene.add(clonedSphere);
    clonedSphere.position.set(nodePosition.x, 0, nodePosition.z);
  }

  connectNode(node);
  return node;
}

const MAX_CONNECT_DISTANCE = 25;
function connectNode(newNode) {
  const nearby = queryNeighbors(newNode.position, MAX_CONNECT_DISTANCE);

  for (const node of nearby) {
    const distSq = node.position.distanceToSquared(newNode.position);

    if (distSq < MAX_CONNECT_DISTANCE * MAX_CONNECT_DISTANCE) {
      tryConnect(node, newNode);
    }
  }
}

function tryConnect(nodeA, nodeB) {
  const dir = nodeB.position.clone().sub(nodeA.position);
  const dist = dir.length();
  dir.normalize();

  raycaster.set(nodeA.position, dir);
  raycaster.far = dist;

  const raycastTargets = gameManager.scene.children.filter(
    child => !child.isCamera && !(child.type && (child.type.includes('Camera') || child.type.includes('Sprite')))
      && child.uuid !== mainTarget.uuid && child.uuid !== script.target.uuid
  );

  const hits = raycaster.intersectObjects(raycastTargets, true);

  if (hits.length === 0) {
    nodeA.neighbors.add(nodeB);
    nodeB.neighbors.add(nodeA);
  }
}

function getNodeId(nodePosition) {
  const aX = Math.round(nodePosition.x);
  const aZ = Math.round(nodePosition.z);

  const nX = aX % 2 === 0 ? aX : aX - 1;
  const nZ = aZ % 2 === 0 ? aZ : aZ - 1;

  return `${nX},${nZ}`;
}

function checkDistanceResult(index, closestNode, nodeId, nodePosition) {
  const distanceResult = nodePosition.distanceToSquared(otherPosWorld);
  let possibleClosestDistance = closestNode.distance;
  let possibleForcedDirection = "none";
  let possibleClosestNodeId = closestNode.id;
  let possibleClosestPosition = undefined;

  if (distanceResult < closestNode.distance) {
    possibleClosestDistance = distanceResult;
    possibleForcedDirection = index === 0 ? "left" : "right";
    possibleClosestNodeId = nodeId;
    possibleClosestPosition = nodePosition;
  }

  return {
    closestDistance: possibleClosestDistance,
    closestDirection: possibleForcedDirection,
    closestPosition: possibleClosestPosition,
    closestId: possibleClosestNodeId,
    distanceResult,
  }
}

const moveDir = new THREE.Vector3();
const moveQuat = new THREE.Quaternion();
const forwardDir = new THREE.Vector3();
function applyPhysicsMovement(speed, deltaTime) {
  const targetRotation = Math.atan2(moveDir.x, moveDir.z);
  moveQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), targetRotation);

  gameManager.physics.setRotation(script.target.uuid, moveQuat);

  forwardDir.set(0, 0, 1).applyQuaternion(moveQuat).normalize();
  const moveVelocity = forwardDir.multiplyScalar(speed);

  gameManager.physics.setLinearVelocity(script.target.uuid, moveVelocity);
}

//#region NODES
class Node {
  constructor(position) {
    this.position = position.clone();
    this.neighbors = new Set(); // connected nodes
    this.key = insert(position, this);
  }
}

//#endregion

//#region SPATIAL HASH
const cellSize = 5; // How big the cell will be. 1 = 1 unit in Stem Studio

/**
 * Find the cell coordinates of the given position
 * @param {THREE.Vector3} pos - Position of an object 
 * @returns - x,z coordinates
 */
function getCellsCoords(pos) {
  return [
    Math.floor(pos.x / cellSize),
    Math.floor(pos.z / cellSize),
  ];
}

/**
 * Generate Key for the cell Map
 * @param {number} x - Cell X
 * @param {number} z - Cell Z
 * @returns {number} - Generated Key
 */
function hash(x, z) {
  //return `${x},${z}`;
  return ((x & 0xFFFF) << 16) | (z & 0xFFFF);
}

function getKey(pos) {
  const [cx, cz] = getCellsCoords(pos);
  const key = hash(cx, cz);

  return key;
}

/**
 * Add an object to a cell
 * @param {THREE.Vector3} pos - Position of the object
 */
function insert(pos, toStore = undefined) {
  const key = getKey(pos);

  /**
   * If key doesn't exist yet - 
   * Add a new Map using the Hash Key as the key,
   * And, a new Set as the value
   */
  if (!navigationMap.has(key)) {
    navigationMap.set(key, new Set());
  }

  toStore ??= pos;
  navigationMap.get(key).add(toStore);
  return key;
}

/**
 * Remove an object from a cell
 * @param {THREE.Vector3} pos - Position of the object
 */
function detach(pos, toDelete = null) {
  const key = getKey(pos);

  if (!navigationMap.has(key)) return;

  toDelete ??= pos;
  const assignedCell = navigationMap.get(key);
  assignedCell.delete(toDelete);

  if (assignedCell.size === 0) {
    navigationMap.delete(key);
  }
}

/**
 * Search for close objects based on the position of the trigger and the radius
 * @param {THREE.Vector3} pos - origin / where the trigger is located
 * @param {number} radius  - how big we are searching / looking
 * @returns {THREE.Object3D[]} - Contents (Object3D) of the cells nearby 
 */
function queryNeighbors(pos, radius) {
  const [cx, cz] = getCellsCoords(pos);
  const nearby = new Set();

  const adjustedRadius = Math.ceil(radius / cellSize);
  let iteration = 0;
  for (let x = -adjustedRadius; x <= adjustedRadius; x++) {
    for (let z = -adjustedRadius; z <= adjustedRadius; z++) {
      const key = hash(cx + x, cz + z);
      iteration++;
      if (!navigationMap.has(key)) continue;
      for (const item of navigationMap.get(key)) {
        nearby.add(item);
      }
    }
  }

  console.warn("[NPC Combat] Query Neighbors iteration:", iteration);
  return [...nearby];
}

/**
 * Clear all cells
 */
function clearSpatialMap() {
  navigationMap.clear();
}
//#endregion

//#region A-STAR
function heuristic(a, b) {
  return a.position.distanceTo(b.position);
}

function aStar(start, goal) {
  try {

    console.warn("Goal neighbors:", goal.neighbors.size);
    const openSet = new Set([start]);
    const cameFrom = new Map();

    const gScore = new Map();
    const fScore = new Map();

    gScore.set(start, 0);
    fScore.set(start, heuristic(start, goal));

    while (openSet.size > 0) {
      const current = getLowestFScore(openSet, fScore);

      if (current === goal) {
        return reconstructPath(cameFrom, current);
      }

      openSet.delete(current);

      for (const neighbor of current.neighbors) {
        const tentativeG = gScore.get(current) + getDistance(current, neighbor);

        if (tentativeG < (gScore.get(neighbor) ?? Infinity)) {
          cameFrom.set(neighbor, current);
          gScore.set(neighbor, tentativeG);
          fScore.set(neighbor, tentativeG + heuristic(neighbor, goal));

          openSet.add(neighbor);
        }
      }
    }

    return []; // no path
  } catch (e) {
    console.error("[NPC Combat] A Star failed:", e);
    return [];
  }
}

function getDistance(a, b) {
  return a.position.distanceTo(b.position);
}

function getLowestFScore(set, fScore) {
  let best = null;

  for (const node of set) {
    if (!best || fScore.get(node) < fScore.get(best)) {
      best = node;
    }
  }

  return best;
}

function reconstructPath(cameFrom, current) {
  const path = [current];

  while (cameFrom.has(current)) {
    current = cameFrom.get(current);
    path.push(current);
  }

  return path.reverse();
}

function getClosestNode(pos) {
  let best = null;
  let bestDist = Infinity;

  const nodes = queryNeighbors(pos, 5);

  for (const node of nodes) {
    const d = node.position.distanceTo(pos);
    if (d < bestDist) {
      best = node;
      bestDist = d;
    }
  }

  return best;
}
//#endregion
//#endregion