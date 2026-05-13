const geometry = new THREE.SphereGeometry(0.2, 32, 16);
const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
const nodeMaterial = new THREE.MeshBasicMaterial({ color: '#ff00ff' });
const sphere = new THREE.Mesh(geometry, material);
const nodeSphere = new THREE.Mesh(geometry, nodeMaterial);

let gameManager;
const script = this;
let navigationMap = undefined;

const SCAN_RADIUS = 2;
const SCAN_STEP = 1;
this.init = function (game) {
  gameManager = game;
  game.sceneHelpers.add(arrow);
  game.sceneHelpers.add(arrow2);
  gameManager.scene.add(sphere);

  if (this.erth.store.has("navigationMap")) {
    navigationMap = this.erth.store.get("navigationMap");
  } else {
    const _nMap = new Map();
    this.erth.store.set("navigationMap", _nMap);
    navigationMap = this.erth.store.get("navigationMap");
  }
};

this.dispose = function () {

};

this.onStart = function () {
  // randTargetPosition();
  console.error("Raycast Test");
  action = moveUnit;
  script.target.userData.combatInfo = "combat";
  targetPos.copy(gameManager.player.position);
};


function randTargetPosition() {
  const _targetPos = new THREE.Vector3();
  _targetPos.x = THREE.MathUtils.randInt(-50, 50);
  _targetPos.z = THREE.MathUtils.randInt(-50, 50);
  _targetPos.y = 1;
  sphere.position.copy(_targetPos);
  sphere.position.y = 0;
  console.error("Rand Target Pos:", _targetPos);
  targetPosArray.unshift(_targetPos);
}

this.onStop = function () {

};

const raycaster = new THREE.Raycaster();
const quat = new THREE.Quaternion();
const rayDirection = new THREE.Vector3();
const pos = new THREE.Vector3();
const targetPos = new THREE.Vector3();
const targetPosArray = []; //new THREE.Vector3();

const normal = new THREE.Vector3();

const origin = new THREE.Vector3();
const arrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 10, 0xd0ff00, 0.6, 0.3);
const arrow2 = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 10, '#fd6beaff', 0.6, 0.3);

let detourCooldown = 0;
let currentHitUuid = '';
let currentHitId = '';
let currentNavigateDistance = 10;
let action = () => { };
let tryNegate = false;
this.update = function (deltaTime) {
  const hit = intersectTarget(this.target, targetPos, 6);
  //console.error(hit.object.name, hit.faceIndex);

  arrow.position.copy(origin);
  arrow.setDirection(rayDirection);

  script.target.getWorldPosition(pos);

  const _continue = action(deltaTime, hit);

  const dist = pos.distanceToSquared(targetPos);
  if (dist < 5 * 5) {
    targetPosArray.shift();
    if (hit) {
      //assignNode(script.target.position);
      //scanArea(script.target);
    }
    //scanArea(script.target);
  }

  //console.error("Continue?:", _continue);
  if (!_continue) return;
  if (targetPosArray.length <= 0) return;

  const _pos = targetPosArray[0] ?? gameManager.player.position;
  move(_pos, pos, deltaTime);
};

function onIntersect(intersects) {
  if (intersects.length <= 0) return undefined;
  let hit = intersects[0];
  if (intersects[0].object.uuid === script.target.uuid) {
    hit = intersects[1];
  }

  return hit;
}

function move(targetPosArray, myPos, deltaTime) {
  moveDir.set(targetPosArray.x - myPos.x, 0, targetPosArray.z - myPos.z).normalize();
  applyPhysicsMovement(10, deltaTime);
}

let isTargetPlayer = false;
function moveUnit(deltaTime, hit) {
  if (!hit) {
    arrow.setLength(3);

    if (targetPosArray.length <= 0) {
      targetPos.copy(gameManager.player.position);
    }

    move(targetPos, pos, deltaTime);
    return false;
  } else {
    if (targetPosArray.length <= 0) {
      arrow.setLength(hit.distance);
      arrow2.position.copy(hit.point);

      normal
        .copy(hit.face.normal)
        .transformDirection(hit.object.matrixWorld)
        .normalize();

      const up = new THREE.Vector3(0, 1, 0);

      const tangent = new THREE.Vector3()
        .crossVectors(normal, up)
        .normalize();

      if (tryNegate) {
        tangent.negate();
      }

      arrow2.setDirection(tangent);

      if (hit.object.uuid === currentHitUuid) {
        currentNavigateDistance += 5;
      } else {
        currentHitUuid = hit.object.uuid;
        currentNavigateDistance = 10;
        keptDirection = "none";
      }

      const _targetPos = new THREE.Vector3();

      if (checkTangentsWalkability(script.target.position, _targetPos, tangent, currentNavigateDistance)) {
        targetPos.copy(closestNode);

        targetPos.y = 1;
        sphere.position.copy(targetPos);
        sphere.position.y = 0;
        console.error("Target Specific Pos:", targetPos);
        targetPosArray.unshift(_targetPos);
        isTargetPlayer = false;
      }
    }

    if (targetPosArray.length <= 0) {
      targetPos.copy(gameManager.player.position);
      move(targetPos, pos, deltaTime);
      console.error("Target Player:", gameManager.player.position);
    }

    return true;
  }
}

let keptDirection = "none";
const closestNode = new THREE.Vector3();
function checkTangentsWalkability(_origin, _targetPos, tangent, _distance) {
  let distancesArray = undefined;

  switch (keptDirection) {
    default:
    case "none":
      distancesArray = [_distance, -_distance]
      break;
    case "left":
      distancesArray = [_distance];
      break;
    case "right":
      distancesArray = [-_distance];
      break;
  }

  const distanceResults = [];
  let closestDistance = Number.MAX_SAFE_INTEGER;
  let possibleKeptDirection = '';
  for (let i = 0; i < distancesArray.length; i++) {
    const dist = distancesArray[i];
    _targetPos.copy(script.target.position).addScaledVector(tangent, dist);
    const hit = intersectTarget(script.target, _targetPos, _distance);
    if (hit) {
      _targetPos.lerpVectors(hit.point, script.target.position, 0.2);
      _targetPos.y = 1;
    }

    assignNode(_targetPos);

    const dist2 = _targetPos.distanceToSquared(gameManager.player.position);
    distanceResults.push(dist2);
    if (dist2 < closestDistance) {
      closestDistance = dist2;
      closestNode.copy(_targetPos);
      possibleKeptDirection = i === 0 ? "left" : "right";
    }
  }

  const difference = Math.abs(distanceResults[0] - distanceResults[1]);
  if (difference > 20) {
    keptDirection = possibleKeptDirection;
  }

  return closestDistance !== Number.MAX_SAFE_INTEGER;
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

function intersectTarget(owner, targetPosition, length = Number.POSITIVE_INFINITY) {
  owner.getWorldQuaternion(quat);
  origin.copy(owner.position);
  origin.y = 1;

  rayDirection
    .copy(targetPosition)
    .sub(origin)
    .normalize();

  raycaster.set(origin, rayDirection);
  raycaster.far = length;

  const intersects = raycaster.intersectObjects(gameManager.scene.children, true);
  return onIntersect(intersects);
}

function assignNode(nodePosition) {
  const nodeId = getNodeId(nodePosition);
  if (navigationMap.has(nodeId)) return false;
  const clonedSphere = nodeSphere.clone();
  gameManager.scene.add(clonedSphere);
  clonedSphere.position.set(nodePosition.x, 0, nodePosition.z);
  navigationMap.set(nodeId, setNodeProperties(nodePosition));

  return true;
}

function getNodeId(nodePosition) {
  const aX = Math.round(nodePosition.x);
  const aZ = Math.round(nodePosition.z);

  const nX = aX % 2 === 0 ? aX : aX - 1;
  const nZ = aZ % 2 === 0 ? aZ : aZ - 1;
  return `${nX},${nZ}`;
}

function setNodeProperties(nodePosition, faceIndex) {
  return nodePosition.clone();
}

const samplePos = new THREE.Vector3();
function scanArea(origin) {
  const center = origin.position;
  for (let scanRadius = 1; scanRadius < 4; scanRadius += 2) {
    for (let x = -scanRadius; x <= scanRadius; x += SCAN_STEP) {
      for (let z = -scanRadius; z <= scanRadius; z += SCAN_STEP) {

        samplePos.set(
          center.x + x,
          1,
          center.z + z
        );
        const hit = intersectTarget(origin, samplePos);
        if (hit && hit.object.uuid !== script.target.uuid) continue;
        assignNode(samplePos);
      }
    }
  }
}