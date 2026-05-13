let game;
let player;

let object;
let parentObj;

let detectionSphere;

let hasOffset = false;
const offset = new THREE.Vector3();;
const newPosition = new THREE.Vector3();

let isMoving = false;
let playerController;
const movePlatformInfo = {
  moveOnStart: false,
  enableEventName: 'startPlatform',
  useOriginValues: true,
  speed: 1,
};

const originValues = {
  position: new THREE.Vector3(),
}

const translate = {
  position: new THREE.Vector3(),
};

const target = {
  position: new THREE.Vector3(),
}

this.init = function (_game) {
  game = _game;
  player = _game.player;

  const attributes = this.attributes;
  movePlatformInfo.moveOnStart = attributes.moveOnStart;
  movePlatformInfo.enableEventName = attributes.enableEventName;
  movePlatformInfo.useOriginValues = attributes.useOriginValues;
  movePlatformInfo.speed = attributes.speed / 2;

  originValues.position.x = attributes.originValues.x;
  originValues.position.y = attributes.originValues.y;
  originValues.position.z = attributes.originValues.z;

  translate.position.x = attributes.translate.x;
  translate.position.y = attributes.translate.y;
  translate.position.z = attributes.translate.z;
}

let characterBehavior;
let detectionBox;
let boxOffset = new THREE.Vector3();
const speedAdjustment = new THREE.Vector3();
const boxCenter = new THREE.Vector3();
const boxSize = new THREE.Vector3();
this.onStart = function () {
  object = this.target;

  console.error(`${object.name}.MOVING PLATFORM:`, this.id);

  parentObj = getTopLevelObject(object);

  if (movePlatformInfo.moveOnStart) {
    isMoving = true;
    createDetectionBox();
  }

  const characterBehaviors = game.behaviorManager.getTargetBehaviorsById(game.player, "character");
  characterBehavior = characterBehaviors[0];
  playerController = game.physics.controllers.get(player.uuid);
  setStartOriginValues();
  assignTargetPosition();
  setupEventListeners();
}

this.update = function (deltaTime) {
  if (!isMoving) return;
  if (!object.visible || !parentObj.visible) {
    isMoving = false;
    return;
  }

  movePlatform(deltaTime);
  snapPlayerToPlatform(deltaTime);
}

let debugBox;
function createDetectionBox() {
  detectionBox = new THREE.Box3();
  detectionBox.setFromObject(object);

  detectionBox.getSize(boxSize);

  detectionBox.getCenter(boxCenter);

  boxSize.y = player.scale.y * 4;
  boxCenter.y += boxSize.y / 1.75;
  detectionBox.setFromCenterAndSize(boxCenter, boxSize);

  boxOffset.copy(boxCenter).sub(object.position);
  // const geometry = new THREE.BoxGeometry(boxSize.x, boxSize.y, boxSize.z);
  // const material = new THREE.MeshBasicMaterial({ color: 0x00ff00, wireframe: true });
  // debugBox = new THREE.Mesh(geometry, material);
  // game.scene.add(debugBox);
}

function setupEventListeners() {
  EventBus.instance.subscribe(movePlatformInfo.enableEventName, startMovePlatform);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(movePlatformInfo.enableEventName, startMovePlatform);
}

function startMovePlatform(event, data) {
  if (!object.visible || !parentObj.visible) return;
  setStartOriginValues();
  assignTargetPosition();
  createDetectionBox();
  isMoving = true;
}

function setStartOriginValues() {
  if (movePlatformInfo.useOriginValues) return; // origin values should already be set via attributes

  originValues.position.copy(object.position);
}

function assignTargetPosition() {
  target.position.addVectors(originValues.position, translate.position);
}

let time = 0;
let direction = 1;
const displacement = new THREE.Vector3();
const prevPosition = new THREE.Vector3();
const yOffset = new THREE.Vector3();
let wasOnPlatform = false;
let speedFactor = 1.7;
function movePlatform(dt) {
  if (isCooldown) {
    if ((displacement.lengthSq() !== 0)) displacement.setScalar(0);
    moveCooldown(dt);
    return;
  }

  prevPosition.copy(object.position);
  time += direction * movePlatformInfo.speed * dt;

  if ((time > 1 - dt * 2 && direction === 1) || (time < dt * 2 && direction === -1)) {
    speedFactor = 1;
  } else if ((time > 1 - dt * 2 && direction === -1) || (time < dt * 2 && direction === 1)) {
    speedFactor = 2.75;
  } else {
    speedFactor = 1.7;
  }

  if (time >= 1) {
    time = 1;
    direction = -1;
    isCooldown = true;
  } else if (time <= 0) {
    time = 0;
    direction = 1;
    isCooldown = true;
  }

  newPosition.lerpVectors(originValues.position, target.position, time);
  game.physics.setOrigin(object.uuid, newPosition);
  object.position.copy(newPosition);

  displacement.copy(object.position).sub(prevPosition);
}

function snapPlayerToPlatform(dt) {
  if (!detectionBox) return;

  boxCenter.copy(boxOffset).add(object.position);
  detectionBox.setFromCenterAndSize(boxCenter, boxSize);
  //debugBox.position.copy(boxCenter);

  if (!detectionBox.containsPoint(player.position)) {
    resetSpeedAdjustment();
    return;
  }

  const isColliding = game.collisionDetector.isColliding(player, object, true);

  if (!isColliding) {
    resetSpeedAdjustment();
    return;
  }

  if (displacement.lengthSq() === 0) {
    resetSpeedAdjustment();
    return;
  }

  displacement.y = 0

  wasOnPlatform = true;
  speedAdjustment.copy(displacement).divideScalar(dt * 100).multiplyScalar(speedFactor);
  game.physics.setPlayerSpeedAdjustment(player.uuid, speedAdjustment);
}

let cooldown = 0;
let isCooldown = false;
function moveCooldown(dt) {
  cooldown += dt;
  if (cooldown > 0.5) {
    cooldown = 0;
    prevPosition.copy(object.position);
    isCooldown = false;
  }
}

const vector3Zero = new THREE.Vector3();
function resetSpeedAdjustment() {
  if (!wasOnPlatform) return;

  game.physics.setPlayerSpeedAdjustment(game.player.uuid, vector3Zero);
  wasOnPlatform = false;
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

function getTopLevelObject(obj) {
  let current = obj;
  while (current.parent && !current.parent.isScene) {
    current = current.parent;
  }
  return current;
}