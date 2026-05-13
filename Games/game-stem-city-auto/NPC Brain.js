const script = this;

const BRAIN_STATE = {
  FOOT_PATROL: 'FOOT_PATROL',
  SEEK_VEHICLE: 'SEEK_VEHICLE',
  DRIVING: 'DRIVING',
  COMBAT: 'COMBAT',
};

const VEHICLE_EVENTS = {
  ENTER: 'vehicle-controls:enter',
  EXIT: 'vehicle-controls:exit',
  KICKED_OUT: 'occupant:kicked_out',
  ENTERED: 'occupant:entered',
};

let gameManager = null;
let currentState = BRAIN_STATE.FOOT_PATROL;
let targetVehicle = null;
let cachedVehicleData = null;
const vehiclePosWorld = new THREE.Vector3();
const myPosWorld = new THREE.Vector3();

let personalVehicleId = null;
let autoSeekVehicleOnInit = false;
let teleportToVehicleOnInit = false;

// region Lifecycle

script.init = function (game) {
  gameManager = game;
  currentState = BRAIN_STATE.FOOT_PATROL;

  // Load personal vehicle configuration from attributes
  personalVehicleId = script.attributes?.personalVehicle || script.attributes?.personalVehicleId;
  autoSeekVehicleOnInit = script.attributes?.autoSeekVehicle ?? true;
  teleportToVehicleOnInit = script.attributes?.teleportToVehicle ?? false;

  console.warn('[NpcBrain] initialized for', script.target?.name, 'personalVehicle:', personalVehicleId);
};

script.onStart = function () {
  if (personalVehicleId && autoSeekVehicleOnInit) {
    const vehicle = findVehicleByIdOrName(personalVehicleId);
    if (vehicle && teleportToVehicleOnInit) {
      console.warn('[NpcBrain] teleporting directly to vehicle:', vehicle.name);
      targetVehicle = vehicle;
      commandEnter();
    } else {
      script.setPersonalVehicle(personalVehicleId);
    }
  }
};

script.update = function (deltaTime) {
  if (!gameManager) return;

  if (currentState === BRAIN_STATE.SEEK_VEHICLE) {
    updateSeekVehicle(deltaTime);
  }
};

script.onEvent = function (msg, data) {
  if (msg === VEHICLE_EVENTS.KICKED_OUT) {
    onKickedOutOfVehicle();
    return;
  }

  if (msg === VEHICLE_EVENTS.ENTERED) {
    onEnteredVehicle();
    return;
  }

  if (msg === "object:hit") {
    transitionToState(BRAIN_STATE.COMBAT);
    gameManager.behaviorManager?.sendEventToObjectBehaviors(
      script.target,
      'npc:chase_target',
      data,
    );
    return;
  }

  if (msg === "brain_state:foot_patrol") {
    script.returnToPatrol();
    return;
  }

  if (msg === "brain_state:combat") {
    transitionToState(BRAIN_STATE.COMBAT);
    return;
  }
};

script.dispose = function () {
  if (currentState === BRAIN_STATE.DRIVING) {
    commandExit();
  }
  currentState = BRAIN_STATE.FOOT_PATROL;
};

// region Public API

script.goToVehicle = function (vehicleObject) {
  if (!vehicleObject) {
    console.warn('[NpcBrain] goToVehicle called with invalid vehicle');
    return;
  }

  targetVehicle = vehicleObject;
  cachedVehicleData = {
    seatPosition: new THREE.Vector3(),
    seatQuaternion: new THREE.Quaternion(),
  };

  transitionToState(BRAIN_STATE.SEEK_VEHICLE);
};

script.returnToPatrol = function () {
  transitionToState(BRAIN_STATE.FOOT_PATROL);
  targetVehicle = null;
  cachedVehicleData = null;
};

script.setPersonalVehicle = function (vehicleIdOrName) {
  personalVehicleId = vehicleIdOrName;
  const vehicle = findVehicleByIdOrName(vehicleIdOrName);
  if (vehicle) {
    console.warn('[NpcBrain] sending NPC to personal vehicle:', vehicle.name);
    script.goToVehicle(vehicle);
  } else {
    console.warn('[NpcBrain] personal vehicle not found:', vehicleIdOrName);
  }
};

// region State Updates

function updateSeekVehicle(deltaTime) {
  if (!targetVehicle) {
    transitionToState(BRAIN_STATE.FOOT_PATROL);
    return;
  }

  // 1. Get seat position (driver position at the vehicle) to walk to
  const seatTransform = getSeatTransform(targetVehicle, cachedVehicleData.seatPosition, cachedVehicleData.seatQuaternion);
  if (!seatTransform) {
    console.warn('[NpcBrain] failed to get seat transform');
    targetVehicle = null;
    transitionToState(BRAIN_STATE.FOOT_PATROL);
    return;
  }

  // 2. Command walker to walk to the seat position securely by telling it target directly
  commandWalkToPoint(cachedVehicleData.seatPosition);

  // 3. Check distance
  script.target.getWorldPosition(myPosWorld);
  const dist = myPosWorld.distanceTo(cachedVehicleData.seatPosition);
  if (dist < 3) { // Reach radius for getting in
    commandEnter();
    // Wait for occupant:entered event
  }
}

// region State Transitions

function transitionToState(newState) {
  if (currentState === newState) return;
  const prevState = currentState;
  currentState = newState;

  console.warn('[NpcBrain] state transition:', prevState, '->', newState);

  switch (newState) {
    case BRAIN_STATE.FOOT_PATROL:
      gameManager.behaviorManager?.sendEventToObjectBehaviors(script.target, 'npc:resume_patrol');
      break;
    case BRAIN_STATE.SEEK_VEHICLE:
      break;
    case BRAIN_STATE.DRIVING:
      commandIdleWalker();
      break;
    case BRAIN_STATE.COMBAT:
      break;
  }
}

function onKickedOutOfVehicle() {
  console.warn('[NpcBrain] kicked out of vehicle');
  if (targetVehicle) {
    gameManager.behaviorManager?.sendEventToObjectBehaviors(targetVehicle, 'vehicle:disable_ai');
  }
  targetVehicle = null;
  cachedVehicleData = null;
  transitionToState(BRAIN_STATE.FOOT_PATROL);
}

function onEnteredVehicle() {
  console.warn('[NpcBrain] entered vehicle successfully');
  transitionToState(BRAIN_STATE.DRIVING);

  // Включаем ИИ драйвера на машине
  if (targetVehicle) {
    gameManager.behaviorManager?.sendEventToObjectBehaviors(
      targetVehicle,
      'vehicle:enable_ai',
      null
    );
  }
}

// region Vehicle Entry/Exit Commands

function commandEnter() {
  if (!targetVehicle) return;

  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    targetVehicle,
    VEHICLE_EVENTS.ENTER,
    { player: script.target },
  );
}

function commandExit() {
  if (!targetVehicle) return;

  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    targetVehicle,
    VEHICLE_EVENTS.EXIT,
    null, // current character triggers exit
  );
}

// region Walker Commands

function commandWalkToPoint(position) {
  if (!position) return;

  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    'npc:walk_to_point',
    { position },
  );
}

function commandIdleWalker() {
  gameManager.behaviorManager?.sendEventToObjectBehaviors(
    script.target,
    'npc:idle',
    null,
  );
}

// region Helpers

function getSeatTransform(vehicleObject, outPosition, outQuaternion) {
  if (!vehicleObject) return null;

  const seatAnchor = vehicleObject.getObjectByName?.('Seat') || vehicleObject.getObjectByName?.('Exit');
  if (seatAnchor) {
    seatAnchor.getWorldPosition(outPosition);
    seatAnchor.getWorldQuaternion(outQuaternion);
    return vehicleObject;
  }

  // Fallback to offset transform
  const offset = new THREE.Vector3(2, 0, 0); // Side of car
  outQuaternion.copy(vehicleObject.getWorldQuaternion(new THREE.Quaternion()));
  vehicleObject.getWorldPosition(outPosition);
  outPosition.add(offset.applyQuaternion(outQuaternion));
  return vehicleObject;
}

function findVehicleByIdOrName(idOrName) {
  if (!idOrName || !gameManager?.scene) return null;

  // Сначала пробуем встроенный быстрый поиск по UUID
  if (typeof gameManager.scene.getObjectByProperty === 'function') {
    const exactMatch = gameManager.scene.getObjectByProperty('uuid', idOrName);
    if (exactMatch) return exactMatch;
  }

  let found = null;
  gameManager.scene.traverse((obj) => {
    if (found) return;
    if (obj.uuid === idOrName) {
      found = obj;
      return;
    }
    if (obj.name === idOrName) {
      found = obj;
      return;
    }
    if (obj.userData?.id === idOrName) {
      found = obj;
      return;
    }
  });

  return found;
}
