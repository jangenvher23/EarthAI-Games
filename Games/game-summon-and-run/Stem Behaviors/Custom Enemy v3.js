let game;
let player;
let scene;
let physics;
let multiplayerState;

let object;

let health = 100;
let attackDamage = 1;
let attackSpeed = 1;
let movementSpeed = 5;
let scanTargetWalkDistance = 10;
let defaultDamageTaken = 5;

const quat = new THREE.Quaternion();
let minimumFollowDistance = 3;
let maximumFollowDistance = 10;
let isScanCalled = false;
const moveTargetPosition = new THREE.Vector3();

let targetTags = [];
let targetObjects = new Map(); // { uuid, health }

let action = () => { };
let scanIntervalId;

let isForScriptRegister;
let onPlayerAddedListener;

const events = { // values can be edited via the attributes
  send: {
    spawn: 'enemy:onSpawn',
    targetKilled: 'target:killed',
    targetDamaged: 'target:damaged',
    death: 'enemy:onDeath',
  },
  receive: {
    onTakeDamage: 'enemy:onTakeDamage',
    resetStats: 'enemy:reset',
    pause: 'enemy:pause',
  }
}

let onPlayerRemovedListener;
let navMeshBehavior;
let useNavMesh = true;
let attributes;
const animation = {
  idle: undefined,
  walk: undefined,
  run: undefined,
  attack: undefined,
}

const sfx = {
  walk: undefined,
  attack: undefined,
}

this.init = function (_game) {
  game = _game;
  scene = game.scene;
  physics = game.physics;
  player = game.player;
  multiplayerState = game.multiplayerState;

  attributes = this.attributes;

  isForScriptRegister = attributes.isForScriptRegister ?? false;

  health = attributes.stats?.health ?? 100;
  attackDamage = attributes.stats?.attackDamage ?? 1;
  attackSpeed = attributes.stats?.attackSpeed ?? 1;
  movementSpeed = attributes.stats?.movementSpeed ?? 5;
  scanTargetWalkDistance = attributes.stats?.scanTargetWalkDistance ?? 10;
  minimumFollowDistance = attributes.stats?.followDistance.x ?? 3;
  maximumFollowDistance = attributes.stats?.followDistance.y ?? 10;
  defaultDamageTaken = Math.round(health / 4);

  events.send.spawn = attributes.sendEvents?.spawn ?? "enemy:onSpawn";
  events.send.targetKilled = attributes.sendEvents?.targetKilled ?? "target:killed";
  events.send.targetDamaged = attributes.sendEvents?.targetDamaged ?? "target:damaged";
  events.send.death = attributes.sendEvents?.death ?? "enemy:onDeath";

  events.receive.onTakeDamage = attributes.receiveEvents?.onTakeDamage ?? "enemy:onTakeDamage";
  events.receive.resetStats = attributes.receiveEvents?.onResetStats ?? "enemy:reset";
  events.receive.pause = attributes.receiveEvents?.onPauseEnemy ?? 'enemy:pause';

  useNavMesh = attributes.useNavMesh ?? true;
}

function onResetStats() {
  if (isForScriptRegister) return;

  health = attributes.stats?.health ?? 100;
  attackDamage = attributes.stats?.attackDamage ?? 1;
  attackSpeed = attributes.stats?.attackSpeed ?? 1;
  movementSpeed = attributes.stats?.movementSpeed ?? 5;
  scanTargetWalkDistance = attributes.stats?.scanTargetWalkDistance ?? 10;
}

let arrowHelper;
let isPaused = true;
this.onStart = async function () {
  if (isForScriptRegister) {
    this.onStart = () => { };
    this.update = () => { };
    game.enemyv2 = {
      id: this.id,
    }
    isPaused = true;
    return;
  }

  isPaused = false;
  object = this.target;
  // const length = 1;
  // const hex = 0xffff00;
  // const dir = new THREE.Vector3(1, 0, 0);
  // const origin = object.position;
  // arrowHelper = new THREE.ArrowHelper(dir, origin, length, hex);
  // scene.add(arrowHelper);

  animation.idle = this.attributes.animation?.idle ?? getAnimationsFromData("idle");
  animation.walk = this.attributes.animation?.walk ?? getAnimationsFromData("walk");
  animation.run = this.attributes.animation?.run ?? getAnimationsFromData("run");
  animation.attack = this.attributes.animation?.attack ?? getAnimationsFromData("attack");

  findNavMeshBehavior();

  setupStats();
  setupTargets();
  setPivotToGroundHeight(object);
  switchAction('scan');
  console.error(this.id);

  setupEventListeners();

  requestAnimationFrame(() => object.dispatchEvent({ type: events.send.spawn, name: object.name, health: health }));

  sfx.walk = await assignSfx(this.attributes.sfx.walk, false, 0.5, false);
  sfx.attack = await assignSfx(this.attributes.sfx.attack, false, 0.8, false);

}

async function assignSfx(source, loop = false, volume = 1, autoplay = false) {
  if (!source) return;
  const sfxUrl = await getSFX(source);
  if (!sfxUrl) return;
  return await loadPositionalAudio(sfxUrl, object, new THREE.Vector3(), 1, loop, volume, autoplay);
}

function findNavMeshBehavior() {
  const navMeshBehaviors = game?.behaviorManager?.getBehaviorsById('navmesh');
  if (navMeshBehaviors && navMeshBehaviors.length > 0) {
    navMeshBehavior = navMeshBehaviors[0];
  } else {
    console.warn('[NavMeshConnectionBehavior]: NavMesh behavior not found in scene');
  }
}

function getAnimationsFromData(animationName) {
  if (!object._obj?.animations) return '';

  const _animations = object._obj.animations;
  for (const anim of _animations) {
    if (anim.name.toLowerCase().includes(animationName)) {
      return anim.name;
    }
  }

  return '';
}

let targetDistance;
let target;
this.update = function (deltaTime) {
  if (isPaused) return;
  checkYPosition();
  processCooldown(deltaTime);
  assignClosestTarget();
  action(deltaTime);
  untrapNPC(deltaTime);
}

let trapCounter = 0;
function untrapNPC(deltaTime) {
  if (isNotMoving) {
    notMovingDuration += deltaTime;

    if (notMovingDuration > 0.5) {
      isNotMoving = false;
      notMovingDuration = 0;
      trapCounter++;

      if (trapCounter > 3) {
        switchAction('scan');
        trapCounter = 0;
      } else {
        direction.set(velocity.x, 5, velocity.z);
        physics.setLinearVelocity(object.uuid, direction);
      }
    }
  }
}

this.onStop = function () {
  onRemoveScript();
}
this.dispose = function () {
  onRemoveScript();
}

function onRemoveScript() {
  clearTimeout(scanTimeout);
  scanTimeout = undefined;
  clearInterval(scanIntervalId);
  scanIntervalId = undefined;
  removeEventListeners();
  isPaused = true;
}

function setupEventListeners() {
  object.addEventListener(events.receive.onTakeDamage, onTakeDamage);
  object.addEventListener(events.receive.pause, onPauseEnemy);
  EventBus.instance.subscribe(events.receive.resetStats, onResetStats);
  if (multiplayerState) {
    onPlayerAddedListener = multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
  }
}

function removeEventListeners() {
  object.removeEventListener(events.receive.onTakeDamage, onTakeDamage);
  object.removeEventListener(events.receive.pause, onPauseEnemy);
  EventBus.instance.unsubscribe(events.receive.resetStats, onResetStats);
  if (multiplayerState) {
    if (onPlayerAddedListener) {
      multiplayerState.removeOnPlayerAddedListener(onPlayerAddedListener);
      onPlayerRemovedListener = undefined;
    }
  }
}

function onPauseEnemy(data) {
  const { toggle } = data;
  isPaused = toggle;
}

function onPlayerAdded() {
  setupTargets();
}

function setupStats() {
  object.userData.stats = {
    health,
    attackDamage,
    attackSpeed,
    movementSpeed,
  };
}

async function setupTargets() {
  targetObjects.clear();

  if (multiplayerState) {
    for (const [key, value] of multiplayerState.players) {
      const playerObject = scene.getObjectByProperty("uuid", key);
      if (!playerObject) continue;

      const health = assignHealthStat(playerObject);
      targetObjects.set(key, { target: playerObject, health: health });
    }
  }

  if (player || game.player) {
    player = game.player;
    const health = assignHealthStat(player);
    targetObjects.set(player.uuid, { target: player, health: health });
  }

  targetTags = object.userData?.targetTags ?? ["Player", "player", "human", "npc"];
  targetObjects.length = 0;

  const matches = new Set();
  const objWithTags = new Set();
  for (const tag of targetTags) {
    if (objWithTags.size === 0) {
      scene.traverse(obj => {
        if (obj.userData && obj.userData.tags) {
          objWithTags.add(obj);
          if (obj.userData.tags.includes(tag)) {
            matches.add(obj);
          }
        }
      });
    } else {
      for (const obj of objWithTags) {
        if (obj.userData.tags.includes(tag)) {
          matches.add(obj);
        }
      }
    }
  }

  for (const target of matches) {
    if (targetObjects.has(target.uuid)) continue;
    const health = assignHealthStat(target);
    targetObjects.set(target.uuid, { target: target, health: health });
  }
}

function assignHealthStat(obj) {
  if (!obj) return 1;

  if (!obj.userData.stats) {
    obj.userData.stats = {
      health: 100,
    };
  } else {
    obj.userData.stats.health = obj.userData.stats?.health ?? 100;
  }

  const health = {
    get value() { return obj.userData.stats.health },
    set value(h) { obj.userData.stats.health = h },
  }

  return health;
}

const vector3Zero = new THREE.Vector3();
function checkYPosition() {
  if (object.position.y > -1000) return;
  physics.setOrigin(object.uuid, vector3Zero);
}

function assignClosestTarget() {
  if (!updateDetection) return;
  updateDetection = false;

  let closestTarget;
  let closestDistance = Number.MAX_SAFE_INTEGER;

  // loop through targetObjects to find closest possible target
  // *closestTarget may be null/undefined in the end
  for (const [key, value] of targetObjects) {
    const _target = value.target;

    if (!_target.visible) continue;
    if (value.health.value <= 0) continue;

    const _distance = object.position.distanceToSquared(_target.position);
    const _isInsideDetectionRadius = _distance < maximumFollowDistance * maximumFollowDistance;
    if (_isInsideDetectionRadius && _distance < closestDistance) {
      closestTarget = _target;
      closestDistance = _distance;
    }
  }

  targetDistance = closestDistance;
  const isChangeTarget = closestTarget && target && closestTarget.uuid !== target.uuid;
  const hasClosest = (!!closestTarget && closestDistance >= 0);
  // IF target is NEW, follow it
  // IF target is the same, and is already following, skip
  if (!isChangeTarget && (action === follow || action === attack)) return;
  if (!hasClosest) {
    target = undefined;
    return;
  }

  //if (!isTargetOnLineOfSight(closestTarget)) return;
  target = closestTarget;

  switchAction('follow');
}

let sceneItems = [];
const rayOrigin = new THREE.Vector3();
function isTargetOnLineOfSight(target) {
  direction.subVectors(target.position, object.position);
  direction.normalize();

  rayOrigin.copy(object.position);
  rayOrigin.y += 0.5;

  raycast.layers.set(0);
  raycast.set(
    rayOrigin,
    direction
  );

  if (sceneItems.length <= 0) {
    sceneItems = game.scene.children.filter(item => item.uuid !== object.uuid && !item.isCamera);
  }
  const hits = raycast.intersectObjects(sceneItems, true);
  if (hits.length <= 0 || !hits[0]) {
    //console.error("Nothing in front of the Enemy.");
    return false;
  }

  const hit = getParent(hits[0].object);

  if (hit.uuid !== target.uuid) {
    //console.error("Target not in line of sight");
    return false;
  }

  return true;
}

function switchAction(toAction) {
  clearInterval(scanInterval);
  scanInterval = undefined;
  switch (toAction) {
    case 'roam':
      playAnimation(object, animation.walk, 1, false);
      action = roam;
      break;
    case 'follow':
      const runAnim = animation.run === '' ? animation.walk : animation.run;
      playAnimation(object, runAnim, 1, false);
      action = follow;

      if (useNavMesh) {
        path = generatePath(target.position);
        if (!path) return;
        const currentPath = path[currentPathTarget];
        moveTargetPosition.set(currentPath.x, currentPath.y, currentPath.z);
      }
      break;
    case 'scan':
      playAnimation(object, animation.idle, 1);
      action = scan;
      break;
    case 'attack':
      action = attack;
      break;
    default:
      playAnimation(object, animation.walk, 1);
      action = roam;
      break;
  }
}

let closestDetectionFrame = 0;
let updateDetection = false;
function processCooldown(deltaTime) {
  if (hasAttacked) {
    attackCooldownTimer += deltaTime;

    if (attackCooldownTimer >= 1 / attackSpeed) {
      attackCooldownTimer = 0;
      hasAttacked = false;
    }
  }

  closestDetectionFrame++;
  if (closestDetectionFrame > 10) {
    closestDetectionFrame = 0;
    updateDetection = true;
  }
}

function roam(deltaTime) {
  const distance = object.position.distanceToSquared(moveTargetPosition);
  if (moveTargetPosition.lengthSq() === 0 || distance < 1) {
    if (currentPathTarget >= pathSize - 1) {
      switchAction('scan');
      isScanCalled = false;
    } else {
      currentPathTarget++;
      const currentPath = path[currentPathTarget];
      moveTargetPosition.set(currentPath.x, currentPath.y, currentPath.z);
    }
  }

  move(deltaTime, moveTargetPosition);
}

let scanInterval;
const upVector = new THREE.Vector3(0, 1, 0);
const raycast = new THREE.Raycaster();
function getGroundHeight(x, z) {
  raycast.layers.set(0);
  raycast.set(
    new THREE.Vector3(x, 100, z),
    new THREE.Vector3(0, -1, 0)
  );
  const hits = raycast.intersectObjects(game.scene.children, true);
  if (hits.length <= 0 || !hits[0]) return pivotToGroundHeight;
  else return hits[0].point.y + pivotToGroundHeight;
}

let pivotToGroundHeight;
const box = new THREE.Box3();
function setPivotToGroundHeight(target) {
  if (!target) return 0;
  box.setFromObject(target);
  pivotToGroundHeight = target.position.y - box.min.y;
}

let scanTimeout = undefined;
let currentPathTarget = 0;
let pathSize = 0;
let path;
function scan(deltaTime) {
  if (isScanCalled) return;

  direction.set(0, -1, 0);
  physics.setLinearVelocity(object.uuid, direction);
  physics.physics?.setAngularVelocity?.(object.uuid, vector3Zero);
  const currentPath = getPath() ?? object.position;

  if (!scanInterval) {
    let scanCount = 0;
    scanInterval = setInterval(() => {
      scanCount++;
      if (scanCount < 3) {
        upVector.set(0, 1, 0);
        const deltaQuat = quat.setFromAxisAngle(upVector, Math.PI / 2);
        object.quaternion.multiply(deltaQuat);
        physics.setRotation(object.uuid, object.quaternion);
      } else {
        moveTargetPosition.set(currentPath.x, currentPath.y, currentPath.z);
        direction.subVectors(moveTargetPosition, object.position);
        const moveDir = direction.normalize();
        rotateToMoveDirection(moveDir);
        clearTimeout(scanTimeout);
        scanTimeout = setTimeout(() => {
          clearInterval(scanInterval);
          scanInterval = undefined;
          if (action === scan) {
            isFacingCorrectly = false;
            isScanCalled = false;
            switchAction('roam');
          }
          clearTimeout(scanTimeout);
          scanTimeout = undefined;
        }, 1000);
      }
    }, 1500);
  }

  isScanCalled = true;
}

let recalculateTimer = 0;
const queuedMoveTarget = [];
function follow(deltaTime) {
  const hasNoTarget = (!target || targetDistance === null || Number.isNaN(targetDistance));

  if (hasNoTarget || targetDistance > maximumFollowDistance * maximumFollowDistance) {
    switchAction('scan');
    queuedMoveTarget.push(target.position);
    isScanCalled = false;
    recalculateTimer = 0;
    return;
  } else if (targetDistance < minimumFollowDistance * minimumFollowDistance) {
    switchAction('attack');
    recalculateTimer = 0;
    return;
  }

  let currentPath = undefined;
  recalculateTimer++;
  if (useNavMesh) {
    const distance = object.position.distanceToSquared(moveTargetPosition);

    if (!path || recalculateTimer > 100 || currentPathTarget + 1 >= path.length) {
      path = generatePath(target.position);
      recalculateTimer = 0;
    } else if (moveTargetPosition.lengthSq() === 0 || distance < 1) {
      if (currentPathTarget >= pathSize - 1) {
        path = generatePath(target.position);
        recalculateTimer = 0;
      }
      currentPathTarget++;
    }

    currentPath = !path ? target.position : path[currentPathTarget];
    const targetY = currentPath.y < target.position.y ? target.position.y : currentPath.y;
    moveTargetPosition.set(currentPath.x, targetY + 1, currentPath.z);
  } else {
    moveTargetPosition.copy(target.position);
  }

  move(deltaTime, moveTargetPosition);
}

let attackCooldownTimer = 0;
let hasAttacked = false;
function attack(deltaTime) {
  if (targetDistance === null || Number.isNaN(targetDistance) || targetDistance > minimumFollowDistance * minimumFollowDistance) {
    switchAction('scan');
    isScanCalled = false;
    return;
  }

  if (attackCooldownTimer <= 0) {
    if (!isTargetOnLineOfSight(target)) return;

    const _distance = object.position.distanceToSquared(target.position);
    if (_distance > minimumFollowDistance * minimumFollowDistance) return; // recalculate since targetDistance is staggered by updateDetectionFrame

    const _target = targetObjects.get(target.uuid);
    direction.set(0, -1, 0);
    physics.setLinearVelocity(object.uuid, direction);
    physics.physics?.setAngularVelocity?.(object.uuid, vector3Zero);

    physics.setRotation(object.uuid, moveQuat);

    playAnimation(object, animation.attack, 1, true, true);
    playSfx(sfx.attack);

    //_target.health.value -= attackDamage;
    if (_target.health.value > 0) {
      target.dispatchEvent({ type: events.send.targetDamaged, attacker: object, damage: attackDamage });
    } else {
      target.dispatchEvent({ type: events.send.targetKilled, attacker: object });
      switchAction('scan');
    }

    //console.error(`Attacking Player. Name: ${target.name} - HP: ${_target.health.value} `, target);
    hasAttacked = true;
  }
}

let isFacingCorrectly = false;
const direction = new THREE.Vector3();
const moveQuat = new THREE.Quaternion();
const oldPosition = new THREE.Vector3();
const deltaPosition = new THREE.Vector3();
const velocity = new THREE.Vector3();
const Y_AXIS = new THREE.Vector3(0, 1, 0);
let elapsed = 0;
let isNotMoving = false;
let notMovingDuration = 0;
let prevDeltaLength = 0;
function move(deltaTime, targetPosition) {

  deltaPosition.subVectors(object.position, oldPosition);

  oldPosition.copy(object.position);

  direction.subVectors(targetPosition, object.position);
  const moveDir = direction.normalize();

  const velocity = moveDir.multiplyScalar(movementSpeed);
  if (object.position.y > targetPosition.y) velocity.y = -9;
  else velocity.y = -2;

  physics.setLinearVelocity(object.uuid, velocity);

  rotateToMoveDirection(moveDir);

  elapsed += deltaTime;
  if (elapsed > 2) {
    const length = Math.abs(deltaPosition.length() - prevDeltaLength);
    if (length < 0.05) {
      if (!isNotMoving) notMovingDuration = 0.1;
      isNotMoving = true;
    } else if (length < 0.1) {
      isNotMoving = true;
    } else {
      isNotMoving = false;
      notMovingDuration = 0;
      trapCounter = 0;
    }
    elapsed = 0;
  }

  playWalkSfx();
}

let walkSfxTimeout = undefined;
function playWalkSfx() {
  if (!sfx.walk) return;

  if (!walkSfxTimeout) {
    walkSfxTimeout = setTimeout(() => {
      if (!isNotMoving) playSfx(sfx.walk);

      clearTimeout(walkSfxTimeout);
      walkSfxTimeout = undefined;
    }, 500);
  }
}

function playSfx(_sfx) {
  if (!_sfx) return;
  _sfx.stop();
  _sfx.play();
}

function getPath() {
  if (queuedMoveTarget.length > 0) {
    return queuedMoveTarget.shift();
  }

  if (useNavMesh) {
    if (!navMeshBehavior) {
      console.error("[Enemy v2] No navmesh detected. Make sure that the scene has a nav mesh, or a nav mesh generate is called");
      return;
    }
    const targetPosition = navMeshBehavior.findRandomPoint(object.position, scanTargetWalkDistance);
    if (!targetPosition) {
      //console.error("No Target Position found while Scanning");
      return object.position;
    }

    path = generatePath(targetPosition);
    return path[currentPathTarget] ?? undefined;
  } else {
    const pos = object.position;
    const x = THREE.MathUtils.randFloat(pos.x - scanTargetWalkDistance, pos.x + scanTargetWalkDistance);
    const z = THREE.MathUtils.randFloat(pos.z - scanTargetWalkDistance, pos.z + scanTargetWalkDistance);
    const y = getGroundHeight(x, z);
    return currentPath = { x, y, z };
  }
}

function generatePath(targetPosition) {
  const _path = navMeshBehavior.findPath(object.position, targetPosition);
  if (!_path) return undefined;
  pathSize = _path.length;
  currentPathTarget = 0;

  return _path;
}

function rotateToMoveDirection(moveDirection) {
  if (moveDirection.x === 0 && moveDirection.z === 0) return;
  const angle = Math.atan2(moveDirection.x, moveDirection.z);
  moveQuat.setFromAxisAngle(Y_AXIS, angle);
  physics.setRotation(object.uuid, moveQuat);
}

function onTakeDamage(data) {
  const { damage, hitPoint } = data;
  takeDamage(damage ?? defaultDamageTaken, hitPoint);
}

function takeDamage(damage, hitPoint) {
  health -= damage;
  //window.dispatchEvent(new CustomEvent('creepHit', { detail: { position: object.position, hitPoint, damage } }));

  if (health < 1) {
    health = 0;
    requestAnimationFrame(() => { onDeath() });
  }
}

function onDeath() {
  //game.removeObject(object);
  //window.dispatchEvent(new CustomEvent('creepDead', { detail: { position: object.position } }));
  object.dispatchEvent({ type: events.send.death, data: { enemy: object } });
  EventBus.instance.send(events.send.death, { enemy: object });
  clearInterval(scanIntervalId);
  //removeEventListeners();
}

function getParent(child) {
  if (!child) return undefined;

  let target = child;
  let iteration = 0;
  if (!target.parent) return target;
  while (target.parent && !target.parent?.isScene && iteration < 100) {
    iteration++;
    target = target.parent;
  }

  return target;
}

function playAnimation(obj, animation, speed, playOnce = true, reset = false) {
  if (!obj) {
    console.warn("[Play Animation] No object found:", obj);
    return;
  }

  if (animation === '') {
    console.warn("[Play Animation] Animation not found", animation);
    return;
  }

  if (animation === obj.userData.animation?.action?._clip.name) {
    if (!reset) return;
    obj.userData.animation?.action?.reset();
    obj.userData.animation?.action?.play();
  } else {
    game.animationController.playAnimation(obj, animation, speed, playOnce);
  }
}