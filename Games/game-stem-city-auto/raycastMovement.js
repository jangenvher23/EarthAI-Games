const script = this;
let gameManager = undefined;

let navigationMap = undefined;

let mainTarget = undefined;

let paths = [];
let currentPathIndex = 0;

const raycaster = new THREE.Raycaster();
const rayDirection = new THREE.Vector3();
const ownerWorld = {
  quat: new THREE.Quaternion(),
  pos: new THREE.Vector3()
}

const origin = new THREE.Vector3();
const targetPos = new THREE.Vector3();
const normal = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

let hasPath = false;
let forcedDirection = "none";
let navigationDistance = 3;
let prevHitUuid = '';

let currentNodeTargetId = '';

let isCooldown = false;
let rescanCooldown = 0;
const RESCANTIMER = 2;

const geometry = new THREE.SphereGeometry(0.2, 32, 16);
const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
const nodeMaterial = new THREE.MeshBasicMaterial({ color: '#ff00ff' });
const sphere = new THREE.Mesh(geometry, material);
const nodeSphere = new THREE.Mesh(geometry, nodeMaterial);
const arrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 10, 0xd0ff00, 0.6, 0.3);
const arrows = [];
//#region INIT
script.init = function (game) {
  gameManager = game;

  createNavigationMap();
  game.sceneHelpers.add(arrow);
  for (let i = 0; i < 2; i++) {
    const a = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 10, '#fd6beaff', 0.6, 0.3)
    arrows.push(a);
    game.sceneHelpers.add(a);
  }
}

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
//#endregion

script.onStart = function () {
  console.warn("[Raycast Movement] Initializing Raycast Movement");

  script.target.userData.combatInfo = "enemy";

  mainTarget = gameManager.player;

  script.target.getWorldPosition(ownerWorld.pos);
  targetPos.copy(mainTarget.position);
  hasPath = calculatePath(ownerWorld.pos, targetPos);
}

script.update = function (deltaTime) {
  if (!isCooldown) move(deltaTime);
  else processCooldown(deltaTime);
}

function processCooldown(deltaTime) {
  rescanCooldown -= deltaTime;
  if (rescanCooldown <= 0) {
    rescanCooldown = 0;
    isCooldown = false;

    navigationDistance = 3;
    forcedDirection = "none";
    currentNodeTargetId = '';

    script.target.getWorldPosition(ownerWorld.pos);
    targetPos.copy(mainTarget.position);
    hasPath = calculatePath(ownerWorld.pos, targetPos);
  }
}

function move(deltaTime) {
  script.target.getWorldPosition(ownerWorld.pos);

  if (hasReachedMainTarget()) {
    enableCooldown();
    return;
  }

  if (hasReachedNodeTarget()) {
    if (hasPath) {
      console.warn("[NPC Combat] Has Path, using existing nodes");
      const nextNodeTarget = getNextNode();

      if (!nextNodeTarget) {
        hasPath = calculatePath(ownerWorld.pos, mainTarget.position);
        return;
      }

      targetPos.copy(nextNodeTarget);
    } else {
      console.warn("[NPC Combat] Has No Path, using Raycast to navigate target");
      const raycastTargets = gameManager.scene.children.filter(
        child => !child.isCamera && !(child.type && (child.type.includes('Camera') || child.type.includes('Sprite')))
          && child.uuid !== mainTarget.uuid && child.uuid !== script.target.uuid
      );
      mainTarget.getWorldPosition(targetPos);
      const hits = getRaycastHit(ownerWorld.pos, targetPos, raycastTargets, 5, arrow);
      //console.error("[NPC Combat] Hits:", hits);
      const hit = onIntersect(script.target, hits);
      if (hit && hit.object.uuid === mainTarget.uuid) {
        enableCooldown();
        return;
      }

      targetPos.copy(getMovePositionFromHit(hit));

      if (!targetPos.x) {
        console.error("UNDEFINED!!!");
      }
    }
  }

  if (!targetPos.x || !targetPos.y || !targetPos.z) {
    console.error("[NPC Combat] Target Pos is undefined");
    enableCooldown();
    return;
  }

  moveDir.set(targetPos.x - ownerWorld.pos.x, 0, targetPos.z - ownerWorld.pos.z).normalize();
  applyPhysicsMovement(10, deltaTime);
}

function enableCooldown() {
  rescanCooldown = RESCANTIMER;
  isCooldown = true;

  const moveVelocity = forwardDir.multiplyScalar(0);
  gameManager.physics.setLinearVelocity(script.target.uuid, moveVelocity);
}

function hasReachedMainTarget() {
  mainTarget.getWorldPosition(scratchVector3);
  const distSq = ownerWorld.pos.distanceToSquared(scratchVector3);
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

  const distSq = ownerWorld.pos.distanceToSquared(scratchVector3);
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
    const tangent = getTangents(hit);
    const closestNode = processTangents(hit, tangent);
    currentNodeTargetId = closestNode.id;

    if (!closestNode.position) {
      const nodeSet = navigationMap.get(currentNodeTargetId);
      closestNode.position = nodeSet.values().next().value;
    }

    return closestNode.position;
  } else {
    currentNodeTargetId = '';
    return mainTarget.position;
  }
}

function getRaycastHit(ownerWorldPos, targetWorldPos, objectsToHit, length, arrowHelper) {
  origin.copy(ownerWorldPos);
  origin.y = 1;

  rayDirection
    .copy(targetWorldPos)
    .sub(origin)
    .normalize();

  raycaster.set(origin, rayDirection);
  raycaster.far = length;

  arrowHelper.position.copy(origin);
  arrowHelper.setDirection(rayDirection);
  arrowHelper.setLength(length);

  const intersects = raycaster.intersectObjects(objectsToHit, true);
  return intersects;
}

function onIntersect(owner, intersects) {
  if (intersects.length <= 0) return undefined;

  //console.error("Intersects:", intersects);
  for (let _hit of intersects) {
    if (findStemObjectFromHit(_hit.object).uuid !== owner.uuid) {
      hit = _hit;
      break;
    } else {
      hit = undefined;
    }
  }

  if (hit) console.error("++++++ Hit:", hit, "HitObject:", hit.object, "++++++");
  return hit;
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

function getTangents(hit) {
  try {
    normal
      .copy(hit.face.normal)
      .transformDirection(hit.object.matrixWorld)
      .normalize();

    const tangent = new THREE.Vector3()
      .crossVectors(normal, UP)
      .normalize();

    // if (negate) {
    //   tangent.negate();
    // }

    return tangent;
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

  const raycastTargets = gameManager.scene.children.filter(
    child => !child.isCamera && !(child.type && (child.type.includes('Camera') || child.type.includes('Sprite')))
      && child.uuid !== mainTarget.uuid && child.uuid !== script.target.uuid
  );
  let possibleForcedDirection = "";
  for (let i = 0; i < distanceArray.length; i++) {
    const dist = distanceArray[i];

    console.error("DISTANCE of Raycaster:", dist);
    targetPos.copy(ownerWorld.pos).addScaledVector(tangent, dist);
    const tHit = getRaycastHit(ownerWorld.pos, targetPos, raycastTargets, navigationDistance, arrows[i]);

    targetPos.copy(getNodePointFromHit(tHit, targetPos));

    const _node = createNode(targetPos);

    const distData = checkDistanceResult(i, closestNode, _node.key, targetPos, mainTarget);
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
    nDistance = 3;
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
  const hit = onIntersect(script.target, hits);
  console.error("HITS:", hits, "--- hit:", hit);
  if (!hit) return scratchVector3;

  scratchVector3.lerpVectors(hit.point, ownerWorld.pos, 0.2);
  scratchVector3.y = 1;

  return scratchVector3;
}

function createNode(nodePosition) {
  const existing = getClosestNode(nodePosition);

  if (existing && existing.position.distanceToSquared(nodePosition) < 4 * 4) {
    return existing;
  }

  const node = new Node(nodePosition);

  const clonedSphere = nodeSphere.clone();
  gameManager.scene.add(clonedSphere);
  clonedSphere.position.set(nodePosition.x, 0, nodePosition.z);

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

    // const dir1 = nodeB.position.clone().sub(nodeA.position).normalize();
    // const _arrow = new THREE.ArrowHelper(dir1, nodeA.position, dist, 0xd0ff00, 0.6, 0.3);
    // const dir2 = nodeA.position.clone().sub(nodeB.position).normalize();
    // const _arrow2 = new THREE.ArrowHelper(dir2, nodeB.position, dist, 0xd0ff00, 0.6, 0.3);

    // gameManager.sceneHelpers.add(_arrow);
    // gameManager.sceneHelpers.add(_arrow2);
  }
}

function getNodeId(nodePosition) {
  const aX = Math.round(nodePosition.x);
  const aZ = Math.round(nodePosition.z);

  const nX = aX % 2 === 0 ? aX : aX - 1;
  const nZ = aZ % 2 === 0 ? aZ : aZ - 1;

  return `${nX},${nZ}`;
}

function checkDistanceResult(index, closestNode, nodeId, nodePosition, mTarget) {
  const distanceResult = nodePosition.distanceToSquared(mTarget.position);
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