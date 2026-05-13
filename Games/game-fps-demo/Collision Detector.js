let scene;
let object = undefined;
const targetCollider = [];

const eventInfo = {
  onCollisionDispatchEventName: 'onCollision', // Event name for THIS object if it collided with a TARGET COLLIDER
  onTargetCollisionDispatchEventName: 'onTargetCollision', // Event name for the TARGET COLLIDER if it collided with THIS object
}

this.init = function (_game) {
  scene = _game.scene;

  eventInfo.onCollisionDispatchEventName = this.attributes.eventInfo.onCollisionDispatchEventName;
  eventInfo.onTargetCollisionDispatchEventName = this.attributes.eventInfo.onTargetCollisionDispatchEventName;
}

this.onStart = function () {
  //console.error('CollisionDetector -', this.id);
  object = this.target;
  setColliderProperties(object);

  const targetTag = this.attributes.targetTag;
  scene.traverse(obj => {
    if (obj.userData && obj.userData.tags) {
      if (obj.userData.tags?.includes(targetTag) || obj.userData.Tags?.includes(targetTag)) {
        addTarget(obj);
      }
    }
  });
}

let fixedDeltaTime = 1 / 50;
let elapsed = 0;
this.update = function (deltaTime) {
  elapsed += deltaTime;
  if (elapsed < fixedDeltaTime) return;

  elapsed = 0;
  updateCollisions(fixedDeltaTime);
}

let scratchMatrix4 = new THREE.Matrix4();
function setColliderProperties(obj) {
  obj.collider = new THREE.Box3().setFromObject(obj);
  obj.collider.applyMatrix4(scratchMatrix4.copy(obj.matrixWorld).invert());
  obj.worldBox = new THREE.Box3();
}

function addTarget(obj) {
  setColliderProperties(obj);
  targetCollider.push(obj);
}

function updateAABB(obj) {
  obj.worldBox.copy(obj.collider).applyMatrix4(obj.matrixWorld);
}

const intersectCenter = new THREE.Vector3();
const intersection = new THREE.Box3();
function updateCollisions(deltaTime) {
  if (!object || !object.visible) return;
  updateAABB(object);

  for (const _target of targetCollider) {
    if (!_target || !_target.visible) continue;
    updateAABB(_target);

    if (object.worldBox.intersectsBox(_target.worldBox)) {
      intersection.copy(object.worldBox);
      intersection.intersect(_target.worldBox);
      intersection.getCenter(intersectCenter);
      object.dispatchEvent({ type: eventInfo.onCollisionDispatchEventName, collider: _target, point: intersectCenter });
      _target.dispatchEvent({ type: eventInfo.onTargetCollisionDispatchEventName, collider: object, point: intersectCenter });
    }
  }
}

