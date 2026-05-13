let game;
let scene;
let physics;

// ATTRIBUTES
let object
const startingPosition = { x: 0, y: 0, z: 0 };
const startingRotation = { x: 0, y: 0, z: 0 };
const eventAttributes = {
  listenToEvents: false,
  respawnEventName: 'onRespawn',
}

const outOfBoundsInfo = {
  oobEventName: 'onOutOfBounds',
}

this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  physics = _game.physics;

  const attributes = this.attributes;

  startingPosition.x = attributes.position.x;
  startingPosition.y = attributes.position.y;
  startingPosition.z = attributes.position.z;

  startingRotation.x = attributes.rotation.x;
  startingRotation.y = attributes.rotation.y;
  startingRotation.z = attributes.rotation.z;

  eventAttributes.listenToEvents = attributes.event.listenToEvents;
  eventAttributes.respawnEventName = attributes.event.respawnEventName;
  eventAttributes.oobEventName = attributes.event.oobEventName;
}

this.onStart = function () {
  object = this.target;

  goToStartingPosition(); 
  setStartingRotation();

  setEventListeners();
}

function goToStartingPosition() {
  const _position = new THREE.Vector3().copy(startingPosition);
  if (object.userData?.physics?.enabled) {
    physics.setOrigin(object.uuid, _position);
    return;
  }

  object.position.copy(_position);
}

function setStartingRotation() {
  const _rx = THREE.MathUtils.degToRad(startingRotation.x);
  const _ry = THREE.MathUtils.degToRad(startingRotation.y);
  const _rz = THREE.MathUtils.degToRad(startingRotation.z);

  if (object.userData?.physics?.enabled) {
    const _euler = new THREE.Euler(_rx, _ry, _rz, 'XYZ');
    const _quaternion = new THREE.Quaternion().setFromEuler(_euler);

    physics.setRotation(object.uuid, _quaternion);
  }
  object.rotation.set(_rx, _ry, _rz);
}

function onRespawnEvent(event, data) {
  goToStartingPosition();
  setStartingRotation();
}

function setEventListeners() {
  if (eventAttributes.listenToEvents) {
    EventBus.instance.subscribe(eventAttributes.respawnEventName, onRespawnEvent);
    EventBus.instance.subscribe(eventAttributes.oobEventName, onRespawnEvent);
  }
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(eventAttributes.respawnEventName, onRespawnEvent);
  EventBus.instance.unsubscribe(eventAttributes.oobEventName, onRespawnEvent);
}

this.update = function (deltaTime) { }

this.onStop = function () { }

this.dispose = function () { }