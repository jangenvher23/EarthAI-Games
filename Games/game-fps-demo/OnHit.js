let game;
let physics;
let object;
let onHitEventName;

this.init = function(_game) {
  game = _game;

  const a = this.attributes;
  onHitEventName = a.onHitEventName;
}
this.onStart = function () {
  console.error("On Hit .", this.id);
  object = this.target;
  physics = this.gameObject.physics.getBody();
  setEventListeners();
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

const velocity = new THREE.Vector3();
function onHit(data) {
  velocity.copy(data.impulse).multiplyScalar(75);
  if (!physics) {
    game.physics.setLinearVelocity(object.uuid, velocity);
    return;
  }

  const relPos = computeRelPosThree(object, data.point);
  physics.applyImpulse(velocity, relPos);
}

function computeRelPosThree(obj, hitPointWorld) {
    const objectWorldPos = new THREE.Vector3();
    obj.getWorldPosition(objectWorldPos);

    const relPos = new THREE.Vector3();
    relPos.subVectors(hitPointWorld, objectWorldPos);

    return relPos;
}

function setEventListeners() {
  object.addEventListener(onHitEventName, onHit);
}

function removeEventListeners() {
  object.removeEventListener(onHitEventName, onHit);
}