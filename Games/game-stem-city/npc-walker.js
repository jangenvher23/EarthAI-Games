const script = this;

const STATE = {
  IDLE: 'IDLE',
  MOVING: 'MOVING',
  WAITING: 'WAITING',
};

const EVENTS = {
  WALK: 'npc:walk',
  RUN: 'npc:run',
  IDLE: 'npc:idle',
  WAIT: 'npc:wait',
};

const defaults = {
  group: 'npc',
  minSpeed: 1.0,
  maxSpeed: 1.5,
  runChance: 0.2,
  runSpeedMultiplier: 2.0,
  stopChance: 0.3,
  minStopTime: 1.0,
  maxStopTime: 3.0,
  reachRadius: 0.5,
  searchRadius: 20.0,
};

let gameManager = null;
let currentWaypoint = null;
let currentTarget = new THREE.Vector3(); // waypoint position + random offset
let state = STATE.IDLE;
let waitTimer = 0;

const targetPosWorld = new THREE.Vector3();
const myPosWorld = new THREE.Vector3();

// Used for MP Syncing
const syncPos = new THREE.Vector3();

let baseSpeed = 1.0;
let isRunning = false;
let stopChance = defaults.stopChance;
let minStopTime = defaults.minStopTime;
let maxStopTime = defaults.maxStopTime;
let runChance = defaults.runChance;
let runSpeedMultiplier = defaults.runSpeedMultiplier;
let reachRadius = defaults.reachRadius;
let searchRadius = defaults.searchRadius;

let isFollowingPath = true;

let stuckTimer = 0;
const lastPos = new THREE.Vector3();
let physics;

const registeredEvents = [];

function tryParseJson(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return null;
  try {
    return JSON.parse(trimmed);
  } catch (_error) {
    return null;
  }
}
// region Lifecycle

script.init = function (game) {
  gameManager = game;
  physics = gameManager.physics;

  applyAttributes();

  const minSpeed = script.attributes?.minSpeed ?? defaults.minSpeed;
  const maxSpeed = script.attributes?.maxSpeed ?? defaults.maxSpeed;
  baseSpeed = minSpeed + Math.random() * (maxSpeed - minSpeed);

  console.warn('[NpcWalker] init', script.target?.name, 'base speed:', baseSpeed.toFixed(2));
};

let onPlayerAddedListener = undefined;
script.onStart = function () {
  findNextWaypoint();
  setListeners();
};

function setListeners() {
  onPlayerAddedListener = gameManager.multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
  registeredEvents.push(EventBus.instance.subscribe("game.loginSuccess", onLoginSuccess));
}

function onPlayerAdded() {
  // Host sends data to sync
  if (!gameManager.multiplayerState.isHost()) return;

  script.target.getWorldPosition(myPosWorld);

  const data = {
    position: myPosWorld,
    targetPosition: currentTarget ?? null,
    isFollowingPath,
    state,
    isRunning,
  };

  const syncData = JSON.stringify(data);
  gameManager.multiplayerState.setBehaviorData(script.target, script.id, "initialMPSync", syncData);
}

function onLoginSuccess() {
  tryInitialSyncOnMultiplayer();
}

function tryInitialSyncOnMultiplayer() {
  if (!gameManager.multiplayerState || gameManager.multiplayerState.isHost()) return;

  const data = gameManager.multiplayerState.getBehaviorData(script.target, script.id, "initialMPSync");
  const syncData = tryParseJson(data);
  if (syncData) {
    isFollowingPath = syncData.isFollowingPath;
    state = syncData.state;
    isRunning = syncData.isRunning;

    if (syncData.targetPosition) currentTarget.copy(syncData.targetPosition);
    if (state === STATE.MOVING) {
      const eventName = isRunning ? EVENTS.RUN : EVENTS.IDLE;
      sendEventToTarget(eventName, { speed: baseSpeed });
    } else {
      const eventName = state === STATE.IDLE ? EVENTS.IDLE : EVENTS.WAIT;
      sendEventToTarget(eventName, null);
    }
    // updateWaypointFromMultiplayerData(syncData);

    syncPos.set(syncData.position.x, syncData.position.y, syncData.position.z);
    syncNpcPosition(syncPos);
  }
}

script.onStateUpdated = function (key, value) {
  if (gameManager.multiplayerState.isHost() || key === "initialMPSync") return;

  if (key === "findNextWaypoint") {
    const data = tryParseJson(value);
    if (!data) return;
    updateWaypointFromMultiplayerData(data);

    syncPos.set(data.position.x, data.position.y, data.position.z);
    syncNpcPosition(syncPos);
    return;
  }

  if (key === "walkerStateUpdate") {
    const data = tryParseJson(value);
    if (!data) return;
    isFollowingPath = data.isFollowingPath;
    state = data.state;
    isRunning = data.isRunning;

    if (data.targetPosition) currentTarget.copy(data.targetPosition);
    if (data.eventName) sendEventToTarget(data.eventName, data.eventData);
  }
}

function syncNpcPosition(pos) {
  gameManager.physics.setOrigin(script.target.uuid, pos);
  script.target.updateMatrixWorld(true);
}

function updateWaypointFromMultiplayerData(data) {
  const next = getWaypointFromData(data.currentWayPointTargetUuid, data.currentWayPointId);
  if (next) {
    setWaypointTarget(next);
  } else {
    setIdleState();
  }
}

function getWaypointFromData(uuid, id) {
  if (!uuid || !id) return null;

  const _obj = gameManager.scene.getObjectByProperty("uuid", uuid);
  const _behavior = gameManager.behaviorManager.getTargetBehaviorsById(_obj, id);
  return _behavior[0];
}

script.onAttributesUpdated = function () {
  applyAttributes();
};

script.update = function (deltaTime) {
  if (!gameManager.multiplayerState.isHost()) {
    script.target.getWorldPosition(myPosWorld);
  }

  if (!script.erth.store.has('WaypointSystem')) {
    // console.warn('[NpcWalker] waiting for WaypointSystem...');
    return;
  }

  // Если физика отключена скриптом vehicle-controls, мы не должны ничего делать
  if (!script.target.visible) {
    return;
  }

  if (state === STATE.WAITING) {
    waitTimer -= deltaTime;
    stopMovement();
    if (waitTimer <= 0) findNextWaypoint();
    return;
  }

  if (state === STATE.IDLE) {
    stopMovement();
    // If we do not have a forced target, try finding next waypoint
    if (!currentWaypoint && isFollowingPath) {
      findNextWaypoint();
    }
    return;
  }

  if (state === STATE.MOVING) {
    // Are we following random waypoint path or walking strictly to target?
    if (isFollowingPath && currentWaypoint && !currentWaypoint.target) {
      findNextWaypoint(); // Точка была удалена
      return;
    }

    script.target.getWorldPosition(myPosWorld);
    const targetPos = currentTarget;
    const myPos = myPosWorld;

    // Считаем дистанцию в плоскости XZ, чтобы разные высоты waypoints не мешали
    const dist = Math.hypot(targetPos.x - myPos.x, targetPos.z - myPos.z);

    if (dist <= reachRadius) {
      // Stop and wait right AT the waypoint if it is locked by a traffic light
      if (currentWaypoint?.target?.userData?.waypointLocked) {
        stopMovement();
        sendEventToTarget(EVENTS.WAIT, null);
        return;
      }

      if (isFollowingPath) {
        if (Math.random() < stopChance) {
          state = STATE.WAITING;
          waitTimer = minStopTime + Math.random() * (maxStopTime - minStopTime);
          sendEventToTarget(EVENTS.WAIT, null);
        } else {
          findNextWaypoint();
        }
      } else {
        // Arrived at exact spot, wait in idle
        setIdleState();
      }
    } else {
      moveTowards(targetPos, myPos, deltaTime);
    }
  }
};

script.onEvent = function (msg, data) {
  if (msg === 'npc:walk_to_point') {
    isFollowingPath = false;
    currentWaypoint = null;
    if (data?.position) currentTarget.copy(data.position);
    state = STATE.MOVING;
    isRunning = false;
    sendEventToTarget(EVENTS.WALK, { speed: baseSpeed });
    sendWalkerStateToClients({ eventName: EVENTS.WALK, eventData: { speed: baseSpeed } }, data?.position);
    return;
  }
  if (msg === 'npc:run_to_point') {
    isFollowingPath = false;
    currentWaypoint = null;
    if (data?.position) currentTarget.copy(data.position);
    state = STATE.MOVING;
    isRunning = true;
    sendEventToTarget(EVENTS.RUN, { speed: baseSpeed });
    sendWalkerStateToClients({ eventName: EVENTS.RUN, eventData: { speed: baseSpeed } }, data?.position);
    return;
  }
  if (msg === 'npc:resume_patrol') {
    isFollowingPath = true;
    state = STATE.IDLE;
    sendWalkerStateToClients();
    return;
  }
  if (msg === 'npc:idle') {
    isFollowingPath = false;
    currentWaypoint = null;
    state = STATE.IDLE;
    sendWalkerStateToClients();
    return;
  }
};

script.dispose = function () {
  removeListeners();
}

function removeListeners() {
  if (onPlayerAddedListener) {
    gameManager.multiplayerState?.removeOnPlayerAddedListener(onPlayerAddedListener);
    onPlayerRemovedListener = undefined;
  }

  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}

function sendWalkerStateToClients(eventInfo, targetPosition = undefined) {
  if (gameManager.multiplayerState) {
    const data = {
      isFollowingPath: isFollowingPath,
      state: state,
      isRunning: isRunning,
      targetPosition: targetPosition,
      eventName: eventInfo ? eventInfo.eventName : null,
      eventData: eventInfo ? eventInfo.eventData : null,
    }
    gameManager.multiplayerState.setBehaviorData(script.target, script.id, "walkerStateUpdate", JSON.stringify(data));
  }
}

// region Helper Functions

function applyAttributes() {
  stopChance = script.attributes?.stopChance ?? defaults.stopChance;
  minStopTime = script.attributes?.minStopTime ?? defaults.minStopTime;
  maxStopTime = script.attributes?.maxStopTime ?? defaults.maxStopTime;
  runChance = script.attributes?.runChance ?? defaults.runChance;
  runSpeedMultiplier = script.attributes?.runSpeedMultiplier ?? defaults.runSpeedMultiplier;
  reachRadius = script.attributes?.reachRadius ?? defaults.reachRadius;
  searchRadius = script.attributes?.searchRadius ?? defaults.searchRadius;
}

const moveDir = new THREE.Vector3();
const moveQuat = new THREE.Quaternion();
const forwardDir = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
raycaster.camera = new THREE.PerspectiveCamera(); // Заглушка, чтобы не ругался на спрайты

const tempBox = new THREE.Box3();
const tempSize = new THREE.Vector3();

// Вспомогательная функция, чтобы игнорировать дочерние меши самого NPC
const isSelf = (obj) => {
  let curr = obj;
  while (curr) {
    if (curr === script.target) return true;
    curr = curr.parent;
  }
  return false;
};

function moveTowards(targetPos, myPos, deltaTime) {
  moveDir.set(targetPos.x - myPos.x, 0, targetPos.z - myPos.z).normalize();
  const currentSpeed = isRunning ? (baseSpeed * runSpeedMultiplier) : baseSpeed;

  applyPhysicsMovement(currentSpeed, deltaTime, myPos);
}

function applyPhysicsMovement(speed, deltaTime, myPos) {
  const targetRotation = Math.atan2(moveDir.x, moveDir.z);
  moveQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), targetRotation);

  physics.setRotation(script.target.uuid, moveQuat);

  forwardDir.set(0, 0, 1).applyQuaternion(moveQuat).normalize();
  const moveVelocity = forwardDir.multiplyScalar(speed);

  adjustVelocityForObstacles(myPos, deltaTime, speed, moveVelocity);

  physics.setLinearVelocity(script.target.uuid, moveVelocity);
  lastPos.copy(myPos);
}

function adjustVelocityForObstacles(myPos, deltaTime, speed, velocity) {
  const verticalVel = calculateVerticalVelocityForObstacles(myPos, deltaTime, speed);
  velocity.y = verticalVel;
}

function calculateVerticalVelocityForObstacles(myPos, deltaTime, speed) {
  const expectedDistSq = Math.pow(speed * deltaTime, 2);
  const distSq = Math.pow(myPos.x - lastPos.x, 2) + Math.pow(myPos.z - lastPos.z, 2);

  // Если продвижение меньше 10% от ожидаемого (учёт скорости), значит NPC упёрся
  if (distSq < expectedDistSq * 0.1) {
    stuckTimer += deltaTime;
  } else {
    stuckTimer = 0;
  }

  // Толчок (прыжок) работает только в заданном интервале (от 0.1с до 0.4с).
  if (stuckTimer > 0.1 && stuckTimer < 0.4) {
    const scene = gameManager?.scene;
    if (!scene) return 0;

    // Вычисляем размеры объекта для пропорциональных проверок
    tempBox.setFromObject(script.target);
    tempBox.getSize(tempSize);

    const height = tempSize.y || 1.0;
    const radius = Math.max(tempSize.x, tempSize.z) / 2 || 0.5;

    const stepHeight = height * 0.2;
    const kneeHeight = height * 0.45;
    const rayDistance = radius + 0.3;

    // 1. Проверяем препятствие на уровне колена (нельзя перешагнуть)
    raycaster.ray.origin.copy(myPos);
    raycaster.ray.origin.y += kneeHeight;
    raycaster.ray.direction.copy(moveDir);

    try {
      for (const hit of raycaster.intersectObject(scene, true)) {
        if (isSelf(hit.object)) continue;
        if (hit.distance < rayDistance && !hit.object.isTrigger) {
          return 0; // Перед нами высокая стена - не прыгаем
        }
      }
    } catch (e) {
      // Игнорируем редкие ошибки разрушенных объектов внутри Three.js
    }

    // 2. Проверяем препятствие на уровне ступеньки (нужно перешагнуть)
    raycaster.ray.origin.copy(myPos);
    raycaster.ray.origin.y += stepHeight;

    let hitLowStep = false;
    try {
      for (const hit of raycaster.intersectObject(scene, true)) {
        if (isSelf(hit.object)) continue;
        if (hit.distance < rayDistance && !hit.object.isTrigger) {
          hitLowStep = true;
          break;
        }
      }
    } catch (e) {
      // Игнорируем ошибки
    }

    if (!hitLowStep) {
      return 0;
    }

    return Math.max(speed * 1.5, 2.0);
  }

  // Если уперлись и стоим слишком долго — скорее всего это тупик/стена,
  // заставляем искать следующую точку заново (или стоять)
  if (stuckTimer > 2.0) {
    stuckTimer = 0;
    if (isFollowingPath) {
      currentWaypoint = null; // Застряли надолго - сбрасываем текущую цель, ищем ближайшую новую
      findNextWaypoint();
    } else {
      setIdleState();
    }
  }

  return 0;
}

function stopMovement() {
  physics.setLinearVelocity(script.target.uuid, new THREE.Vector3(0, 0, 0));
}

function findNextWaypoint() {
  if (gameManager.multiplayerState && !gameManager.multiplayerState.isHost()) return;

  const system = script.erth.store.get('WaypointSystem');
  if (!system) return;

  script.target.getWorldPosition(myPosWorld);

  const next = getConnectedWaypoint(system) || getNearestWaypoint(system);

  if (next) {
    setWaypointTarget(next);
  } else {
    setIdleState();
  }

  if (gameManager.multiplayerState) {
    // use UUID and ID to prevent possible JSON circular error
    const data = {
      currentWayPointId: next ? next.id : null,
      currentWayPointTargetUuid: next ? next.target.uuid : null,
      position: myPosWorld,
    }
    gameManager.multiplayerState.setBehaviorData(script.target, script.id, "findNextWaypoint", JSON.stringify(data));
  }
}

function getConnectedWaypoint(system) {
  if (!currentWaypoint) return null;

  const connected = system.getConnectionsFor(currentWaypoint);
  if (connected && connected.length > 0) {
    return connected[Math.floor(Math.random() * connected.length)];
  }

  return null;
}

function getNearestWaypoint(system) {
  const groupName = script.attributes?.group || defaults.group;
  const next = system.getNearestWaypoint(myPosWorld, currentWaypoint, groupName);

  if (next && next !== currentWaypoint) {
    next.target.getWorldPosition(targetPosWorld);
    const dist = Math.hypot(targetPosWorld.x - myPosWorld.x, targetPosWorld.z - myPosWorld.z);
    if (dist > searchRadius) {
      return null; // The nearest waypoint is too far, stop wandering
    }
  }

  return next === currentWaypoint ? null : next;
}

function setWaypointTarget(next) {
  currentWaypoint = next;
  next.target.getWorldPosition(currentTarget);

  // Смещаем цель на случайную точку внутри reachRadius
  const angle = Math.random() * Math.PI * 2;
  const radius = Math.random() * reachRadius;
  currentTarget.x += Math.cos(angle) * radius;
  currentTarget.z += Math.sin(angle) * radius;

  state = STATE.MOVING;
  isRunning = Math.random() < runChance;

  sendEventToTarget(isRunning ? EVENTS.RUN : EVENTS.WALK, { speed: baseSpeed });
}

function setIdleState() {
  state = STATE.IDLE;
  sendEventToTarget(EVENTS.IDLE, null);
}

function sendEventToTarget(eventName, data) {
  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    eventName,
    data || null,
  );
}
